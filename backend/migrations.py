"""
One-time, idempotent startup migration.

Problem it fixes
-----------------
`Order.status` used to be declared as `Column(Enum(OrderStatus), ...)`.
SQLAlchemy's `Enum` type does NOT map to the same thing on every database:

- On SQLite it creates a `VARCHAR` column with a `CHECK (status IN (...))`
  constraint listing whatever values existed in `OrderStatus` the moment the
  table was first created.
- On Postgres it creates a native `CREATE TYPE ... AS ENUM (...)` and binds
  the column to it.

Either way, the allowed values are frozen into the database at creation
time. `Base.metadata.create_all()` never touches a table that already
exists, so redeploying new code with more `OrderStatus` members (e.g. adding
"completed"/"lost") does nothing for a database that was provisioned before
those values existed. The next write with a new status value is rejected by
the constraint, the API 500s, and the admin UI shows
"That update didn't go through."

The model now declares `status` as a plain `String` (validated in
`main.py` against `OrderStatus` at the application layer instead), which
means any *newly created* database is immune to this. This module heals
databases that already exist on disk from before that change, without
losing any existing orders.

Call `run_startup_migrations(engine)` BEFORE `Base.metadata.create_all()`.
It is safe to call on every startup — it no-ops once the fix has been
applied.
"""

from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine


def run_startup_migrations(engine: Engine) -> None:
    inspector = inspect(engine)
    if "orders" not in inspector.get_table_names():
        # Fresh database - create_all() will build the correct schema
        # directly, nothing to migrate.
        return

    if engine.dialect.name == "sqlite":
        _migrate_sqlite(engine, inspector)
    elif engine.dialect.name.startswith("postgres"):
        _migrate_postgres(engine, inspector)
    # Other dialects: no known legacy-enum issue, skip.

    # Customer accounts + order tracking ids were added after the tables
    # above already existed in some deployments. Both are additive and
    # dialect-agnostic, so they run regardless of dialect.
    inspector = inspect(engine)  # re-inspect: the enum fix above may have rebuilt `orders`
    _add_customer_account_columns(engine, inspector)
    _add_order_tracking_id(engine, inspector)


def _migrate_sqlite(engine: Engine, inspector) -> None:
    checks = inspector.get_check_constraints("orders")
    needs_fix = any("status" in (c.get("sqltext") or "") for c in checks)
    if not needs_fix:
        return

    with engine.begin() as conn:
        cols = [c["name"] for c in inspector.get_columns("orders")]
        col_list = ", ".join(cols)

        conn.execute(text("ALTER TABLE orders RENAME TO orders_legacy"))
        conn.execute(text("""
            CREATE TABLE orders (
                id INTEGER PRIMARY KEY,
                customer_id INTEGER,
                table_or_address VARCHAR,
                order_type VARCHAR,
                status VARCHAR NOT NULL DEFAULT 'pending',
                amount FLOAT,
                created_time DATETIME,
                FOREIGN KEY(customer_id) REFERENCES customers (id)
            )
        """))
        conn.execute(text(
            f"INSERT INTO orders ({col_list}) SELECT {col_list} FROM orders_legacy"
        ))
        conn.execute(text("DROP TABLE orders_legacy"))


def _migrate_postgres(engine: Engine, inspector) -> None:
    columns = {c["name"]: c for c in inspector.get_columns("orders")}
    status_col = columns.get("status")
    if status_col is None:
        return

    # A native enum reflects with a type whose class name is ENUM (dialect
    # specific), whereas a plain string reflects as String/VARCHAR/TEXT.
    type_name = type(status_col["type"]).__name__.upper()
    if "ENUM" not in type_name:
        return

    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE orders ALTER COLUMN status DROP DEFAULT"))
        conn.execute(text(
            "ALTER TABLE orders ALTER COLUMN status TYPE VARCHAR USING status::text"
        ))
        conn.execute(text(
            "ALTER TABLE orders ALTER COLUMN status SET DEFAULT 'pending'"
        ))
        conn.execute(text("ALTER TABLE orders ALTER COLUMN status SET NOT NULL"))
        # The old enum TYPE is left in place (harmless, unused) rather than
        # dropped, since dropping a type other objects might still reference
        # is riskier than just leaving an orphaned type behind.


def _add_customer_account_columns(engine: Engine, inspector) -> None:
    """Adds hashed_password / email / address to a pre-existing `customers`
    table (from before customer accounts existed), and backfills a random,
    never-usable password hash + placeholder email for any legacy rows so
    the new NOT NULL-at-the-app-layer expectations don't break old data.
    Old walk-in customer rows simply can't log in until they register fresh
    with that phone/email — there's no password to have migrated from."""
    if "customers" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("customers")}
    is_sqlite = engine.dialect.name == "sqlite"

    with engine.begin() as conn:
        if "hashed_password" not in cols:
            conn.execute(text("ALTER TABLE customers ADD COLUMN hashed_password VARCHAR"))
        if "address" not in cols:
            conn.execute(text("ALTER TABLE customers ADD COLUMN address VARCHAR DEFAULT ''"))
        if "email" not in cols:
            conn.execute(text("ALTER TABLE customers ADD COLUMN email VARCHAR"))

        # Backfill so every row satisfies the app-level "required" fields.
        # A locked (never-matching) bcrypt-shaped placeholder keeps old rows
        # from being logged into without a real registration.
        conn.execute(text(
            "UPDATE customers SET hashed_password = 'unusable:no-account-yet' "
            "WHERE hashed_password IS NULL"
        ))
        conn.execute(text(
            "UPDATE customers SET address = '' WHERE address IS NULL"
        ))
        if is_sqlite:
            conn.execute(text(
                "UPDATE customers SET email = 'legacy-' || id || '@no-email.local' "
                "WHERE email IS NULL OR email = ''"
            ))
        else:
            conn.execute(text(
                "UPDATE customers SET email = 'legacy-' || id::text || '@no-email.local' "
                "WHERE email IS NULL OR email = ''"
            ))

        # Uniqueness on email/phone is enforced at the app layer for new
        # registrations; add DB-level unique indexes too, guarded so this
        # stays idempotent and never fails if they already exist.
        existing_indexes = {ix["name"] for ix in inspector.get_indexes("customers")}
        if "ix_customers_email_unique" not in existing_indexes:
            try:
                conn.execute(text(
                    "CREATE UNIQUE INDEX ix_customers_email_unique ON customers (email)"
                ))
            except Exception:
                pass  # pre-existing duplicate legacy emails; app layer still enforces on new writes
        if "ix_customers_phone_unique" not in existing_indexes:
            try:
                conn.execute(text(
                    "CREATE UNIQUE INDEX ix_customers_phone_unique ON customers (phone)"
                ))
            except Exception:
                pass


def _add_order_tracking_id(engine: Engine, inspector) -> None:
    """Adds the customer-facing `tracking_id` column to a pre-existing
    `orders` table and backfills a unique >5-digit code for every order
    that doesn't have one yet, so old orders remain trackable."""
    import random

    if "orders" not in inspector.get_table_names():
        return
    cols = {c["name"] for c in inspector.get_columns("orders")}

    with engine.begin() as conn:
        if "tracking_id" not in cols:
            conn.execute(text("ALTER TABLE orders ADD COLUMN tracking_id VARCHAR"))

        rows = conn.execute(text(
            "SELECT id FROM orders WHERE tracking_id IS NULL OR tracking_id = ''"
        )).fetchall()
        if rows:
            existing = {
                r[0] for r in conn.execute(text(
                    "SELECT tracking_id FROM orders WHERE tracking_id IS NOT NULL AND tracking_id != ''"
                )).fetchall()
            }
            for (order_id,) in rows:
                code = str(random.randint(100000, 999999))
                while code in existing:
                    code = str(random.randint(100000, 999999))
                existing.add(code)
                conn.execute(
                    text("UPDATE orders SET tracking_id = :code WHERE id = :oid"),
                    {"code": code, "oid": order_id},
                )

        existing_indexes = {ix["name"] for ix in inspector.get_indexes("orders")}
        if "ix_orders_tracking_id_unique" not in existing_indexes:
            try:
                conn.execute(text(
                    "CREATE UNIQUE INDEX ix_orders_tracking_id_unique ON orders (tracking_id)"
                ))
            except Exception:
                pass

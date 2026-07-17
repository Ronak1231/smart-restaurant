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

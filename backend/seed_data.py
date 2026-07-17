import os
from dotenv import load_dotenv
from .database import Base, engine, SessionLocal
from . import models
from .auth import hash_password

load_dotenv()

SAMPLE_MENU = [
    dict(name="Paneer Butter Masala", category="Main Course", cuisine="North Indian",
         price=220, veg=True, spice_level="medium", meal_type="lunch", protein="paneer",
         description="Creamy tomato gravy with soft paneer cubes.", image_url=""),
    dict(name="Butter Naan", category="Bread", cuisine="North Indian",
         price=45, veg=True, spice_level="mild", meal_type="any", protein="none",
         description="Soft leavened bread brushed with butter.", image_url=""),
    dict(name="Jeera Rice", category="Rice", cuisine="North Indian",
         price=120, veg=True, spice_level="mild", meal_type="lunch", protein="none",
         description="Basmati rice tempered with cumin.", image_url=""),
    dict(name="Sweet Lassi", category="Beverage", cuisine="North Indian",
         price=80, veg=True, spice_level="mild", meal_type="any", protein="none",
         description="Chilled sweetened yogurt drink.", image_url=""),
    dict(name="Chicken Biryani", category="Main Course", cuisine="Hyderabadi",
         price=280, veg=False, spice_level="spicy", meal_type="lunch", protein="chicken",
         description="Slow-cooked basmati rice with spiced chicken.", image_url=""),
    dict(name="Raita", category="Side", cuisine="North Indian",
         price=60, veg=True, spice_level="mild", meal_type="any", protein="none",
         description="Cooling yogurt side with cucumber.", image_url=""),
    dict(name="Chicken Fried Rice", category="Main Course", cuisine="Chinese",
         price=210, veg=False, spice_level="medium", meal_type="dinner", protein="chicken",
         description="Wok-tossed rice with chicken and vegetables.", image_url=""),
    dict(name="Veg Manchurian", category="Starter", cuisine="Chinese",
         price=170, veg=True, spice_level="spicy", meal_type="dinner", protein="none",
         description="Deep-fried vegetable balls in tangy sauce.", image_url=""),
    dict(name="Margherita Pizza", category="Main Course", cuisine="Italian",
         price=250, veg=True, spice_level="mild", meal_type="any", protein="none",
         description="Classic pizza with tomato, mozzarella and basil.", image_url=""),
    dict(name="Grilled Chicken Sandwich", category="Snack", cuisine="Continental",
         price=190, veg=False, spice_level="mild", meal_type="breakfast", protein="chicken",
         description="Grilled chicken breast with lettuce and mayo.", image_url=""),
    dict(name="Masala Dosa", category="Breakfast", cuisine="South Indian",
         price=110, veg=True, spice_level="medium", meal_type="breakfast", protein="none",
         description="Crispy rice crepe filled with spiced potato.", image_url=""),
    dict(name="Gulab Jamun", category="Dessert", cuisine="North Indian",
         price=90, veg=True, spice_level="mild", meal_type="any", protein="none",
         description="Deep-fried milk dumplings soaked in sugar syrup.", image_url=""),
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # Migrate any legacy rows from the old single-admin table (pre role-based auth)
        # into the new `users` table, so existing deployments don't get locked out.
        legacy_admins = db.query(models.Admin).all()
        for legacy in legacy_admins:
            if not db.query(models.User).filter(models.User.username == legacy.username).first():
                db.add(models.User(
                    username=legacy.username,
                    hashed_password=legacy.hashed_password,
                    role="admin",
                ))
                print(f"Migrated legacy admin '{legacy.username}' into users table")

        # Make the migration above visible to the query below (session autoflush is off).
        db.flush()

        # Migrate any orders left over from before the completed/lost split
        # (old status value "delivered" -> "completed").
        legacy_delivered = db.query(models.Order).filter(models.Order.status == "delivered").all()
        for o in legacy_delivered:
            o.status = models.OrderStatus.completed
        if legacy_delivered:
            print(f"Migrated {len(legacy_delivered)} order(s) from 'delivered' to 'completed'")

        # Default admin (only created if no admin-role user exists at all)
        admin_username = os.getenv("ADMIN_USERNAME", "admin")
        admin_password = os.getenv("ADMIN_PASSWORD", "admin123")
        if db.query(models.User).filter(models.User.role == "admin").count() == 0:
            db.add(models.User(username=admin_username, hashed_password=hash_password(admin_password), role="admin"))
            print(f"Created admin user '{admin_username}'")

        # Sample menu (only if menu table is empty)
        if db.query(models.Food).count() == 0:
            for item in SAMPLE_MENU:
                db.add(models.Food(**item))
            print(f"Inserted {len(SAMPLE_MENU)} sample menu items")

        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    seed()
    print("Seeding complete.")

import os
from dotenv import load_dotenv
from .database import Base, engine, SessionLocal
from . import models
from .auth import hash_password

load_dotenv()


# 100% pure-veg menu -- every item on the site is vegetarian by design,
# no `veg=False` rows are ever seeded.
SAMPLE_MENU = [
    # ---- Thali ----
    dict(name="Krushna Special Thali", category="Thali", cuisine="North Indian",
         price=349, veg=True, spice_level="medium", meal_type="lunch", protein="mixed",
         description="35+ item unlimited thali with seasonal sabzi, dal, kadhi, "
                      "puran poli, rice, breads and dessert.", image_url=""),
    dict(name="Jain Thali", category="Thali", cuisine="North Indian",
         price=329, veg=True, spice_level="mild", meal_type="lunch", protein="none",
         description="No onion, no garlic, no root vegetables -- a full satvik "
                      "thali cooked in a dedicated Jain kitchen.", image_url=""),
    dict(name="South Indian Thali", category="Thali", cuisine="South Indian",
         price=299, veg=True, spice_level="medium", meal_type="lunch", protein="none",
         description="Sambar, rasam, poriyal, curd rice and payasam served on "
                      "a banana leaf.", image_url=""),
    # ---- South Indian ----
    dict(name="Masala Dosa", category="South Indian", cuisine="South Indian",
         price=140, veg=True, spice_level="medium", meal_type="breakfast", protein="none",
         description="Crispy rice-and-lentil crepe filled with spiced potato masala.",
         image_url=""),
    dict(name="Rava Uttapam", category="South Indian", cuisine="South Indian",
         price=130, veg=True, spice_level="mild", meal_type="breakfast", protein="none",
         description="Thick semolina pancake topped with onion, tomato and chilli.",
         image_url=""),
    dict(name="Idli Sambar (4 pcs)", category="South Indian", cuisine="South Indian",
         price=110, veg=True, spice_level="mild", meal_type="breakfast", protein="none",
         description="Steamed rice cakes served with sambar and coconut chutney.",
         image_url=""),
    # ---- North Indian ----
    dict(name="Paneer Butter Masala", category="Main Course", cuisine="North Indian",
         price=240, veg=True, spice_level="medium", meal_type="lunch", protein="paneer",
         description="Soft paneer cubes simmered in a creamy tomato-cashew gravy.",
         image_url=""),
    dict(name="Dal Makhani", category="Main Course", cuisine="North Indian",
         price=200, veg=True, spice_level="mild", meal_type="lunch", protein="none",
         description="Slow-cooked black lentils finished with cream and butter.",
         image_url=""),
    dict(name="Malai Kofta", category="Main Course", cuisine="North Indian",
         price=250, veg=True, spice_level="medium", meal_type="dinner", protein="paneer",
         description="Paneer-potato dumplings in a rich cashew gravy.", image_url=""),
    dict(name="Butter Naan", category="Bread", cuisine="North Indian",
         price=55, veg=True, spice_level="mild", meal_type="any", protein="none",
         description="Soft tandoor-baked leavened bread brushed with butter.",
         image_url=""),
    dict(name="Jeera Rice", category="Rice", cuisine="North Indian",
         price=130, veg=True, spice_level="mild", meal_type="lunch", protein="none",
         description="Basmati rice tempered with cumin and ghee.", image_url=""),
    dict(name="Raita", category="Side", cuisine="North Indian",
         price=70, veg=True, spice_level="mild", meal_type="any", protein="none",
         description="Cooling whisked-yogurt side with cucumber and roasted cumin.",
         image_url=""),
    # ---- Chinese (Veg) ----
    dict(name="Veg Manchurian", category="Starter", cuisine="Chinese",
         price=190, veg=True, spice_level="spicy", meal_type="dinner", protein="none",
         description="Deep-fried vegetable dumplings tossed in a tangy Indo-Chinese "
                      "sauce.", image_url=""),
    dict(name="Veg Hakka Noodles", category="Main Course", cuisine="Chinese",
         price=210, veg=True, spice_level="medium", meal_type="dinner", protein="none",
         description="Wok-tossed noodles with julienned vegetables and schezwan.",
         image_url=""),
    dict(name="Paneer Chilli", category="Starter", cuisine="Chinese",
         price=220, veg=True, spice_level="spicy", meal_type="dinner", protein="paneer",
         description="Crisp paneer cubes tossed with peppers in a spicy chilli sauce.",
         image_url=""),
    # ---- Tandoori / Sizzlers ----
    dict(name="Paneer Tikka", category="Starter", cuisine="North Indian",
         price=240, veg=True, spice_level="medium", meal_type="dinner", protein="paneer",
         description="Char-grilled marinated paneer cubes fresh off the tandoor.",
         image_url=""),
    dict(name="Paneer 65 Sizzler", category="Sizzler", cuisine="North Indian",
         price=280, veg=True, spice_level="spicy", meal_type="dinner", protein="paneer",
         description="Crispy paneer 65 served sizzling on a hot plate with veggies.",
         image_url=""),
    # ---- Pizza / Continental ----
    dict(name="Margherita Pizza", category="Main Course", cuisine="Italian",
         price=260, veg=True, spice_level="mild", meal_type="any", protein="none",
         description="Classic pizza with tomato, mozzarella and fresh basil.",
         image_url=""),
    dict(name="Veg Grilled Sandwich", category="Snack", cuisine="Continental",
         price=150, veg=True, spice_level="mild", meal_type="breakfast", protein="none",
         description="Grilled bread stuffed with spiced vegetables and cheese.",
         image_url=""),
    # ---- Beverages ----
    dict(name="Sweet Lassi", category="Beverage", cuisine="North Indian",
         price=90, veg=True, spice_level="mild", meal_type="any", protein="none",
         description="Chilled, lightly sweetened churned-yogurt drink.", image_url=""),
    dict(name="Mango Mastani", category="Beverage", cuisine="North Indian",
         price=180, veg=True, spice_level="mild", meal_type="any", protein="none",
         description="Pune-style thick mango milkshake crowned with ice cream.",
         image_url=""),
    dict(name="Masala Chaas", category="Beverage", cuisine="North Indian",
         price=60, veg=True, spice_level="mild", meal_type="any", protein="none",
         description="Spiced buttermilk with curry leaf and roasted cumin tempering.",
         image_url=""),
    # ---- Desserts ----
    dict(name="Gulab Jamun (2 pcs)", category="Dessert", cuisine="North Indian",
         price=100, veg=True, spice_level="mild", meal_type="any", protein="none",
         description="Warm milk-solid dumplings soaked in cardamom sugar syrup.",
         image_url=""),
    dict(name="Kesar Pista Kulfi", category="Dessert", cuisine="North Indian",
         price=120, veg=True, spice_level="mild", meal_type="any", protein="none",
         description="Traditional saffron-pistachio frozen milk dessert.",
         image_url=""),
]

# Demo location data for the Branches page / home preview. Fictional
# placeholder details for demo purposes only.
SAMPLE_BRANCHES = [
    dict(name="Kothrud", area_label="West Pune", is_main_branch=True, display_order=1,
         address="Near Kothrud Bus Depot, Kothrud, Pune, Maharashtra 411038",
         phone_primary="+91 98500 11221", phone_secondary="+91 98500 11222",
         hours="8:00 AM - 11:00 PM"),
    dict(name="Viman Nagar", area_label="East Pune", is_main_branch=False, display_order=2,
         address="Near Phoenix Marketcity, Viman Nagar, Pune, Maharashtra 411014",
         phone_primary="+91 98500 22331", phone_secondary="+91 98500 22332",
         hours="8:00 AM - 11:00 PM"),
    dict(name="Baner", area_label="Northwest Pune", is_main_branch=False, display_order=3,
         address="Baner Road, near Balewadi High Street, Pune, Maharashtra 411045",
         phone_primary="+91 98500 33441", phone_secondary="+91 98500 33442",
         hours="8:00 AM - 11:00 PM"),
    dict(name="Magarpatta", area_label="South Pune", is_main_branch=False, display_order=4,
         address="Amanora Chowk, Magarpatta Road, Pune, Maharashtra 411013",
         phone_primary="+91 98500 44551", phone_secondary="+91 98500 44552",
         hours="8:00 AM - 11:00 PM"),
    dict(name="Aundh", area_label="North Pune", is_main_branch=False, display_order=5,
         address="ITI Road, near DP Road, Aundh, Pune, Maharashtra 411007",
         phone_primary="+91 98500 55661", phone_secondary="+91 98500 55662",
         hours="8:00 AM - 11:00 PM"),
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

        # Sample branches (only if branches table is empty)
        if db.query(models.Branch).count() == 0:
            for item in SAMPLE_BRANCHES:
                db.add(models.Branch(**item))
            print(f"Inserted {len(SAMPLE_BRANCHES)} sample branches")

        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    seed()
    print("Seeding complete.")

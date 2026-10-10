import os
import time
import requests
import streamlit as st
from dotenv import load_dotenv

load_dotenv()
API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8000")

st.set_page_config(page_title="Smart Restaurant", page_icon="🍽️", layout="wide")

if "cart" not in st.session_state:
    st.session_state.cart = {}  # food_id -> {"food": {...}, "qty": int, "notes": str}
if "last_order_id" not in st.session_state:
    st.session_state.last_order_id = None


@st.cache_data(ttl=15)
def fetch_menu():
    r = requests.get(f"{API_BASE_URL}/menu", timeout=10)
    r.raise_for_status()
    return r.json()


def add_to_cart(food, qty, notes):
    st.session_state.cart[food["id"]] = {"food": food, "qty": qty, "notes": notes}


def cart_total():
    return sum(item["food"]["price"] * item["qty"] for item in st.session_state.cart.values())


st.title("🍽️ Smart Restaurant Ordering")

tab_menu, tab_ai, tab_cart, tab_track = st.tabs(
    ["📋 Browse Menu", "🤖 AI Recommendation", "🛒 Cart & Checkout", "📦 Track Order"]
)

# ------------------------------------------------------------------
# TAB 1: Browse Menu
# ------------------------------------------------------------------
with tab_menu:
    try:
        menu = fetch_menu()
    except Exception as e:
        st.error(f"Could not reach the API at {API_BASE_URL}. Is the backend running? ({e})")
        menu = []

    search = st.text_input("Search food", "")
    categories = sorted({f["category"] for f in menu}) if menu else []
    selected_cat = st.selectbox("Category", ["All"] + categories) if categories else "All"

    filtered = menu
    if search:
        filtered = [f for f in filtered if search.lower() in f["name"].lower()]
    if selected_cat != "All":
        filtered = [f for f in filtered if f["category"] == selected_cat]

    cols = st.columns(3)
    for i, food in enumerate(filtered):
        with cols[i % 3]:
            with st.container(border=True):
                st.subheader(food["name"])
                st.caption(f"{food['cuisine']} • {'Veg' if food['veg'] else 'Non-Veg'} • {food['spice_level'].title()} spice")
                st.write(food["description"])
                st.write(f"**₹{food['price']:.0f}**")
                qty = st.number_input("Quantity", min_value=1, max_value=20, value=1, key=f"qty_{food['id']}")
                notes = st.text_input("Special instructions", key=f"notes_{food['id']}")
                if st.button("Add to Cart", key=f"add_{food['id']}"):
                    add_to_cart(food, qty, notes)
                    st.success(f"Added {food['name']} to cart")

# ------------------------------------------------------------------
# TAB 2: AI Recommendation
# ------------------------------------------------------------------
with tab_ai:
    st.write("Answer a few questions and we'll suggest dishes from the menu for you.")

    c1, c2, c3 = st.columns(3)
    with c1:
        veg_choice = st.radio("Veg or Non-Veg?", ["Any", "Vegetarian", "Non-Vegetarian"])
        cuisine = st.text_input("Preferred cuisine (e.g. North Indian, Chinese)", "")
    with c2:
        spice = st.selectbox("Spice level", ["Any", "mild", "medium", "spicy"])
        meal_type = st.selectbox("Meal type", ["any", "breakfast", "lunch", "dinner"])
    with c3:
        budget = st.number_input("Budget (₹)", min_value=0, value=400, step=50)
        protein = st.text_input("Protein preference (paneer, chicken, none...)", "")

    allergies = st.text_input("Any allergies? (comma separated, leave blank if none)", "")

    if st.button("Get Recommendations", type="primary"):
        payload = {
            "veg": None if veg_choice == "Any" else (veg_choice == "Vegetarian"),
            "cuisine": cuisine or None,
            "spice_level": None if spice == "Any" else spice,
            "meal_type": meal_type,
            "budget": float(budget) if budget else None,
            "protein": protein or None,
            "allergies": allergies,
        }
        try:
            r = requests.post(f"{API_BASE_URL}/recommend", json=payload, timeout=15)
            r.raise_for_status()
            data = r.json()
            recs = data["recommended"]
            if not recs:
                st.warning("No dishes matched — try loosening your preferences.")
            else:
                st.success(f"Recommended for you — estimated cost ₹{data['estimated_cost']:.0f}")
                rcols = st.columns(len(recs))
                for i, food in enumerate(recs):
                    with rcols[i]:
                        with st.container(border=True):
                            st.write(f"**{food['name']}**")
                            st.caption(f"₹{food['price']:.0f}")
                            if st.button("Add", key=f"rec_add_{food['id']}"):
                                add_to_cart(food, 1, "")
                                st.success("Added to cart")
        except Exception as e:
            st.error(f"Recommendation request failed: {e}")

# ------------------------------------------------------------------
# TAB 3: Cart & Checkout
# ------------------------------------------------------------------
with tab_cart:
    if not st.session_state.cart:
        st.info("Your cart is empty. Add items from the Menu or AI Recommendation tab.")
    else:
        for food_id, item in list(st.session_state.cart.items()):
            f = item["food"]
            c1, c2, c3 = st.columns([4, 2, 1])
            c1.write(f"**{f['name']}** x {item['qty']}  — ₹{f['price'] * item['qty']:.0f}")
            c2.write(item["notes"] or "—")
            if c3.button("Remove", key=f"rm_{food_id}"):
                del st.session_state.cart[food_id]
                st.rerun()

        st.markdown(f"### Total: ₹{cart_total():.0f}")

        st.markdown("---")
        st.subheader("Your details")
        name = st.text_input("Name")
        phone = st.text_input("Phone number")
        table_or_address = st.text_input("Table No. / Delivery Address")

        if st.button("Place Order", type="primary"):
            if not name or not phone:
                st.error("Name and phone number are required.")
            else:
                items_payload = [
                    {"food_id": fid, "qty": item["qty"], "special_instructions": item["notes"]}
                    for fid, item in st.session_state.cart.items()
                ]
                payload = {
                    "name": name, "phone": phone,
                    "table_or_address": table_or_address,
                    "items": items_payload,
                }
                try:
                    r = requests.post(f"{API_BASE_URL}/order", json=payload, timeout=15)
                    r.raise_for_status()
                    order = r.json()
                    st.session_state.last_order_id = order["id"]
                    st.session_state.cart = {}
                    st.success(f"Order #{order['id']} placed! Track it in the 'Track Order' tab.")
                except Exception as e:
                    st.error(f"Could not place order: {e}")

# ------------------------------------------------------------------
# TAB 4: Track Order
# ------------------------------------------------------------------
with tab_track:
    default_id = st.session_state.last_order_id or 1
    order_id = st.number_input("Order ID", min_value=1, value=default_id, step=1)
    auto_refresh = st.checkbox("Auto-refresh every 5 seconds", value=True)

    placeholder = st.empty()

    def render_status(order_id):
        try:
            r = requests.get(f"{API_BASE_URL}/order/{order_id}", timeout=10)
            r.raise_for_status()
            order = r.json()
            stages = ["pending", "accepted", "cooking", "ready", "delivered"]
            with placeholder.container():
                st.write(f"**Order #{order['id']}** — ₹{order['amount']:.0f}")
                if order["status"] in stages:
                    idx = stages.index(order["status"])
                    st.progress((idx + 1) / len(stages))
                st.write(f"Status: **{order['status'].upper()}**")
                for it in order["items"]:
                    st.write(f"- {it['food_name']} x {it['qty']}")
        except Exception as e:
            placeholder.error(f"Could not fetch order: {e}")

    render_status(order_id)
    if auto_refresh:
        time.sleep(5)
        st.rerun()

import os
import time
import requests
import streamlit as st
import plotly.express as px
from dotenv import load_dotenv

load_dotenv()
API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8000")

st.set_page_config(page_title="Restaurant Admin", page_icon="👨‍🍳", layout="wide")

if "token" not in st.session_state:
    st.session_state.token = None


def auth_headers():
    return {"Authorization": f"Bearer {st.session_state.token}"}


# ------------------------------------------------------------------
# LOGIN
# ------------------------------------------------------------------
if not st.session_state.token:
    st.title("👨‍🍳 Restaurant Admin Login")
    username = st.text_input("Username", value="admin")
    password = st.text_input("Password", type="password")
    if st.button("Login", type="primary"):
        try:
            r = requests.post(f"{API_BASE_URL}/admin/login",
                               json={"username": username, "password": password}, timeout=10)
            r.raise_for_status()
            st.session_state.token = r.json()["access_token"]
            st.rerun()
        except Exception as e:
            st.error(f"Login failed: {e}")
    st.stop()

# ------------------------------------------------------------------
# LOGGED IN VIEW
# ------------------------------------------------------------------
st.sidebar.success("Logged in as admin")
if st.sidebar.button("Log out"):
    st.session_state.token = None
    st.rerun()

tab_orders, tab_kitchen, tab_menu, tab_analytics = st.tabs(
    ["📥 Orders", "👨‍🍳 Kitchen Queue", "🍲 Menu Management", "📊 Analytics"]
)


def get_orders(status=None):
    params = {"status": status} if status else {}
    r = requests.get(f"{API_BASE_URL}/admin/orders", headers=auth_headers(), params=params, timeout=10)
    if r.status_code == 401:
        st.session_state.token = None
        st.rerun()
    r.raise_for_status()
    return r.json()


def set_status(order_id, new_status):
    r = requests.put(f"{API_BASE_URL}/admin/orders/{order_id}/status",
                      headers=auth_headers(), json={"status": new_status}, timeout=10)
    r.raise_for_status()


# ------------------------------------------------------------------
# TAB: Orders (accept/reject pending orders)
# ------------------------------------------------------------------
with tab_orders:
    st.subheader("Today's Orders")
    try:
        orders = get_orders()
    except Exception as e:
        st.error(f"Could not load orders: {e}")
        orders = []

    for order in orders:
        with st.container(border=True):
            c1, c2, c3 = st.columns([3, 2, 2])
            with c1:
                st.write(f"**Order #{order['id']}** — ₹{order['amount']:.0f}")
                st.caption(order["table_or_address"] or "No table/address given")
                for it in order["items"]:
                    st.write(f"- {it['food_name']} x {it['qty']} ({it['special_instructions'] or 'no notes'})")
            with c2:
                st.write(f"Status: **{order['status'].upper()}**")
            with c3:
                if order["status"] == "pending":
                    if st.button("✅ Accept", key=f"acc_{order['id']}"):
                        set_status(order["id"], "accepted")
                        st.rerun()
                    if st.button("❌ Reject", key=f"rej_{order['id']}"):
                        set_status(order["id"], "rejected")
                        st.rerun()

# ------------------------------------------------------------------
# TAB: Kitchen Queue (accepted -> cooking -> ready -> delivered)
# ------------------------------------------------------------------
with tab_kitchen:
    st.subheader("Live Kitchen Queue")
    auto_refresh = st.checkbox("Auto-refresh every 5s", value=True, key="kitchen_refresh")

    try:
        active_orders = [o for o in get_orders() if o["status"] in ("accepted", "cooking", "ready")]
    except Exception as e:
        st.error(f"Could not load queue: {e}")
        active_orders = []

    next_status = {"accepted": "cooking", "cooking": "ready", "ready": "delivered"}
    for order in active_orders:
        with st.container(border=True):
            c1, c2 = st.columns([3, 1])
            with c1:
                st.write(f"**Order #{order['id']}** — {order['status'].upper()}")
                for it in order["items"]:
                    st.write(f"- {it['food_name']} x {it['qty']}")
            with c2:
                nxt = next_status.get(order["status"])
                if nxt and st.button(f"Mark {nxt}", key=f"kit_{order['id']}"):
                    set_status(order["id"], nxt)
                    st.rerun()

    if auto_refresh:
        time.sleep(5)
        st.rerun()

# ------------------------------------------------------------------
# TAB: Menu Management
# ------------------------------------------------------------------
with tab_menu:
    st.subheader("Manage Menu")
    try:
        r = requests.get(f"{API_BASE_URL}/admin/menu", headers=auth_headers(), timeout=10)
        r.raise_for_status()
        full_menu = r.json()
    except Exception as e:
        st.error(f"Could not load menu: {e}")
        full_menu = []

    for food in full_menu:
        c1, c2, c3 = st.columns([3, 1, 1])
        c1.write(f"**{food['name']}** — ₹{food['price']:.0f} ({food['cuisine']})")
        c2.write("In stock" if food["in_stock"] else "Out of stock")
        if c3.button("Toggle stock", key=f"stock_{food['id']}"):
            requests.put(
                f"{API_BASE_URL}/admin/menu/{food['id']}/stock",
                headers=auth_headers(),
                params={"in_stock": not food["in_stock"]},
                timeout=10,
            )
            st.rerun()

    st.markdown("---")
    st.write("### Add a new dish")
    with st.form("add_food"):
        name = st.text_input("Name")
        category = st.text_input("Category")
        cuisine = st.text_input("Cuisine")
        price = st.number_input("Price (₹)", min_value=0.0, step=10.0)
        veg = st.checkbox("Vegetarian", value=True)
        spice_level = st.selectbox("Spice level", ["mild", "medium", "spicy"])
        meal_type = st.selectbox("Meal type", ["any", "breakfast", "lunch", "dinner"])
        protein = st.text_input("Protein (e.g. paneer, chicken, none)", "none")
        description = st.text_area("Description")
        submitted = st.form_submit_button("Add Dish")
        if submitted:
            payload = dict(name=name, category=category, cuisine=cuisine, price=price,
                           veg=veg, spice_level=spice_level, meal_type=meal_type,
                           protein=protein, description=description, image_url="", in_stock=True)
            try:
                r = requests.post(f"{API_BASE_URL}/admin/menu", headers=auth_headers(), json=payload, timeout=10)
                r.raise_for_status()
                st.success(f"Added {name} to the menu")
                st.rerun()
            except Exception as e:
                st.error(f"Could not add dish: {e}")

# ------------------------------------------------------------------
# TAB: Analytics
# ------------------------------------------------------------------
with tab_analytics:
    st.subheader("Today's Analytics")
    try:
        r = requests.get(f"{API_BASE_URL}/admin/dashboard", headers=auth_headers(), timeout=10)
        r.raise_for_status()
        stats = r.json()

        c1, c2, c3, c4 = st.columns(4)
        c1.metric("Today's Sales", f"₹{stats['today_sales']:.0f}")
        c2.metric("Orders Today", stats["total_orders_today"])
        c3.metric("Pending Orders", stats["pending_orders"])
        c4.metric("Cancelled Orders", stats["cancelled_orders"])
        if stats["most_ordered_food"]:
            st.write(f"🔥 Most ordered today: **{stats['most_ordered_food']}**")

        orders = get_orders()
        if orders:
            fig = px.pie(names=[o["status"] for o in orders], title="Order Status Breakdown")
            st.plotly_chart(fig, use_container_width=True)
    except Exception as e:
        st.error(f"Could not load analytics: {e}")

import os
import json
from typing import List
from sqlalchemy.orm import Session
from . import models, schemas

RECOMMENDER_MODE = os.getenv("RECOMMENDER_MODE", "rule_based")


def _score_food(food: models.Food, prefs: schemas.RecommendRequest) -> int:
    """Higher score = better match. Purely additive rule-based scoring."""
    score = 0

    if prefs.veg is not None:
        if food.veg == prefs.veg:
            score += 3
        else:
            return -1  # hard filter: never suggest non-veg to a veg customer or vice versa

    if prefs.cuisine and prefs.cuisine.lower() in food.cuisine.lower():
        score += 2

    if prefs.spice_level and prefs.spice_level.lower() == food.spice_level.lower():
        score += 2

    if prefs.meal_type and food.meal_type.lower() in (prefs.meal_type.lower(), "any"):
        score += 1

    if prefs.protein and prefs.protein.lower() in food.protein.lower():
        score += 2

    if prefs.allergies:
        allergens = [a.strip().lower() for a in prefs.allergies.split(",") if a.strip()]
        for allergen in allergens:
            if allergen in food.description.lower() or allergen in food.name.lower():
                return -1  # hard filter out allergen matches

    return score


def rule_based_recommend(db: Session, prefs: schemas.RecommendRequest, top_n: int = 4) -> List[models.Food]:
    menu = db.query(models.Food).filter(models.Food.in_stock == True).all()  # noqa: E712
    scored = [(f, _score_food(f, prefs)) for f in menu]
    scored = [(f, s) for f, s in scored if s >= 0]
    scored.sort(key=lambda x: x[1], reverse=True)

    picks: List[models.Food] = []
    running_total = 0.0
    budget = prefs.budget if prefs.budget else float("inf")

    for food, _ in scored:
        if len(picks) >= top_n:
            break
        if running_total + food.price <= budget or not picks:
            picks.append(food)
            running_total += food.price

    return picks


def _llm_recommend_gemini(menu_text: str, prefs_text: str) -> str:
    import requests
    api_key = os.getenv("GEMINI_API_KEY", "")
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-1.5-flash:generateContent?key={api_key}"
    )
    prompt = (
        "You are a restaurant recommendation assistant. Recommend dishes ONLY "
        f"from this menu:\n{menu_text}\n\nCustomer preferences:\n{prefs_text}\n\n"
        "Respond ONLY with a JSON array of dish names from the menu, nothing else."
    )
    resp = requests.post(url, json={"contents": [{"parts": [{"text": prompt}]}]}, timeout=20)
    resp.raise_for_status()
    data = resp.json()
    return data["candidates"][0]["content"]["parts"][0]["text"]


def get_recommendations(db: Session, prefs: schemas.RecommendRequest, top_n: int = 4):
    """
    Returns (list[models.Food], estimated_cost).
    Uses rule-based filtering by default (free, no API key needed).
    If RECOMMENDER_MODE=gemini and GEMINI_API_KEY is set, tries the LLM first
    and falls back to rule-based on any failure.
    """
    if RECOMMENDER_MODE == "gemini" and os.getenv("GEMINI_API_KEY"):
        try:
            menu = db.query(models.Food).filter(models.Food.in_stock == True).all()  # noqa: E712
            menu_text = "\n".join(
                f"- {f.name} ({f.cuisine}, {'veg' if f.veg else 'non-veg'}, "
                f"spice:{f.spice_level}, protein:{f.protein}, ₹{f.price})"
                for f in menu
            )
            prefs_text = json.dumps(prefs.model_dump())
            raw = _llm_recommend_gemini(menu_text, prefs_text)
            names = json.loads(raw[raw.find("["):raw.rfind("]") + 1])
            picks = [f for f in menu if f.name in names]
            if picks:
                cost = sum(f.price for f in picks)
                return picks, cost
        except Exception:
            pass  # fall through to rule-based

    picks = rule_based_recommend(db, prefs, top_n=top_n)
    cost = sum(f.price for f in picks)
    return picks, cost

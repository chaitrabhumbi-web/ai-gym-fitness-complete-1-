"""
Module 3: AI Dietician & Calorie Coach
- Personalized diet plans based on BMI, goals, preferences
- Meal nutritional analysis
- Calorie / macro lookup
- Grocery list generation
- NLP chatbot diet Q&A
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from utils.gemini_client import gemini_json, gemini_chat

router = APIRouter()


# ── Helpers ───────────────────────────────────────────────────────────────────

def calc_bmr(age, gender, weight_kg, height_cm):
    if gender.lower() in ["male", "m"]:
        return 10 * weight_kg + 6.25 * height_cm - 5 * age + 5
    return 10 * weight_kg + 6.25 * height_cm - 5 * age - 161

def calc_tdee(age, gender, weight_kg, height_cm, activity_level):
    bmr = calc_bmr(age, gender, weight_kg, height_cm)
    multipliers = {
        "sedentary": 1.2, "lightly_active": 1.375,
        "moderately_active": 1.55, "very_active": 1.725, "super_active": 1.9
    }
    return round(bmr * multipliers.get(activity_level, 1.55))


# ── Models ────────────────────────────────────────────────────────────────────

class DietPlanRequest(BaseModel):
    age: int
    gender: str
    weight_kg: float
    height_cm: float
    activity_level: str
    goal: str                       # weight_loss / muscle_gain / maintenance / clean_eating
    dietary_preference: str         # vegetarian / vegan / non-vegetarian / keto / paleo
    allergies: Optional[str] = "none"
    meals_per_day: int = 3
    cuisine_preference: Optional[str] = "Indian"
    medical_conditions: Optional[str] = "none"


class MealAnalysisRequest(BaseModel):
    meal_name: str
    ingredients: List[str]
    portion_description: str        # e.g. "1 bowl", "200g", "1 plate"
    meal_time: str                  # breakfast / lunch / dinner / snack


class CalorieLookupRequest(BaseModel):
    food_item: str
    quantity: str


class GroceryListRequest(BaseModel):
    dietary_preference: str
    goal: str
    weekly_meals_description: str
    servings: int = 1
    budget_inr: Optional[int] = 2000


class DietChatRequest(BaseModel):
    user_message: str
    conversation_history: Optional[List[dict]] = []
    user_profile: Optional[dict] = {}


class MacroCalculatorRequest(BaseModel):
    age: int
    gender: str
    weight_kg: float
    height_cm: float
    activity_level: str
    goal: str
    body_fat_percent: Optional[float] = None


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/generate-diet-plan")
async def generate_diet_plan(req: DietPlanRequest):
    """Generate a full 7-day personalized diet plan."""
    bmi = req.weight_kg / ((req.height_cm / 100) ** 2)
    tdee = calc_tdee(req.age, req.gender, req.weight_kg, req.height_cm, req.activity_level)
    cal_map = {"weight_loss": tdee - 500, "muscle_gain": tdee + 300, "maintenance": tdee, "clean_eating": tdee}
    target_cal = cal_map.get(req.goal, tdee)
    protein_g = round(req.weight_kg * (2.0 if req.goal == "muscle_gain" else 1.6))
    fat_g = round(target_cal * 0.25 / 9)
    carb_g = round((target_cal - protein_g * 4 - fat_g * 9) / 4)

    prompt = f"""
You are a certified nutritionist. Create a practical, delicious 7-day diet plan for:

PROFILE:
- Age: {req.age} | Gender: {req.gender}
- Weight: {req.weight_kg}kg | Height: {req.height_cm}cm | BMI: {bmi:.1f}
- Activity: {req.activity_level} | Goal: {req.goal}
- Diet Type: {req.dietary_preference}
- Cuisine: {req.cuisine_preference}
- Allergies: {req.allergies}
- Meals/Day: {req.meals_per_day}
- Medical: {req.medical_conditions}

TARGETS: {target_cal} kcal | Protein: {protein_g}g | Carbs: {carb_g}g | Fats: {fat_g}g

Return JSON:
{{
  "plan_summary": {{
    "daily_calories": {target_cal},
    "protein_g": {protein_g},
    "carbs_g": {carb_g},
    "fats_g": {fat_g},
    "fiber_g": 35,
    "water_liters": 3.0,
    "key_nutrition_principles": ["Principle 1", "Principle 2"]
  }},
  "weekly_plan": [
    {{
      "day": 1,
      "day_label": "Day 1 - Monday",
      "total_calories": 0,
      "meals": [
        {{
          "meal_type": "Breakfast",
          "time": "7:30 AM",
          "name": "Meal name",
          "ingredients_with_quantity": ["100g oats", "200ml milk"],
          "calories": 0,
          "protein_g": 0,
          "carbs_g": 0,
          "fats_g": 0,
          "prep_time_minutes": 10,
          "quick_recipe": "2-sentence recipe"
        }}
      ]
    }}
  ],
  "foods_to_prioritize": ["food 1", "food 2", "food 3"],
  "foods_to_limit": ["food 1", "food 2"],
  "meal_prep_tips": ["Tip 1", "Tip 2"],
  "supplement_suggestions": ["Optional supplement 1"],
  "cheat_meal_guidance": "How to handle cheat meals"
}}
Include all 7 days with {req.meals_per_day} meals each. Use {req.cuisine_preference} cuisine.
"""
    try:
        data = gemini_json(prompt)
        return {
            "success": True,
            "bmi": round(bmi, 1),
            "tdee": tdee,
            "target_calories": target_cal,
            "macros": {"protein_g": protein_g, "carbs_g": carb_g, "fats_g": fat_g},
            "diet_plan": data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/analyze-meal")
async def analyze_meal(req: MealAnalysisRequest):
    """Analyze nutritional content of a described meal."""
    ingredients_str = "\n".join([f"- {i}" for i in req.ingredients])

    prompt = f"""
Nutritional analysis for:
Meal: {req.meal_name}
Meal Time: {req.meal_time}
Portion: {req.portion_description}
Ingredients:
{ingredients_str}

Return detailed analysis in JSON:
{{
  "meal_name": "{req.meal_name}",
  "portion": "{req.portion_description}",
  "nutrition": {{
    "calories": 0,
    "protein_g": 0,
    "carbohydrates_g": 0,
    "fats_g": 0,
    "fiber_g": 0,
    "sugar_g": 0,
    "sodium_mg": 0,
    "cholesterol_mg": 0
  }},
  "vitamins_minerals": {{
    "vitamin_c_mg": 0,
    "calcium_mg": 0,
    "iron_mg": 0,
    "potassium_mg": 0,
    "vitamin_d_iu": 0
  }},
  "health_score": 0,
  "health_rating": "Excellent / Good / Moderate / Poor",
  "meal_type_suitability": {{
    "good_for_pre_workout": true,
    "good_for_post_workout": true,
    "good_for_weight_loss": true,
    "good_for_muscle_gain": true
  }},
  "positives": ["What makes this healthy"],
  "concerns": ["Any nutritional concerns"],
  "improvement_suggestions": ["How to make it healthier"],
  "healthier_swaps": [
    {{"original": "ingredient", "swap": "healthier alternative", "benefit": "why"}}
  ]
}}
health_score is 0-100.
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "analysis": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/calorie-lookup")
async def calorie_lookup(req: CalorieLookupRequest):
    """Look up calories and nutrition for any food."""
    prompt = f"""
Accurate nutritional data for: {req.food_item}, Quantity: {req.quantity}

Return JSON:
{{
  "food_item": "{req.food_item}",
  "quantity": "{req.quantity}",
  "calories": 0,
  "macros": {{
    "protein_g": 0,
    "carbohydrates_g": 0,
    "fats_g": 0,
    "fiber_g": 0,
    "sugar_g": 0
  }},
  "key_micronutrients": ["Vitamin C: Xmg", "Iron: Xmg"],
  "glycemic_index": "Low / Medium / High",
  "is_processed": false,
  "health_rating": "Excellent / Good / Moderate / Poor",
  "good_for_goals": ["weight_loss", "muscle_gain"],
  "best_time_to_eat": "Pre-workout / Post-workout / Any time / Morning",
  "interesting_fact": "One useful nutrition fact about this food",
  "similar_foods": ["Similar food 1 with its calories"]
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "nutrition": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate-grocery-list")
async def generate_grocery_list(req: GroceryListRequest):
    """Generate a structured weekly grocery list."""
    prompt = f"""
Generate a practical weekly grocery list for:
- Diet Type: {req.dietary_preference}
- Goal: {req.goal}
- Meal Description: {req.weekly_meals_description}
- Servings: {req.servings} person(s)
- Weekly Budget: ₹{req.budget_inr}

Return JSON:
{{
  "grocery_summary": "Overview of the list",
  "estimated_total_cost_inr": 0,
  "budget_verdict": "Within budget / X% over budget",
  "categories": {{
    "vegetables_fruits": [
      {{"item": "Spinach", "quantity": "500g", "estimated_cost_inr": 30, "why": "Iron, vitamins"}}
    ],
    "proteins": [
      {{"item": "Chicken breast", "quantity": "1kg", "estimated_cost_inr": 280, "why": "Lean protein"}}
    ],
    "grains_legumes": [
      {{"item": "Brown rice", "quantity": "1kg", "estimated_cost_inr": 90, "why": "Complex carbs"}}
    ],
    "dairy_alternatives": [
      {{"item": "Paneer", "quantity": "200g", "estimated_cost_inr": 80, "why": "Protein, calcium"}}
    ],
    "healthy_fats": [
      {{"item": "Almonds", "quantity": "100g", "estimated_cost_inr": 120, "why": "Healthy fats, vitamin E"}}
    ],
    "condiments_spices": [
      {{"item": "Turmeric", "quantity": "50g", "estimated_cost_inr": 20, "why": "Anti-inflammatory"}}
    ]
  }},
  "meal_prep_plan": ["Prep tip 1", "Prep tip 2", "Prep tip 3"],
  "shopping_tips": ["Tip 1: Buy X fresh", "Tip 2"],
  "budget_saving_tips": ["How to reduce cost without compromising nutrition"]
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "grocery_list": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/chat")
async def diet_chat(req: DietChatRequest):
    """NLP chatbot for diet and nutrition questions."""
    system = """You are NutriBot, an expert AI dietician and nutritionist.
You provide personalized, evidence-based nutrition advice.
Keep responses concise, practical, and friendly.
Always consider the user's health and safety.
If asked about medical conditions, recommend consulting a doctor.
Use simple language and be encouraging."""

    profile_context = ""
    if req.user_profile:
        p = req.user_profile
        profile_context = f"[User: {p.get('dietary_preference','')}, Goal: {p.get('goal','')}, BMI: {p.get('bmi','')}]"

    message = req.user_message + (f"\n{profile_context}" if profile_context and not req.conversation_history else "")

    try:
        response = gemini_chat(
            history=req.conversation_history,
            user_message=message,
            system_instruction=system
        )
        return {"success": True, "response": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/calculate-macros")
async def calculate_macros(req: MacroCalculatorRequest):
    """Calculate personalized macro targets."""
    tdee = calc_tdee(req.age, req.gender, req.weight_kg, req.height_cm, req.activity_level)
    bmi = req.weight_kg / ((req.height_cm / 100) ** 2)

    prompt = f"""
Calculate precise macro targets for:
- Age: {req.age} | Gender: {req.gender}
- Weight: {req.weight_kg}kg | Height: {req.height_cm}cm | BMI: {bmi:.1f}
- Activity: {req.activity_level} | Goal: {req.goal}
- Body Fat: {req.body_fat_percent or 'unknown'}%
- TDEE: {tdee} kcal

Return JSON:
{{
  "tdee": {tdee},
  "target_calories": 0,
  "calorie_rationale": "Why this calorie target",
  "macros": {{
    "protein_g": 0,
    "protein_calories": 0,
    "protein_percent": 0,
    "carbs_g": 0,
    "carbs_calories": 0,
    "carbs_percent": 0,
    "fats_g": 0,
    "fats_calories": 0,
    "fats_percent": 0
  }},
  "fiber_g": 0,
  "water_liters": 0,
  "meal_distribution": [
    {{"meal": "Breakfast", "calories_percent": 25, "calories": 0}}
  ],
  "macro_timing": {{
    "pre_workout": "What to eat 1-2 hours before",
    "post_workout": "What to eat within 30-60 min after",
    "before_bed": "Optional before-bed nutrition"
  }},
  "weekly_adjustment_tip": "When and how to adjust macros"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "bmi": round(bmi, 1), "macro_plan": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

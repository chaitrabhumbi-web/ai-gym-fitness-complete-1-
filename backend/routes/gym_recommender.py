"""
Module 2: Gym Recommender & Planner
- Suggest gyms based on goals, location, budget
- Recommend workout programs and fitness challenges
- Build custom fitness challenge plans
- Match user to training style
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from utils.gemini_client import gemini_json

router = APIRouter()


# ── Models ────────────────────────────────────────────────────────────────────

class GymRecommendationRequest(BaseModel):
    city: str
    area_or_locality: Optional[str] = ""
    fitness_goals: List[str]
    budget_inr_per_month: int
    preferred_gym_type: str     # commercial / boutique / crossfit / yoga / home_gym
    amenities_needed: Optional[List[str]] = []
    distance_preference_km: Optional[int] = 5
    schedule: str               # morning / afternoon / evening / flexible


class ProgramRecommendationRequest(BaseModel):
    fitness_level: str
    primary_goal: str
    available_days_per_week: int
    program_duration_weeks: int
    equipment_access: str       # none / minimal / full_gym
    time_per_session_minutes: int
    training_history: Optional[str] = "none"
    specific_interests: Optional[str] = ""


class FitnessChallengeRequest(BaseModel):
    challenge_type: str         # strength / endurance / weight_loss / flexibility / 30_day
    fitness_level: str
    duration_days: int
    goal: str
    available_equipment: str


class TrainingStyleRequest(BaseModel):
    personality: str            # competitive / social / solo / data_driven / adventurous
    time_available_minutes: int
    fitness_goal: str
    enjoys: List[str]           # e.g. ["music", "outdoors", "lifting heavy"]
    dislikes: List[str]         # e.g. ["running", "group classes"]


class NearbyGymSearchRequest(BaseModel):
    location: str               # city + area
    gym_type: Optional[str] = "any"
    budget_range: str           # budget / mid-range / premium
    special_requirements: Optional[str] = "none"


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/recommend-gyms")
async def recommend_gyms(req: GymRecommendationRequest):
    """AI-powered gym recommendations based on location, goals, and budget."""
    goals_str = ", ".join(req.fitness_goals)
    amenities_str = ", ".join(req.amenities_needed) if req.amenities_needed else "standard"

    prompt = f"""
You are a fitness consultant helping someone find the perfect gym.

USER REQUIREMENTS:
- Location: {req.city}, {req.area_or_locality}
- Fitness Goals: {goals_str}
- Budget: ₹{req.budget_inr_per_month:,}/month
- Preferred Gym Type: {req.preferred_gym_type}
- Required Amenities: {amenities_str}
- Max Travel Distance: {req.distance_preference_km} km
- Preferred Timing: {req.schedule}

Provide comprehensive gym recommendations in JSON:
{{
  "recommendation_summary": "Why these gyms match their profile",
  "gym_recommendations": [
    {{
      "rank": 1,
      "gym_name": "Specific realistic gym name for {req.city}",
      "gym_type": "Type of gym",
      "estimated_monthly_fee_inr": 0,
      "likely_location": "Area/locality in {req.city}",
      "best_for": "What goals this gym excels at",
      "key_features": ["feature 1", "feature 2", "feature 3"],
      "pros": ["pro 1", "pro 2"],
      "cons": ["con 1"],
      "ideal_for_schedule": true,
      "match_score_percent": 95,
      "tips_for_this_gym": "How to make the most of this gym"
    }}
  ],
  "what_to_look_for_on_visit": ["checklist item 1", "checklist item 2", "checklist item 3"],
  "negotiation_tips": ["How to negotiate membership fees"],
  "red_flags_to_avoid": ["red flag 1", "red flag 2"],
  "home_gym_alternative": {{
    "recommended_if": "When a home gym might be better",
    "starter_equipment": ["equipment 1", "equipment 2"],
    "estimated_cost_inr": 0
  }}
}}
Provide exactly 3 gym recommendations.
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "location": f"{req.city}, {req.area_or_locality}", "recommendations": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/recommend-program")
async def recommend_program(req: ProgramRecommendationRequest):
    """Recommend the best training program for a user's profile."""
    prompt = f"""
You are an expert strength and conditioning coach. Recommend the best training program for:

PROFILE:
- Fitness Level: {req.fitness_level}
- Primary Goal: {req.primary_goal}
- Days Available: {req.available_days_per_week} days/week
- Program Duration: {req.program_duration_weeks} weeks
- Equipment: {req.equipment_access}
- Time Per Session: {req.time_per_session_minutes} minutes
- Training History: {req.training_history}
- Interests: {req.specific_interests}

Recommend programs in JSON:
{{
  "top_recommendation": {{
    "program_name": "Official or descriptive program name",
    "creator": "Who created it or 'Custom AI Program'",
    "philosophy": "Core training philosophy in 1 sentence",
    "why_perfect_for_you": "Personalized reason this suits them",
    "structure": "How the week is organized",
    "weekly_breakdown": [
      {{"day": "Day 1", "focus": "What to train", "sample_exercises": ["exercise 1", "exercise 2"]}}
    ],
    "progression_model": "How weight/volume increases over time",
    "expected_results_by_week": {{
      "week_4": "What to expect at week 4",
      "week_8": "What to expect at week 8",
      "week_12": "What to expect at week 12"
    }},
    "difficulty": "1-10",
    "time_commitment_hours_per_week": 0
  }},
  "alternative_programs": [
    {{
      "name": "Alternative 1",
      "best_for": "Who this suits",
      "key_difference": "How it differs from top pick"
    }},
    {{
      "name": "Alternative 2",
      "best_for": "Who this suits",
      "key_difference": "How it differs from top pick"
    }}
  ],
  "program_start_checklist": ["action 1", "action 2", "action 3"],
  "common_mistakes_on_this_program": ["mistake 1", "mistake 2"],
  "nutrition_note": "Key nutrition advice to pair with this program"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "program": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/fitness-challenge")
async def create_fitness_challenge(req: FitnessChallengeRequest):
    """Generate a structured fitness challenge plan."""
    prompt = f"""
Create a detailed {req.duration_days}-day fitness challenge:

CHALLENGE SPECS:
- Type: {req.challenge_type}
- Fitness Level: {req.fitness_level}
- Duration: {req.duration_days} days
- Goal: {req.goal}
- Equipment Available: {req.available_equipment}

Generate the full challenge in JSON:
{{
  "challenge_name": "Creative, motivating challenge name",
  "tagline": "Short motivating tagline",
  "challenge_overview": "What this challenge achieves",
  "rules": ["Rule 1", "Rule 2", "Rule 3"],
  "phases": [
    {{
      "phase_number": 1,
      "phase_name": "Foundation / Build / Peak",
      "days": "Days 1-10",
      "focus": "What this phase targets",
      "daily_tasks": [
        {{
          "day": 1,
          "workout": "Specific workout description",
          "duration_minutes": 20,
          "intensity": "Low / Medium / High",
          "bonus_task": "Optional extra challenge"
        }}
      ]
    }}
  ],
  "progress_milestones": [
    {{"day": 7, "milestone": "Week 1 complete!", "reward": "Non-food reward suggestion"}},
    {{"day": 14, "milestone": "Halfway!", "reward": "Reward"}},
    {{"day": 30, "milestone": "Challenge Complete!", "reward": "Big reward"}}
  ],
  "tracking_metrics": ["Metric to track daily 1", "Metric 2"],
  "success_tips": ["Tip 1", "Tip 2", "Tip 3"],
  "what_you_will_gain": ["Benefit 1", "Benefit 2", "Benefit 3"]
}}
Make daily_tasks for at least the first 7 days under the first phase.
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "challenge": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/match-training-style")
async def match_training_style(req: TrainingStyleRequest):
    """Match user personality and preferences to ideal training styles."""
    enjoys_str = ", ".join(req.enjoys)
    dislikes_str = ", ".join(req.dislikes)

    prompt = f"""
You are a fitness lifestyle consultant. Match this person to their perfect training style:

PERSONALITY PROFILE:
- Personality Type: {req.personality}
- Available Time: {req.time_available_minutes} minutes/session
- Fitness Goal: {req.fitness_goal}
- Enjoys: {enjoys_str}
- Dislikes: {dislikes_str}

Return JSON:
{{
  "primary_style_match": {{
    "style_name": "e.g. Powerlifting / HIIT / Calisthenics / Functional Fitness",
    "match_percentage": 95,
    "why_perfect": "Personalized explanation",
    "personality_alignment": "How it matches their personality",
    "typical_session": "What a session looks like"
  }},
  "secondary_styles": [
    {{
      "style_name": "Second best match",
      "match_percentage": 80,
      "best_used_for": "When to use this style"
    }}
  ],
  "styles_to_avoid": [
    {{
      "style": "Style that doesn't fit",
      "reason": "Why it would not work for them"
    }}
  ],
  "ideal_training_environment": "Home / Commercial gym / Outdoor / Boutique studio",
  "recommended_schedule": {{
    "sessions_per_week": 0,
    "session_structure": "How to split the week",
    "best_time_of_day": "Morning / Evening / Flexible"
  }},
  "gear_recommendations": ["Gear item 1", "Gear item 2"],
  "community_suggestions": ["Community or platform to join"],
  "first_step": "The single first action to take today"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "style_match": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/search-gyms")
async def search_gyms(req: NearbyGymSearchRequest):
    """Search for gyms in a specific location with filters."""
    prompt = f"""
A fitness seeker is looking for gyms in: {req.location}
Gym type preference: {req.gym_type}
Budget category: {req.budget_range}
Special requirements: {req.special_requirements}

Provide realistic, location-specific gym search results in JSON:
{{
  "search_location": "{req.location}",
  "results_summary": "Overview of the gym scene in this area",
  "gyms": [
    {{
      "name": "Realistic gym name for this area",
      "type": "Gym type",
      "area": "Specific locality",
      "estimated_monthly_fee_inr": 0,
      "rating": "4.2/5",
      "facilities": ["facility 1", "facility 2"],
      "operating_hours": "6 AM - 10 PM",
      "best_suited_for": "Who should join",
      "contact_tip": "How to find / contact them",
      "visit_recommendation": "When is the best time to visit for a trial"
    }}
  ],
  "area_overview": "What the fitness scene is like in this location",
  "tips_for_this_city": ["City-specific gym tip 1", "City-specific tip 2"],
  "questions_to_ask_during_trial": ["Question 1", "Question 2", "Question 3"]
}}
List 4 gyms with realistic names for that specific location in India.
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "results": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

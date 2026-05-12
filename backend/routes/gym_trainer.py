"""
Module 1: AI Gym Trainer
- Generate personalized workout plans
- Exercise form analysis via user-described input
- Rep / set feedback and logging
- Exercise library
- Performance scoring
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from utils.gemini_client import gemini_json

router = APIRouter()


# ── Models ────────────────────────────────────────────────────────────────────

class WorkoutPlanRequest(BaseModel):
    age: int
    gender: str
    weight_kg: float
    height_cm: float
    fitness_level: str          # beginner / intermediate / advanced
    goal: str                   # weight_loss / muscle_gain / endurance / flexibility / athletic
    days_per_week: int
    available_equipment: str    # none / dumbbells / barbell / full_gym / resistance_bands
    health_conditions: Optional[str] = "none"
    preferred_workout_style: Optional[str] = "any"


class FormAnalysisRequest(BaseModel):
    exercise_name: str
    body_part_focus: str        # e.g. "chest", "legs", "back"
    sets_done: int
    reps_done: int
    weight_used_kg: Optional[float] = 0
    user_description: str       # How the movement felt, any discomfort, difficulty


class ExerciseFeedbackRequest(BaseModel):
    exercise_name: str
    rep_count: int
    set_number: int
    weight_kg: Optional[float] = 0
    rpe: int                    # Rate of Perceived Exertion 1-10
    notes: Optional[str] = ""


class WorkoutLogRequest(BaseModel):
    exercises: List[dict]       # [{name, sets, reps, weight_kg}]
    total_duration_minutes: int
    overall_rpe: int
    notes: Optional[str] = ""


class PerformanceScoreRequest(BaseModel):
    exercise_name: str
    target_reps: int
    actual_reps: int
    target_weight_kg: float
    actual_weight_kg: float
    form_rating: int            # 1-10 self-rated
    consistency_days: int       # days trained this week


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/generate-workout-plan")
async def generate_workout_plan(req: WorkoutPlanRequest):
    """Generate a full personalized weekly workout plan."""
    bmi = req.weight_kg / ((req.height_cm / 100) ** 2)
    bmi_cat = (
        "Underweight" if bmi < 18.5 else
        "Normal" if bmi < 25 else
        "Overweight" if bmi < 30 else "Obese"
    )

    prompt = f"""
You are an expert certified personal trainer. Create a complete, safe, and effective
{req.days_per_week}-day weekly workout plan for this person:

PROFILE:
- Age: {req.age} | Gender: {req.gender}
- Weight: {req.weight_kg}kg | Height: {req.height_cm}cm | BMI: {bmi:.1f} ({bmi_cat})
- Fitness Level: {req.fitness_level}
- Primary Goal: {req.goal}
- Available Equipment: {req.available_equipment}
- Training Days/Week: {req.days_per_week}
- Preferred Style: {req.preferred_workout_style}
- Health Conditions: {req.health_conditions}

Return a detailed plan in this exact JSON format:
{{
  "plan_name": "Name of the plan",
  "overview": "Brief 2-sentence summary of the plan and why it suits this person",
  "weekly_schedule": [
    {{
      "day_number": 1,
      "day_label": "Day 1 - Monday",
      "focus": "e.g. Push - Chest, Shoulders, Triceps",
      "is_rest_day": false,
      "estimated_duration_minutes": 50,
      "estimated_calories_burned": 320,
      "warmup": "5-minute warmup description",
      "exercises": [
        {{
          "name": "Exercise name",
          "sets": 3,
          "reps": "10-12",
          "rest_seconds": 60,
          "weight_suggestion": "Bodyweight / 40% of 1RM / Light",
          "muscles_targeted": ["primary muscle", "secondary muscle"],
          "execution_cues": ["Cue 1", "Cue 2", "Cue 3"],
          "common_mistakes": ["Mistake 1", "Mistake 2"],
          "progression": "How to progress next week"
        }}
      ],
      "cooldown": "5-minute cooldown/stretch description"
    }}
  ],
  "general_tips": ["Tip 1", "Tip 2", "Tip 3"],
  "progression_plan": "How intensity/volume increases over 4 weeks",
  "estimated_results": "What to expect in 4-8 weeks"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "bmi": round(bmi, 1), "bmi_category": bmi_cat, "plan": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/analyze-form")
async def analyze_form(req: FormAnalysisRequest):
    """Analyze exercise form based on user description and provide corrections."""
    prompt = f"""
You are an expert biomechanics coach and personal trainer.

A user performed: {req.exercise_name} (focusing on {req.body_part_focus})
- Sets completed: {req.sets_done}
- Reps completed: {req.reps_done}
- Weight used: {req.weight_used_kg}kg
- Their experience: "{req.user_description}"

Analyze their form and provide detailed feedback in this JSON:
{{
  "exercise": "{req.exercise_name}",
  "form_score": 0,
  "form_grade": "A / B / C / D",
  "overall_assessment": "2-sentence overall assessment",
  "issues_detected": [
    {{
      "issue": "Specific issue name",
      "body_part": "Which body part is affected",
      "severity": "Minor / Moderate / Major",
      "description": "What the issue is",
      "fix": "Exact cue to fix it immediately"
    }}
  ],
  "positive_points": ["What they are doing correctly"],
  "step_by_step_correction": [
    {{
      "step": 1,
      "instruction": "Specific corrective action",
      "why": "Why this matters"
    }}
  ],
  "safety_flags": ["Any injury risk warnings"],
  "next_set_focus": "Single most important thing to focus on in the next set",
  "encouragement": "Motivating personal message"
}}
The form_score should be 0-100 based on their description.
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "analysis": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/set-feedback")
async def set_feedback(req: ExerciseFeedbackRequest):
    """Get instant feedback after completing a set."""
    prompt = f"""
You are a personal trainer giving instant feedback after a set.

Exercise: {req.exercise_name}
Set #{req.set_number}: {req.rep_count} reps @ {req.weight_kg}kg
RPE (effort level): {req.rpe}/10
Notes from user: "{req.notes}"

Give real-time feedback in JSON:
{{
  "set_quality": "Excellent / Good / Moderate / Poor",
  "rep_quality_comment": "Comment on the rep count vs effort",
  "feedback": "Main feedback message (2-3 sentences)",
  "adjustment_for_next_set": {{
    "weight_change": "Keep same / Add 2.5kg / Drop 5kg",
    "rep_target": "Target for next set",
    "rest_recommendation_seconds": 90,
    "technique_cue": "One key cue for next set"
  }},
  "motivation": "Short motivating line"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "feedback": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/log-workout")
async def log_workout(req: WorkoutLogRequest):
    """Log a completed workout session and get AI insights."""
    exercises_str = "\n".join([
        f"- {e.get('name')}: {e.get('sets')} sets x {e.get('reps')} reps @ {e.get('weight_kg', 0)}kg"
        for e in req.exercises
    ])

    prompt = f"""
A user completed this workout session:

EXERCISES:
{exercises_str}

Session details:
- Duration: {req.total_duration_minutes} minutes
- Overall effort (RPE): {req.overall_rpe}/10
- Notes: {req.notes}

Provide session analysis in JSON:
{{
  "session_rating": "Excellent / Good / Moderate / Light",
  "total_volume_kg": "sum of sets x reps x weight for all exercises",
  "estimated_calories_burned": 0,
  "muscle_groups_worked": ["list of muscle groups"],
  "session_insights": ["insight 1", "insight 2", "insight 3"],
  "recovery_recommendation": {{
    "rest_hours_before_next_session": 0,
    "muscle_groups_to_avoid_next": ["muscles"],
    "suggested_next_session": "What to train next"
  }},
  "progressive_overload_tips": ["How to improve next session"],
  "overall_feedback": "Personalized 2-sentence feedback"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "session": req.dict(), "insights": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/performance-score")
async def performance_score(req: PerformanceScoreRequest):
    """Calculate a performance score for an exercise session."""
    prompt = f"""
Calculate a detailed performance score for this athlete:

Exercise: {req.exercise_name}
- Target reps: {req.target_reps} | Actual: {req.actual_reps}
- Target weight: {req.target_weight_kg}kg | Actual: {req.actual_weight_kg}kg
- Self-rated form: {req.form_rating}/10
- Training consistency this week: {req.consistency_days} days

Return JSON:
{{
  "overall_performance_score": 0,
  "score_breakdown": {{
    "rep_completion_score": 0,
    "weight_achievement_score": 0,
    "form_score": 0,
    "consistency_bonus": 0
  }},
  "performance_grade": "S / A / B / C / D",
  "performance_label": "Elite / Strong / Solid / Developing / Needs Work",
  "key_wins": ["What they did well"],
  "areas_to_improve": ["What to work on"],
  "weekly_progress_summary": "How they are trending",
  "next_week_targets": {{
    "target_reps": 0,
    "target_weight_kg": 0,
    "form_focus": "Key form point"
  }}
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "score": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/exercise-info/{exercise_name}")
async def get_exercise_info(exercise_name: str):
    """Get full information about any exercise."""
    prompt = f"""
Provide comprehensive information about: "{exercise_name}"

Return JSON:
{{
  "name": "Official exercise name",
  "category": "Strength / Cardio / Flexibility / Power / Balance",
  "difficulty": "Beginner / Intermediate / Advanced",
  "primary_muscles": ["muscle 1", "muscle 2"],
  "secondary_muscles": ["muscle 3"],
  "equipment_needed": ["equipment"],
  "step_by_step": [
    {{"step": 1, "instruction": "Starting position description"}},
    {{"step": 2, "instruction": "Movement phase 1"}},
    {{"step": 3, "instruction": "Movement phase 2"}},
    {{"step": 4, "instruction": "Return / completion"}}
  ],
  "breathing_cue": "Inhale when... Exhale when...",
  "common_mistakes": [
    {{"mistake": "Mistake name", "fix": "How to correct it"}}
  ],
  "variations": [
    {{"name": "Easier variation", "level": "Beginner"}},
    {{"name": "Harder variation", "level": "Advanced"}}
  ],
  "recommended_sets_reps": {{
    "strength": "5x5",
    "hypertrophy": "4x10-12",
    "endurance": "3x15-20"
  }},
  "benefits": ["benefit 1", "benefit 2", "benefit 3"],
  "who_should_avoid": ["Condition 1 - people with X should avoid this"],
  "pro_tip": "Expert tip most people miss"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "exercise": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

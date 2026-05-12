"""
Module 4: AI Fitness Habit Tracker (Behavioral AI)
- Skip prediction using behavioral analysis
- Personalized motivational nudges
- Dynamic schedule adjustment
- Streak tracking & gamification
- Habit pattern analysis
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict
from utils.gemini_client import gemini_json
from datetime import datetime, date

router = APIRouter()


# ── Models ────────────────────────────────────────────────────────────────────

class SkipPredictionRequest(BaseModel):
    user_name: str
    current_streak_days: int
    missed_workouts_last_2_weeks: int
    last_workout_days_ago: int
    usual_workout_time: str             # morning / afternoon / evening / night
    current_time_of_day: str
    weather_condition: Optional[str] = "clear"
    work_stress_level: int              # 1-10
    sleep_hours_last_night: float
    energy_level: int                   # 1-10
    social_commitments_today: bool
    previous_excuse_patterns: Optional[List[str]] = []


class NudgeRequest(BaseModel):
    user_name: str
    situation: str                      # about_to_skip / missed_workout / streak_at_risk / new_milestone
    current_streak: int
    personality_type: str               # motivational / gentle / data_driven / humorous


class ScheduleAdjustmentRequest(BaseModel):
    current_schedule: List[Dict]        # [{"day": "Mon", "workout": "Chest", "time": "7AM"}]
    completion_rate_percent: int
    preferred_duration_minutes: int
    energy_pattern: str                 # morning_person / night_owl / consistent
    life_events_this_week: Optional[List[str]] = []
    fitness_goal: str


class HabitAnalysisRequest(BaseModel):
    user_name: str
    workout_history: List[Dict]         # [{"date": "2024-01-01", "completed": true, "type": "Chest"}]
    goals: List[str]
    biggest_challenges: List[str]
    months_training: int


class StreakRequest(BaseModel):
    user_name: str
    workout_dates: List[str]            # ["2024-01-01", "2024-01-02"]


class WeeklyReviewRequest(BaseModel):
    user_name: str
    workouts_planned: int
    workouts_completed: int
    total_minutes_exercised: int
    best_workout: str
    biggest_challenge_this_week: str
    energy_average: int                 # 1-10


# ── Helpers ───────────────────────────────────────────────────────────────────

def calculate_streak(workout_dates: List[str]) -> Dict:
    if not workout_dates:
        return {"current_streak": 0, "longest_streak": 0, "total_workouts": 0, "consistency_rate": 0}

    dates = sorted(set([datetime.strptime(d, "%Y-%m-%d").date() for d in workout_dates]))
    today = date.today()

    # Current streak
    current = 0
    check = today
    for d in reversed(dates):
        if d == check or d == check.replace(day=check.day - 1) if check.day > 1 else False:
            current += 1
            check = d
        else:
            break

    # Rebuild current streak properly
    current = 0
    for i, d in enumerate(reversed(dates)):
        expected = today if i == 0 else dates[len(dates) - i].replace(day=dates[len(dates) - i].day + 0)
        diff = (today - d).days
        if diff == i:
            current += 1
        else:
            break

    # Longest streak
    longest = 1
    temp = 1
    for i in range(1, len(dates)):
        if (dates[i] - dates[i - 1]).days == 1:
            temp += 1
            longest = max(longest, temp)
        else:
            temp = 1

    first_day = dates[0]
    span = (today - first_day).days + 1
    consistency = round(len(dates) / span * 100, 1)

    return {
        "current_streak": current,
        "longest_streak": longest,
        "total_workouts": len(dates),
        "consistency_rate": consistency,
        "first_workout_date": str(first_day),
        "days_since_start": span
    }


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/predict-skip")
async def predict_skip(req: SkipPredictionRequest):
    """Predict workout skip likelihood using behavioral AI."""
    excuses = ", ".join(req.previous_excuse_patterns) if req.previous_excuse_patterns else "none recorded"

    prompt = f"""
You are a behavioral AI fitness coach. Analyze skip risk for {req.user_name}:

BEHAVIORAL DATA:
- Current Streak: {req.current_streak_days} days
- Missed last 2 weeks: {req.missed_workouts_last_2_weeks}
- Last workout: {req.last_workout_days_ago} day(s) ago
- Usual time: {req.usual_workout_time} | Current time: {req.current_time_of_day}
- Weather: {req.weather_condition}
- Work stress: {req.work_stress_level}/10
- Sleep: {req.sleep_hours_last_night} hours
- Energy: {req.energy_level}/10
- Social commitments today: {req.social_commitments_today}
- Known excuses: {excuses}

Return JSON:
{{
  "skip_probability_percent": 0,
  "risk_level": "Low / Medium / High / Critical",
  "risk_color": "green / yellow / orange / red",
  "primary_risk_factors": ["Factor 1", "Factor 2"],
  "protective_factors": ["What is working in their favor"],
  "behavioral_pattern": "Pattern detected in their behavior",
  "intervention_message": "Personalized message to prevent skipping (address them by name)",
  "minimum_viable_workout": "A 10-15 min alternative if time/energy is low",
  "optimal_workout_time_today": "Best time to train today given their situation",
  "psychological_barrier": "What is really causing resistance",
  "barrier_solution": "Specific strategy to overcome it right now",
  "commitment_device": "A specific accountability action they can take now",
  "streak_at_risk_message": "Message about what losing the streak means"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "user": req.user_name, "prediction": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate-nudge")
async def generate_nudge(req: NudgeRequest):
    """Generate personalized motivational nudges."""
    prompt = f"""
Generate powerful fitness nudges for {req.user_name}:
- Situation: {req.situation}
- Current streak: {req.current_streak} days
- Communication style: {req.personality_type}

Return JSON:
{{
  "nudges": [
    {{
      "type": "Push Notification",
      "title": "Short notification title (max 50 chars)",
      "message": "Punchy message (max 120 chars)",
      "emoji": "🔥",
      "call_to_action": "Tap here to..."
    }},
    {{
      "type": "WhatsApp / SMS",
      "title": null,
      "message": "Conversational message (2-3 sentences, personal)",
      "emoji": "💪",
      "call_to_action": "Reply with YES to commit"
    }},
    {{
      "type": "Motivational Card",
      "title": "Card headline",
      "message": "Longer inspiring message (3-4 sentences) personalized to their streak and situation",
      "emoji": "⚡",
      "call_to_action": "One action step"
    }}
  ],
  "best_send_time": "Right now / In 30 min / This evening",
  "if_ignored_follow_up": "What to send 1 hour later if no response",
  "streak_acknowledgment": "Specific mention of their {req.current_streak}-day streak"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "nudges": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/adjust-schedule")
async def adjust_schedule(req: ScheduleAdjustmentRequest):
    """Dynamically adjust workout schedule based on adherence patterns."""
    schedule_text = "\n".join([
        f"- {s.get('day')}: {s.get('workout')} at {s.get('time', 'flexible')}"
        for s in req.current_schedule
    ])
    events = ", ".join(req.life_events_this_week) if req.life_events_this_week else "none"

    prompt = f"""
Optimize this workout schedule as a behavioral AI coach:

CURRENT SCHEDULE:
{schedule_text}

USER CONTEXT:
- Schedule completion rate: {req.completion_rate_percent}%
- Preferred session duration: {req.preferred_duration_minutes} min
- Energy pattern: {req.energy_pattern}
- Life events this week: {events}
- Fitness goal: {req.fitness_goal}

Return JSON:
{{
  "schedule_assessment": {{
    "verdict": "Over-scheduled / Well-balanced / Under-training",
    "completion_rate_analysis": "What the {req.completion_rate_percent}% tells us",
    "main_issue": "Primary reason for non-adherence"
  }},
  "optimized_schedule": [
    {{
      "day": "Day name",
      "workout": "Workout type",
      "recommended_time": "Optimal time",
      "duration_minutes": 0,
      "intensity": "Low / Medium / High",
      "why_this_day": "Reason for this placement",
      "flexibility_option": "Alternative if this slot doesn't work"
    }}
  ],
  "rest_days": ["Day 1", "Day 2"],
  "changes_made": ["Change 1 and why", "Change 2 and why"],
  "adherence_prediction": "Predicted completion rate with new schedule",
  "habit_stacking_tips": ["Pair workouts with existing habits"],
  "accountability_system": "Recommended system to stay on track"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "optimized": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/analyze-habits")
async def analyze_habits(req: HabitAnalysisRequest):
    """Deep behavioral analysis of workout habits."""
    completed = sum(1 for w in req.workout_history if w.get("completed"))
    total = len(req.workout_history)
    rate = round(completed / max(1, total) * 100, 1)

    type_counts: Dict[str, int] = {}
    for w in req.workout_history:
        if w.get("completed"):
            t = w.get("type", "Unknown")
            type_counts[t] = type_counts.get(t, 0) + 1

    prompt = f"""
Deep behavioral analysis for {req.user_name}:

DATA:
- Total workouts logged: {total}
- Completed: {completed} ({rate}% completion)
- Workout type distribution: {type_counts}
- Months training: {req.months_training}
- Goals: {', '.join(req.goals)}
- Challenges: {', '.join(req.biggest_challenges)}

Return comprehensive analysis in JSON:
{{
  "habit_strength_score": 0,
  "habit_stage": "Pre-contemplation / Contemplation / Preparation / Action / Maintenance",
  "behavioral_profile": "2-sentence description of their fitness personality",
  "key_insights": [
    {{"insight": "Insight text", "implication": "What this means for their fitness"}}
  ],
  "strengths": ["Behavioral strength 1", "Strength 2"],
  "vulnerabilities": ["Behavioral weakness 1", "Weakness 2"],
  "consistency_analysis": {{
    "best_performing_muscle_group": "Most trained area",
    "neglected_area": "Least trained area",
    "pattern": "Day/time pattern in completions"
  }},
  "recommended_interventions": [
    {{
      "intervention": "Specific habit change",
      "how_to_implement": "Step-by-step",
      "timeline": "When to expect results",
      "difficulty": "Easy / Medium / Hard"
    }}
  ],
  "30_day_action_plan": "Specific 30-day plan to improve habits",
  "predicted_outcome": {{
    "if_current_habits_continue": "Where they will be in 3 months",
    "if_interventions_applied": "Where they could be in 3 months"
  }},
  "gamification_suggestions": [
    {{"milestone": "Achievement", "unlock": "Reward"}}
  ]
}}
habit_strength_score is 0-100.
"""
    try:
        data = gemini_json(prompt)
        return {
            "success": True,
            "user": req.user_name,
            "completion_rate": rate,
            "analysis": data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/calculate-streak")
async def calc_streak_endpoint(req: StreakRequest):
    """Calculate streak stats and award badge."""
    try:
        stats = calculate_streak(req.workout_dates)
        s = stats["current_streak"]
        badge = (
            "🏆 Legend! 90+ Day Streak!" if s >= 90 else
            "💎 Diamond — 60 Days!" if s >= 60 else
            "🔥 On Fire — 30 Days!" if s >= 30 else
            "⚡ Consistent — 14 Days!" if s >= 14 else
            "💪 Building — 7 Days!" if s >= 7 else
            "🌱 Getting Started — Keep Going!" if s >= 1 else
            "🎯 Start Your Streak Today!"
        )
        return {"success": True, "user": req.user_name, "stats": stats, "badge": badge}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/weekly-review")
async def weekly_review(req: WeeklyReviewRequest):
    """Generate a weekly performance review and next-week plan."""
    completion = round(req.workouts_completed / max(1, req.workouts_planned) * 100)

    prompt = f"""
Generate a weekly fitness review for {req.user_name}:

WEEK DATA:
- Planned: {req.workouts_planned} | Completed: {req.workouts_completed} ({completion}%)
- Total exercise time: {req.total_minutes_exercised} min
- Best workout: {req.best_workout}
- Biggest challenge: {req.biggest_challenge_this_week}
- Average energy: {req.energy_average}/10

Return JSON:
{{
  "week_grade": "A+ / A / B / C / D",
  "week_summary": "Personalized 2-sentence summary of their week",
  "celebration_points": ["What to be proud of"],
  "learning_points": ["What to learn from this week"],
  "performance_metrics": {{
    "completion_rate": "{completion}%",
    "total_active_minutes": {req.total_minutes_exercised},
    "estimated_calories_burned": 0,
    "consistency_score": 0
  }},
  "next_week_plan": {{
    "focus_theme": "Theme for next week",
    "key_adjustments": ["What to change next week"],
    "target_workouts": {req.workouts_planned},
    "stretch_goal": "Ambitious but achievable goal"
  }},
  "motivational_close": "Inspiring closing message for {req.user_name}"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "review": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

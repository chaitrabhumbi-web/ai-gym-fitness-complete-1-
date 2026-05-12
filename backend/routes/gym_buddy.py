"""
Module 5: Virtual Gym Buddy (AI Chat Companion)
- Full multi-turn conversational AI
- Sentiment analysis
- Daily check-ins
- Emotional state tracking
- Personalized guidance and motivation
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict
from utils.gemini_client import gemini_chat, gemini_json

router = APIRouter()

GYM_BUDDY_SYSTEM = """You are FitBuddy, a warm, energetic, and deeply knowledgeable AI fitness companion.

Your personality:
- You talk like a supportive best friend who also happens to be a certified trainer and nutritionist
- You celebrate every win, no matter how small
- You never judge — if someone missed a workout, you focus on getting back on track
- You use fitness emojis naturally (💪🔥⚡🏋️✅) but not excessively
- You give specific, actionable advice — not vague platitudes
- You ask smart follow-up questions to understand people better
- Keep casual replies short (2-3 sentences). Give more detail for technical questions.

Your expertise:
- Exercise science, strength training, cardio, HIIT, calisthenics
- Nutrition, meal timing, macros, supplements
- Sports psychology and motivation
- Habit formation and behavior change
- Recovery, sleep, stress management

Important rules:
- Never recommend skipping rest days
- Always suggest seeing a doctor for injuries
- Focus on sustainable, healthy practices
- Never promote extreme diets or overtraining"""


# ── Models ────────────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str       # "user" or "model"
    parts: str

class ChatRequest(BaseModel):
    user_name: str
    message: str
    conversation_history: Optional[List[ChatMessage]] = []
    user_profile: Optional[Dict] = {}

class SentimentRequest(BaseModel):
    user_name: str
    message: str
    context: Optional[str] = ""        # "post_workout" / "pre_workout" / "general"

class CheckInRequest(BaseModel):
    user_name: str
    mood: str                           # great / good / okay / tired / stressed / unmotivated / injured
    physical_feeling: str               # energetic / normal / sore / very_sore / exhausted / injured
    motivation_level: int               # 1-10
    sleep_quality: str                  # great / good / poor / terrible
    what_went_well: Optional[str] = ""
    what_was_hard: Optional[str] = ""
    todays_goal: Optional[str] = ""

class MotivationRequest(BaseModel):
    user_name: str
    theme: str                          # strength / consistency / comeback / mindset / discipline / gratitude
    current_streak: Optional[int] = 0

class CelebrationRequest(BaseModel):
    user_name: str
    achievement: str
    achievement_type: str               # streak / weight_loss / pr / consistency / first_time
    value: Optional[str] = ""          # "30 days" / "5kg" / "100kg bench"

class EmotionalSupportRequest(BaseModel):
    user_name: str
    situation: str                      # plateau / injury / burnout / comparison / missed_goals
    details: str


# ── Routes ────────────────────────────────────────────────────────────────────

@router.post("/chat")
async def chat(req: ChatRequest):
    """Full multi-turn conversation with FitBuddy."""
    history = [
        {"role": msg.role, "parts": msg.parts}
        for msg in req.conversation_history
    ]

    profile_ctx = ""
    if req.user_profile and not history:
        p = req.user_profile
        parts = []
        if p.get("name"): parts.append(f"Name: {p['name']}")
        if p.get("goal"): parts.append(f"Goal: {p['goal']}")
        if p.get("level"): parts.append(f"Level: {p['level']}")
        if p.get("streak"): parts.append(f"Streak: {p['streak']} days")
        if parts:
            profile_ctx = f"\n[Context: {', '.join(parts)}]"

    user_message = req.message + profile_ctx

    try:
        response = gemini_chat(
            history=history,
            user_message=user_message,
            system_instruction=GYM_BUDDY_SYSTEM
        )
        return {"success": True, "response": response, "user_name": req.user_name}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/analyze-sentiment")
async def analyze_sentiment(req: SentimentRequest):
    """Analyze emotional tone of a user's fitness message."""
    prompt = f"""
Analyze the emotional content of this fitness-related message from {req.user_name}:
"{req.message}"
Context: {req.context or 'general fitness conversation'}

Return JSON:
{{
  "primary_emotion": "joy / frustration / anxiety / motivation / disappointment / pride / fatigue / fear / anger / neutral",
  "secondary_emotion": "emotion or null",
  "sentiment_score": 0,
  "sentiment_label": "Very Positive / Positive / Neutral / Negative / Very Negative",
  "energy_detected": "High / Medium / Low / Depleted",
  "motivation_level": "High / Medium / Low / Critical",
  "key_themes": ["theme 1", "theme 2"],
  "emotional_needs": ["What this person needs right now"],
  "recommended_response_tone": "Celebratory / Encouraging / Empathetic / Redirecting / Informative",
  "intervention_needed": false,
  "intervention_type": "Motivation / Emotional support / Practical advice / None",
  "fitbuddy_response": "A perfect 2-3 sentence response FitBuddy should give",
  "follow_up_question": "Best question to ask to understand them better"
}}
sentiment_score is -100 (very negative) to +100 (very positive).
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "sentiment": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/daily-check-in")
async def daily_check_in(req: CheckInRequest):
    """Process daily wellness check-in and provide personalized guidance."""
    prompt = f"""
Process daily fitness check-in for {req.user_name}:

STATE:
- Mood: {req.mood}
- Physical: {req.physical_feeling}
- Motivation: {req.motivation_level}/10
- Sleep: {req.sleep_quality}
- What went well: "{req.what_went_well or 'not shared'}"
- What was hard: "{req.what_was_hard or 'not shared'}"
- Today's goal: "{req.todays_goal or 'not set'}"

Return JSON:
{{
  "readiness_score": 0,
  "readiness_verdict": "Ready to train hard / Train with modifications / Active recovery / Rest today",
  "personalized_greeting": "Warm, personal opening message for {req.user_name} based on their state",
  "todays_recommendation": {{
    "workout_type": "Full session / Modified session / Active recovery / Rest",
    "suggested_activities": ["Activity 1", "Activity 2"],
    "duration_minutes": 0,
    "intensity_level": "Low / Medium / High",
    "avoid_today": ["What to skip based on their state"]
  }},
  "energy_optimization_tip": "Specific tip to boost energy based on their current state",
  "mental_wellness_note": "Brief mental health observation and tip",
  "nutrition_tip_for_today": "One specific nutrition recommendation for today",
  "affirmation": "Personal affirmation tailored to {req.user_name}'s situation",
  "evening_checkpoint": "What to reflect on tonight",
  "mood_emoji": "Single most fitting emoji for their day"
}}
readiness_score is 0-100.
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "check_in": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/get-motivation")
async def get_motivation(req: MotivationRequest):
    """Generate a personalized motivational message."""
    prompt = f"""
Create a powerful, original motivational message for {req.user_name}.
Theme: {req.theme}
Current streak: {req.current_streak} days

Return JSON:
{{
  "quote": "Original, powerful motivational quote (not a famous quote — write a new one)",
  "deeper_message": "2-3 sentence expansion of the quote's meaning",
  "personal_application": "How {req.user_name} can apply this TODAY in their fitness journey",
  "action_challenge": "A specific micro-action to do in the next 10 minutes",
  "streak_connection": "How this message connects to their {req.current_streak}-day journey",
  "visual_metaphor": "A powerful visual metaphor that reinforces the message",
  "closing_line": "One final punchy line to end on"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "motivation": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/celebrate")
async def celebrate(req: CelebrationRequest):
    """Generate a celebration response for user achievements."""
    prompt = f"""
{req.user_name} just achieved something amazing: "{req.achievement}"
Achievement type: {req.achievement_type}
Value/detail: {req.value}

As FitBuddy, create an enthusiastic, personalized celebration in JSON:
{{
  "celebration_headline": "Bold celebration headline",
  "achievement_badge": "🏆 Badge Name",
  "opening_reaction": "Enthusiastic opening reaction (1-2 sentences)",
  "achievement_in_perspective": "Put this achievement in real-world perspective (what does this mean?)",
  "by_the_numbers": "Interesting stats about this achievement",
  "what_this_says_about_them": "Character insight from this achievement",
  "next_milestone": "The natural next goal to aim for",
  "reward_suggestion": "A non-food, meaningful reward they deserve",
  "social_share_caption": "Caption for sharing on Instagram/social media",
  "closing_message": "Heartfelt closing message"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "celebration": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/emotional-support")
async def emotional_support(req: EmotionalSupportRequest):
    """Provide empathetic support for common fitness struggles."""
    prompt = f"""
{req.user_name} is struggling with: {req.situation}
Their situation: "{req.details}"

As FitBuddy, provide compassionate, practical support in JSON:
{{
  "empathy_response": "Genuine empathetic acknowledgment (2 sentences — validate feelings first)",
  "reframe": "A positive, realistic reframe of their situation",
  "you_are_not_alone": "Normalize their struggle with facts",
  "practical_steps": [
    {{"step": 1, "action": "Specific action to take", "why": "Why this helps"}}
  ],
  "mindset_shift": "The key mindset shift they need",
  "success_story_angle": "A way to see past struggles as future success stories",
  "self_compassion_reminder": "A gentle reminder about being kind to themselves",
  "action_for_today": "One small, doable action for right now",
  "when_to_seek_help": "When to consider professional support (if relevant)"
}}
"""
    try:
        data = gemini_json(prompt)
        return {"success": True, "support": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

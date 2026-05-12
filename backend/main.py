"""
AI Gym & Fitness Assistant - Backend
5 Modules: Gym Trainer | Gym Recommender | Dietician | Habit Tracker | Gym Buddy
Powered by Google Gemini API
"""
from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from routes.gym_trainer import router as gym_trainer_router
from routes.gym_recommender import router as gym_recommender_router
from routes.dietician import router as dietician_router
from routes.habit_tracker import router as habit_tracker_router
from routes.gym_buddy import router as gym_buddy_router

app = FastAPI(
    title="AI Gym & Fitness Assistant",
    description="5-module AI fitness ecosystem powered by Google Gemini",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(gym_trainer_router,    prefix="/api/gym-trainer",    tags=["AI Gym Trainer"])
app.include_router(gym_recommender_router,prefix="/api/gym-recommender",tags=["Gym Recommender"])
app.include_router(dietician_router,      prefix="/api/dietician",      tags=["AI Dietician"])
app.include_router(habit_tracker_router,  prefix="/api/habit-tracker",  tags=["Habit Tracker"])
app.include_router(gym_buddy_router,      prefix="/api/gym-buddy",      tags=["Virtual Gym Buddy"])


@app.get("/")
async def root():
    return {
        "app": "AI Gym & Fitness Assistant",
        "version": "1.0.0",
        "powered_by": "Google Gemini 2.5 Flash",
        "modules": {
            "1": "AI Gym Trainer       → /api/gym-trainer",
            "2": "Gym Recommender      → /api/gym-recommender",
            "3": "AI Dietician         → /api/dietician",
            "4": "Habit Tracker        → /api/habit-tracker",
            "5": "Virtual Gym Buddy    → /api/gym-buddy"
        },
        "docs": "/docs",
        "status": "running"
    }

@app.get("/health")
async def health():
    return {"status": "healthy"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

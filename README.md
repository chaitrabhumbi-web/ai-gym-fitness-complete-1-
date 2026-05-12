# 🏋️ AI Gym & Fitness Assistant

A complete AI-powered fitness ecosystem built with **FastAPI + React + Google Gemini 2.0 Flash**.

## 📦 5 Modules

| # | Module | Description |
|---|--------|-------------|
| 1 | **AI Gym Trainer** | Workout plans, form analysis, set feedback, logging, performance scoring, exercise library |
| 2 | **Gym Recommender & Planner** | Find gyms, program recommendations, fitness challenges, training style matching |
| 3 | **AI Dietician & Calorie Coach** | Diet plans, meal analysis, calorie lookup, grocery lists, macro calculator, nutrition chatbot |
| 4 | **AI Fitness Habit Tracker** | Skip prediction, motivational nudges, schedule optimization, habit analysis, streak tracking |
| 5 | **Virtual Gym Buddy** | Multi-turn AI chat, daily check-ins, sentiment analysis, motivation, celebration, emotional support |

---

## 🚀 Setup Instructions

### Step 1 — Get Your Gemini API Key
1. Go to: https://aistudio.google.com/app/apikey
2. Click **Create API Key**
3. Copy the key

---

### Step 2 — Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set your API key
cp .env.example .env
# Edit .env and replace: GEMINI_API_KEY=your_actual_key_here

# Start the backend
python main.py
```

Backend runs at: **http://localhost:8000**  
API docs at: **http://localhost:8000/docs**

---

### Step 3 — Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the frontend
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 📁 Project Structure

```
ai-gym-fitness/
├── backend/
│   ├── main.py                    # FastAPI app entry point
│   ├── requirements.txt
│   ├── .env.example
│   ├── routes/
│   │   ├── gym_trainer.py         # Module 1
│   │   ├── gym_recommender.py     # Module 2
│   │   ├── dietician.py           # Module 3
│   │   ├── habit_tracker.py       # Module 4
│   │   └── gym_buddy.py           # Module 5
│   └── utils/
│       └── gemini_client.py       # Gemini API wrapper
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx                # Sidebar + routing
        ├── index.css              # Global styles
        ├── components/
        │   └── UI.jsx             # Shared UI components
        ├── pages/
        │   ├── GymTrainer.jsx     # Module 1 UI
        │   ├── GymRecommender.jsx # Module 2 UI
        │   ├── Dietician.jsx      # Module 3 UI
        │   ├── HabitTracker.jsx   # Module 4 UI
        │   └── GymBuddy.jsx       # Module 5 UI
        └── utils/
            └── api.js             # API client
```

---

## 🔑 Environment Variables

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Python, FastAPI, Uvicorn |
| AI Engine | Google Gemini 2.0 Flash |
| Styling | Custom dark theme (CSS variables) |

---

## 📡 API Endpoints Summary

### Module 1 — AI Gym Trainer (`/api/gym-trainer`)
- `POST /generate-workout-plan` — Full personalized weekly plan
- `POST /analyze-form` — Exercise form feedback
- `POST /set-feedback` — Post-set instant feedback
- `POST /log-workout` — Log session + insights
- `POST /performance-score` — Score your performance
- `GET  /exercise-info/{name}` — Exercise library

### Module 2 — Gym Recommender (`/api/gym-recommender`)
- `POST /recommend-gyms` — AI gym recommendations
- `POST /recommend-program` — Best training program for you
- `POST /fitness-challenge` — Custom challenge plan
- `POST /match-training-style` — Personality-based style match
- `POST /search-gyms` — Location-based gym search

### Module 3 — AI Dietician (`/api/dietician`)
- `POST /generate-diet-plan` — 7-day personalized diet plan
- `POST /analyze-meal` — Nutritional analysis of any meal
- `POST /calorie-lookup` — Calorie info for any food
- `POST /generate-grocery-list` — Smart grocery list
- `POST /calculate-macros` — Precise macro targets
- `POST /chat` — NLP nutrition chatbot

### Module 4 — Habit Tracker (`/api/habit-tracker`)
- `POST /predict-skip` — Skip risk prediction
- `POST /generate-nudge` — Motivational nudges
- `POST /adjust-schedule` — Dynamic schedule optimization
- `POST /analyze-habits` — Deep behavioral analysis
- `POST /calculate-streak` — Streak statistics
- `POST /weekly-review` — Weekly performance review

### Module 5 — Virtual Gym Buddy (`/api/gym-buddy`)
- `POST /chat` — Multi-turn AI conversation
- `POST /analyze-sentiment` — Emotional tone analysis
- `POST /daily-check-in` — Daily wellness check-in
- `POST /get-motivation` — Personalized motivation
- `POST /celebrate` — Achievement celebrations
- `POST /emotional-support` — Empathetic support

---

## ⚠️ Important Notes

1. **API Key** — Never commit your `.env` file to git
2. **Response Times** — Gemini responses take 3-15 seconds; loading states are shown
3. **Rate Limits** — Gemini free tier: 15 req/min; paid tier has higher limits
4. **Model** — Uses `gemini-2.0-flash` (fast and capable)

---

## 🎨 Features

- ✅ Dark theme UI with accent colors per module
- ✅ Real-time loading states
- ✅ Collapsible sidebar navigation
- ✅ JSON response viewer for all endpoints
- ✅ Multi-turn chat with conversation history
- ✅ Form validation and error handling
- ✅ Mobile-responsive layout
- ✅ Interactive sliders for RPE, energy, stress levels
- ✅ Streak badge system with gamification
- ✅ Sentiment score visualization

import axios from 'axios'

const http = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 90000,
})

http.interceptors.response.use(
  res => res.data,
  err => Promise.reject(new Error(err.response?.data?.detail || err.message || 'Request failed'))
)

// ── Module 1: AI Gym Trainer ──────────────────────────────────────────────────
export const trainerAPI = {
  generatePlan:  (d) => http.post('/api/gym-trainer/generate-workout-plan', d),
  analyzeForm:   (d) => http.post('/api/gym-trainer/analyze-form', d),
  setFeedback:   (d) => http.post('/api/gym-trainer/set-feedback', d),
  logWorkout:    (d) => http.post('/api/gym-trainer/log-workout', d),
  perfScore:     (d) => http.post('/api/gym-trainer/performance-score', d),
  exerciseInfo:  (n) => http.get(`/api/gym-trainer/exercise-info/${encodeURIComponent(n)}`),
}

// ── Module 2: Gym Recommender ─────────────────────────────────────────────────
export const recommenderAPI = {
  recommendGyms:   (d) => http.post('/api/gym-recommender/recommend-gyms', d),
  recommendProgram:(d) => http.post('/api/gym-recommender/recommend-program', d),
  challenge:       (d) => http.post('/api/gym-recommender/fitness-challenge', d),
  matchStyle:      (d) => http.post('/api/gym-recommender/match-training-style', d),
  searchGyms:      (d) => http.post('/api/gym-recommender/search-gyms', d),
}

// ── Module 3: AI Dietician ────────────────────────────────────────────────────
export const dieticianAPI = {
  generatePlan:   (d) => http.post('/api/dietician/generate-diet-plan', d),
  analyzeMeal:    (d) => http.post('/api/dietician/analyze-meal', d),
  calorieLookup:  (d) => http.post('/api/dietician/calorie-lookup', d),
  groceryList:    (d) => http.post('/api/dietician/generate-grocery-list', d),
  chat:           (d) => http.post('/api/dietician/chat', d),
  calcMacros:     (d) => http.post('/api/dietician/calculate-macros', d),
}

// ── Module 4: Habit Tracker ───────────────────────────────────────────────────
export const habitAPI = {
  predictSkip:  (d) => http.post('/api/habit-tracker/predict-skip', d),
  nudge:        (d) => http.post('/api/habit-tracker/generate-nudge', d),
  adjustSchedule:(d)=> http.post('/api/habit-tracker/adjust-schedule', d),
  analyzeHabits:(d) => http.post('/api/habit-tracker/analyze-habits', d),
  streak:       (d) => http.post('/api/habit-tracker/calculate-streak', d),
  weeklyReview: (d) => http.post('/api/habit-tracker/weekly-review', d),
}

// ── Module 5: Virtual Gym Buddy ───────────────────────────────────────────────
export const buddyAPI = {
  chat:           (d) => http.post('/api/gym-buddy/chat', d),
  sentiment:      (d) => http.post('/api/gym-buddy/analyze-sentiment', d),
  checkIn:        (d) => http.post('/api/gym-buddy/daily-check-in', d),
  motivate:       (d) => http.post('/api/gym-buddy/get-motivation', d),
  celebrate:      (d) => http.post('/api/gym-buddy/celebrate', d),
  emotionalSupport:(d)=> http.post('/api/gym-buddy/emotional-support', d),
}

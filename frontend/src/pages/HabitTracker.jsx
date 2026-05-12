import { useState } from 'react'
import toast from 'react-hot-toast'
import { habitAPI } from '../utils/api'
import { Loading, JsonResult, Input, Select, Textarea, Tabs, PageHeader, TagList, ResultCard, ScoreRing } from '../components/UI'

const TABS = ['Skip Predictor', 'Get Nudge', 'Optimize Schedule', 'Habit Analysis', 'Streak Tracker', 'Weekly Review']

// ── Skip Predictor ────────────────────────────────────────────────────────────
function SkipPredictor() {
  const [f, setF] = useState({
    user_name: 'Alex', current_streak_days: 8, missed_workouts_last_2_weeks: 3,
    last_workout_days_ago: 1, usual_workout_time: 'morning', current_time_of_day: 'evening',
    weather_condition: 'rainy', work_stress_level: 7, sleep_hours_last_night: 5.5,
    energy_level: 4, social_commitments_today: true,
    previous_excuse_patterns: ['too tired after work', 'it is raining', 'will do it tomorrow']
  })
  const [excusesText, setExcusesText] = useState('too tired after work\nit is raining\nwill do it tomorrow')
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    const payload = { ...f, previous_excuse_patterns: excusesText.split('\n').map(e => e.trim()).filter(Boolean) }
    setLoading(true); setRes(null)
    try {
      const data = await habitAPI.predictSkip(payload)
      setRes(data.prediction)
      toast.success('Skip risk analyzed!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const riskConfig = {
    Low:      { color: '#22c55e', bg: 'rgba(34,197,94,0.1)',   border: 'rgba(34,197,94,0.25)',   badge: 'badge-green' },
    Medium:   { color: '#eab308', bg: 'rgba(234,179,8,0.1)',   border: 'rgba(234,179,8,0.25)',   badge: 'badge-yellow' },
    High:     { color: '#f97316', bg: 'rgba(249,115,22,0.1)',  border: 'rgba(249,115,22,0.25)',  badge: 'badge-orange' },
    Critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.25)',   badge: 'badge-red' },
  }
  const cfg = res ? (riskConfig[res.risk_level] || riskConfig.Medium) : {}

  return (
    <div>
      <div className="form-grid-3" style={{ marginBottom: 16 }}>
        <Input label="Your Name" value={f.user_name} onChange={v => s('user_name', v)} />
        <Input label="Current Streak (days)" type="number" value={f.current_streak_days} onChange={v => s('current_streak_days', v)} />
        <Input label="Missed Workouts (last 2 weeks)" type="number" value={f.missed_workouts_last_2_weeks} onChange={v => s('missed_workouts_last_2_weeks', v)} />
        <Input label="Last Workout (days ago)" type="number" value={f.last_workout_days_ago} onChange={v => s('last_workout_days_ago', v)} />
        <Select label="Usual Workout Time" value={f.usual_workout_time} onChange={v => s('usual_workout_time', v)} options={['morning', 'afternoon', 'evening', 'night']} />
        <Select label="Current Time of Day" value={f.current_time_of_day} onChange={v => s('current_time_of_day', v)} options={['morning', 'afternoon', 'evening', 'night']} />
        <Input label="Sleep Hours Last Night" type="number" step="0.5" value={f.sleep_hours_last_night} onChange={v => s('sleep_hours_last_night', v)} />
        <div>
          <label className="label">Energy Level — {f.energy_level}/10</label>
          <input type="range" min={1} max={10} value={f.energy_level} onChange={e => s('energy_level', +e.target.value)} style={{ width: '100%', accentColor: '#a855f7' }} />
        </div>
        <div>
          <label className="label">Work Stress — {f.work_stress_level}/10</label>
          <input type="range" min={1} max={10} value={f.work_stress_level} onChange={e => s('work_stress_level', +e.target.value)} style={{ width: '100%', accentColor: '#a855f7' }} />
        </div>
        <Input label="Weather" value={f.weather_condition} onChange={v => s('weather_condition', v)} placeholder="clear, rainy, hot, cold" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 20 }}>
          <input type="checkbox" id="social" checked={f.social_commitments_today} onChange={e => s('social_commitments_today', e.target.checked)} style={{ accentColor: '#a855f7', width: 16, height: 16 }} />
          <label htmlFor="social" style={{ fontSize: 13, color: '#9ca3af', cursor: 'pointer' }}>Social commitments today</label>
        </div>
      </div>
      <Textarea label="Known Excuse Patterns (one per line)" value={excusesText} onChange={setExcusesText}
        placeholder="e.g.&#10;too tired after work&#10;it is raining&#10;will start Monday" rows={3} />
      <button className="btn btn-purple" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Predicting...</> : '🧠 Predict Skip Risk'}
      </button>
      {loading && <Loading text="Behavioral AI analyzing your patterns..." />}
      {res && !loading && (
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <ScoreRing score={res.skip_probability_percent} size={90} color={cfg.color} label="Skip Risk %" />
            <div>
              <span className={`badge ${cfg.badge}`} style={{ fontSize: 14, padding: '6px 16px' }}>{res.risk_level} Risk</span>
              <p style={{ fontSize: 13, color: '#9ca3af', marginTop: 8, maxWidth: 400 }}>{res.behavioral_pattern}</p>
            </div>
          </div>
          <div style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 12, padding: 16 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: cfg.color, marginBottom: 6 }}>AI INTERVENTION</p>
            <p style={{ fontSize: 13, color: '#e2e8f0', lineHeight: 1.6 }}>{res.intervention_message}</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { label: '⚡ Minimum Viable Workout', val: res.minimum_viable_workout, color: '#22c55e' },
              { label: '🕐 Best Time Today', val: res.optimal_workout_time_today, color: '#3b82f6' },
            ].map(item => (
              <div key={item.label} className="card">
                <p style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', marginBottom: 6, letterSpacing: '0.04em' }}>{item.label}</p>
                <p style={{ fontSize: 13, color: '#d1d5db' }}>{item.val}</p>
              </div>
            ))}
          </div>
          <JsonResult data={res} title="Full Behavioral Analysis" />
        </div>
      )}
    </div>
  )
}

// ── Nudge Generator ───────────────────────────────────────────────────────────
function NudgeGenerator() {
  const [f, setF] = useState({ user_name: 'Alex', situation: 'about_to_skip', current_streak: 8, personality_type: 'motivational' })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    setLoading(true); setRes(null)
    try {
      const data = await habitAPI.nudge(f)
      setRes(data.nudges)
      toast.success('Nudges generated!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const nudgeIcons = { 'Push Notification': '📱', 'WhatsApp / SMS': '💬', 'Motivational Card': '🃏' }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="Your Name" value={f.user_name} onChange={v => s('user_name', v)} />
        <Select label="Situation" value={f.situation} onChange={v => s('situation', v)}
          options={[
            { value: 'about_to_skip', label: 'About to Skip Workout' },
            { value: 'missed_workout', label: 'Missed Yesterday\'s Workout' },
            { value: 'streak_at_risk', label: 'Streak At Risk' },
            { value: 'new_milestone', label: 'Hit a New Milestone' },
          ]} />
        <Input label="Current Streak (days)" type="number" value={f.current_streak} onChange={v => s('current_streak', v)} />
        <Select label="Message Style" value={f.personality_type} onChange={v => s('personality_type', v)}
          options={['motivational', 'gentle', 'data_driven', 'humorous']} />
      </div>
      <button className="btn btn-purple" onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Generating...</> : '🔔 Generate Nudges'}
      </button>
      {loading && <Loading text="Creating personalized nudges..." />}
      {res && !loading && (
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {res.nudges?.map((nudge, i) => (
            <div key={i} className="card" style={{ borderLeft: '3px solid #a855f7' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 18 }}>{nudgeIcons[nudge.type] || '📣'}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: '#a855f7', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{nudge.type}</span>
                <span style={{ fontSize: 18 }}>{nudge.emoji}</span>
              </div>
              {nudge.title && <p style={{ fontSize: 14, fontWeight: 600, color: '#fff', marginBottom: 4 }}>{nudge.title}</p>}
              <p style={{ fontSize: 13, color: '#d1d5db', lineHeight: 1.6 }}>{nudge.message}</p>
              {nudge.call_to_action && <p style={{ fontSize: 12, color: '#a78bfa', marginTop: 8, fontWeight: 500 }}>→ {nudge.call_to_action}</p>}
            </div>
          ))}
          {res.best_send_time && <p style={{ fontSize: 12, color: '#6b7280' }}>⏰ Best send time: {res.best_send_time}</p>}
          {res.streak_acknowledgment && <div className="alert-info"><p style={{ fontSize: 13, color: '#93c5fd' }}>🔥 {res.streak_acknowledgment}</p></div>}
        </div>
      )}
    </div>
  )
}

// ── Optimize Schedule ─────────────────────────────────────────────────────────
function OptimizeSchedule() {
  const defaultSchedule = [
    { day: 'Monday', workout: 'Chest & Triceps', time: '7AM' },
    { day: 'Tuesday', workout: 'Back & Biceps', time: '7AM' },
    { day: 'Thursday', workout: 'Legs', time: '6AM' },
    { day: 'Friday', workout: 'Shoulders & Core', time: '7PM' },
    { day: 'Saturday', workout: 'Full Body HIIT', time: '9AM' },
  ]
  const [f, setF] = useState({ completion_rate_percent: 60, preferred_duration_minutes: 50, energy_pattern: 'morning_person', fitness_goal: 'muscle_gain', life_events_this_week: ['Work presentation Tuesday', 'Birthday dinner Saturday'] })
  const [eventsText, setEventsText] = useState('Work presentation Tuesday\nBirthday dinner Saturday')
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    const payload = { current_schedule: defaultSchedule, ...f, life_events_this_week: eventsText.split('\n').map(e => e.trim()).filter(Boolean) }
    setLoading(true); setRes(null)
    try {
      const data = await habitAPI.adjustSchedule(payload)
      setRes(data.optimized)
      toast.success('Schedule optimized!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: 16 }}>
        <p className="label" style={{ marginBottom: 10 }}>Current Schedule (5 days)</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {defaultSchedule.map(s => (
            <div key={s.day} style={{ padding: '8px 14px', background: '#0e0e1a', borderRadius: 8, border: '1px solid #1e1e2e', fontSize: 12, textAlign: 'center' }}>
              <div style={{ color: '#a855f7', fontWeight: 600 }}>{s.day}</div>
              <div style={{ color: '#d1d5db', marginTop: 2 }}>{s.workout}</div>
              <div style={{ color: '#6b7280' }}>{s.time}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <div>
          <label className="label">Completion Rate — {f.completion_rate_percent}%</label>
          <input type="range" min={0} max={100} value={f.completion_rate_percent} onChange={e => s('completion_rate_percent', +e.target.value)} style={{ width: '100%', accentColor: '#a855f7' }} />
        </div>
        <Input label="Preferred Session Duration (min)" type="number" value={f.preferred_duration_minutes} onChange={v => s('preferred_duration_minutes', v)} />
        <Select label="Energy Pattern" value={f.energy_pattern} onChange={v => s('energy_pattern', v)} options={['morning_person', 'night_owl', 'consistent']} />
        <Select label="Fitness Goal" value={f.fitness_goal} onChange={v => s('fitness_goal', v)} options={['muscle_gain', 'weight_loss', 'strength', 'endurance', 'general_fitness']} />
      </div>
      <Textarea label="Life Events This Week (one per line)" value={eventsText} onChange={setEventsText} placeholder="e.g.&#10;Work conference Monday&#10;Family dinner Friday" rows={2} />
      <button className="btn btn-purple" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Optimizing...</> : '📅 Optimize My Schedule'}
      </button>
      {loading && <Loading text="AI restructuring your week..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          {res.schedule_assessment && (
            <div className="alert-info" style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 13, color: '#93c5fd', fontWeight: 600 }}>{res.schedule_assessment.verdict}</p>
              <p style={{ fontSize: 12, color: '#60a5fa', marginTop: 4 }}>{res.schedule_assessment.main_issue}</p>
            </div>
          )}
          {res.optimized_schedule && (
            <div className="card" style={{ marginBottom: 16 }}>
              <p className="label" style={{ marginBottom: 10 }}>Optimized Schedule</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {res.optimized_schedule.map((day, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '100px 1fr 80px 80px', gap: 10, padding: '8px 12px', background: '#0e0e1a', borderRadius: 8, border: '1px solid #1e1e2e', alignItems: 'center', fontSize: 12 }}>
                    <span style={{ color: '#a855f7', fontWeight: 600 }}>{day.day}</span>
                    <span style={{ color: '#d1d5db' }}>{day.workout}</span>
                    <span style={{ color: '#6b7280' }}>{day.recommended_time}</span>
                    <span className={`badge ${day.intensity === 'High' ? 'badge-red' : day.intensity === 'Medium' ? 'badge-yellow' : 'badge-green'}`} style={{ fontSize: 10 }}>{day.intensity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <JsonResult data={res} title="Full Optimization Plan" />
        </div>
      )}
    </div>
  )
}

// ── Habit Analysis ────────────────────────────────────────────────────────────
function HabitAnalysis() {
  const sampleHistory = [
    { date: '2024-01-01', completed: true,  type: 'Chest' },
    { date: '2024-01-02', completed: true,  type: 'Back' },
    { date: '2024-01-03', completed: false, type: 'Legs' },
    { date: '2024-01-05', completed: true,  type: 'Shoulders' },
    { date: '2024-01-07', completed: true,  type: 'Cardio' },
    { date: '2024-01-08', completed: false, type: 'Chest' },
    { date: '2024-01-09', completed: true,  type: 'Back' },
    { date: '2024-01-10', completed: true,  type: 'Legs' },
    { date: '2024-01-12', completed: false, type: 'Full Body' },
    { date: '2024-01-14', completed: true,  type: 'Cardio' },
  ]
  const [f, setF] = useState({ user_name: 'Alex', goals: ['Build muscle', 'Stay consistent', 'Improve endurance'], biggest_challenges: ['Skipping leg day', 'Tired after work', 'Weekends are hard'], months_training: 3 })
  const [goalsText, setGoalsText] = useState('Build muscle\nStay consistent\nImprove endurance')
  const [challengesText, setChallengesText] = useState('Skipping leg day\nTired after work\nWeekends are hard')
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    const payload = { ...f, workout_history: sampleHistory, goals: goalsText.split('\n').map(g => g.trim()).filter(Boolean), biggest_challenges: challengesText.split('\n').map(c => c.trim()).filter(Boolean) }
    setLoading(true); setRes(null)
    try {
      const data = await habitAPI.analyzeHabits(payload)
      setRes(data)
      toast.success('Habit analysis complete!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: 16 }}>
        <p className="label" style={{ marginBottom: 8 }}>Sample Workout History (10 entries)</p>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {sampleHistory.map((w, i) => (
            <div key={i} style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11, background: w.completed ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', border: `1px solid ${w.completed ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`, color: w.completed ? '#4ade80' : '#f87171' }}>
              {w.date.slice(5)} {w.type} {w.completed ? '✓' : '✗'}
            </div>
          ))}
        </div>
      </div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="Your Name" value={f.user_name} onChange={v => s('user_name', v)} />
        <Input label="Months Training" type="number" value={f.months_training} onChange={v => s('months_training', v)} />
        <Textarea label="Your Goals (one per line)" value={goalsText} onChange={setGoalsText} rows={3} />
        <Textarea label="Biggest Challenges (one per line)" value={challengesText} onChange={setChallengesText} rows={3} />
      </div>
      <button className="btn btn-purple" onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Analyzing...</> : '📊 Analyze My Habits'}
      </button>
      {loading && <Loading text="Running deep behavioral analysis..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div className="stat" style={{ textAlign: 'center' }}>
              <div className="stat-value" style={{ color: '#a855f7' }}>{res.analysis?.habit_strength_score}</div>
              <div className="stat-label">Habit Strength</div>
            </div>
            <div className="stat" style={{ textAlign: 'center' }}>
              <div className="stat-value" style={{ color: '#22c55e' }}>{res.completion_rate}%</div>
              <div className="stat-label">Completion Rate</div>
            </div>
            <div className="stat" style={{ textAlign: 'center' }}>
              <div className="stat-value" style={{ color: '#3b82f6', fontSize: 14, paddingTop: 4 }}>{res.analysis?.habit_stage}</div>
              <div className="stat-label">Habit Stage</div>
            </div>
          </div>
          {res.analysis?.behavioral_profile && <div className="alert-info" style={{ marginBottom: 12 }}><p style={{ fontSize: 13, color: '#93c5fd' }}>{res.analysis.behavioral_profile}</p></div>}
          <JsonResult data={res.analysis} title="Full Behavioral Analysis" />
        </div>
      )}
    </div>
  )
}

// ── Streak Tracker ────────────────────────────────────────────────────────────
function StreakTracker() {
  const [name, setName] = useState('Alex')
  const [datesText, setDatesText] = useState('2024-01-01\n2024-01-02\n2024-01-03\n2024-01-05\n2024-01-06\n2024-01-07\n2024-01-08\n2024-01-10\n2024-01-11\n2024-01-12')
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)

  const run = async () => {
    const dates = datesText.split('\n').map(d => d.trim()).filter(Boolean)
    if (dates.length === 0) return toast.error('Add at least one date')
    setLoading(true); setRes(null)
    try {
      const data = await habitAPI.streak({ user_name: name, workout_dates: dates })
      setRes(data)
      toast.success('Streak calculated!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="Your Name" value={name} onChange={setName} />
      </div>
      <Textarea label="Workout Dates (one per line, format: YYYY-MM-DD)" value={datesText} onChange={setDatesText}
        placeholder="2024-01-01&#10;2024-01-02&#10;2024-01-03" rows={8} />
      <button className="btn btn-purple" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Calculating...</> : '🔥 Calculate Streak'}
      </button>
      {loading && <Loading text="Computing your streak stats..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          <div style={{ textAlign: 'center', padding: '20px 0', marginBottom: 16 }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>{res.badge.split(' ').slice(-1)[0] || '🏆'}</div>
            <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 20, fontWeight: 700, color: '#fff' }}>{res.badge}</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {[
              { label: 'Current Streak', val: res.stats?.current_streak + ' days', color: '#a855f7' },
              { label: 'Longest Streak', val: res.stats?.longest_streak + ' days', color: '#eab308' },
              { label: 'Total Workouts', val: res.stats?.total_workouts, color: '#22c55e' },
              { label: 'Consistency', val: res.stats?.consistency_rate + '%', color: '#3b82f6' },
            ].map(s => (
              <div key={s.label} className="stat" style={{ textAlign: 'center' }}>
                <div className="stat-value" style={{ color: s.color }}>{s.val}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
          {res.stats?.days_since_start > 0 && (
            <div className="alert-info" style={{ marginTop: 12 }}>
              <p style={{ fontSize: 13, color: '#93c5fd' }}>📅 Training for {res.stats.days_since_start} days since {res.stats.first_workout_date}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Weekly Review ─────────────────────────────────────────────────────────────
function WeeklyReview() {
  const [f, setF] = useState({ user_name: 'Alex', workouts_planned: 5, workouts_completed: 3, total_minutes_exercised: 145, best_workout: 'Deadlift day — hit a new PR at 120kg', biggest_challenge_this_week: 'Skipped Wednesday due to work deadline', energy_average: 6 })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    setLoading(true); setRes(null)
    try {
      const data = await habitAPI.weeklyReview(f)
      setRes(data.review)
      toast.success('Weekly review ready!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const gradeColors = { 'A+': '#a855f7', 'A': '#22c55e', 'B': '#3b82f6', 'C': '#eab308', 'D': '#ef4444' }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="Your Name" value={f.user_name} onChange={v => s('user_name', v)} />
        <div>
          <label className="label">Avg Energy This Week — {f.energy_average}/10</label>
          <input type="range" min={1} max={10} value={f.energy_average} onChange={e => s('energy_average', +e.target.value)} style={{ width: '100%', accentColor: '#a855f7' }} />
        </div>
        <Input label="Workouts Planned" type="number" value={f.workouts_planned} onChange={v => s('workouts_planned', v)} />
        <Input label="Workouts Completed" type="number" value={f.workouts_completed} onChange={v => s('workouts_completed', v)} />
        <Input label="Total Minutes Exercised" type="number" value={f.total_minutes_exercised} onChange={v => s('total_minutes_exercised', v)} />
      </div>
      <Textarea label="Best Workout This Week" value={f.best_workout} onChange={v => s('best_workout', v)} rows={2} />
      <div style={{ marginTop: 12 }}>
        <Textarea label="Biggest Challenge This Week" value={f.biggest_challenge_this_week} onChange={v => s('biggest_challenge_this_week', v)} rows={2} />
      </div>
      <button className="btn btn-purple" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Reviewing...</> : '📝 Get Weekly Review'}
      </button>
      {loading && <Loading text="Generating your weekly performance report..." />}
      {res && !loading && (
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 56, fontWeight: 700, color: gradeColors[res.week_grade] || '#fff', lineHeight: 1 }}>{res.week_grade}</div>
            <div>
              <p style={{ fontSize: 14, color: '#d1d5db', maxWidth: 400 }}>{res.week_summary}</p>
            </div>
          </div>
          {res.celebration_points?.length > 0 && (
            <div className="alert-success">
              <p style={{ fontSize: 12, color: '#4ade80', fontWeight: 600, marginBottom: 6 }}>🎉 WINS THIS WEEK</p>
              {res.celebration_points.map((p, i) => <p key={i} style={{ fontSize: 12, color: '#86efac' }}>• {p}</p>)}
            </div>
          )}
          {res.next_week_plan && (
            <div className="card">
              <p style={{ fontSize: 14, fontWeight: 600, color: '#a855f7', marginBottom: 10, fontFamily: 'Rajdhani,sans-serif' }}>NEXT WEEK: {res.next_week_plan.focus_theme}</p>
              {res.next_week_plan.key_adjustments?.map((adj, i) => <p key={i} style={{ fontSize: 13, color: '#d1d5db', marginBottom: 4 }}>→ {adj}</p>)}
            </div>
          )}
          {res.motivational_close && <div className="alert-info"><p style={{ fontSize: 13, color: '#93c5fd', fontStyle: 'italic' }}>"{res.motivational_close}"</p></div>}
          <JsonResult data={res} title="Full Weekly Report" />
        </div>
      )}
    </div>
  )
}

export default function HabitTracker() {
  const [tab, setTab] = useState(0)
  const COMPS = [SkipPredictor, NudgeGenerator, OptimizeSchedule, HabitAnalysis, StreakTracker, WeeklyReview]
  const Active = COMPS[tab]
  return (
    <div className="page">
      <PageHeader icon="📅" title="AI Fitness Habit Tracker" subtitle="Skip prediction, nudges, schedule optimization & streak tracking" iconBg="bg-purple-500/10" iconColor="text-purple-400" />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      <div className="card"><Active /></div>
    </div>
  )
}

import { useState } from 'react'
import toast from 'react-hot-toast'
import { trainerAPI } from '../utils/api'
import {
  Loading, JsonResult, Input, Select, Textarea,
  Tabs, PageHeader, ScoreRing, TagList, ResultCard
} from '../components/UI'

const TABS = ['Workout Plan', 'Form Analyzer', 'Set Feedback', 'Log Workout', 'Performance Score', 'Exercise Info']

// ── Workout Plan ──────────────────────────────────────────────────────────────
function WorkoutPlan() {
  const [f, setF] = useState({
    age: 25, gender: 'male', weight_kg: 70, height_cm: 170,
    fitness_level: 'beginner', goal: 'muscle_gain', days_per_week: 4,
    available_equipment: 'full_gym', health_conditions: 'none',
    preferred_workout_style: 'any'
  })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    setLoading(true); setRes(null)
    try {
      const data = await trainerAPI.generatePlan(f)
      setRes(data)
      toast.success('Workout plan generated!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="form-grid-3" style={{ marginBottom: 16 }}>
        <Input label="Age" type="number" value={f.age} onChange={v => s('age', v)} />
        <Select label="Gender" value={f.gender} onChange={v => s('gender', v)}
          options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
        <Input label="Weight (kg)" type="number" value={f.weight_kg} onChange={v => s('weight_kg', v)} />
        <Input label="Height (cm)" type="number" value={f.height_cm} onChange={v => s('height_cm', v)} />
        <Select label="Fitness Level" value={f.fitness_level} onChange={v => s('fitness_level', v)}
          options={['beginner', 'intermediate', 'advanced']} />
        <Select label="Goal" value={f.goal} onChange={v => s('goal', v)}
          options={['weight_loss', 'muscle_gain', 'endurance', 'flexibility', 'athletic']} />
        <Select label="Days Per Week" value={f.days_per_week} onChange={v => s('days_per_week', v)}
          options={[2,3,4,5,6].map(n => ({ value: n, label: `${n} days` }))} />
        <Select label="Equipment" value={f.available_equipment} onChange={v => s('available_equipment', v)}
          options={['none', 'resistance_bands', 'dumbbells', 'barbell', 'full_gym']} />
        <Select label="Training Style" value={f.preferred_workout_style} onChange={v => s('preferred_workout_style', v)}
          options={['any', 'powerlifting', 'bodybuilding', 'functional', 'circuit', 'calisthenics']} />
      </div>
      <Textarea label="Health Conditions / Injuries" value={f.health_conditions}
        onChange={v => s('health_conditions', v)} placeholder="e.g. bad knees, shoulder pain, or 'none'" rows={2} />
      <button className="btn btn-green" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Generating...</> : '⚡ Generate Workout Plan'}
      </button>
      {loading && <Loading text="Building your personalized plan..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
            {[
              { label: 'BMI', value: res.bmi, sub: res.bmi_category, color: 'text-green-400' },
              { label: 'Days/Week', value: f.days_per_week, color: 'text-blue-400' },
              { label: 'Goal', value: f.goal.replace('_', ' '), color: 'text-yellow-400' },
            ].map(s => (
              <div key={s.label} className="stat">
                <div className={`stat-value ${s.color}`}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
                {s.sub && <div style={{ fontSize: 11, color: '#4b5563' }}>{s.sub}</div>}
              </div>
            ))}
          </div>
          {res.plan?.overview && (
            <div className="alert-info" style={{ marginBottom: 12 }}>
              <p style={{ fontSize: 13, color: '#93c5fd' }}>{res.plan.overview}</p>
            </div>
          )}
          <JsonResult data={res.plan} title="Full Weekly Plan" />
        </div>
      )}
    </div>
  )
}

// ── Form Analyzer ─────────────────────────────────────────────────────────────
function FormAnalyzer() {
  const [f, setF] = useState({
    exercise_name: 'Barbell Squat', body_part_focus: 'legs',
    sets_done: 3, reps_done: 8, weight_used_kg: 60,
    user_description: ''
  })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    if (!f.user_description) return toast.error('Describe how the movement felt')
    setLoading(true); setRes(null)
    try {
      const data = await trainerAPI.analyzeForm(f)
      setRes(data.analysis)
      toast.success('Form analyzed!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const gradeColor = { A: '#22c55e', B: '#3b82f6', C: '#eab308', D: '#ef4444' }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="Exercise Name" value={f.exercise_name} onChange={v => s('exercise_name', v)} placeholder="e.g. Deadlift" />
        <Input label="Body Part Focus" value={f.body_part_focus} onChange={v => s('body_part_focus', v)} placeholder="e.g. back, chest, legs" />
        <Input label="Sets Done" type="number" value={f.sets_done} onChange={v => s('sets_done', v)} />
        <Input label="Reps Done" type="number" value={f.reps_done} onChange={v => s('reps_done', v)} />
        <Input label="Weight Used (kg)" type="number" value={f.weight_used_kg} onChange={v => s('weight_used_kg', v)} />
      </div>
      <Textarea
        label="Describe the movement — how it felt, any discomfort, what was difficult"
        value={f.user_description}
        onChange={v => s('user_description', v)}
        placeholder="e.g. My lower back was rounding on the last 2 reps, knees felt unstable, struggled to keep chest up..."
        rows={4}
      />
      <button className="btn btn-green" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Analyzing...</> : '🔍 Analyze Form'}
      </button>
      {loading && <Loading text="Analyzing your movement pattern..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
            <ScoreRing score={res.form_score} label="Form Score" color={res.form_score >= 80 ? '#22c55e' : res.form_score >= 60 ? '#eab308' : '#ef4444'} />
            <div>
              <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 28, fontWeight: 700, color: gradeColor[res.form_grade?.[0]] || '#fff' }}>
                Grade: {res.form_grade}
              </div>
              <div style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>{res.overall_assessment}</div>
            </div>
          </div>
          {res.issues_detected?.length > 0 && (
            <div className="alert-danger" style={{ marginBottom: 12 }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#f87171', marginBottom: 8 }}>ISSUES DETECTED</p>
              {res.issues_detected.map((issue, i) => (
                <div key={i} style={{ marginBottom: 8, paddingBottom: 8, borderBottom: i < res.issues_detected.length - 1 ? '1px solid rgba(239,68,68,0.15)' : 'none' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span className={`badge ${issue.severity === 'Major' ? 'badge-red' : issue.severity === 'Moderate' ? 'badge-orange' : 'badge-yellow'}`}>{issue.severity}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#fca5a5' }}>{issue.issue}</span>
                    <span style={{ fontSize: 11, color: '#6b7280' }}>({issue.body_part})</span>
                  </div>
                  <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>{issue.description}</p>
                  <p style={{ fontSize: 12, color: '#4ade80', marginTop: 4 }}>✓ Fix: {issue.fix}</p>
                </div>
              ))}
            </div>
          )}
          {res.next_set_focus && (
            <div className="alert-success" style={{ marginBottom: 12 }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#4ade80', marginBottom: 4 }}>NEXT SET FOCUS</p>
              <p style={{ fontSize: 13, color: '#86efac' }}>{res.next_set_focus}</p>
            </div>
          )}
          <JsonResult data={res} title="Full Analysis" />
        </div>
      )}
    </div>
  )
}

// ── Set Feedback ──────────────────────────────────────────────────────────────
function SetFeedback() {
  const [f, setF] = useState({ exercise_name: 'Bench Press', rep_count: 10, set_number: 2, weight_kg: 80, rpe: 7, notes: '' })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    setLoading(true); setRes(null)
    try {
      const data = await trainerAPI.setFeedback(f)
      setRes(data.feedback)
      toast.success('Feedback ready!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="Exercise" value={f.exercise_name} onChange={v => s('exercise_name', v)} placeholder="e.g. Bent-over Row" />
        <Input label="Set Number" type="number" value={f.set_number} onChange={v => s('set_number', v)} min={1} />
        <Input label="Reps Completed" type="number" value={f.rep_count} onChange={v => s('rep_count', v)} />
        <Input label="Weight (kg)" type="number" value={f.weight_kg} onChange={v => s('weight_kg', v)} />
        <div>
          <label className="label">RPE (Effort) — {f.rpe}/10</label>
          <input type="range" min={1} max={10} value={f.rpe} onChange={e => s('rpe', +e.target.value)}
            style={{ width: '100%', accentColor: '#22c55e' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#4b5563', marginTop: 2 }}>
            <span>Easy (1)</span><span>Max Effort (10)</span>
          </div>
        </div>
      </div>
      <Textarea label="Optional Notes" value={f.notes} onChange={v => s('notes', v)} placeholder="e.g. Last 2 reps were grinders, grip started failing..." rows={2} />
      <button className="btn btn-green" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Getting Feedback...</> : '💬 Get Set Feedback'}
      </button>
      {loading && <Loading text="Processing your set..." />}
      {res && !loading && (
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <span className={`badge ${res.set_quality === 'Excellent' ? 'badge-green' : res.set_quality === 'Good' ? 'badge-blue' : res.set_quality === 'Moderate' ? 'badge-yellow' : 'badge-red'}`} style={{ fontSize: 13, padding: '6px 14px' }}>
              {res.set_quality}
            </span>
            <p style={{ fontSize: 13, color: '#d1d5db' }}>{res.feedback}</p>
          </div>
          {res.adjustment_for_next_set && (
            <ResultCard title="Next Set Recommendations" accent="#22c55e">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[
                  { label: 'Weight', val: res.adjustment_for_next_set.weight_change },
                  { label: 'Target Reps', val: res.adjustment_for_next_set.rep_target },
                  { label: 'Rest', val: `${res.adjustment_for_next_set.rest_recommendation_seconds}s` },
                  { label: 'Cue', val: res.adjustment_for_next_set.technique_cue },
                ].map(item => (
                  <div key={item.label} style={{ background: '#0e0e1a', borderRadius: 8, padding: '8px 12px', border: '1px solid #1e1e2e' }}>
                    <div className="stat-label">{item.label}</div>
                    <div style={{ fontSize: 13, color: '#e2e8f0', marginTop: 2 }}>{item.val}</div>
                  </div>
                ))}
              </div>
            </ResultCard>
          )}
          <p style={{ fontSize: 13, color: '#4ade80', fontStyle: 'italic' }}>💪 {res.motivation}</p>
        </div>
      )}
    </div>
  )
}

// ── Log Workout ───────────────────────────────────────────────────────────────
function LogWorkout() {
  const [exercises, setExercises] = useState([
    { name: 'Bench Press', sets: 4, reps: 10, weight_kg: 80 },
    { name: 'Incline Dumbbell Press', sets: 3, reps: 12, weight_kg: 30 },
  ])
  const [duration, setDuration] = useState(55)
  const [rpe, setRpe] = useState(7)
  const [notes, setNotes] = useState('')
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)

  const addExercise = () => setExercises(p => [...p, { name: '', sets: 3, reps: 10, weight_kg: 0 }])
  const removeExercise = (i) => setExercises(p => p.filter((_, j) => j !== i))
  const updateEx = (i, k, v) => setExercises(p => p.map((e, j) => j === i ? { ...e, [k]: v } : e))

  const run = async () => {
    if (exercises.some(e => !e.name)) return toast.error('Fill in all exercise names')
    setLoading(true); setRes(null)
    try {
      const data = await trainerAPI.logWorkout({ exercises, total_duration_minutes: duration, overall_rpe: rpe, notes })
      setRes(data)
      toast.success('Workout logged!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <p className="label" style={{ marginBottom: 0 }}>Exercises</p>
        <button className="btn btn-ghost" style={{ fontSize: 12, padding: '6px 12px' }} onClick={addExercise}>+ Add Exercise</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
        {exercises.map((ex, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: 8, alignItems: 'end', background: '#0e0e1a', borderRadius: 10, padding: 12, border: '1px solid #1e1e2e' }}>
            <div>
              {i === 0 && <label className="label">Exercise Name</label>}
              <input className="field" value={ex.name} onChange={e => updateEx(i, 'name', e.target.value)} placeholder="e.g. Squats" />
            </div>
            <div>
              {i === 0 && <label className="label">Sets</label>}
              <input className="field" type="number" value={ex.sets} onChange={e => updateEx(i, 'sets', +e.target.value)} />
            </div>
            <div>
              {i === 0 && <label className="label">Reps</label>}
              <input className="field" type="number" value={ex.reps} onChange={e => updateEx(i, 'reps', +e.target.value)} />
            </div>
            <div>
              {i === 0 && <label className="label">Weight (kg)</label>}
              <input className="field" type="number" value={ex.weight_kg} onChange={e => updateEx(i, 'weight_kg', +e.target.value)} />
            </div>
            <button onClick={() => removeExercise(i)} style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', fontSize: 18, paddingBottom: 2 }}>×</button>
          </div>
        ))}
      </div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="Total Duration (minutes)" type="number" value={duration} onChange={setDuration} />
        <div>
          <label className="label">Overall RPE — {rpe}/10</label>
          <input type="range" min={1} max={10} value={rpe} onChange={e => setRpe(+e.target.value)} style={{ width: '100%', accentColor: '#22c55e' }} />
        </div>
      </div>
      <Textarea label="Session Notes" value={notes} onChange={setNotes} placeholder="How did the session feel overall?" rows={2} />
      <button className="btn btn-green" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Saving...</> : '📋 Log Workout & Get Insights'}
      </button>
      {loading && <Loading text="Analyzing your session..." />}
      {res && !loading && <JsonResult data={res.insights} title="Session Insights" />}
    </div>
  )
}

// ── Performance Score ─────────────────────────────────────────────────────────
function PerformanceScore() {
  const [f, setF] = useState({ exercise_name: 'Deadlift', target_reps: 5, actual_reps: 5, target_weight_kg: 120, actual_weight_kg: 115, form_rating: 8, consistency_days: 4 })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    setLoading(true); setRes(null)
    try {
      const data = await trainerAPI.perfScore(f)
      setRes(data.score)
      toast.success('Score calculated!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const gradeColors = { 'S': '#a855f7', 'A': '#22c55e', 'B': '#3b82f6', 'C': '#eab308', 'D': '#ef4444' }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="Exercise" value={f.exercise_name} onChange={v => s('exercise_name', v)} />
        <div>
          <label className="label">Form Self-Rating — {f.form_rating}/10</label>
          <input type="range" min={1} max={10} value={f.form_rating} onChange={e => s('form_rating', +e.target.value)} style={{ width: '100%', accentColor: '#22c55e' }} />
        </div>
        <Input label="Target Reps" type="number" value={f.target_reps} onChange={v => s('target_reps', v)} />
        <Input label="Actual Reps" type="number" value={f.actual_reps} onChange={v => s('actual_reps', v)} />
        <Input label="Target Weight (kg)" type="number" value={f.target_weight_kg} onChange={v => s('target_weight_kg', v)} />
        <Input label="Actual Weight (kg)" type="number" value={f.actual_weight_kg} onChange={v => s('actual_weight_kg', v)} />
        <Input label="Training Days This Week" type="number" value={f.consistency_days} onChange={v => s('consistency_days', v)} min={0} max={7} />
      </div>
      <button className="btn btn-green" onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Calculating...</> : '📊 Calculate Performance Score'}
      </button>
      {loading && <Loading text="Calculating your score..." />}
      {res && !loading && (
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
            <ScoreRing score={res.overall_performance_score} size={90} color={gradeColors[res.performance_grade] || '#22c55e'} label="Overall" />
            <div>
              <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 32, fontWeight: 700, color: gradeColors[res.performance_grade] || '#fff' }}>
                Grade {res.performance_grade}
              </div>
              <div style={{ fontSize: 15, color: '#d1d5db', fontWeight: 600 }}>{res.performance_label}</div>
              <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>{res.weekly_progress_summary}</div>
            </div>
          </div>
          {res.score_breakdown && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {Object.entries(res.score_breakdown).map(([k, v]) => (
                <div key={k} className="stat" style={{ textAlign: 'center' }}>
                  <div className="stat-value text-green-400">{v}</div>
                  <div className="stat-label">{k.replace(/_/g, ' ')}</div>
                </div>
              ))}
            </div>
          )}
          {res.next_week_targets && (
            <ResultCard title="Next Week Targets" accent="#22c55e">
              <div className="form-grid-3">
                {[
                  { label: 'Target Reps', val: res.next_week_targets.target_reps },
                  { label: 'Target Weight', val: `${res.next_week_targets.target_weight_kg} kg` },
                  { label: 'Form Focus', val: res.next_week_targets.form_focus },
                ].map(item => (
                  <div key={item.label} style={{ background: '#0e0e1a', borderRadius: 8, padding: '10px 12px', border: '1px solid #1e1e2e' }}>
                    <div className="stat-label">{item.label}</div>
                    <div style={{ fontSize: 13, color: '#e2e8f0', marginTop: 3 }}>{item.val}</div>
                  </div>
                ))}
              </div>
            </ResultCard>
          )}
          <TagList items={res.key_wins || []} color="badge-green" />
        </div>
      )}
    </div>
  )
}

// ── Exercise Info ─────────────────────────────────────────────────────────────
function ExerciseInfo() {
  const [query, setQuery] = useState('Pull-up')
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)

  const run = async () => {
    if (!query) return toast.error('Enter exercise name')
    setLoading(true); setRes(null)
    try {
      const data = await trainerAPI.exerciseInfo(query)
      setRes(data.exercise)
      toast.success('Exercise loaded!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <input className="field" value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search any exercise e.g. Romanian Deadlift, Push-up, Plank..."
          onKeyDown={e => e.key === 'Enter' && run()}
          style={{ flex: 1 }} />
        <button className="btn btn-green" onClick={run} disabled={loading}>
          {loading ? <div className="loader" /> : '🔍 Search'}
        </button>
      </div>
      {loading && <Loading text="Fetching exercise details..." />}
      {res && !loading && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="card">
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 22, fontWeight: 700, color: '#fff' }}>{res.name}</h2>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                    <span className="badge badge-green">{res.category}</span>
                    <span className="badge badge-blue">{res.difficulty}</span>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <p className="label">Primary Muscles</p>
                <TagList items={res.primary_muscles || []} color="badge-green" />
              </div>
              <div style={{ marginTop: 10 }}>
                <p className="label">Secondary Muscles</p>
                <TagList items={res.secondary_muscles || []} color="badge-blue" />
              </div>
              <div style={{ marginTop: 10 }}>
                <p className="label">Equipment</p>
                <TagList items={res.equipment_needed || []} color="badge-yellow" />
              </div>
            </div>
            <div className="card">
              <p className="label" style={{ marginBottom: 8 }}>Recommended Sets × Reps</p>
              {res.recommended_sets_reps && Object.entries(res.recommended_sets_reps).map(([goal, scheme]) => (
                <div key={goal} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #1e1e2e', fontSize: 13 }}>
                  <span style={{ color: '#6b7280', textTransform: 'capitalize' }}>{goal}</span>
                  <span style={{ color: '#22c55e', fontFamily: 'JetBrains Mono', fontWeight: 600 }}>{scheme}</span>
                </div>
              ))}
            </div>
            <div className="card">
              <p className="label" style={{ marginBottom: 8 }}>Benefits</p>
              {res.benefits?.map((b, i) => <p key={i} style={{ fontSize: 13, color: '#9ca3af', marginBottom: 4 }}>• {b}</p>)}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="card">
              <p className="label" style={{ marginBottom: 10 }}>How To Perform</p>
              {res.step_by_step?.map((step, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
                  <div style={{ width: 24, height: 24, borderRadius: 6, background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: '#22c55e', fontWeight: 700, flexShrink: 0 }}>
                    {step.step || i + 1}
                  </div>
                  <p style={{ fontSize: 13, color: '#d1d5db', lineHeight: 1.5 }}>{step.instruction}</p>
                </div>
              ))}
              {res.breathing_cue && (
                <div className="alert-info" style={{ marginTop: 8 }}>
                  <p style={{ fontSize: 12, color: '#93c5fd' }}>🫁 {res.breathing_cue}</p>
                </div>
              )}
            </div>
            <div className="card">
              <p className="label" style={{ marginBottom: 8 }}>Common Mistakes</p>
              {res.common_mistakes?.map((m, i) => (
                <div key={i} style={{ marginBottom: 8, padding: '8px 10px', background: 'rgba(239,68,68,0.06)', borderRadius: 8, border: '1px solid rgba(239,68,68,0.12)' }}>
                  <p style={{ fontSize: 12, color: '#f87171', fontWeight: 600 }}>{m.mistake}</p>
                  <p style={{ fontSize: 12, color: '#4ade80', marginTop: 3 }}>Fix: {m.fix}</p>
                </div>
              ))}
            </div>
            {res.pro_tip && (
              <div className="alert-warn">
                <p style={{ fontSize: 12, color: '#fde68a', fontWeight: 600 }}>⭐ Pro Tip</p>
                <p style={{ fontSize: 13, color: '#fef3c7', marginTop: 4 }}>{res.pro_tip}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function GymTrainer() {
  const [tab, setTab] = useState(0)
  const COMPS = [WorkoutPlan, FormAnalyzer, SetFeedback, LogWorkout, PerformanceScore, ExerciseInfo]
  const Active = COMPS[tab]

  return (
    <div className="page">
      <PageHeader icon="🏋️" title="AI Gym Trainer" subtitle="Workout plans, form analysis, rep feedback & performance scoring" iconBg="bg-green-500/10" iconColor="text-green-400" />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      <div className="card"><Active /></div>
    </div>
  )
}

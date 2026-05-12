import { useState } from 'react'
import toast from 'react-hot-toast'
import { recommenderAPI } from '../utils/api'
import { Loading, JsonResult, Input, Select, Textarea, Tabs, PageHeader, TagList, ResultCard } from '../components/UI'

const TABS = ['Find Gyms', 'Program Recommender', 'Fitness Challenge', 'Training Style Match', 'Search Gyms']

// ── Find Gyms ─────────────────────────────────────────────────────────────────
function FindGyms() {
  const [f, setF] = useState({
    city: 'Bengaluru', area_or_locality: 'Koramangala',
    fitness_goals: ['muscle_gain', 'strength'],
    budget_inr_per_month: 2500,
    preferred_gym_type: 'commercial',
    amenities_needed: ['parking', 'locker rooms', 'ac'],
    distance_preference_km: 5,
    schedule: 'morning'
  })
  const [goalsInput, setGoalsInput] = useState('muscle_gain, strength')
  const [amenitiesInput, setAmenitiesInput] = useState('parking, locker rooms, ac')
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    const payload = {
      ...f,
      fitness_goals: goalsInput.split(',').map(g => g.trim()).filter(Boolean),
      amenities_needed: amenitiesInput.split(',').map(a => a.trim()).filter(Boolean),
    }
    setLoading(true); setRes(null)
    try {
      const data = await recommenderAPI.recommendGyms(payload)
      setRes(data)
      toast.success('Gym recommendations ready!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="City" value={f.city} onChange={v => s('city', v)} placeholder="e.g. Bengaluru, Mumbai" />
        <Input label="Area / Locality" value={f.area_or_locality} onChange={v => s('area_or_locality', v)} placeholder="e.g. Koramangala, Bandra" />
        <Input label="Fitness Goals (comma separated)" value={goalsInput} onChange={setGoalsInput} placeholder="muscle_gain, weight_loss, cardio" />
        <Input label="Monthly Budget (₹)" type="number" value={f.budget_inr_per_month} onChange={v => s('budget_inr_per_month', v)} />
        <Select label="Gym Type" value={f.preferred_gym_type} onChange={v => s('preferred_gym_type', v)}
          options={['commercial', 'boutique', 'crossfit', 'yoga', 'home_gym', 'any']} />
        <Select label="Schedule Preference" value={f.schedule} onChange={v => s('schedule', v)}
          options={['morning', 'afternoon', 'evening', 'flexible']} />
        <Input label="Max Distance (km)" type="number" value={f.distance_preference_km} onChange={v => s('distance_preference_km', v)} />
        <Input label="Required Amenities (comma separated)" value={amenitiesInput} onChange={setAmenitiesInput} placeholder="parking, ac, pool, sauna" />
      </div>
      <button className="btn btn-blue" onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Finding Gyms...</> : '📍 Find Best Gyms'}
      </button>
      {loading && <Loading text="Searching gyms in your area..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          {res.recommendations?.recommendation_summary && (
            <div className="alert-info" style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 13, color: '#93c5fd' }}>{res.recommendations.recommendation_summary}</p>
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {res.recommendations?.gym_recommendations?.map((gym, i) => (
              <div key={i} className="card" style={{ borderLeft: `3px solid ${i === 0 ? '#22c55e' : i === 1 ? '#3b82f6' : '#eab308'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 18, fontWeight: 700, color: '#fff' }}>#{gym.rank} {gym.gym_name}</span>
                      <span className="badge badge-green">{gym.match_score_percent}% match</span>
                    </div>
                    <p style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>📍 {gym.likely_location} • {gym.gym_type}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 20, fontWeight: 700, color: '#22c55e' }}>
                      ₹{gym.estimated_monthly_fee_inr?.toLocaleString()}
                    </div>
                    <div style={{ fontSize: 11, color: '#6b7280' }}>per month</div>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: '#d1d5db', margin: '10px 0 8px' }}>{gym.best_for}</p>
                <TagList items={gym.key_features || []} color="badge-blue" />
                {gym.tips_for_this_gym && (
                  <p style={{ fontSize: 12, color: '#4ade80', marginTop: 10 }}>💡 {gym.tips_for_this_gym}</p>
                )}
              </div>
            ))}
          </div>
          <JsonResult data={res.recommendations} title="Full Details" />
        </div>
      )}
    </div>
  )
}

// ── Program Recommender ───────────────────────────────────────────────────────
function ProgramRecommender() {
  const [f, setF] = useState({
    fitness_level: 'intermediate', primary_goal: 'muscle_gain',
    available_days_per_week: 4, program_duration_weeks: 12,
    equipment_access: 'full_gym', time_per_session_minutes: 60,
    training_history: '1 year of casual lifting', specific_interests: 'powerlifting style'
  })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    setLoading(true); setRes(null)
    try {
      const data = await recommenderAPI.recommendProgram(f)
      setRes(data.program)
      toast.success('Program recommendation ready!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Select label="Fitness Level" value={f.fitness_level} onChange={v => s('fitness_level', v)}
          options={['beginner', 'intermediate', 'advanced']} />
        <Select label="Primary Goal" value={f.primary_goal} onChange={v => s('primary_goal', v)}
          options={['muscle_gain', 'weight_loss', 'strength', 'endurance', 'athletic_performance', 'general_fitness']} />
        <Select label="Days Per Week" value={f.available_days_per_week} onChange={v => s('available_days_per_week', v)}
          options={[2,3,4,5,6].map(n => ({ value: n, label: `${n} days` }))} />
        <Select label="Program Duration" value={f.program_duration_weeks} onChange={v => s('program_duration_weeks', v)}
          options={[4,6,8,12,16].map(n => ({ value: n, label: `${n} weeks` }))} />
        <Select label="Equipment Access" value={f.equipment_access} onChange={v => s('equipment_access', v)}
          options={['none', 'minimal', 'full_gym']} />
        <Input label="Time Per Session (min)" type="number" value={f.time_per_session_minutes} onChange={v => s('time_per_session_minutes', v)} />
      </div>
      <Input label="Training History" value={f.training_history} onChange={v => s('training_history', v)} placeholder="e.g. 1 year casual lifting, never trained before..." />
      <div style={{ marginTop: 12 }}>
        <Input label="Specific Interests / Preferences" value={f.specific_interests} onChange={v => s('specific_interests', v)} placeholder="e.g. powerlifting style, love HIIT, prefer compound movements..." />
      </div>
      <button className="btn btn-blue" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Finding Program...</> : '🎯 Get Program Recommendation'}
      </button>
      {loading && <Loading text="Matching you to the best program..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          {res.top_recommendation && (
            <div className="card" style={{ borderTop: '3px solid #3b82f6', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                <div>
                  <h3 style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 22, fontWeight: 700, color: '#fff' }}>
                    ⭐ {res.top_recommendation.program_name}
                  </h3>
                  <p style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>by {res.top_recommendation.creator}</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span className="badge badge-blue">Difficulty: {res.top_recommendation.difficulty}/10</span>
                  <span className="badge badge-green">{res.top_recommendation.time_commitment_hours_per_week}h/week</span>
                </div>
              </div>
              <div className="alert-info" style={{ marginBottom: 12 }}>
                <p style={{ fontSize: 13, color: '#93c5fd' }}>{res.top_recommendation.why_perfect_for_you}</p>
              </div>
              <p style={{ fontSize: 13, color: '#9ca3af', marginBottom: 10 }}>{res.top_recommendation.philosophy}</p>
              <div>
                <p className="label" style={{ marginBottom: 8 }}>Weekly Breakdown</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {res.top_recommendation.weekly_breakdown?.map((d, i) => (
                    <div key={i} style={{ display: 'flex', gap: 12, padding: '8px 12px', background: '#0e0e1a', borderRadius: 8, border: '1px solid #1e1e2e', fontSize: 13 }}>
                      <span style={{ color: '#3b82f6', fontWeight: 600, minWidth: 60 }}>{d.day}</span>
                      <span style={{ color: '#d1d5db' }}>{d.focus}</span>
                    </div>
                  ))}
                </div>
              </div>
              {res.top_recommendation.expected_results_by_week && (
                <div style={{ marginTop: 12 }}>
                  <p className="label" style={{ marginBottom: 8 }}>Expected Results</p>
                  <div className="form-grid-3">
                    {Object.entries(res.top_recommendation.expected_results_by_week).map(([w, r]) => (
                      <div key={w} style={{ background: '#0e0e1a', borderRadius: 8, padding: '10px 12px', border: '1px solid #1e1e2e' }}>
                        <div className="stat-label">{w.replace('_', ' ')}</div>
                        <div style={{ fontSize: 12, color: '#e2e8f0', marginTop: 4 }}>{r}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <JsonResult data={res} title="Full Recommendation" />
        </div>
      )}
    </div>
  )
}

// ── Fitness Challenge ─────────────────────────────────────────────────────────
function FitnessChallenge() {
  const [f, setF] = useState({ challenge_type: '30_day', fitness_level: 'intermediate', duration_days: 30, goal: 'Build consistency and improve overall fitness', available_equipment: 'none' })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    setLoading(true); setRes(null)
    try {
      const data = await recommenderAPI.challenge(f)
      setRes(data.challenge)
      toast.success('Challenge created!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Select label="Challenge Type" value={f.challenge_type} onChange={v => s('challenge_type', v)}
          options={[
            { value: 'strength', label: 'Strength Challenge' },
            { value: 'endurance', label: 'Endurance Challenge' },
            { value: 'weight_loss', label: 'Weight Loss Challenge' },
            { value: 'flexibility', label: 'Flexibility Challenge' },
            { value: '30_day', label: '30-Day All-Around Challenge' },
          ]} />
        <Select label="Fitness Level" value={f.fitness_level} onChange={v => s('fitness_level', v)}
          options={['beginner', 'intermediate', 'advanced']} />
        <Select label="Duration" value={f.duration_days} onChange={v => s('duration_days', +v)}
          options={[7, 14, 21, 30, 60].map(n => ({ value: n, label: `${n} Days` }))} />
        <Select label="Equipment" value={f.available_equipment} onChange={v => s('available_equipment', v)}
          options={['none', 'resistance_bands', 'dumbbells', 'full_gym']} />
      </div>
      <Textarea label="Challenge Goal" value={f.goal} onChange={v => s('goal', v)} placeholder="What do you want to achieve?" rows={2} />
      <button className="btn btn-blue" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Creating...</> : '🔥 Create Fitness Challenge'}
      </button>
      {loading && <Loading text="Building your challenge plan..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          <div style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(139,92,246,0.1))', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 14, padding: 20, marginBottom: 16, textAlign: 'center' }}>
            <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 26, fontWeight: 700, color: '#fff' }}>{res.challenge_name}</div>
            <div style={{ fontSize: 14, color: '#93c5fd', marginTop: 4 }}>{res.tagline}</div>
            <p style={{ fontSize: 13, color: '#6b7280', marginTop: 8 }}>{res.challenge_overview}</p>
          </div>
          {res.phases?.[0]?.daily_tasks && (
            <div className="card" style={{ marginBottom: 16 }}>
              <p className="label" style={{ marginBottom: 10 }}>First 7 Days</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {res.phases[0].daily_tasks.slice(0, 7).map((task, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, padding: '8px 12px', background: '#0e0e1a', borderRadius: 8, border: '1px solid #1e1e2e', alignItems: 'center' }}>
                    <div style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#60a5fa', flexShrink: 0 }}>
                      {task.day}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, color: '#d1d5db' }}>{task.workout}</p>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <span className="badge badge-blue">{task.duration_minutes}min</span>
                      <span className={`badge ${task.intensity === 'High' ? 'badge-red' : task.intensity === 'Medium' ? 'badge-yellow' : 'badge-green'}`}>{task.intensity}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {res.progress_milestones && (
            <div className="card" style={{ marginBottom: 16 }}>
              <p className="label" style={{ marginBottom: 10 }}>Milestones & Rewards</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {res.progress_milestones.map((m, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '8px 12px', background: '#0e0e1a', borderRadius: 8, border: '1px solid #1e1e2e' }}>
                    <span className="badge badge-yellow">Day {m.day}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: 13, color: '#d1d5db', fontWeight: 500 }}>{m.milestone}</p>
                      <p style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>🎁 {m.reward}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <JsonResult data={res} title="Full Challenge Plan" />
        </div>
      )}
    </div>
  )
}

// ── Training Style Match ──────────────────────────────────────────────────────
function TrainingStyleMatch() {
  const [f, setF] = useState({
    personality: 'competitive', time_available_minutes: 60,
    fitness_goal: 'muscle_gain',
    enjoys: ['lifting heavy', 'tracking progress', 'compound movements'],
    dislikes: ['cardio machines', 'group classes'],
  })
  const [enjoysInput, setEnjoysInput] = useState('lifting heavy, tracking progress, compound movements')
  const [dislikesInput, setDislikesInput] = useState('cardio machines, group classes')
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    const payload = {
      ...f,
      enjoys: enjoysInput.split(',').map(e => e.trim()).filter(Boolean),
      dislikes: dislikesInput.split(',').map(e => e.trim()).filter(Boolean),
    }
    setLoading(true); setRes(null)
    try {
      const data = await recommenderAPI.matchStyle(payload)
      setRes(data.style_match)
      toast.success('Training style matched!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Select label="Personality Type" value={f.personality} onChange={v => s('personality', v)}
          options={['competitive', 'social', 'solo', 'data_driven', 'adventurous', 'disciplined']} />
        <Select label="Fitness Goal" value={f.fitness_goal} onChange={v => s('fitness_goal', v)}
          options={['muscle_gain', 'weight_loss', 'strength', 'endurance', 'general_fitness']} />
        <Input label="Time Available (min/session)" type="number" value={f.time_available_minutes} onChange={v => s('time_available_minutes', v)} />
      </div>
      <div className="form-grid" style={{ marginBottom: 16 }}>
        <Input label="What you enjoy (comma separated)" value={enjoysInput} onChange={setEnjoysInput} placeholder="e.g. lifting heavy, music, outdoors, competition" />
        <Input label="What you dislike (comma separated)" value={dislikesInput} onChange={setDislikesInput} placeholder="e.g. running, group classes, early mornings" />
      </div>
      <button className="btn btn-blue" onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Matching...</> : '🧬 Match My Training Style'}
      </button>
      {loading && <Loading text="Analyzing your fitness personality..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          {res.primary_style_match && (
            <div className="card" style={{ borderTop: '3px solid #3b82f6', marginBottom: 16 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ fontSize: 36 }}>🎯</div>
                <div>
                  <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 22, fontWeight: 700, color: '#fff' }}>{res.primary_style_match.style_name}</div>
                  <span className="badge badge-blue">{res.primary_style_match.match_percentage}% match</span>
                </div>
              </div>
              <div className="alert-info" style={{ marginTop: 12 }}>
                <p style={{ fontSize: 13, color: '#93c5fd' }}>{res.primary_style_match.why_perfect}</p>
              </div>
              <p style={{ fontSize: 13, color: '#9ca3af', marginTop: 10 }}>{res.primary_style_match.typical_session}</p>
            </div>
          )}
          {res.first_step && (
            <div className="alert-success">
              <p style={{ fontSize: 12, fontWeight: 600, color: '#4ade80', marginBottom: 4 }}>FIRST ACTION STEP</p>
              <p style={{ fontSize: 13, color: '#86efac' }}>{res.first_step}</p>
            </div>
          )}
          <JsonResult data={res} title="Full Style Profile" />
        </div>
      )}
    </div>
  )
}

// ── Search Gyms ───────────────────────────────────────────────────────────────
function SearchGyms() {
  const [f, setF] = useState({ location: 'Bengaluru, Indiranagar', gym_type: 'any', budget_range: 'mid-range', special_requirements: 'none' })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    setLoading(true); setRes(null)
    try {
      const data = await recommenderAPI.searchGyms(f)
      setRes(data.results)
      toast.success(`Found gyms in ${f.location}!`)
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="Location (City + Area)" value={f.location} onChange={v => s('location', v)} placeholder="e.g. Bengaluru, Koramangala" />
        <Select label="Gym Type" value={f.gym_type} onChange={v => s('gym_type', v)}
          options={['any', 'commercial', 'boutique', 'crossfit', 'yoga', 'functional_fitness']} />
        <Select label="Budget Range" value={f.budget_range} onChange={v => s('budget_range', v)}
          options={['budget', 'mid-range', 'premium']} />
        <Input label="Special Requirements" value={f.special_requirements} onChange={v => s('special_requirements', v)} placeholder="e.g. pool, women-only, 24hr access, parking" />
      </div>
      <button className="btn btn-blue" onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Searching...</> : '🔍 Search Gyms'}
      </button>
      {loading && <Loading text="Searching local gym database..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          {res.area_overview && <div className="alert-info" style={{ marginBottom: 16 }}><p style={{ fontSize: 13, color: '#93c5fd' }}>{res.area_overview}</p></div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {res.gyms?.map((gym, i) => (
              <div key={i} className="card" style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16 }}>
                <div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 18, fontWeight: 700, color: '#fff' }}>{gym.name}</span>
                    <span className="badge badge-yellow">⭐ {gym.rating}</span>
                    <span className="badge badge-blue">{gym.type}</span>
                  </div>
                  <p style={{ fontSize: 12, color: '#6b7280', marginTop: 3 }}>📍 {gym.area} • 🕐 {gym.operating_hours}</p>
                  <TagList items={gym.facilities || []} color="badge-blue" />
                  <p style={{ fontSize: 12, color: '#6b7280', marginTop: 8 }}>{gym.best_suited_for}</p>
                  {gym.visit_recommendation && <p style={{ fontSize: 12, color: '#4ade80', marginTop: 6 }}>💡 {gym.visit_recommendation}</p>}
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 20, fontWeight: 700, color: '#22c55e' }}>₹{gym.estimated_monthly_fee_inr?.toLocaleString()}</div>
                  <div style={{ fontSize: 10, color: '#6b7280' }}>per month</div>
                </div>
              </div>
            ))}
          </div>
          <JsonResult data={res} title="Full Search Results" />
        </div>
      )}
    </div>
  )
}

export default function GymRecommender() {
  const [tab, setTab] = useState(0)
  const COMPS = [FindGyms, ProgramRecommender, FitnessChallenge, TrainingStyleMatch, SearchGyms]
  const Active = COMPS[tab]
  return (
    <div className="page">
      <PageHeader icon="📍" title="Gym Recommender & Planner" subtitle="Find gyms, programs, challenges & your perfect training style" iconBg="bg-blue-500/10" iconColor="text-blue-400" />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      <div className="card"><Active /></div>
    </div>
  )
}

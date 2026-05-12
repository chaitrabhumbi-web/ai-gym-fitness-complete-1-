import { useState, useRef, useEffect } from 'react'
import toast from 'react-hot-toast'
import { buddyAPI } from '../utils/api'
import { Loading, JsonResult, Input, Select, Textarea, Tabs, PageHeader, ResultCard } from '../components/UI'

const TABS = ['Chat with FitBuddy', 'Daily Check-In', 'Sentiment Analyzer', 'Get Motivation', 'Celebrate', 'Emotional Support']

// ── Chat ──────────────────────────────────────────────────────────────────────
function Chat() {
  const [msgs, setMsgs] = useState([
    {
      role: 'model',
      text: "Hey! 💪 I'm FitBuddy, your AI fitness companion. I'm here to motivate you, answer your fitness questions, help you plan workouts, and keep you accountable. What's on your mind today?"
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const [profile, setProfile] = useState({ name: 'Alex', goal: 'muscle gain', level: 'intermediate', streak: 7 })
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs])

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    setMsgs(p => [...p, { role: 'user', text }])
    setLoading(true)

    try {
      const data = await buddyAPI.chat({
        user_name: profile.name,
        message: text,
        conversation_history: history,
        user_profile: profile
      })
      const reply = data.response
      setMsgs(p => [...p, { role: 'model', text: reply }])
      setHistory(p => [...p,
        { role: 'user', parts: text },
        { role: 'model', parts: reply }
      ])
    } catch (e) {
      toast.error(e.message)
      setMsgs(p => [...p, { role: 'model', text: "Oops! Had a connection issue. Try again! 💪" }])
    }
    setLoading(false)
  }

  const quickPrompts = [
    "I'm feeling lazy today 😔",
    "Give me a quick 15-min home workout",
    "Should I train if I'm sore?",
    "How do I break a plateau?",
    "Best post-workout nutrition tips?",
    "I just crushed my workout! 🔥",
    "I missed a week of training...",
    "Help me stay motivated"
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 580 }}>
      {/* Profile bar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 10, flexWrap: 'wrap', alignItems: 'center', padding: '8px 12px', background: '#0e0e1a', borderRadius: 10, border: '1px solid #1e1e2e' }}>
        <span style={{ fontSize: 11, color: '#6b7280', fontWeight: 600, letterSpacing: '0.04em' }}>PROFILE:</span>
        {[
          { label: 'Name', key: 'name', type: 'text', width: 90 },
          { label: 'Goal', key: 'goal', type: 'text', width: 110 },
          { label: 'Level', key: 'level', type: 'text', width: 100 },
          { label: 'Streak (days)', key: 'streak', type: 'number', width: 70 },
        ].map(f => (
          <div key={f.key} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ fontSize: 10, color: '#6b7280' }}>{f.label}:</span>
            <input
              type={f.type}
              value={profile[f.key]}
              onChange={e => setProfile(p => ({ ...p, [f.key]: f.type === 'number' ? +e.target.value : e.target.value }))}
              style={{ width: f.width, background: '#080810', border: '1px solid #1e1e2e', borderRadius: 6, padding: '3px 8px', color: '#e2e8f0', fontSize: 12, outline: 'none' }}
            />
          </div>
        ))}
        <button onClick={() => { setMsgs([{ role: 'model', text: "Hey! 💪 I'm FitBuddy, your AI fitness companion. What's on your mind today?" }]); setHistory([]) }}
          style={{ fontSize: 10, padding: '4px 10px', background: '#1a1a2e', border: '1px solid #1e1e2e', borderRadius: 6, color: '#6b7280', cursor: 'pointer', marginLeft: 'auto' }}>
          Clear Chat
        </button>
      </div>

      {/* Quick prompts */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
        {quickPrompts.map(q => (
          <button key={q} onClick={() => setInput(q)}
            style={{ fontSize: 11, padding: '5px 11px', borderRadius: 99, background: '#0e0e1a', border: '1px solid #1e1e2e', color: '#6b7280', cursor: 'pointer', transition: 'all 0.15s', whiteSpace: 'nowrap' }}
            onMouseEnter={e => { e.currentTarget.style.color = '#f472b6'; e.currentTarget.style.borderColor = 'rgba(236,72,153,0.4)' }}
            onMouseLeave={e => { e.currentTarget.style.color = '#6b7280'; e.currentTarget.style.borderColor = '#1e1e2e' }}
          >{q}</button>
        ))}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 4, marginBottom: 12 }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', gap: 8, alignItems: 'flex-end' }}>
            {m.role === 'model' && (
              <div style={{
                width: 30, height: 30, borderRadius: 10,
                background: 'linear-gradient(135deg, rgba(236,72,153,0.2), rgba(168,85,247,0.2))',
                border: '1px solid rgba(236,72,153,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 15, flexShrink: 0
              }}>💪</div>
            )}
            <div
              className={m.role === 'user' ? 'bubble-user' : 'bubble-buddy'}
              style={{ maxWidth: '76%', padding: '10px 14px', fontSize: 13, lineHeight: 1.65, color: '#e2e8f0', whiteSpace: 'pre-wrap' }}
            >
              {m.text}
            </div>
            {m.role === 'user' && (
              <div style={{
                width: 30, height: 30, borderRadius: 10,
                background: 'rgba(34,197,94,0.15)',
                border: '1px solid rgba(34,197,94,0.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, flexShrink: 0
              }}>🙂</div>
            )}
          </div>
        ))}

        {loading && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <div style={{ width: 30, height: 30, borderRadius: 10, background: 'linear-gradient(135deg, rgba(236,72,153,0.2), rgba(168,85,247,0.2))', border: '1px solid rgba(236,72,153,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 }}>💪</div>
            <div className="bubble-buddy" style={{ padding: '12px 16px' }}>
              <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                {[0, 200, 400].map(d => (
                  <div key={d} style={{ width: 6, height: 6, borderRadius: '50%', background: '#ec4899', animation: 'livePulse 1.4s ease-in-out infinite', animationDelay: `${d}ms` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 10 }}>
        <input
          className="field"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Message FitBuddy... (Enter to send)"
          style={{ flex: 1 }}
        />
        <button className="btn btn-pink" onClick={send} disabled={loading || !input.trim()} style={{ flexShrink: 0 }}>
          {loading ? <div className="loader" /> : '➤ Send'}
        </button>
      </div>
    </div>
  )
}

// ── Daily Check-In ────────────────────────────────────────────────────────────
function DailyCheckIn() {
  const [f, setF] = useState({
    user_name: 'Alex',
    mood: 'good',
    physical_feeling: 'normal',
    motivation_level: 6,
    sleep_quality: 'good',
    what_went_well: 'Completed all sets yesterday',
    what_was_hard: 'Almost skipped the last exercise',
    todays_goal: 'Hit the gym after work and not skip cardio'
  })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    setLoading(true); setRes(null)
    try {
      const data = await buddyAPI.checkIn(f)
      setRes(data.check_in)
      toast.success('Check-in processed!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const moodOptions = [
    { value: 'great', label: '🤩 Great' },
    { value: 'good', label: '😊 Good' },
    { value: 'okay', label: '😐 Okay' },
    { value: 'tired', label: '😴 Tired' },
    { value: 'stressed', label: '😰 Stressed' },
    { value: 'unmotivated', label: '😔 Unmotivated' },
    { value: 'injured', label: '🤕 Injured' },
  ]

  const readinessColor = res ? (
    res.readiness_score >= 75 ? '#22c55e' :
    res.readiness_score >= 50 ? '#eab308' :
    res.readiness_score >= 25 ? '#f97316' : '#ef4444'
  ) : '#22c55e'

  return (
    <div>
      <div className="form-grid-3" style={{ marginBottom: 16 }}>
        <Input label="Your Name" value={f.user_name} onChange={v => s('user_name', v)} />
        <Select label="Today's Mood" value={f.mood} onChange={v => s('mood', v)} options={moodOptions} />
        <Select label="Physical Feeling" value={f.physical_feeling} onChange={v => s('physical_feeling', v)}
          options={[
            { value: 'energetic', label: '⚡ Energetic' },
            { value: 'normal', label: '😐 Normal' },
            { value: 'sore', label: '💢 Sore' },
            { value: 'very_sore', label: '😣 Very Sore' },
            { value: 'exhausted', label: '😵 Exhausted' },
            { value: 'injured', label: '🤕 Injured' },
          ]} />
        <Select label="Sleep Quality" value={f.sleep_quality} onChange={v => s('sleep_quality', v)}
          options={[
            { value: 'great', label: '😴 Great (7-9hrs)' },
            { value: 'good', label: '🙂 Good (6-7hrs)' },
            { value: 'poor', label: '😕 Poor (4-6hrs)' },
            { value: 'terrible', label: '😩 Terrible (<4hrs)' },
          ]} />
        <div>
          <label className="label">Motivation Level — {f.motivation_level}/10</label>
          <input type="range" min={1} max={10} value={f.motivation_level}
            onChange={e => s('motivation_level', +e.target.value)}
            style={{ width: '100%', accentColor: '#ec4899' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#4b5563', marginTop: 2 }}>
            <span>No motivation (1)</span><span>Unstoppable (10)</span>
          </div>
        </div>
      </div>
      <div className="form-grid" style={{ gap: 12, marginBottom: 16 }}>
        <Textarea label="What went well recently?" value={f.what_went_well} onChange={v => s('what_went_well', v)} rows={2} placeholder="e.g. Hit a new PR, stayed consistent, ate clean..." />
        <Textarea label="What was challenging?" value={f.what_was_hard} onChange={v => s('what_was_hard', v)} rows={2} placeholder="e.g. Almost skipped training, stress eating..." />
        <Textarea label="Today's fitness goal" value={f.todays_goal} onChange={v => s('todays_goal', v)} rows={2} placeholder="e.g. Train legs and do 20 min cardio after work..." />
      </div>
      <button className="btn btn-pink" onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Processing...</> : '✅ Submit Daily Check-In'}
      </button>
      {loading && <Loading text="FitBuddy is reviewing your day..." />}
      {res && !loading && (
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Greeting */}
          <div style={{ background: 'linear-gradient(135deg, rgba(236,72,153,0.08), rgba(168,85,247,0.08))', border: '1px solid rgba(236,72,153,0.2)', borderRadius: 14, padding: 18 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 28, flexShrink: 0 }}>{res.mood_emoji || '💪'}</span>
              <p style={{ fontSize: 14, color: '#fce7f3', lineHeight: 1.7 }}>{res.personalized_greeting}</p>
            </div>
          </div>

          {/* Readiness */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
            <div className="stat" style={{ textAlign: 'center' }}>
              <div className="stat-value" style={{ color: readinessColor, fontSize: 36 }}>{res.readiness_score}</div>
              <div className="stat-label">Readiness Score</div>
              <div style={{ fontSize: 11, color: readinessColor, marginTop: 4, fontWeight: 600 }}>{res.readiness_verdict}</div>
            </div>
            {res.todays_recommendation && (
              <div className="card">
                <p style={{ fontSize: 11, color: '#6b7280', fontWeight: 600, letterSpacing: '0.04em', marginBottom: 8 }}>TODAY'S RECOMMENDATION</p>
                <p style={{ fontSize: 14, color: '#fff', fontWeight: 600, fontFamily: 'Rajdhani,sans-serif' }}>{res.todays_recommendation.workout_type}</p>
                <p style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
                  {res.todays_recommendation.duration_minutes} min •{' '}
                  {res.todays_recommendation.intensity_level} intensity
                </p>
                {res.todays_recommendation.suggested_activities?.length > 0 && (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                    {res.todays_recommendation.suggested_activities.map((a, i) => (
                      <span key={i} style={{ fontSize: 11, padding: '3px 10px', borderRadius: 99, background: 'rgba(236,72,153,0.1)', border: '1px solid rgba(236,72,153,0.2)', color: '#f472b6' }}>{a}</span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Affirmation */}
          {res.affirmation && (
            <div style={{ textAlign: 'center', padding: '16px', background: '#0e0e1a', borderRadius: 12, border: '1px solid #1e1e2e' }}>
              <p style={{ fontSize: 15, color: '#f9a8d4', fontStyle: 'italic', lineHeight: 1.7 }}>"{res.affirmation}"</p>
            </div>
          )}

          {/* Tips */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { label: '⚡ Energy Tip', val: res.energy_optimization_tip, color: '#eab308' },
              { label: '🧠 Mental Wellness', val: res.mental_wellness_note, color: '#a855f7' },
              { label: '🥗 Nutrition Today', val: res.nutrition_tip_for_today, color: '#22c55e' },
              { label: '🌙 Evening Checkpoint', val: res.evening_checkpoint, color: '#3b82f6' },
            ].map(item => (
              <div key={item.label} className="card">
                <p style={{ fontSize: 11, color: item.color, fontWeight: 600, marginBottom: 6, letterSpacing: '0.04em' }}>{item.label}</p>
                <p style={{ fontSize: 13, color: '#d1d5db', lineHeight: 1.5 }}>{item.val}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Sentiment Analyzer ────────────────────────────────────────────────────────
function SentimentAnalyzer() {
  const [f, setF] = useState({
    user_name: 'Alex',
    message: "I've been training for 2 months and barely see any changes. My friends are all getting results faster than me. I'm starting to think maybe fitness just isn't for me.",
    context: 'general'
  })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    if (!f.message.trim()) return toast.error('Enter a message to analyze')
    setLoading(true); setRes(null)
    try {
      const data = await buddyAPI.sentiment(f)
      setRes(data.sentiment)
      toast.success('Sentiment analyzed!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const scoreColor = res ? (
    res.sentiment_score >= 30 ? '#22c55e' :
    res.sentiment_score >= -30 ? '#eab308' : '#ef4444'
  ) : '#fff'

  const emotionEmojis = {
    joy: '😄', frustration: '😤', anxiety: '😰', motivation: '🔥',
    disappointment: '😞', pride: '🦁', fatigue: '😴', fear: '😨',
    anger: '😠', neutral: '😐'
  }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="Your Name" value={f.user_name} onChange={v => s('user_name', v)} />
        <Select label="Context" value={f.context} onChange={v => s('context', v)}
          options={[
            { value: 'general', label: 'General Conversation' },
            { value: 'post_workout', label: 'Post-Workout' },
            { value: 'pre_workout', label: 'Pre-Workout' },
            { value: 'missed_session', label: 'Missed Session' },
          ]} />
      </div>
      <Textarea
        label="Message to Analyze"
        value={f.message}
        onChange={v => s('message', v)}
        placeholder="Share how you're feeling about your fitness journey..."
        rows={4}
      />
      <button className="btn btn-pink" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Analyzing...</> : '🔍 Analyze Sentiment'}
      </button>
      {loading && <Loading text="Analyzing emotional content..." />}
      {res && !loading && (
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Score row */}
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 48, fontWeight: 700, color: scoreColor, lineHeight: 1 }}>{res.sentiment_score > 0 ? '+' : ''}{res.sentiment_score}</div>
              <div style={{ fontSize: 11, color: '#6b7280' }}>Sentiment Score</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 24 }}>{emotionEmojis[res.primary_emotion] || '😐'}</span>
                <div>
                  <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 18, fontWeight: 700, color: '#fff', textTransform: 'capitalize' }}>{res.primary_emotion}</div>
                  <div style={{ fontSize: 12, color: '#6b7280' }}>{res.sentiment_label}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11, padding: '3px 10px', background: 'rgba(236,72,153,0.1)', border: '1px solid rgba(236,72,153,0.2)', borderRadius: 99, color: '#f472b6' }}>
                  Energy: {res.energy_detected}
                </span>
                <span style={{ fontSize: 11, padding: '3px 10px', background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.2)', borderRadius: 99, color: '#c084fc' }}>
                  Motivation: {res.motivation_level}
                </span>
                {res.intervention_needed && (
                  <span style={{ fontSize: 11, padding: '3px 10px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 99, color: '#f87171' }}>
                    ⚠ Intervention Needed
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* FitBuddy Response */}
          {res.fitbuddy_response && (
            <div style={{ background: 'linear-gradient(135deg, rgba(236,72,153,0.06), rgba(168,85,247,0.06))', border: '1px solid rgba(236,72,153,0.15)', borderRadius: 12, padding: 16 }}>
              <p style={{ fontSize: 11, color: '#f472b6', fontWeight: 600, marginBottom: 8, letterSpacing: '0.04em' }}>💬 FITBUDDY WOULD SAY</p>
              <p style={{ fontSize: 13, color: '#fce7f3', lineHeight: 1.7 }}>{res.fitbuddy_response}</p>
            </div>
          )}

          {/* Follow-up */}
          {res.follow_up_question && (
            <div className="alert-info">
              <p style={{ fontSize: 11, color: '#60a5fa', fontWeight: 600, marginBottom: 4 }}>💬 FOLLOW-UP QUESTION</p>
              <p style={{ fontSize: 13, color: '#93c5fd' }}>{res.follow_up_question}</p>
            </div>
          )}

          <JsonResult data={res} title="Full Sentiment Analysis" />
        </div>
      )}
    </div>
  )
}

// ── Get Motivation ────────────────────────────────────────────────────────────
function GetMotivation() {
  const [f, setF] = useState({ user_name: 'Alex', theme: 'consistency', current_streak: 8 })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    setLoading(true); setRes(null)
    try {
      const data = await buddyAPI.motivate(f)
      setRes(data.motivation)
      toast.success('Motivation loaded!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const themeEmojis = { strength: '💪', consistency: '🔥', comeback: '⚡', mindset: '🧠', discipline: '⚔️', gratitude: '🙏' }

  return (
    <div>
      <div className="form-grid-3" style={{ marginBottom: 16 }}>
        <Input label="Your Name" value={f.user_name} onChange={v => s('user_name', v)} />
        <Select label="Motivation Theme" value={f.theme} onChange={v => s('theme', v)}
          options={['strength', 'consistency', 'comeback', 'mindset', 'discipline', 'gratitude'].map(t => ({
            value: t, label: `${themeEmojis[t]} ${t.charAt(0).toUpperCase() + t.slice(1)}`
          }))} />
        <Input label="Current Streak (days)" type="number" value={f.current_streak} onChange={v => s('current_streak', v)} />
      </div>
      <button className="btn btn-pink" onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Generating...</> : '⚡ Get Motivated'}
      </button>
      {loading && <Loading text="Creating your personalized motivation..." />}
      {res && !loading && (
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Quote card */}
          <div style={{
            background: 'linear-gradient(135deg, #0e0e1a, #12121e)',
            border: '1px solid rgba(236,72,153,0.25)',
            borderRadius: 16, padding: '32px 28px',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{ position: 'absolute', top: -20, left: -20, fontSize: 120, opacity: 0.04, lineHeight: 1 }}>
              {themeEmojis[f.theme]}
            </div>
            <div style={{ fontSize: 36, marginBottom: 12 }}>{themeEmojis[f.theme]}</div>
            <blockquote style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 22, fontWeight: 600, color: '#fff', lineHeight: 1.5, marginBottom: 12 }}>
              "{res.quote}"
            </blockquote>
            <cite style={{ fontSize: 12, color: '#ec4899', fontStyle: 'normal', fontWeight: 600 }}>— {res.author}</cite>
          </div>

          {/* Deeper message */}
          {res.deeper_message && (
            <div className="card">
              <p style={{ fontSize: 11, color: '#6b7280', fontWeight: 600, marginBottom: 8, letterSpacing: '0.04em' }}>WHAT THIS MEANS FOR YOU</p>
              <p style={{ fontSize: 13, color: '#d1d5db', lineHeight: 1.7 }}>{res.deeper_message}</p>
            </div>
          )}

          {/* Personal application */}
          {res.personal_application && (
            <div className="alert-info">
              <p style={{ fontSize: 11, color: '#60a5fa', fontWeight: 600, marginBottom: 6, letterSpacing: '0.04em' }}>HOW TO APPLY THIS TODAY</p>
              <p style={{ fontSize: 13, color: '#93c5fd', lineHeight: 1.6 }}>{res.personal_application}</p>
            </div>
          )}

          {/* Action challenge */}
          {res.action_challenge && (
            <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 12, padding: 16 }}>
              <p style={{ fontSize: 11, color: '#4ade80', fontWeight: 600, marginBottom: 6, letterSpacing: '0.04em' }}>⚡ ACTION CHALLENGE (DO THIS NOW)</p>
              <p style={{ fontSize: 14, color: '#86efac', lineHeight: 1.6, fontWeight: 500 }}>{res.action_challenge}</p>
            </div>
          )}

          {/* Streak connection */}
          {res.streak_connection && (
            <p style={{ fontSize: 13, color: '#6b7280', fontStyle: 'italic', textAlign: 'center' }}>🔥 {res.streak_connection}</p>
          )}

          {/* Closing line */}
          {res.closing_line && (
            <div style={{ textAlign: 'center', padding: '12px 0' }}>
              <p style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 18, fontWeight: 700, color: '#ec4899' }}>{res.closing_line}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Celebrate ─────────────────────────────────────────────────────────────────
function Celebrate() {
  const [f, setF] = useState({
    user_name: 'Alex',
    achievement: 'First 30-day workout streak',
    achievement_type: 'streak',
    value: '30 days'
  })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    if (!f.achievement.trim()) return toast.error('Describe your achievement!')
    setLoading(true); setRes(null)
    try {
      const data = await buddyAPI.celebrate(f)
      setRes(data.celebration)
      toast.success('🎉 Celebration time!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="Your Name" value={f.user_name} onChange={v => s('user_name', v)} />
        <Select label="Achievement Type" value={f.achievement_type} onChange={v => s('achievement_type', v)}
          options={[
            { value: 'streak', label: '🔥 Workout Streak' },
            { value: 'weight_loss', label: '⚖️ Weight Loss' },
            { value: 'pr', label: '💪 Personal Record' },
            { value: 'consistency', label: '📅 Consistency Goal' },
            { value: 'first_time', label: '🌟 First Time Achievement' },
          ]} />
        <Textarea label="Describe Your Achievement" value={f.achievement} onChange={v => s('achievement', v)}
          placeholder="e.g. Hit 100kg bench press for the first time!" rows={2} />
        <Input label="Value / Metric (optional)" value={f.value} onChange={v => s('value', v)} placeholder="e.g. 30 days, 5kg, 100kg" />
      </div>
      <button className="btn btn-pink" onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Celebrating...</> : '🎉 Celebrate My Achievement!'}
      </button>
      {loading && <Loading text="FitBuddy is crafting your celebration..." />}
      {res && !loading && (
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Hero */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(236,72,153,0.1), rgba(168,85,247,0.1))',
            border: '1px solid rgba(236,72,153,0.25)', borderRadius: 16, padding: '28px 24px', textAlign: 'center'
          }}>
            <div style={{ fontSize: 48, marginBottom: 10 }}>{res.achievement_badge?.split(' ')[0] || '🏆'}</div>
            <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 18, fontWeight: 700, color: '#ec4899', marginBottom: 8, letterSpacing: '0.05em' }}>{res.achievement_badge}</div>
            <p style={{ fontSize: 16, color: '#fff', fontWeight: 600, lineHeight: 1.5 }}>{res.celebration_headline}</p>
          </div>

          {/* Opening reaction */}
          {res.opening_reaction && (
            <div style={{ background: 'rgba(236,72,153,0.06)', border: '1px solid rgba(236,72,153,0.15)', borderRadius: 12, padding: 16 }}>
              <p style={{ fontSize: 14, color: '#fce7f3', lineHeight: 1.7 }}>{res.opening_reaction}</p>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { label: '🔢 By the Numbers', val: res.by_the_numbers, color: '#eab308' },
              { label: '💎 What This Says About You', val: res.what_this_says_about_them, color: '#a855f7' },
              { label: '🎯 Next Milestone', val: res.next_milestone, color: '#22c55e' },
              { label: '🎁 You Deserve This', val: res.reward_suggestion, color: '#3b82f6' },
            ].map(item => (
              <div key={item.label} className="card">
                <p style={{ fontSize: 11, color: item.color, fontWeight: 600, marginBottom: 6, letterSpacing: '0.03em' }}>{item.label}</p>
                <p style={{ fontSize: 13, color: '#d1d5db', lineHeight: 1.5 }}>{item.val}</p>
              </div>
            ))}
          </div>

          {/* Share caption */}
          {res.social_share_caption && (
            <div style={{ background: '#0e0e1a', border: '1px solid #1e1e2e', borderRadius: 12, padding: 16 }}>
              <p style={{ fontSize: 11, color: '#6b7280', fontWeight: 600, marginBottom: 8 }}>📱 SHARE THIS ACHIEVEMENT</p>
              <p style={{ fontSize: 13, color: '#d1d5db', lineHeight: 1.6, fontStyle: 'italic' }}>{res.social_share_caption}</p>
            </div>
          )}

          {/* Closing */}
          {res.closing_message && (
            <div className="alert-success">
              <p style={{ fontSize: 13, color: '#86efac', lineHeight: 1.6 }}>{res.closing_message}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Emotional Support ─────────────────────────────────────────────────────────
function EmotionalSupport() {
  const [f, setF] = useState({
    user_name: 'Alex',
    situation: 'plateau',
    details: "I've been training hard for 3 months and the scale hasn't moved in 3 weeks. I'm eating right and exercising consistently but nothing is changing. I'm starting to lose hope."
  })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    if (!f.details.trim()) return toast.error('Describe your situation')
    setLoading(true); setRes(null)
    try {
      const data = await buddyAPI.emotionalSupport(f)
      setRes(data.support)
      toast.success('Support message ready')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const situations = [
    { value: 'plateau', label: '📉 Hitting a Plateau' },
    { value: 'injury', label: '🤕 Dealing with Injury' },
    { value: 'burnout', label: '😮‍💨 Feeling Burned Out' },
    { value: 'comparison', label: '😔 Comparing to Others' },
    { value: 'missed_goals', label: '🎯 Missing Goals' },
  ]

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="Your Name" value={f.user_name} onChange={v => s('user_name', v)} />
        <Select label="What Are You Struggling With?" value={f.situation} onChange={v => s('situation', v)} options={situations} />
      </div>
      <Textarea label="Tell FitBuddy what's going on..." value={f.details} onChange={v => s('details', v)}
        placeholder="Share as much as you're comfortable with. FitBuddy is here to listen and help." rows={5} />
      <button className="btn btn-pink" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Preparing Support...</> : '💬 Get Support'}
      </button>
      {loading && <Loading text="FitBuddy is carefully composing a response..." />}
      {res && !loading && (
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Empathy */}
          {res.empathy_response && (
            <div style={{ background: 'linear-gradient(135deg, rgba(236,72,153,0.06), rgba(168,85,247,0.06))', border: '1px solid rgba(236,72,153,0.15)', borderRadius: 14, padding: '20px 20px' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 24, flexShrink: 0 }}>💙</span>
                <p style={{ fontSize: 14, color: '#fce7f3', lineHeight: 1.75 }}>{res.empathy_response}</p>
              </div>
            </div>
          )}

          {/* Reframe */}
          {res.reframe && (
            <div className="alert-info">
              <p style={{ fontSize: 11, color: '#60a5fa', fontWeight: 600, marginBottom: 6, letterSpacing: '0.04em' }}>🔄 A DIFFERENT PERSPECTIVE</p>
              <p style={{ fontSize: 13, color: '#93c5fd', lineHeight: 1.6 }}>{res.reframe}</p>
            </div>
          )}

          {/* You're not alone */}
          {res.you_are_not_alone && (
            <div className="card">
              <p style={{ fontSize: 11, color: '#6b7280', fontWeight: 600, marginBottom: 6, letterSpacing: '0.04em' }}>🤝 YOU'RE NOT ALONE</p>
              <p style={{ fontSize: 13, color: '#d1d5db', lineHeight: 1.6 }}>{res.you_are_not_alone}</p>
            </div>
          )}

          {/* Practical steps */}
          {res.practical_steps?.length > 0 && (
            <div className="card">
              <p style={{ fontSize: 11, color: '#22c55e', fontWeight: 600, marginBottom: 12, letterSpacing: '0.04em' }}>✅ PRACTICAL STEPS FORWARD</p>
              {res.practical_steps.map((step, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 12, paddingBottom: 12, borderBottom: i < res.practical_steps.length - 1 ? '1px solid #1e1e2e' : 'none' }}>
                  <div style={{ width: 26, height: 26, borderRadius: 6, background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#4ade80', flexShrink: 0 }}>
                    {step.step}
                  </div>
                  <div>
                    <p style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 500 }}>{step.action}</p>
                    <p style={{ fontSize: 12, color: '#6b7280', marginTop: 3 }}>{step.why}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Action for today */}
          {res.action_for_today && (
            <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 12, padding: 16 }}>
              <p style={{ fontSize: 11, color: '#4ade80', fontWeight: 600, marginBottom: 6, letterSpacing: '0.04em' }}>⚡ ONE THING TO DO TODAY</p>
              <p style={{ fontSize: 14, color: '#86efac', fontWeight: 500, lineHeight: 1.6 }}>{res.action_for_today}</p>
            </div>
          )}

          {/* Self compassion */}
          {res.self_compassion_reminder && (
            <div style={{ textAlign: 'center', padding: '12px 20px', background: '#0e0e1a', borderRadius: 12, border: '1px solid #1e1e2e' }}>
              <p style={{ fontSize: 13, color: '#9ca3af', fontStyle: 'italic', lineHeight: 1.6 }}>💜 {res.self_compassion_reminder}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function GymBuddy() {
  const [tab, setTab] = useState(0)
  const COMPS = [Chat, DailyCheckIn, SentimentAnalyzer, GetMotivation, Celebrate, EmotionalSupport]
  const Active = COMPS[tab]

  return (
    <div className="page">
      <PageHeader
        icon="💬"
        title="Virtual Gym Buddy"
        subtitle="AI companion • daily check-ins • sentiment analysis • motivation & emotional support"
        iconBg="bg-pink-500/10"
        iconColor="text-pink-400"
      />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      <div className="card">
        <Active />
      </div>
    </div>
  )
}

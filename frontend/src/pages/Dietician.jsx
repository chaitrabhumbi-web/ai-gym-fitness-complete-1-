import { useState, useRef, useEffect } from 'react'
import toast from 'react-hot-toast'
import { dieticianAPI } from '../utils/api'
import { Loading, JsonResult, Input, Select, Textarea, Tabs, PageHeader, TagList, ResultCard } from '../components/UI'

const TABS = ['Diet Plan', 'Meal Analyzer', 'Calorie Lookup', 'Grocery List', 'Macro Calculator', 'Nutrition Chat']

// ── Diet Plan ─────────────────────────────────────────────────────────────────
function DietPlan() {
  const [f, setF] = useState({
    age: 25, gender: 'male', weight_kg: 70, height_cm: 170,
    activity_level: 'moderately_active', goal: 'muscle_gain',
    dietary_preference: 'non-vegetarian', allergies: 'none',
    meals_per_day: 3, cuisine_preference: 'Indian', medical_conditions: 'none'
  })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    setLoading(true); setRes(null)
    try {
      const data = await dieticianAPI.generatePlan(f)
      setRes(data)
      toast.success('Diet plan created!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="form-grid-3" style={{ marginBottom: 16 }}>
        <Input label="Age" type="number" value={f.age} onChange={v => s('age', v)} />
        <Select label="Gender" value={f.gender} onChange={v => s('gender', v)} options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
        <Input label="Weight (kg)" type="number" value={f.weight_kg} onChange={v => s('weight_kg', v)} />
        <Input label="Height (cm)" type="number" value={f.height_cm} onChange={v => s('height_cm', v)} />
        <Select label="Activity Level" value={f.activity_level} onChange={v => s('activity_level', v)}
          options={['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'super_active']} />
        <Select label="Goal" value={f.goal} onChange={v => s('goal', v)}
          options={['weight_loss', 'muscle_gain', 'maintenance', 'clean_eating']} />
        <Select label="Diet Type" value={f.dietary_preference} onChange={v => s('dietary_preference', v)}
          options={['vegetarian', 'vegan', 'non-vegetarian', 'pescatarian', 'keto', 'paleo']} />
        <Select label="Meals Per Day" value={f.meals_per_day} onChange={v => s('meals_per_day', v)}
          options={[2,3,4,5,6].map(n => ({ value: n, label: `${n} meals` }))} />
        <Input label="Cuisine Preference" value={f.cuisine_preference} onChange={v => s('cuisine_preference', v)} placeholder="e.g. Indian, Mediterranean" />
        <Input label="Allergies / Restrictions" value={f.allergies} onChange={v => s('allergies', v)} placeholder="e.g. nuts, dairy or none" />
        <Input label="Medical Conditions" value={f.medical_conditions} onChange={v => s('medical_conditions', v)} placeholder="e.g. diabetes, hypertension or none" />
      </div>
      <button className="btn btn-yellow" onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Generating...</> : '🥗 Generate 7-Day Diet Plan'}
      </button>
      {loading && <Loading text="Creating your personalized nutrition plan..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
            {[
              { label: 'Daily Calories', val: res.target_calories + ' kcal', color: '#eab308' },
              { label: 'Protein', val: res.macros?.protein_g + 'g', color: '#22c55e' },
              { label: 'Carbs', val: res.macros?.carbs_g + 'g', color: '#3b82f6' },
              { label: 'Fats', val: res.macros?.fats_g + 'g', color: '#f97316' },
            ].map(s => (
              <div key={s.label} className="stat">
                <div className="stat-value" style={{ color: s.color }}>{s.val}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
          {res.diet_plan?.plan_summary?.key_nutrition_principles && (
            <div className="alert-info" style={{ marginBottom: 12 }}>
              {res.diet_plan.plan_summary.key_nutrition_principles.map((p, i) => <p key={i} style={{ fontSize: 13, color: '#93c5fd' }}>• {p}</p>)}
            </div>
          )}
          <JsonResult data={res.diet_plan} title="Full 7-Day Plan" />
        </div>
      )}
    </div>
  )
}

// ── Meal Analyzer ─────────────────────────────────────────────────────────────
function MealAnalyzer() {
  const [f, setF] = useState({
    meal_name: 'Dal Tadka with Rice', ingredients: ['200g toor dal', '150g basmati rice', '1 tbsp ghee', 'onion, tomatoes, spices'],
    portion_description: '1 large plate', meal_time: 'lunch'
  })
  const [ingredientsText, setIngredientsText] = useState('200g toor dal\n150g basmati rice\n1 tbsp ghee\nonion, tomatoes, spices')
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    const payload = { ...f, ingredients: ingredientsText.split('\n').map(i => i.trim()).filter(Boolean) }
    setLoading(true); setRes(null)
    try {
      const data = await dieticianAPI.analyzeMeal(payload)
      setRes(data.analysis)
      toast.success('Meal analyzed!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Input label="Meal Name" value={f.meal_name} onChange={v => s('meal_name', v)} placeholder="e.g. Chicken Biryani" />
        <Select label="Meal Time" value={f.meal_time} onChange={v => s('meal_time', v)}
          options={['breakfast', 'lunch', 'dinner', 'snack', 'pre_workout', 'post_workout']} />
        <Input label="Portion Size" value={f.portion_description} onChange={v => s('portion_description', v)} placeholder="e.g. 1 bowl, 200g, 1 plate" />
      </div>
      <Textarea label="Ingredients (one per line)" value={ingredientsText} onChange={setIngredientsText}
        placeholder="e.g.&#10;100g chicken breast&#10;50g brown rice&#10;1 cup broccoli" rows={5} />
      <button className="btn btn-yellow" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Analyzing...</> : '🔬 Analyze Meal Nutrition'}
      </button>
      {loading && <Loading text="Calculating nutritional content..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
            <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 36, fontWeight: 700, color: res.health_score >= 70 ? '#22c55e' : res.health_score >= 50 ? '#eab308' : '#ef4444' }}>
              {res.health_score}
            </div>
            <div>
              <div style={{ fontSize: 14, color: '#d1d5db', fontWeight: 600 }}>Health Score</div>
              <span className={`badge ${res.health_rating === 'Excellent' ? 'badge-green' : res.health_rating === 'Good' ? 'badge-blue' : res.health_rating === 'Moderate' ? 'badge-yellow' : 'badge-red'}`}>
                {res.health_rating}
              </span>
            </div>
          </div>
          {res.nutrition && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
              {[
                { label: 'Calories', val: res.nutrition.calories + ' kcal', color: '#eab308' },
                { label: 'Protein', val: res.nutrition.protein_g + 'g', color: '#22c55e' },
                { label: 'Carbs', val: res.nutrition.carbohydrates_g + 'g', color: '#3b82f6' },
                { label: 'Fats', val: res.nutrition.fats_g + 'g', color: '#f97316' },
              ].map(s => (
                <div key={s.label} className="stat" style={{ textAlign: 'center' }}>
                  <div className="stat-value" style={{ color: s.color }}>{s.val}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          )}
          {res.concerns?.length > 0 && (
            <div className="alert-warn" style={{ marginBottom: 12 }}>
              <p style={{ fontSize: 12, color: '#fde68a', fontWeight: 600, marginBottom: 6 }}>NUTRITIONAL CONCERNS</p>
              {res.concerns.map((c, i) => <p key={i} style={{ fontSize: 12, color: '#fef3c7' }}>• {c}</p>)}
            </div>
          )}
          <JsonResult data={res} title="Full Nutritional Analysis" />
        </div>
      )}
    </div>
  )
}

// ── Calorie Lookup ────────────────────────────────────────────────────────────
function CalorieLookup() {
  const [food, setFood] = useState('Paneer Tikka')
  const [qty, setQty] = useState('150g')
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)

  const run = async () => {
    if (!food) return toast.error('Enter a food item')
    setLoading(true); setRes(null)
    try {
      const data = await dieticianAPI.calorieLookup({ food_item: food, quantity: qty })
      setRes(data.nutrition)
      toast.success('Nutrition data loaded!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <input className="field" value={food} onChange={e => setFood(e.target.value)}
          placeholder="e.g. Idli, Chicken Breast, Almonds..."
          onKeyDown={e => e.key === 'Enter' && run()}
          style={{ flex: 1, minWidth: 180 }} />
        <input className="field" value={qty} onChange={e => setQty(e.target.value)}
          placeholder="100g" style={{ width: 100 }}
          onKeyDown={e => e.key === 'Enter' && run()} />
        <button className="btn btn-yellow" onClick={run} disabled={loading}>
          {loading ? <div className="loader" /> : '🔍 Lookup'}
        </button>
      </div>
      {loading && <Loading text="Fetching nutrition data..." />}
      {res && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 22, fontWeight: 700, color: '#fff' }}>{res.food_item}</h3>
              <p style={{ fontSize: 13, color: '#6b7280' }}>{res.quantity}</p>
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                <span className={`badge ${res.health_rating === 'Excellent' ? 'badge-green' : res.health_rating === 'Good' ? 'badge-blue' : 'badge-yellow'}`}>{res.health_rating}</span>
                <span className="badge badge-purple">GI: {res.glycemic_index}</span>
                {res.is_processed && <span className="badge badge-red">Processed</span>}
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 40, fontWeight: 700, color: '#eab308', lineHeight: 1 }}>{res.calories}</div>
              <div style={{ fontSize: 12, color: '#6b7280' }}>calories</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            {[
              { label: 'Protein', val: res.macros?.protein_g + 'g', color: '#22c55e' },
              { label: 'Carbs', val: res.macros?.carbohydrates_g + 'g', color: '#3b82f6' },
              { label: 'Fats', val: res.macros?.fats_g + 'g', color: '#f97316' },
              { label: 'Fiber', val: res.macros?.fiber_g + 'g', color: '#a855f7' },
            ].map(s => (
              <div key={s.label} className="stat" style={{ textAlign: 'center' }}>
                <div className="stat-value" style={{ color: s.color }}>{s.val}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
          {res.interesting_fact && <div className="alert-info"><p style={{ fontSize: 13, color: '#93c5fd' }}>💡 {res.interesting_fact}</p></div>}
          <p style={{ fontSize: 13, color: '#6b7280' }}>⏰ Best time: {res.best_time_to_eat}</p>
        </div>
      )}
    </div>
  )
}

// ── Grocery List ──────────────────────────────────────────────────────────────
function GroceryList() {
  const [f, setF] = useState({ dietary_preference: 'non-vegetarian', goal: 'muscle_gain', weekly_meals_description: 'High protein Indian meals with rice, dal, chicken, vegetables, eggs', servings: 1, budget_inr: 2500 })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    setLoading(true); setRes(null)
    try {
      const data = await dieticianAPI.groceryList(f)
      setRes(data.grocery_list)
      toast.success('Grocery list created!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  const categoryColors = { vegetables_fruits: 'badge-green', proteins: 'badge-red', grains_legumes: 'badge-yellow', dairy_alternatives: 'badge-blue', healthy_fats: 'badge-orange', condiments_spices: 'badge-purple' }

  return (
    <div>
      <div className="form-grid-2" style={{ marginBottom: 16 }}>
        <Select label="Diet Type" value={f.dietary_preference} onChange={v => s('dietary_preference', v)}
          options={['vegetarian', 'vegan', 'non-vegetarian', 'keto', 'paleo']} />
        <Select label="Goal" value={f.goal} onChange={v => s('goal', v)}
          options={['weight_loss', 'muscle_gain', 'maintenance', 'clean_eating']} />
        <Input label="For How Many People" type="number" value={f.servings} onChange={v => s('servings', v)} min={1} max={10} />
        <Input label="Weekly Budget (₹)" type="number" value={f.budget_inr} onChange={v => s('budget_inr', v)} />
      </div>
      <Textarea label="Describe your weekly meals" value={f.weekly_meals_description} onChange={v => s('weekly_meals_description', v)}
        placeholder="e.g. Indian vegetarian meals with dal, sabzi, roti, rice, paneer..." rows={3} />
      <button className="btn btn-yellow" style={{ marginTop: 16 }} onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Generating...</> : '🛒 Generate Grocery List'}
      </button>
      {loading && <Loading text="Building your grocery list..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
            <div className="stat" style={{ flex: 1 }}>
              <div className="stat-value text-yellow-400">₹{res.estimated_total_cost_inr?.toLocaleString()}</div>
              <div className="stat-label">Estimated Total</div>
            </div>
            <div className="alert-info" style={{ flex: 2 }}>
              <p style={{ fontSize: 13, color: '#93c5fd' }}>{res.budget_verdict}</p>
            </div>
          </div>
          {res.categories && Object.entries(res.categories).map(([cat, items]) => (
            <div key={cat} className="card" style={{ marginBottom: 12 }}>
              <p className="label" style={{ marginBottom: 8, textTransform: 'capitalize' }}>{cat.replace(/_/g, ' ')}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {items?.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', background: '#0e0e1a', borderRadius: 8, border: '1px solid #1e1e2e', fontSize: 13 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input type="checkbox" style={{ accentColor: '#eab308' }} />
                      <span style={{ color: '#e2e8f0' }}>{item.item}</span>
                      <span style={{ color: '#6b7280', fontSize: 11 }}>{item.quantity}</span>
                    </div>
                    <span style={{ color: '#eab308', fontWeight: 600 }}>₹{item.estimated_cost_inr}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Macro Calculator ──────────────────────────────────────────────────────────
function MacroCalculator() {
  const [f, setF] = useState({ age: 25, gender: 'male', weight_kg: 75, height_cm: 175, activity_level: 'moderately_active', goal: 'muscle_gain', body_fat_percent: null })
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(false)
  const s = (k, v) => setF(p => ({ ...p, [k]: v }))

  const run = async () => {
    setLoading(true); setRes(null)
    try {
      const data = await dieticianAPI.calcMacros(f)
      setRes(data)
      toast.success('Macros calculated!')
    } catch (e) { toast.error(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <div className="form-grid-3" style={{ marginBottom: 16 }}>
        <Input label="Age" type="number" value={f.age} onChange={v => s('age', v)} />
        <Select label="Gender" value={f.gender} onChange={v => s('gender', v)} options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
        <Input label="Weight (kg)" type="number" value={f.weight_kg} onChange={v => s('weight_kg', v)} />
        <Input label="Height (cm)" type="number" value={f.height_cm} onChange={v => s('height_cm', v)} />
        <Select label="Activity Level" value={f.activity_level} onChange={v => s('activity_level', v)}
          options={['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'super_active']} />
        <Select label="Goal" value={f.goal} onChange={v => s('goal', v)}
          options={['weight_loss', 'muscle_gain', 'maintenance', 'clean_eating']} />
        <Input label="Body Fat % (optional)" type="number" value={f.body_fat_percent || ''} onChange={v => s('body_fat_percent', v || null)} placeholder="e.g. 18" />
      </div>
      <button className="btn btn-yellow" onClick={run} disabled={loading}>
        {loading ? <><div className="loader" /> Calculating...</> : '📊 Calculate My Macros'}
      </button>
      {loading && <Loading text="Calculating your precise macro targets..." />}
      {res && !loading && (
        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
            {[
              { label: 'Target Calories', val: res.macro_plan?.target_calories + ' kcal', color: '#eab308' },
              { label: 'TDEE', val: res.macro_plan?.tdee + ' kcal', color: '#6b7280' },
              { label: 'BMI', val: res.bmi, color: '#3b82f6' },
            ].map(s => (
              <div key={s.label} className="stat">
                <div className="stat-value" style={{ color: s.color }}>{s.val}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
          {res.macro_plan?.macros && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
              {[
                { label: 'Protein', g: res.macro_plan.macros.protein_g, pct: res.macro_plan.macros.protein_percent, color: '#22c55e' },
                { label: 'Carbs', g: res.macro_plan.macros.carbs_g, pct: res.macro_plan.macros.carbs_percent, color: '#3b82f6' },
                { label: 'Fats', g: res.macro_plan.macros.fats_g, pct: res.macro_plan.macros.fats_percent, color: '#f97316' },
              ].map(m => (
                <div key={m.label} className="card" style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 28, fontWeight: 700, color: m.color }}>{m.g}g</div>
                  <div style={{ fontSize: 11, color: '#6b7280' }}>{m.label} • {m.pct}%</div>
                  <div style={{ height: 4, background: '#1e1e2e', borderRadius: 2, marginTop: 8 }}>
                    <div style={{ height: '100%', background: m.color, borderRadius: 2, width: `${m.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
          <JsonResult data={res.macro_plan} title="Full Macro Plan" />
        </div>
      )}
    </div>
  )
}

// ── Nutrition Chat ────────────────────────────────────────────────────────────
function NutritionChat() {
  const [msgs, setMsgs] = useState([{ role: 'model', text: "Hi! I'm NutriBot 🥗 Ask me anything about diet, nutrition, macros, meal planning, or healthy eating. What's on your mind?" }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState([])
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs])

  const send = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    setMsgs(p => [...p, { role: 'user', text }])
    setLoading(true)
    try {
      const data = await dieticianAPI.chat({ user_message: text, conversation_history: history })
      const reply = data.response
      setMsgs(p => [...p, { role: 'model', text: reply }])
      setHistory(p => [...p, { role: 'user', parts: text }, { role: 'model', parts: reply }])
    } catch (e) {
      toast.error(e.message)
      setMsgs(p => [...p, { role: 'model', text: "Sorry, I had an issue. Please try again!" }])
    }
    setLoading(false)
  }

  const quickQuestions = ['What should I eat post-workout?', 'How much protein do I need daily?', 'Best foods for weight loss?', 'Is intermittent fasting effective?']

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 520 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {quickQuestions.map(q => (
          <button key={q} onClick={() => setInput(q)}
            style={{ fontSize: 11, padding: '5px 12px', borderRadius: 99, background: '#0e0e1a', border: '1px solid #1e1e2e', color: '#6b7280', cursor: 'pointer', transition: 'all 0.15s' }}
            onMouseEnter={e => { e.target.style.color = '#eab308'; e.target.style.borderColor = '#eab308' }}
            onMouseLeave={e => { e.target.style.color = '#6b7280'; e.target.style.borderColor = '#1e1e2e' }}
          >{q}</button>
        ))}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10, paddingRight: 4, marginBottom: 12 }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', gap: 8 }}>
            {m.role === 'model' && (
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(234,179,8,0.15)', border: '1px solid rgba(234,179,8,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>🥗</div>
            )}
            <div className={m.role === 'user' ? 'bubble-user' : 'bubble-buddy'} style={{ maxWidth: '78%', padding: '10px 14px', fontSize: 13, lineHeight: 1.6, color: '#e2e8f0' }}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(234,179,8,0.15)', border: '1px solid rgba(234,179,8,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🥗</div>
            <div className="bubble-buddy" style={{ padding: '12px 14px' }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {[0, 150, 300].map(d => <div key={d} className="live-dot" style={{ animationDelay: `${d}ms` }} />)}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <input className="field" value={input} onChange={e => setInput(e.target.value)}
          placeholder="Ask about nutrition, diet, macros, meal planning..." onKeyDown={e => e.key === 'Enter' && send()}
          style={{ flex: 1 }} />
        <button className="btn btn-yellow" onClick={send} disabled={loading || !input.trim()}>Send</button>
      </div>
    </div>
  )
}

export default function Dietician() {
  const [tab, setTab] = useState(0)
  const COMPS = [DietPlan, MealAnalyzer, CalorieLookup, GroceryList, MacroCalculator, NutritionChat]
  const Active = COMPS[tab]
  return (
    <div className="page">
      <PageHeader icon="🥗" title="AI Dietician & Calorie Coach" subtitle="Personalized diet plans, meal analysis, macros & nutrition chat" iconBg="bg-yellow-500/10" iconColor="text-yellow-400" />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      <div className="card"><Active /></div>
    </div>
  )
}

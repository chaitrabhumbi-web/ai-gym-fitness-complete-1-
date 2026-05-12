// Shared reusable UI components

export function Spinner() {
  return <div className="loader" />
}

export function Loading({ text = 'Gemini AI is thinking...' }) {
  return (
    <div className="flex items-center gap-3 text-sm text-gray-500 mt-4 py-2">
      <Spinner />
      <span>{text}</span>
    </div>
  )
}

export function JsonResult({ data, title = 'AI Response' }) {
  if (!data) return null
  return (
    <div className="mt-4">
      {title && <p className="label mb-2">{title}</p>}
      <div className="json-box">{JSON.stringify(data, null, 2)}</div>
    </div>
  )
}

export function FieldGroup({ label, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  )
}

export function Select({ label, value, onChange, options }) {
  return (
    <FieldGroup label={label}>
      <select className="field" value={value} onChange={e => onChange(e.target.value)}>
        {options.map(o => (
          <option key={o.value ?? o} value={o.value ?? o}>
            {o.label ?? o}
          </option>
        ))}
      </select>
    </FieldGroup>
  )
}

export function Input({ label, type = 'text', value, onChange, placeholder, step, min, max }) {
  return (
    <FieldGroup label={label}>
      <input
        className="field"
        type={type}
        value={value}
        onChange={e => onChange(type === 'number' ? +e.target.value : e.target.value)}
        placeholder={placeholder}
        step={step}
        min={min}
        max={max}
      />
    </FieldGroup>
  )
}

export function Textarea({ label, value, onChange, placeholder, rows = 3 }) {
  return (
    <FieldGroup label={label}>
      <textarea
        className="field"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
      />
    </FieldGroup>
  )
}

export function ScoreRing({ score, size = 80, color = '#22c55e', label }) {
  const r = size / 2 - 6
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1e1e2e" strokeWidth="6" />
        <circle
          cx={size/2} cy={size/2} r={r}
          fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${size/2} ${size/2})`}
        />
        <text x={size/2} y={size/2 + 5} textAnchor="middle"
          fill="#fff" fontSize="16" fontWeight="700" fontFamily="Rajdhani,sans-serif">
          {score}
        </text>
      </svg>
      {label && <span className="text-xs text-gray-500">{label}</span>}
    </div>
  )
}

export function InfoCard({ icon, title, value, sub, color = 'text-green-400' }) {
  return (
    <div className="stat">
      {icon && <span className={`text-lg ${color}`}>{icon}</span>}
      <div className={`stat-value ${color}`}>{value}</div>
      <div className="stat-label">{title}</div>
      {sub && <div className="text-xs text-gray-600">{sub}</div>}
    </div>
  )
}

export function ResultCard({ title, children, accent = '#22c55e' }) {
  return (
    <div className="card mt-4" style={{ borderLeft: `3px solid ${accent}` }}>
      {title && (
        <p className="text-sm font-semibold text-gray-300 mb-3" style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 15 }}>
          {title}
        </p>
      )}
      {children}
    </div>
  )
}

export function TagList({ items = [], color = 'badge-green' }) {
  return (
    <div className="flex flex-wrap gap-2 mt-1">
      {items.map((item, i) => (
        <span key={i} className={`badge ${color}`}>{item}</span>
      ))}
    </div>
  )
}

export function Tabs({ tabs, active, onChange, colorClass = 'text-green-400' }) {
  return (
    <div className="flex gap-2 flex-wrap mb-5 border-b border-[#1e1e2e] pb-4">
      {tabs.map((t, i) => (
        <button
          key={t}
          onClick={() => onChange(i)}
          className={`tab-btn ${active === i ? 'active' : ''}`}
          style={active === i ? { borderColor: 'currentColor' } : {}}
        >
          {t}
        </button>
      ))}
    </div>
  )
}

export function PageHeader({ icon, title, subtitle, iconBg = 'bg-green-500/10', iconColor = 'text-green-400' }) {
  return (
    <div className="page-header">
      <div className={`page-icon ${iconBg}`}>
        <span className={`text-xl ${iconColor}`}>{icon}</span>
      </div>
      <div>
        <h1 className="section-head">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}

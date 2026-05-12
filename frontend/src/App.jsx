import { useState } from 'react'
import { Toaster } from 'react-hot-toast'
import GymTrainer from './pages/GymTrainer'
import GymRecommender from './pages/GymRecommender'
import Dietician from './pages/Dietician'
import HabitTracker from './pages/HabitTracker'
import GymBuddy from './pages/GymBuddy'

const MODULES = [
  { id: 'trainer',    label: 'AI Gym Trainer',       icon: '🏋️', sub: 'Workout Plans & Form',      accent: '#22c55e' },
  { id: 'recommender',label: 'Gym Recommender',       icon: '📍', sub: 'Gyms & Programs',            accent: '#3b82f6' },
  { id: 'dietician',  label: 'AI Dietician',          icon: '🥗', sub: 'Diet Plans & Nutrition',     accent: '#eab308' },
  { id: 'habit',      label: 'Habit Tracker',         icon: '📅', sub: 'Consistency & Streaks',      accent: '#a855f7' },
  { id: 'buddy',      label: 'Virtual Gym Buddy',     icon: '💬', sub: 'AI Companion & Motivation',  accent: '#ec4899' },
]

const PAGES = {
  trainer:     GymTrainer,
  recommender: GymRecommender,
  dietician:   Dietician,
  habit:       HabitTracker,
  buddy:       GymBuddy,
}

export default function App() {
  const [active, setActive] = useState('trainer')
  const [collapsed, setCollapsed] = useState(false)

  const ActivePage = PAGES[active]
  const activeMod = MODULES.find(m => m.id === active)

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#12121e', color: '#e2e8f0', border: '1px solid #1e1e2e', fontSize: 13 },
          duration: 4000,
        }}
      />

      {/* ── Sidebar ── */}
      <aside style={{
        width: collapsed ? 60 : 220,
        flexShrink: 0,
        background: '#0a0a14',
        borderRight: '1px solid #1a1a2a',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s ease',
        overflow: 'hidden',
      }}>
        {/* Logo */}
        <div style={{
          padding: collapsed ? '18px 0' : '18px 16px',
          borderBottom: '1px solid #1a1a2a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          gap: 10,
          minHeight: 64,
        }}>
          {!collapsed && (
            <div>
              <div style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 20, fontWeight: 700, color: '#fff', lineHeight: 1 }}>
                Fit<span style={{ color: '#22c55e' }}>AI</span>
              </div>
              <div style={{ fontSize: 10, color: '#4b5563', marginTop: 2, letterSpacing: '0.05em' }}>POWERED BY GEMINI</div>
            </div>
          )}
          {collapsed && <span style={{ fontSize: 20 }}>🏋️</span>}
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              style={{ background: 'none', border: 'none', color: '#4b5563', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}
            >‹</button>
          )}
        </div>

        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            style={{ background: 'none', border: 'none', color: '#4b5563', cursor: 'pointer', fontSize: 18, padding: '8px 0', textAlign: 'center' }}
          >›</button>
        )}

        {/* Nav */}
        <nav style={{ flex: 1, padding: '10px 8px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {MODULES.map(mod => {
            const isActive = active === mod.id
            return (
              <button
                key={mod.id}
                onClick={() => setActive(mod.id)}
                className="nav-link"
                style={{
                  ...(isActive ? {
                    color: '#fff',
                    background: '#12121e',
                    borderColor: '#1e1e2e',
                    borderLeft: `3px solid ${mod.accent}`,
                    paddingLeft: collapsed ? 'auto' : 10,
                  } : {}),
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  padding: collapsed ? '10px 0' : undefined,
                }}
                title={collapsed ? mod.label : ''}
              >
                <span style={{ fontSize: 16, flexShrink: 0 }}>{mod.icon}</span>
                {!collapsed && (
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.2, whiteSpace: 'nowrap' }}>{mod.label}</div>
                    <div style={{ fontSize: 10, color: '#4b5563', marginTop: 1, whiteSpace: 'nowrap' }}>{mod.sub}</div>
                  </div>
                )}
              </button>
            )
          })}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div style={{ padding: '12px 16px', borderTop: '1px solid #1a1a2a' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div className="live-dot" />
              <span style={{ fontSize: 11, color: '#4b5563' }}>Gemini API Connected</span>
            </div>
          </div>
        )}
      </aside>

      {/* ── Main ── */}
      <main style={{ flex: 1, overflowY: 'auto', background: '#080810' }}>
        {/* Top bar */}
        <div style={{
          height: 56,
          borderBottom: '1px solid #1a1a2a',
          display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          gap: 12,
          position: 'sticky',
          top: 0,
          background: '#080810',
          zIndex: 10,
        }}>
          <span style={{ fontSize: 18 }}>{activeMod?.icon}</span>
          <div>
            <span style={{ fontFamily: 'Rajdhani,sans-serif', fontSize: 17, fontWeight: 700, color: '#fff' }}>
              {activeMod?.label}
            </span>
            <span style={{ fontSize: 12, color: '#4b5563', marginLeft: 10 }}>{activeMod?.sub}</span>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
            <div className="badge badge-green" style={{ fontSize: 10 }}>
              <div className="live-dot" style={{ width: 5, height: 5 }} />
              Gemini 2.0 Flash
            </div>
          </div>
        </div>

        <ActivePage />
      </main>
    </div>
  )
}

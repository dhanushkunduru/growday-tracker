import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Award,
  BarChart3,
  BookOpen,
  FileText,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Mic,
  Settings,
  Users,
  X,
} from 'lucide-react'
import { MAIN_NAV_ITEMS } from '../data/curriculumPreview'
import { useAuth } from '../hooks/useAuth'
import { Button } from '../components/Button'
import './AppShell.css'

const NAV_ICONS = {
  '/dashboard': Home,
  '/academy': BookOpen,
  '/coach': MessageSquare,
  '/speaking': Mic,
  '/simulations': Users,
  '/assessments': Award,
  '/progress': BarChart3,
  '/reports': FileText,
  '/settings': Settings,
}

export function AppShell({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      {mobileMenuOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}
        aria-label="Primary Navigation"
      >
        <div className="sidebar-top">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              MA
            </div>
            <div className="brand-text">
              <span className="brand-title">MentorAI Academy</span>
              <span className="brand-subtitle">Communication Platform</span>
            </div>
          </div>

          <nav className="nav-list">
            {MAIN_NAV_ITEMS.map((item) => {
              const Icon = NAV_ICONS[item.path] || Home
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'nav-link-active' : ''}`
                  }
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-summary">
            <span className="user-name">{user?.fullName || 'Learner'}</span>
            <span className="user-email">{user?.email || ''}</span>
          </div>
          <Button variant="secondary" fullWidth onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" />
            Sign Out
          </Button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="mobile-topbar">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              MA
            </div>
            <span className="brand-title">MentorAI Academy</span>
          </div>
          <button
            type="button"
            className="menu-toggle-btn"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            <span>{mobileMenuOpen ? 'Close' : 'Menu'}</span>
          </button>
        </header>

        <main className="main-content">{children}</main>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { StatusBadge } from '../components/StatusBadge'
import { useAuth } from '../hooks/useAuth'
import './SectionPages.css'

export function SettingsPage() {
  const { user, isCloudEnabled, updateProfile, logout } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState(user?.fullName || '')
  const [savedMessage, setSavedMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSave(event) {
    event.preventDefault()
    setError('')
    setSavedMessage('')
    try {
      await updateProfile({ fullName })
      setSavedMessage('Your display name has been updated.')
    } catch (err) {
      setError(err.message || 'Unable to update profile.')
    }
  }

  async function handleSignOut() {
    await logout()
    navigate('/login')
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="section-header-row">
          <div>
            <h1>Settings</h1>
            <p className="page-subtitle">Manage your learner profile and account session.</p>
          </div>
          <StatusBadge tone={isCloudEnabled ? 'success' : 'neutral'}>
            {isCloudEnabled ? 'Supabase Cloud Auth' : 'Local Preview Session'}
          </StatusBadge>
        </div>
      </header>

      <Card>
        <h2>Profile Information</h2>
        <form className="auth-form" onSubmit={handleSave} style={{ maxWidth: 460 }}>
          {error && (
            <div className="form-alert form-alert-error" role="alert">
              {error}
            </div>
          )}
          {savedMessage && (
            <div className="form-alert form-alert-success" role="status">
              {savedMessage}
            </div>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="settings-name">
              Full name
            </label>
            <input
              id="settings-name"
              type="text"
              className="form-input"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="settings-email">
              Email address
            </label>
            <input
              id="settings-email"
              type="email"
              className="form-input"
              value={user?.email || ''}
              disabled
            />
          </div>

          <div className="form-field">
            <span className="form-label">Daily learning target</span>
            <p className="page-subtitle">150 minutes (2 hours 30 minutes per day)</p>
          </div>

          <div>
            <Button type="submit" variant="primary">
              Save Profile
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <h2>Account Session</h2>
        <p className="page-subtitle">
          Cross-device cloud sync via Supabase Auth and PostgreSQL will be enabled in Stage 2.
        </p>
        <div style={{ marginTop: 14 }}>
          <Button variant="secondary" onClick={handleSignOut}>
            Sign Out
          </Button>
        </div>
      </Card>
    </div>
  )
}

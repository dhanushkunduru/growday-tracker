import { useAuth } from '../hooks/useAuth'
import './AuthLayout.css'

export function AuthLayout({ title, subtitle, children }) {
  const { isCloudEnabled } = useAuth()

  return (
    <div className="auth-layout">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo" aria-hidden="true">
            MA
          </div>
          <h1 className="auth-brand-name">MentorAI Academy</h1>
          <p className="auth-tagline">
            Professional Communication &amp; Workplace Skills
          </p>
        </div>

        <div className="auth-card">
          <h2>{title}</h2>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
          {children}
        </div>

        <p className="auth-preview-note">
          {isCloudEnabled
            ? 'Connected to Supabase Cloud Authentication for cross-device access.'
            : 'Local Preview Mode: Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to enable cloud accounts.'}
        </p>
      </div>
    </div>
  )
}

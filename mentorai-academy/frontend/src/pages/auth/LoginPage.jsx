import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Button } from '../../components/Button'
import { useAuth } from '../../hooks/useAuth'
import { AuthLayout } from '../../layouts/AuthLayout'

export function LoginPage() {
  const { isAuthenticated, isCloudEnabled, login, loginDemo } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login({ email, password })
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Unable to sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDemoLogin() {
    setError('')
    setSubmitting(true)
    try {
      await loginDemo()
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Unable to open demo preview.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Sign in to your account"
      subtitle="Continue your communication training and daily schedule."
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="form-alert form-alert-error" role="alert">
            {error}
          </div>
        )}

        <div className="form-field">
          <label className="form-label" htmlFor="login-email">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            className="form-input"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="login-password">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            className="form-input"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <Button type="submit" variant="primary" fullWidth disabled={submitting}>
          {submitting ? 'Signing in...' : 'Sign In'}
        </Button>

        {!isCloudEnabled && (
          <>
            <div className="auth-divider">or</div>
            <Button
              type="button"
              variant="soft"
              fullWidth
              onClick={handleDemoLogin}
              disabled={submitting}
            >
              Continue with Demo Learner
            </Button>
          </>
        )}

        <div className="auth-footer-links">
          <Link to="/forgot-password">Forgot password?</Link>
          <Link to="/register">Create a new account</Link>
        </div>
      </form>
    </AuthLayout>
  )
}

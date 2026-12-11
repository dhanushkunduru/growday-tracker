import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/Button'
import { useAuth } from '../../hooks/useAuth'
import { AuthLayout } from '../../layouts/AuthLayout'

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setStatusMessage('')
    setSubmitting(true)
    try {
      const result = await requestPasswordReset(email)
      setStatusMessage(result.message)
    } catch (err) {
      setError(err.message || 'Unable to process request.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your account email to receive password reset instructions."
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <div className="form-alert form-alert-error" role="alert">
            {error}
          </div>
        )}

        {statusMessage && (
          <div className="form-alert form-alert-info" role="status">
            {statusMessage}
          </div>
        )}

        <div className="form-field">
          <label className="form-label" htmlFor="reset-email">
            Email address
          </label>
          <input
            id="reset-email"
            type="email"
            className="form-input"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <Button type="submit" variant="primary" fullWidth disabled={submitting}>
          {submitting ? 'Sending...' : 'Send Reset Instructions'}
        </Button>

        <div className="auth-footer-links">
          <Link to="/login">Back to Sign In</Link>
          <Link to="/register">Create account</Link>
        </div>
      </form>
    </AuthLayout>
  )
}

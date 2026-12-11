import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Mail } from 'lucide-react';
import {
  apiConfirmEmailVerification,
  apiConfirmPasswordReset,
  apiRequestPasswordReset,
  apiResendEmailVerification,
} from '../api';
import { useAuth } from '../context/useAuth';

function getAccountLink() {
  const params = new URLSearchParams(window.location.search);
  const uid = params.get('uid');
  const token = params.get('token');

  if (params.has('verify_email') || params.has('reset_password')) {
    if (!uid || !token) {
      return { kind: 'invalid' };
    }
    return {
      kind: params.has('verify_email') ? 'verify' : 'reset',
      uid,
      token,
    };
  }
  return null;
}

export default function LoginPage() {
  const { login, register, sessionNotice, clearSessionNotice } = useAuth();
  const [accountLink] = useState(getAccountLink);
  const [mode, setMode] = useState(() => {
    if (accountLink?.kind === 'verify') return 'verifying';
    if (accountLink?.kind === 'reset') return 'reset-password';
    return 'login';
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    accountLink?.kind === 'invalid'
      ? 'This account link is incomplete. Request a new link and try again.'
      : null,
  );
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (accountLink) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    if (accountLink?.kind !== 'verify') return undefined;

    let active = true;
    apiConfirmEmailVerification(accountLink.uid, accountLink.token)
      .then((response) => {
        if (active) {
          setMessage(response.detail);
          setMode('login');
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'This verification link is invalid or expired.');
          setMode('login');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accountLink]);

  const clearFeedback = () => {
    setError(null);
    setMessage(null);
    clearSessionNotice?.();
  };

  const changeMode = (nextMode) => {
    clearFeedback();
    setPassword('');
    setMode(nextMode);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearFeedback();
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(username, password);
      } else if (mode === 'register') {
        const response = await register({
          username,
          password,
          email,
          first_name: firstName,
          last_name: lastName,
          department: department.trim() || 'Engineering',
        });
        setMessage(response.detail);
        setPassword('');
        setMode('login');
      } else if (mode === 'request-reset') {
        const response = await apiRequestPasswordReset(email);
        setMessage(response.detail);
      } else if (mode === 'resend-verification') {
        const response = await apiResendEmailVerification(email);
        setMessage(response.detail);
      } else if (mode === 'reset-password' && accountLink?.kind === 'reset') {
        const response = await apiConfirmPasswordReset(
          accountLink.uid,
          accountLink.token,
          password,
        );
        setMessage(response.detail);
        setPassword('');
        setMode('login');
      }
    } catch (err) {
      setError(err.message || 'The request could not be completed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isAccountForm = mode === 'login' || mode === 'register';
  const isEmailForm = mode === 'request-reset' || mode === 'resend-verification';
  const titles = {
    login: ['Welcome back', 'Sign in to continue to your learning workspace.'],
    register: ['Create your account', 'Start tracking your work and learning.'],
    'request-reset': ['Reset your password', 'We will email you a secure password reset link.'],
    'resend-verification': ['Verify your email', 'Enter your email and we will resend the verification link.'],
    'reset-password': ['Choose a new password', 'Use a strong password you have not used before.'],
    verifying: ['Verifying your email', 'Please wait while we confirm your email address.'],
  };
  const [title, subtitle] = titles[mode] || titles.login;

  return (
    <div className="login-shell">
      <div className="card login-card">
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <div className="brand-mark brand-mark-lg">G</div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: '700', color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            Growday
          </h1>
          <h2 style={{ fontSize: '1.05rem', fontWeight: '600', color: 'var(--text-main)', marginTop: '12px' }}>
            {title}
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            {subtitle}
          </p>
        </div>

        {isAccountForm && (
          <div className="login-tabs">
            {['login', 'register'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => changeMode(tab)}
                className={`login-tab ${mode === tab ? 'is-active' : ''}`}
              >
                {tab === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>
        )}

        {(error || sessionNotice) && (
          <div className="alert-banner alert-warning" role="alert" style={{ padding: '10px 14px', marginBottom: '16px' }}>
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>{error || sessionNotice}</div>
          </div>
        )}
        {message && (
          <div className="alert-banner alert-success" role="status" style={{ padding: '10px 14px', marginBottom: '16px' }}>
            <Mail size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>{message}</div>
          </div>
        )}

        {mode !== 'verifying' && (
          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="first-name">First Name</label>
                    <input
                      id="first-name"
                      type="text"
                      className="form-control"
                      value={firstName}
                      onChange={(event) => setFirstName(event.target.value)}
                      autoComplete="given-name"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="last-name">Last Name</label>
                    <input
                      id="last-name"
                      type="text"
                      className="form-control"
                      value={lastName}
                      onChange={(event) => setLastName(event.target.value)}
                      autoComplete="family-name"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="department">Department</label>
                  <input
                    id="department"
                    type="text"
                    className="form-control"
                    value={department}
                    onChange={(event) => setDepartment(event.target.value)}
                    placeholder="Engineering"
                  />
                </div>
                <p className="form-hint" role="note" style={{ marginBottom: '14px' }}>
                  New accounts receive employee access. An administrator must grant manager access.
                </p>
              </>
            )}

            {(mode === 'register' || isEmailForm) && (
              <div className="form-group">
                <label className="form-label" htmlFor="account-email">Email</label>
                <input
                  id="account-email"
                  type="email"
                  required
                  className="form-control"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  autoComplete="email"
                />
              </div>
            )}

            {isAccountForm && (
              <div className="form-group">
                <label className="form-label" htmlFor="username">Username or email</label>
                <input
                  id="username"
                  type="text"
                  required
                  className="form-control"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Enter username or email"
                  autoComplete="username"
                />
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'reset-password') && (
              <div className="form-group">
                <label className="form-label" htmlFor="password">
                  {mode === 'reset-password' ? 'New Password' : 'Password'}
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  className="form-control"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={mode === 'reset-password' ? 'Enter a new password' : 'Enter password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading || mode === 'verifying'}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '8px' }}
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                    ? 'Create Account'
                    : mode === 'request-reset'
                      ? 'Send Reset Link'
                      : mode === 'resend-verification'
                        ? 'Resend Verification Email'
                        : 'Update Password'}
            </button>
          </form>
        )}

        {mode === 'login' && (
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginTop: '16px', fontSize: '0.85rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => changeMode('request-reset')}>
              Forgot password?
            </button>
            <button type="button" className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => changeMode('resend-verification')}>
              Resend verification
            </button>
          </div>
        )}

        {!isAccountForm && mode !== 'verifying' && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => changeMode('login')}
            style={{ width: '100%', marginTop: '12px' }}
          >
            <ArrowLeft size={16} /> Back to sign in
          </button>
        )}

        {mode === 'verifying' && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)' }} role="status">
            Verifying your email...
          </div>
        )}

        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Standard Workday: 9:05 AM – 6:30 PM • Daily Learning & Worklog Tracker
        </div>
      </div>
    </div>
  );
}

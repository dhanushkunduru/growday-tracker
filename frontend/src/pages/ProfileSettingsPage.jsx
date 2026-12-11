import React, { useState } from 'react';
import { User, ShieldCheck, Database, Terminal, CheckCircle2, KeyRound, AlertTriangle } from 'lucide-react';
import { apiRequestPasswordReset } from '../api';
import { useAuth } from '../context/useAuth';

export default function ProfileSettingsPage() {
  const { user, isManager } = useAuth();
  const [resetLoading, setResetLoading] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(null);
  const [resetError, setResetError] = useState(null);

  const handleRequestPasswordReset = async () => {
    if (!user?.email) return;
    setResetLoading(true);
    setResetError(null);
    setResetSuccess(null);
    try {
      const response = await apiRequestPasswordReset(user.email);
      setResetSuccess(response.detail);
    } catch (err) {
      setResetError(err.message || 'Could not request password reset.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto' }}>
      <h1 className="page-title" style={{ marginBottom: '4px' }}>
        Profile & System Configuration
      </h1>
      <p className="page-subtitle" style={{ marginBottom: '24px' }}>
        Account details, security boundaries, and storage configuration.
      </p>

      {/* User Information Card */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="dashboard-stat-icon">
              <User size={20} />
            </span>
            <div>
              <div className="card-title">User Account Details</div>
              <div className="card-subtitle">Current authenticated session (8-hour token lifetime)</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span className={`badge ${user?.is_email_verified ? 'badge-done' : 'badge-medium'}`}>
              {user?.is_email_verified ? 'Email Verified' : 'Verification Pending'}
            </span>
            <span className={`badge ${isManager ? 'badge-info-glass' : 'badge-in-progress'}`}>
              {user?.role?.toUpperCase()}
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '16px', fontSize: '0.875rem' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Username</div>
            <div style={{ fontWeight: '600', marginTop: '2px' }}>{user?.username}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Full Name</div>
            <div style={{ fontWeight: '600', marginTop: '2px' }}>
              {`${user?.first_name || ''} ${user?.last_name || ''}`.trim() || '—'}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Email</div>
            <div style={{ fontWeight: '600', marginTop: '2px' }}>{user?.email || '—'}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Department</div>
            <div style={{ fontWeight: '600', marginTop: '2px' }}>{user?.department || '—'}</div>
          </div>
        </div>

        {user?.email && (
          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <div style={{ fontWeight: '600', fontSize: '0.88rem', color: 'var(--text-main)' }}>
                Password Management
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Send a one-hour password reset link to {user.email}. Completing a reset revokes active tokens.
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleRequestPasswordReset}
              disabled={resetLoading}
            >
              <KeyRound size={15} /> {resetLoading ? 'Sending...' : 'Email Password Reset Link'}
            </button>
          </div>
        )}

        {resetError && (
          <div className="alert-banner alert-warning" role="alert" style={{ marginTop: '14px', marginBottom: 0 }}>
            <AlertTriangle size={16} />
            <div>{resetError}</div>
          </div>
        )}
        {resetSuccess && (
          <div className="alert-banner alert-success" role="status" style={{ marginTop: '14px', marginBottom: 0 }}>
            <CheckCircle2 size={16} />
            <div>{resetSuccess}</div>
          </div>
        )}
      </div>

      {/* Role Boundaries Explanation */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="dashboard-stat-icon dashboard-stat-icon-yellow">
              <ShieldCheck size={20} />
            </span>
            <div>
              <div className="card-title">Security & Role-Based Permissions</div>
              <div className="card-subtitle">Enforced server-side in Django REST Framework</div>
            </div>
          </div>
        </div>

        <div className="form-grid-2" style={{ fontSize: '0.85rem' }}>
          <div className="glass-inset-panel">
            <strong style={{ color: 'var(--primary)' }}>Employee:</strong>
            <ul style={{ paddingLeft: '18px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>Create daily worklogs matching all 12 sheet columns.</li>
              <li>Edit and delete personal worklogs and custom categories.</li>
              <li>Persistent timer to start & end tasks across refreshes.</li>
              <li>Create and update personal technical learning topics and tracks.</li>
            </ul>
          </div>

          <div className="glass-inset-panel">
            <strong style={{ color: 'var(--warning-text)' }}>Manager:</strong>
            <ul style={{ paddingLeft: '18px', marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <li>Read-only access across employee worklogs, dashboards, and reports.</li>
              <li>Select specific employees to inspect daily/weekly progress.</li>
              <li>Filter by date, category, status, and priority, and export CSV/Excel.</li>
              <li>Protected: Manager accounts cannot modify or delete employee data.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Database Reliability & Persistence Card */}
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span className="dashboard-stat-icon">
              <Database size={20} />
            </span>
            <div>
              <div className="card-title">Data Persistence & Database Architecture</div>
              <div className="card-subtitle">Relational backend storage</div>
            </div>
          </div>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--success-text)', fontWeight: '600' }}>
            <CheckCircle2 size={16} /> Relational Storage Active
          </span>
        </div>

        <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: '1.6' }}>
          <p style={{ marginBottom: '10px' }}>
            Worklogs and learning records are stored in the configured backend database (PostgreSQL via{' '}
            <code>DATABASE_URL</code> in production, SQLite locally). Running task timers and theme preferences are
            saved locally in this browser.
          </p>

          <div className="glass-inset-panel" style={{ marginBottom: '12px' }}>
            <div style={{ fontWeight: '600', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Terminal size={15} /> Local Backup & Restore Commands (PowerShell):
            </div>
            <pre className="code-block-glass">
{`# Backup local database to JSON:
.\\venv\\Scripts\\python.exe manage.py dumpdata tracker --indent 2 > backup.json

# Restore from backup JSON:
.\\venv\\Scripts\\python.exe manage.py loaddata backup.json`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

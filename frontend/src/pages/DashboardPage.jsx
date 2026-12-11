import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock3,
  Layers3,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import learningHero from '../assets/learning-hero.svg';
import { apiGetDashboardStats } from '../api';
import { useAuth } from '../context/useAuth';
import EmployeeSelector from '../components/EmployeeSelector';
import { getLocalTodayDate } from '../utils/date';

const PIE_COLORS = ['#2d6a3e', '#83a93d', '#cfa11f', '#4c8c5e', '#a6b843', '#d4b84a'];
const periods = [
  { value: 'daily', label: 'Today' },
  { value: 'weekly', label: 'This week' },
  { value: 'monthly', label: 'This month' },
  { value: 'custom', label: 'Custom' },
];

export default function DashboardPage({
  onNavigateToAddLog,
  refreshToken = 0,
  employees = [],
  selectedEmployeeId = '',
  onSelectEmployee,
}) {
  const { isManager } = useAuth();
  const [period, setPeriod] = useState('daily');
  const [date, setDate] = useState(() => getLocalTodayDate());
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStats = useCallback(async () => {
    if (period === 'custom' && startDate && endDate && endDate < startDate) {
      setError('End date cannot be earlier than start date.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await apiGetDashboardStats({
        period,
        date,
        start_date: startDate,
        end_date: endDate,
        user_id: isManager && selectedEmployeeId ? selectedEmployeeId : undefined,
      });
      setStats(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Could not load your progress. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [period, date, startDate, endDate, isManager, selectedEmployeeId]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active) {
        loadStats();
      }
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [loadStats, refreshToken]);

  const summary = stats?.summary || {};
  const charts = stats?.charts || {};
  const overlaps = stats?.overlaps || [];
  const completion = Number(summary.completion_percentage || 0);
  const dateLabel =
    period === 'daily' && date
      ? new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        })
      : 'Your learning and work, in one place';

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <div className="hero-eyebrow">
            <Sparkles size={15} /> Your growth space
          </div>
          <h1 className="hero-title">
            {isManager ? 'A clear view of your team.' : 'Make today count.'}
          </h1>
          <p className="hero-subtitle">
            {isManager
              ? `A structured overview of ${stats?.target_user?.name || 'your employee'}’s work and learning progress.`
              : 'One small step at a time. See what you’ve done, what you’re learning, and what’s next.'}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 22 }}>
            {!isManager && (
              <button type="button" className="btn btn-primary" onClick={onNavigateToAddLog}>
                <Layers3 size={16} /> Add today’s work
              </button>
            )}
            <span className="hero-date-pill">{dateLabel}</span>
          </div>
        </div>
        <img className="dashboard-hero-art" src={learningHero} alt="A learner growing skills at a desk" />
      </section>

      <div className="dashboard-toolbar">
        <div>
          <h2 style={{ color: 'var(--text-main)', fontSize: '1.2rem', letterSpacing: '-0.02em' }}>
            Your progress
          </h2>
          <p style={{ marginTop: 3, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            A quick, clear snapshot of your workday and learning focus.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          {isManager && onSelectEmployee && (
            <EmployeeSelector
              employees={employees}
              selectedEmployeeId={selectedEmployeeId}
              onChange={onSelectEmployee}
            />
          )}
          <div className="dashboard-periods" aria-label="Choose a progress period">
            {periods.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setPeriod(item.value)}
                aria-pressed={period === item.value}
                className={period === item.value ? 'is-selected' : ''}
              >
                {item.label}
              </button>
            ))}
          </div>
          {period === 'daily' && (
            <input
              aria-label="Choose date"
              type="date"
              className="form-control dashboard-date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          )}
          {period === 'custom' && (
            <div className="dashboard-date-range">
              <input
                aria-label="Start date"
                type="date"
                className="form-control dashboard-date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
              <span>to</span>
              <input
                aria-label="End date"
                type="date"
                className="form-control dashboard-date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
              />
            </div>
          )}
          <button
            className="btn btn-secondary btn-sm dashboard-refresh"
            type="button"
            onClick={loadStats}
            title="Refresh progress"
            aria-label="Refresh progress"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-warning" role="alert">
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{error}</span>
          <button className="btn btn-secondary btn-sm" type="button" onClick={loadStats}>
            Try again
          </button>
        </div>
      )}

      {overlaps.length > 0 && (
        <div className="alert-banner alert-warning" role="status">
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <div>
            <strong>
              {overlaps.length} overlapping task time{overlaps.length === 1 ? '' : 's'} found
            </strong>
            <p style={{ marginTop: 4, fontSize: '0.82rem' }}>
              Overlapping time is counted only once in your totals.
            </p>
          </div>
        </div>
      )}

      <div className="dashboard-summary-grid">
        <article className="card dashboard-stat">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>
            Tasks completed
            <span className="dashboard-stat-icon"><CheckCircle2 size={18} /></span>
          </div>
          <div className="dashboard-stat-value">
            {loading ? '—' : `${summary.completed_tasks ?? 0}/${summary.total_tasks ?? 0}`}
          </div>
          <div className="dashboard-progress-track" aria-label={`${completion}% of tasks complete`}>
            <span style={{ width: `${Math.min(100, Math.max(0, completion))}%` }} />
          </div>
          <p style={{ marginTop: 8, color: 'var(--text-muted)', fontSize: '0.78rem' }}>
            {loading ? 'Loading your tasks…' : `${completion}% complete · ${summary.pending_tasks ?? 0} left to do`}
          </p>
        </article>

        <article className="card dashboard-stat">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>
            Time spent working
            <span className="dashboard-stat-icon dashboard-stat-icon-yellow"><Clock3 size={18} /></span>
          </div>
          <div className="dashboard-stat-value">{loading ? '—' : summary.total_actual_display || '0m'}</div>
          <p style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            {loading ? 'Loading your hours…' : `${summary.total_planned_display || '0m'} planned`}
          </p>
        </article>

        <article className="card dashboard-stat">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>
            Time spent learning
            <span className="dashboard-stat-icon"><BookOpen size={18} /></span>
          </div>
          <div className="dashboard-stat-value">{loading ? '—' : summary.learning_display || '0m'}</div>
          <p style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: '0.8rem' }}>
            {loading ? 'Loading your learning time…' : `${summary.mentoring_display || '0m'} mentoring`}
          </p>
        </article>
      </div>

      <div className="dashboard-section-heading">
        <div>
          <h2 style={{ color: 'var(--text-main)', fontSize: '1.2rem', letterSpacing: '-0.02em' }}>Keep growing</h2>
          <p style={{ marginTop: 3, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            See where your time goes and how your skills are moving forward.
          </p>
        </div>
      </div>

      <div className="grid-cols-2">
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Learning tracks</h3>
              <p className="card-subtitle">Your progress across each skill</p>
            </div>
            <BookOpen size={19} color="var(--primary)" />
          </div>
          {charts.learning_progress?.length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingTop: 8 }}>
              {charts.learning_progress.map((track, index) => (
                <div key={`${track.track}-${index}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 7, fontSize: '0.85rem' }}>
                    <strong style={{ color: 'var(--text-main)' }}>{track.track}</strong>
                    <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {track.progress}% · {track.completed_topics}/{track.total_topics} topics
                    </span>
                  </div>
                  <div className="dashboard-progress-track">
                    <span
                      style={{
                        width: `${Math.min(100, Math.max(0, Number(track.progress) || 0))}%`,
                        backgroundColor: track.color || 'var(--primary)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="dashboard-empty-state">
              {loading ? 'Loading your tracks…' : 'Your learning tracks will show up here once you get started.'}
            </p>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">How you spent your time</h3>
              <p className="card-subtitle">A simple breakdown by activity</p>
            </div>
            <Clock3 size={19} color="var(--warning)" />
          </div>
          <div style={{ width: '100%', height: 245 }}>
            {charts.category_distribution?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.category_distribution}
                    dataKey="hours"
                    nameKey="category"
                    cx="50%"
                    cy="48%"
                    innerRadius={48}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {charts.category_distribution.map((entry, index) => (
                      <Cell key={`${entry.category}-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} hours`, 'Time']} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="dashboard-empty-state">
                {loading ? 'Loading your activity…' : 'Your activity breakdown will appear after you add a worklog.'}
              </p>
            )}
          </div>
        </section>
      </div>

      <details className="dashboard-details">
        <summary>View detailed insights</summary>
        <div className="dashboard-details-content grid-cols-2">
          <section>
            <div className="card-header">
              <div>
                <h3 className="card-title">Planned and actual time</h3>
                <p className="card-subtitle">Compare your estimated hours with time logged</p>
              </div>
            </div>
            <div style={{ width: '100%', height: 250 }}>
              {charts.timeline?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.timeline} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                    <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} unit="h" />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="planned_hours" name="Planned" fill="#cfa11f" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="actual_hours" name="Logged" fill="#2d6a3e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="dashboard-empty-state">
                  {loading ? 'Loading time trends…' : 'No time trends for this period yet.'}
                </p>
              )}
            </div>
          </section>

          <section>
            <div className="card-header">
              <div>
                <h3 className="card-title">Task completion over time</h3>
                <p className="card-subtitle">Completed tasks compared with tasks still open</p>
              </div>
            </div>
            <div style={{ width: '100%', height: 250 }}>
              {charts.timeline?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={charts.timeline} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                    <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={11} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Area type="monotone" dataKey="completed" name="Done" stroke="#2d6a3e" fill="#2d6a3e" fillOpacity={0.18} />
                    <Area type="monotone" dataKey="pending" name="To do" stroke="#cfa11f" fill="#cfa11f" fillOpacity={0.18} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <p className="dashboard-empty-state">
                  {loading ? 'Loading task trends…' : 'No task trends for this period yet.'}
                </p>
              )}
            </div>
          </section>

          <div className="dashboard-detail-stats">
            <span><strong>Breaks</strong>{summary.break_display || '0m'}</span>
            <span><strong>Workday remaining</strong>{summary.remaining_workday_display || '0m'}</span>
            <span><strong>In progress</strong>{summary.in_progress_tasks ?? 0} tasks</span>
            <span><strong>Time difference</strong>{summary.time_difference_display || '0m'}</span>
          </div>
        </div>
      </details>
    </div>
  );
}

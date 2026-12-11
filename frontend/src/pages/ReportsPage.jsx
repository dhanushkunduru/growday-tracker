import React, { useCallback, useEffect, useState } from 'react';
import {
  Printer,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  BookOpen,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { apiGetDailySummary, apiGetWeeklySummary } from '../api';
import { useAuth } from '../context/useAuth';
import EmployeeSelector from '../components/EmployeeSelector';
import { getLocalTodayDate } from '../utils/date';

export default function ReportsPage({
  refreshToken = 0,
  employees = [],
  selectedEmployeeId = '',
  onSelectEmployee,
}) {
  const { isManager } = useAuth();
  const [reportType, setReportType] = useState('daily');
  const [date, setDate] = useState(() => getLocalTodayDate());
  const [dailyReport, setDailyReport] = useState(null);
  const [weeklyReport, setWeeklyReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    const userIdParam = isManager && selectedEmployeeId ? selectedEmployeeId : undefined;
    try {
      if (reportType === 'daily') {
        const data = await apiGetDailySummary(date, userIdParam);
        setDailyReport(data);
      } else {
        const data = await apiGetWeeklySummary(date, userIdParam);
        setWeeklyReport(data);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to generate report.');
    } finally {
      setLoading(false);
    }
  }, [reportType, date, isManager, selectedEmployeeId]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active) {
        fetchReport();
      }
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [fetchReport, refreshToken]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      {/* Header & Controls */}
      <div className="page-header-row no-print">
        <div>
          <h1 className="page-title">Daily & Weekly Manager Reports</h1>
          <p className="page-subtitle">
            Structured executive summaries generated from actual database records.
          </p>
        </div>

        <div className="page-header-actions">
          {isManager && onSelectEmployee && (
            <EmployeeSelector
              employees={employees}
              selectedEmployeeId={selectedEmployeeId}
              onChange={onSelectEmployee}
            />
          )}

          <div className="dashboard-periods">
            <button
              type="button"
              onClick={() => setReportType('daily')}
              className={reportType === 'daily' ? 'is-selected' : ''}
            >
              Daily Summary
            </button>
            <button
              type="button"
              onClick={() => setReportType('weekly')}
              className={reportType === 'weekly' ? 'is-selected' : ''}
            >
              Weekly Review
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={16} color="var(--text-muted)" />
            <input
              aria-label="Report date"
              type="date"
              className="form-control"
              style={{ width: 'auto', padding: '6px 10px', fontSize: '0.85rem' }}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handlePrint}
            title="Print or Save as PDF"
          >
            <Printer size={15} /> Print / Save PDF
          </button>
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-warning no-print" role="alert">
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={fetchReport}>
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          Generating report from database records...
        </div>
      ) : reportType === 'daily' && dailyReport ? (
        <div className="card report-sheet">
          <div style={{ borderBottom: '2px solid var(--border-subtle)', paddingBottom: '20px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <span className="report-kicker">Official Daily Work & Learning Report</span>
                <h2 style={{ fontSize: '1.55rem', fontWeight: '800', color: 'var(--text-main)', marginTop: '4px' }}>
                  Daily Learning & Work Summary
                </h2>
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <div><strong>Employee:</strong> {dailyReport.employee_name}</div>
                <div><strong>Department:</strong> {dailyReport.department || 'Engineering'}</div>
              </div>
            </div>

            <div className="report-snapshot-grid">
              <div>
                <div className="report-stat-label">Date</div>
                <div className="report-stat-value">{dailyReport.date}</div>
              </div>
              <div>
                <div className="report-stat-label">Working Hours</div>
                <div className="report-stat-value">{dailyReport.scheduled_hours}</div>
              </div>
              <div>
                <div className="report-stat-label">Total Actual Logged</div>
                <div className="report-stat-value">{dailyReport.total_actual_hours}</div>
              </div>
              <div>
                <div className="report-stat-label">Completed Tasks</div>
                <div className="report-stat-value" style={{ color: 'var(--success-text)' }}>
                  {dailyReport.tasks_completed_count} Tasks
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <h3 className="report-section-title">
              <CheckCircle2 size={18} color="var(--success)" /> Tasks Completed
            </h3>
            {dailyReport.tasks_completed.length === 0 ? (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No completed tasks recorded for this date.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {dailyReport.tasks_completed.map((t, idx) => (
                  <div key={idx} className="report-row-card">
                    <div>
                      <span style={{ fontWeight: '600', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                        {t.task}
                      </span>
                      <span className="badge badge-category" style={{ marginLeft: '8px', fontSize: '0.7rem' }}>
                        {t.category}
                      </span>
                      {t.outcome && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          Outcome: {t.outcome}
                        </div>
                      )}
                    </div>
                    <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)' }}>
                      {t.time}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginBottom: '24px' }}>
            <h3 className="report-section-title">
              <BookOpen size={18} color="var(--primary)" /> Learning Completed & Technical Outcomes
            </h3>
            {dailyReport.learning_completed.length === 0 ? (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No technical learning outcomes recorded for this date.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {dailyReport.learning_completed.map((l, idx) => (
                  <div key={idx} className="report-learning-box">
                    <div style={{ fontWeight: '600', fontSize: '0.875rem', color: 'var(--primary)', marginBottom: '2px' }}>
                      {l.category} {l.section ? `• ${l.section}` : ''}: {l.task}
                    </div>
                    <div style={{ fontSize: '0.825rem', color: 'var(--text-main)' }}>{l.outcome}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-grid-2" style={{ marginBottom: '24px' }}>
            <div className="glass-inset-panel">
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                Time Invested in Learning
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--primary)', marginTop: '4px' }}>
                {dailyReport.time_invested_learning}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Calculated from actual recorded learning sessions
              </div>
            </div>

            <div className="glass-inset-panel">
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                Mentoring & Administrative Activities
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--warning-text)', marginTop: '4px' }}>
                {dailyReport.mentoring_and_admin_time}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Student monitoring, meetings & operations
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <h3 className="report-section-title">
              <Clock size={18} color="var(--warning)" /> Pending & In-Progress Items ({dailyReport.pending_tasks_count})
            </h3>
            {dailyReport.pending_tasks.length === 0 ? (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No pending tasks remaining for this date.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {dailyReport.pending_tasks.map((p, idx) => (
                  <div key={idx} className="report-row-card">
                    <div>
                      <span style={{ fontWeight: '600', fontSize: '0.875rem' }}>{p.task}</span>
                      <span className={`badge badge-${p.status.toLowerCase().replace(' ', '-')}`} style={{ marginLeft: '8px' }}>
                        {p.status}
                      </span>
                      {p.remarks && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          Note: {p.remarks}
                        </div>
                      )}
                    </div>
                    <span className={`badge badge-${p.priority.toLowerCase()}`}>{p.priority}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ marginBottom: '24px' }}>
            <h3 className="report-section-title">
              <AlertCircle size={18} color="var(--danger)" /> Challenges Faced & Remarks
            </h3>
            {dailyReport.challenges.length === 0 ? (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No blockers or major challenges reported for this day.
              </div>
            ) : (
              <ul style={{ paddingLeft: '20px', fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: '1.6' }}>
                {dailyReport.challenges.map((c, idx) => (
                  <li key={idx} style={{ marginBottom: '4px' }}>{c}</li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="report-section-title">
              <ArrowRight size={18} color="var(--primary)" /> Next Day's Plan & Next Steps
            </h3>
            {dailyReport.next_day_plan.length === 0 ? (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                Continue active syllabus topics in Python and SQL curricula.
              </div>
            ) : (
              <ul style={{ paddingLeft: '20px', fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: '1.6' }}>
                {dailyReport.next_day_plan.map((p, idx) => (
                  <li key={idx} style={{ marginBottom: '4px' }}>{p}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : reportType === 'weekly' && weeklyReport ? (
        <div className="card report-sheet">
          <div style={{ borderBottom: '2px solid var(--border-subtle)', paddingBottom: '20px', marginBottom: '24px' }}>
            <span className="report-kicker">Manager Weekly Review</span>
            <h2 style={{ fontSize: '1.55rem', fontWeight: '800', color: 'var(--text-main)', marginTop: '4px' }}>
              Weekly Productivity Summary: {weeklyReport.week_range}
            </h2>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Review for {weeklyReport.employee_name}
            </div>

            <div className="report-snapshot-grid">
              <div>
                <div className="report-stat-label">Total Tasks</div>
                <div className="report-stat-value">{weeklyReport.total_tasks}</div>
              </div>
              <div>
                <div className="report-stat-label">Tasks Done</div>
                <div className="report-stat-value" style={{ color: 'var(--success-text)' }}>
                  {weeklyReport.completed_tasks}
                </div>
              </div>
              <div>
                <div className="report-stat-label">Completion Rate</div>
                <div className="report-stat-value" style={{ color: 'var(--primary)' }}>
                  {weeklyReport.completion_rate}%
                </div>
              </div>
              <div>
                <div className="report-stat-label">Productive Time</div>
                <div className="report-stat-value">{weeklyReport.total_actual_time}</div>
              </div>
            </div>
          </div>

          <h3 className="report-section-title">Day-by-Day Performance Breakdown</h3>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Date</th>
                  <th>Total Tasks</th>
                  <th>Completed</th>
                  <th>Actual Productive Time</th>
                </tr>
              </thead>
              <tbody>
                {weeklyReport.daily_breakdown.map((d, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: '600' }}>{d.day}</td>
                    <td>{d.date}</td>
                    <td>{d.tasks_count}</td>
                    <td style={{ color: d.completed_count > 0 ? 'var(--success-text)' : 'inherit' }}>
                      {d.completed_count}
                    </td>
                    <td style={{ fontWeight: '600' }}>{d.actual_time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}

import React, { useCallback, useEffect, useState } from 'react';
import {
  Play,
  Square,
  Clock,
  AlertTriangle,
  Plus,
  CheckCircle2,
  Circle,
  AlertCircle,
  Coffee,
  Calendar,
  Edit2,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import {
  apiGetWorklogs,
  apiCreateWorklog,
  apiUpdateWorklog,
  apiDeleteWorklog,
  apiGetCategories,
} from '../api';
import { useAuth } from '../context/useAuth';
import AddWorklogModal from '../components/AddWorklogModal';
import EmployeeSelector from '../components/EmployeeSelector';
import { formatTimeHHMMSS, getLocalDateFromDateObj, getLocalTodayDate } from '../utils/date';

function getTimerStorageKey(userId) {
  return userId ? `growday_active_timer_${userId}` : null;
}

function loadSavedTimer(userId) {
  const key = getTimerStorageKey(userId);
  if (!key) return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.startTimeIso || Number.isNaN(new Date(parsed.startTimeIso).getTime())) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export default function DailyWorklogPage({
  onOpenAddModal,
  refreshToken = 0,
  onDataChanged,
  employees = [],
  selectedEmployeeId = '',
  onSelectEmployee,
}) {
  const { user, isManager } = useAuth();
  const [todayDate, setTodayDate] = useState(() => getLocalTodayDate());
  const [worklogs, setWorklogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [editingLog, setEditingLog] = useState(null);

  const initialTimer = loadSavedTimer(user?.id);
  const [activeTaskName, setActiveTaskName] = useState(() => initialTimer?.taskName || '');
  const [activeCategory, setActiveCategory] = useState(() => initialTimer?.category || 'Python Learning');
  const [activeStartIso, setActiveStartIso] = useState(() => initialTimer?.startTimeIso || null);
  const [isBreakTask, setIsBreakTask] = useState(() => Boolean(initialTimer?.isBreak));
  const [nowTimestamp, setNowTimestamp] = useState(() => Date.now());
  const [savingTimer, setSavingTimer] = useState(false);

  const fetchWorklogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [logsResponse, cats] = await Promise.all([
        apiGetWorklogs({
          date: todayDate,
          ordering: 'start_time',
          page_size: 100,
          user_id: isManager && selectedEmployeeId ? selectedEmployeeId : undefined,
        }),
        apiGetCategories(),
      ]);
      const logsList = Array.isArray(logsResponse) ? logsResponse : logsResponse?.results || [];
      setWorklogs(logsList);
      setCategories(cats || []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to fetch worklogs.');
    } finally {
      setLoading(false);
    }
  }, [todayDate, isManager, selectedEmployeeId]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active) {
        fetchWorklogs();
      }
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [fetchWorklogs, refreshToken]);

  // Live 1-second clock tick while a timer is running
  useEffect(() => {
    if (!activeStartIso) return undefined;
    const interval = setInterval(() => {
      setNowTimestamp(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [activeStartIso]);

  const activeStartDate = activeStartIso ? new Date(activeStartIso) : null;
  const activeElapsedSeconds = activeStartDate
    ? Math.max(0, Math.floor((nowTimestamp - activeStartDate.getTime()) / 1000))
    : 0;

  const persistTimer = (payload) => {
    const key = getTimerStorageKey(user?.id);
    if (!key) return;
    if (payload) {
      localStorage.setItem(key, JSON.stringify(payload));
    } else {
      localStorage.removeItem(key);
    }
    window.dispatchEvent(new Event('growday:timer-updated'));
  };

  const handleStartTask = () => {
    setError(null);
    setFeedback(null);
    if (!activeTaskName.trim()) {
      setError('Enter a task description before starting the timer.');
      return;
    }
    const now = new Date();
    const startIso = now.toISOString();
    setNowTimestamp(now.getTime());
    setActiveStartIso(startIso);
    persistTimer({
      taskName: activeTaskName.trim(),
      category: activeCategory,
      startTimeIso: startIso,
      isBreak: isBreakTask,
    });
  };

  const handleDiscardTimer = () => {
    if (!activeStartIso) return;
    if (!window.confirm('Discard the running timer without saving a worklog?')) return;
    setActiveStartIso(null);
    setActiveTaskName('');
    setIsBreakTask(false);
    persistTimer(null);
  };

  const handleEndTask = async () => {
    if (!activeStartDate || savingTimer) return;
    setError(null);
    setFeedback(null);
    setSavingTimer(true);

    const now = new Date();
    const startStr = formatTimeHHMMSS(activeStartDate);
    const endStr = formatTimeHHMMSS(now);
    const durationMin = Math.min(
      1440,
      Math.max(1, Math.round((now.getTime() - activeStartDate.getTime()) / 60000)),
    );
    const entryDate = getLocalDateFromDateObj(activeStartDate);

    try {
      await apiCreateWorklog({
        date: entryDate,
        category: isBreakTask ? 'Administrative Work' : activeCategory,
        tasks: activeTaskName.trim(),
        outcome: isBreakTask ? 'Break taken' : `Completed session for: ${activeTaskName.trim()}`,
        section: '',
        priority: 'Medium',
        status: 'Done',
        total_planned_time: durationMin,
        start_time: startStr,
        end_time: endStr,
        total_actual_time: durationMin,
        is_break: isBreakTask,
        remarks: isBreakTask ? 'Scheduled rest break' : '',
      });

      setActiveStartIso(null);
      setActiveTaskName('');
      setIsBreakTask(false);
      persistTimer(null);
      setTodayDate(entryDate);
      setFeedback(`Saved "${activeTaskName.trim()}" (${durationMin}m).`);
      await fetchWorklogs();
      onDataChanged?.();
    } catch (err) {
      setError(`Could not save timer worklog: ${err.message}`);
    } finally {
      setSavingTimer(false);
    }
  };

  const handleStatusToggle = async (log) => {
    if (isManager) return;
    setError(null);
    const nextStatus = log.status === 'Done' ? 'In Progress' : 'Done';
    try {
      await apiUpdateWorklog(log.id, { status: nextStatus });
      setFeedback(`Updated "${log.tasks}" to ${nextStatus}.`);
      await fetchWorklogs();
      onDataChanged?.();
    } catch (err) {
      setError(`Failed to update status: ${err.message}`);
    }
  };

  const handleDelete = async (id) => {
    if (isManager) return;
    if (window.confirm('Are you sure you want to permanently delete this worklog entry?')) {
      setError(null);
      try {
        await apiDeleteWorklog(id);
        setFeedback('Worklog entry deleted.');
        await fetchWorklogs();
        onDataChanged?.();
      } catch (err) {
        setError(`Failed to delete: ${err.message}`);
      }
    }
  };

  const formatElapsed = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Daily Worklog & Live Timeline</h1>
          <p className="page-subtitle">
            Normal workday schedule: 9:05 AM to 6:30 PM • Persistent timestamp logger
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={16} color="var(--text-muted)" />
            <input
              aria-label="Filter by date"
              type="date"
              className="form-control"
              style={{ width: 'auto', padding: '6px 12px', fontSize: '0.85rem' }}
              value={todayDate}
              onChange={(e) => setTodayDate(e.target.value)}
            />
          </div>

          {!isManager && (
            <button type="button" className="btn btn-primary" onClick={onOpenAddModal}>
              <Plus size={16} /> New Entry
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-warning" role="alert">
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={fetchWorklogs}>
            Retry
          </button>
        </div>
      )}

      {feedback && (
        <div className="alert-banner alert-success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{feedback}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setFeedback(null)}>
            Dismiss
          </button>
        </div>
      )}

      {/* Live Timer Card (for employee) */}
      {!isManager && (
        <div className={`card timer-card ${activeStartIso ? 'is-running' : ''}`}>
          <div className="card-header" style={{ marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <Clock size={18} color={activeStartIso ? 'var(--primary)' : 'var(--text-muted)'} />
              <span className="card-title">One-Click Task Timer</span>
              {activeStartIso && (
                <span className="badge badge-in-progress">Logging Active · Saved across refresh</span>
              )}
            </div>
            {activeStartIso && (
              <div className="timer-readout">{formatElapsed(activeElapsedSeconds)}</div>
            )}
          </div>

          <div className="timer-grid">
            <input
              type="text"
              className="form-control"
              disabled={Boolean(activeStartIso)}
              placeholder="What are you working on right now? (e.g. Python Dictionaries, Meetings)"
              value={activeTaskName}
              onChange={(e) => setActiveTaskName(e.target.value)}
            />

            <select
              className="form-control"
              disabled={Boolean(activeStartIso) || isBreakTask}
              value={activeCategory}
              onChange={(e) => setActiveCategory(e.target.value)}
            >
              {categories.length === 0 && <option value={activeCategory}>{activeCategory}</option>}
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>

            <button
              type="button"
              className={`btn ${isBreakTask ? 'btn-primary' : 'btn-secondary'}`}
              disabled={Boolean(activeStartIso)}
              onClick={() => {
                const nextBreak = !isBreakTask;
                setIsBreakTask(nextBreak);
                setActiveTaskName(nextBreak ? 'Lunch / Personal Break' : '');
              }}
              title="Toggle Break mode (excluded from productive hours)"
            >
              <Coffee size={15} /> Break
            </button>

            {!activeStartIso ? (
              <button type="button" className="btn btn-primary" onClick={handleStartTask}>
                <Play size={16} /> Start Task
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleEndTask}
                  disabled={savingTimer}
                >
                  <Square size={16} /> {savingTimer ? 'Saving...' : 'End & Save'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleDiscardTimer}
                  disabled={savingTimer}
                  title="Discard running timer"
                >
                  <RotateCcw size={15} />
                </button>
              </div>
            )}
          </div>

          {activeStartDate && (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
              Started at {activeStartDate.toLocaleTimeString()} ({getLocalDateFromDateObj(activeStartDate)}) •
              Timer persists across page refreshes until stopped.
            </div>
          )}
        </div>
      )}

      {/* Timeline List of Worklogs */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Chronological Log for {todayDate}</div>
            <div className="card-subtitle">
              {worklogs.length} entries recorded • Exact Sheet Columns
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            Loading worklogs...
          </div>
        ) : worklogs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
            <Calendar size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <div style={{ fontWeight: '600', color: 'var(--text-main)', marginBottom: '4px' }}>
              No entries logged for this date
            </div>
            <div style={{ fontSize: '0.85rem', marginBottom: '16px' }}>
              {isManager
                ? 'This employee has not logged work for this date yet.'
                : 'Click "Start Task" or "New Entry" above to add your first worklog.'}
            </div>
            {!isManager && (
              <button type="button" className="btn btn-primary btn-sm" onClick={onOpenAddModal}>
                <Plus size={15} /> Add Worklog Entry
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {worklogs.map((log) => {
              const isDone = log.status === 'Done';
              const isBlocked = log.status === 'Blocked';
              const isInProgress = log.status === 'In Progress';

              return (
                <div
                  key={log.id}
                  className={`timeline-item ${log.is_break ? 'is-break' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => handleStatusToggle(log)}
                    disabled={isManager}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: isManager ? 'default' : 'pointer',
                      marginTop: '2px',
                      color: isDone
                        ? 'var(--success)'
                        : isBlocked
                          ? 'var(--danger)'
                          : isInProgress
                            ? 'var(--primary)'
                            : 'var(--text-muted)',
                    }}
                    title={isManager ? log.status : `Click to toggle status (current: ${log.status})`}
                  >
                    {isDone ? (
                      <CheckCircle2 size={22} />
                    ) : isBlocked ? (
                      <AlertCircle size={22} />
                    ) : (
                      <Circle size={22} />
                    )}
                  </button>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                      <span style={{ fontWeight: '600', fontSize: '1rem', color: 'var(--text-main)' }}>
                        {log.tasks}
                      </span>
                      <span className="badge badge-category">{log.category}</span>
                      <span className={`badge badge-${log.priority.toLowerCase()}`}>{log.priority}</span>
                      <span className={`badge badge-${log.status.toLowerCase().replace(' ', '-')}`}>
                        {log.status}
                      </span>
                      {log.is_break && <span className="badge badge-break">Break Entry</span>}
                      {log.is_manual_time && (
                        <span className="badge badge-manual">Manual Time Adj.</span>
                      )}
                    </div>

                    {log.outcome && (
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                        <strong>Outcome:</strong> {log.outcome}
                      </div>
                    )}
                    {log.section && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <strong>Section:</strong> {log.section}
                      </div>
                    )}
                    {log.remarks && (
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '4px' }}>
                        <strong>Remarks:</strong> {log.remarks}
                      </div>
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                      <span>
                        <strong>Timeline:</strong> {log.start_time ? log.start_time.substring(0, 5) : '--:--'} –{' '}
                        {log.end_time ? log.end_time.substring(0, 5) : '--:--'}
                      </span>
                      <span>•</span>
                      <span>
                        <strong>Actual:</strong> {log.actual_time_display}
                      </span>
                      <span>•</span>
                      <span>
                        <strong>Planned:</strong> {log.planned_time_display}
                      </span>
                      <span>•</span>
                      <span>
                        <strong>Diff:</strong> {log.difference_display}
                      </span>
                    </div>
                  </div>

                  {!isManager && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setEditingLog(log)}
                        style={{ padding: '5px 7px' }}
                        title="Edit log entry"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleDelete(log.id)}
                        style={{ color: 'var(--danger-text)', padding: '5px 7px' }}
                        title="Delete log entry"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {editingLog && (
        <AddWorklogModal
          isOpen={Boolean(editingLog)}
          onClose={() => setEditingLog(null)}
          onSuccess={() => {
            setFeedback('Worklog entry updated.');
            fetchWorklogs();
            onDataChanged?.();
          }}
          initialData={editingLog}
        />
      )}
    </div>
  );
}

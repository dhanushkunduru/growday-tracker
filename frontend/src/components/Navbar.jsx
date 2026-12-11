import React, { useState, useEffect } from 'react';
import { Moon, Sun, LogOut, Clock, ShieldCheck, UserCheck, Plus, Timer } from 'lucide-react';
import { useAuth } from '../context/useAuth';

function readStoredTimer(userId) {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(`growday_active_timer_${userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.startTimeIso ? parsed : null;
  } catch {
    return null;
  }
}

export default function Navbar({ onQuickAdd, onOpenDailyLog, theme, toggleTheme }) {
  const { user, isManager, logout } = useAuth();
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [activeTimer, setActiveTimer] = useState(() => readStoredTimer(user?.id));
  const [logoutError, setLogoutError] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const syncTimer = () => setActiveTimer(readStoredTimer(user?.id));
    syncTimer();
    window.addEventListener('growday:timer-updated', syncTimer);
    window.addEventListener('storage', syncTimer);
    return () => {
      window.removeEventListener('growday:timer-updated', syncTimer);
      window.removeEventListener('storage', syncTimer);
    };
  }, [user?.id]);

  // 9:05 AM (545 min) to 6:30 PM (1110 min)
  const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
  const startMinutes = 9 * 60 + 5;
  const endMinutes = 18 * 60 + 30;
  const isWorkHours = currentMinutes >= startMinutes && currentMinutes <= endMinutes;

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await logout();
    } catch (err) {
      setLogoutError(`Signed out locally, but server revocation failed: ${err.message}`);
    }
  };

  let workdayStatusText = 'Workday starts at 9:05 AM';
  let workdayStatusColor = 'var(--text-muted)';
  if (currentMinutes < startMinutes) {
    const minsUntil = startMinutes - currentMinutes;
    workdayStatusText = `Starts in ${Math.floor(minsUntil / 60)}h ${minsUntil % 60}m`;
  } else if (isWorkHours) {
    const minsRemaining = endMinutes - currentMinutes;
    workdayStatusText = `Workday active · ${Math.floor(minsRemaining / 60)}h ${minsRemaining % 60}m left`;
    workdayStatusColor = 'var(--success)';
  } else {
    workdayStatusText = 'Workday complete';
  }

  let timerElapsedDisplay = '';
  if (activeTimer?.startTimeIso) {
    const diffSec = Math.max(0, Math.floor((currentTime.getTime() - new Date(activeTimer.startTimeIso).getTime()) / 1000));
    const mins = Math.floor(diffSec / 60);
    const secs = diffSec % 60;
    timerElapsedDisplay = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  return (
    <header className="top-navbar no-print">
      {/* Workday Indicator & Running Timer */}
      <div className="navbar-left">
        <div className="navbar-clock-pill">
          <Clock size={16} style={{ color: workdayStatusColor }} />
          <span className="navbar-clock-time">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          <span className="navbar-clock-divider">|</span>
          <span
            className="navbar-clock-status"
            style={{ color: isWorkHours ? 'var(--text-main)' : 'var(--text-muted)' }}
          >
            {workdayStatusText}
          </span>
        </div>

        {!isManager && activeTimer && (
          <button
            type="button"
            className="navbar-timer-pill"
            onClick={onOpenDailyLog}
            title={`Active timer: ${activeTimer.taskName}`}
          >
            <Timer size={14} />
            <span className="navbar-timer-task">{activeTimer.taskName}</span>
            <strong>{timerElapsedDisplay}</strong>
          </button>
        )}

        {logoutError && (
          <span style={{ fontSize: '0.75rem', color: 'var(--danger-text)' }}>{logoutError}</span>
        )}
      </div>

      {/* Right Controls */}
      <div className="navbar-right">
        <span className={`badge ${isManager ? 'badge-info-glass' : 'badge-in-progress'}`}>
          {isManager ? (
            <>
              <ShieldCheck size={14} /> Manager
            </>
          ) : (
            <>
              <UserCheck size={14} /> Employee
            </>
          )}
        </span>

        {!isManager && onQuickAdd && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onQuickAdd}
            title="Log new task quickly"
          >
            <Plus size={16} /> Add Log
          </button>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          className="btn-icon-glass"
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          aria-label={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-secondary btn-sm"
          style={{ color: 'var(--danger-text)' }}
          title="Sign out"
        >
          <LogOut size={16} /> Logout
        </button>
      </div>
    </header>
  );
}

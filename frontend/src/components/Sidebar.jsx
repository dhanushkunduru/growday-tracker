import React from 'react';
import {
  LayoutDashboard,
  CalendarClock,
  PlusCircle,
  GraduationCap,
  History,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';

export default function Sidebar({ activePage, setActivePage, collapsed, setCollapsed }) {
  const { user, isManager } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'daily-worklog', label: 'Daily log', icon: CalendarClock },
    { id: 'add-worklog', label: 'Add a log', icon: PlusCircle, employeeOnly: true },
    { id: 'learning-tracker', label: 'My learning', icon: GraduationCap },
    { id: 'worklog-history', label: 'History', icon: History },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className="sidebar no-print"
      style={{
        width: collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
      }}
    >
      {/* Brand & Collapse Header */}
      <div
        className="sidebar-header"
        style={{
          justifyContent: collapsed ? 'center' : 'space-between',
          padding: collapsed ? '0' : '0 18px',
        }}
      >
        {!collapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="brand-mark">G</div>
            <div>
              <div style={{ fontWeight: '700', fontSize: '0.96rem', letterSpacing: '-0.02em', color: 'var(--text-main)' }}>
                Growday
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Learn · work · grow</div>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          className="sidebar-collapse-btn"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          if (item.employeeOnly && isManager) return null;
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActivePage(item.id)}
              className={`sidebar-nav-btn ${isActive ? 'is-active' : ''}`}
              style={{
                padding: collapsed ? '12px 0' : '10px 14px',
                justifyContent: collapsed ? 'center' : 'flex-start',
              }}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={19} style={{ flexShrink: 0 }} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* User Status Footer */}
      <div
        className="sidebar-footer"
        style={{ padding: collapsed ? '12px 4px' : '14px 16px' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            justifyContent: collapsed ? 'center' : 'flex-start',
          }}
        >
          <div className={`sidebar-avatar ${isManager ? 'is-manager' : ''}`}>
            {isManager ? <ShieldCheck size={18} /> : <UserCheck size={18} />}
          </div>
          {!collapsed && (
            <div style={{ overflow: 'hidden' }}>
              <div
                style={{
                  fontWeight: '600',
                  fontSize: '0.825rem',
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                  color: 'var(--text-main)',
                }}
              >
                {user ? `${user.first_name || user.username}` : 'User'}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                {user?.role} {isManager ? '(Read-only)' : ''}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import { apiGetEmployees } from './api';
import LoginPage from './components/LoginPage';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import DailyWorklogPage from './pages/DailyWorklogPage';
import LearningTrackerPage from './pages/LearningTrackerPage';
import WorklogHistoryPage from './pages/WorklogHistoryPage';
import ReportsPage from './pages/ReportsPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';
import AddWorklogModal from './components/AddWorklogModal';

function AppContent() {
  const { user, loading, isManager } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('app-theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    if (!user || !isManager) {
      return undefined;
    }
    apiGetEmployees()
      .then((list) => {
        if (!active) return;
        const nextList = list || [];
        setEmployees(nextList);
        setSelectedEmployeeId((prev) => {
          if (prev && nextList.some((emp) => String(emp.id) === String(prev))) {
            return prev;
          }
          return nextList[0] ? String(nextList[0].id) : '';
        });
      })
      .catch((err) => {
        console.error('Could not load employee list', err);
      });
    return () => {
      active = false;
    };
  }, [user, isManager]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const triggerRefresh = useCallback(() => {
    setRefreshToken((prev) => prev + 1);
  }, []);

  if (loading) {
    return (
      <div className="app-loading-screen">
        Loading Growday Workspace...
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const managerScopeProps = isManager
    ? {
        employees,
        selectedEmployeeId,
        onSelectEmployee: setSelectedEmployeeId,
      }
    : {};

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardPage
            onNavigateToAddLog={() => setShowAddModal(true)}
            refreshToken={refreshToken}
            {...managerScopeProps}
          />
        );
      case 'daily-worklog':
      case 'add-worklog':
        return (
          <DailyWorklogPage
            onOpenAddModal={() => setShowAddModal(true)}
            refreshToken={refreshToken}
            onDataChanged={triggerRefresh}
            {...managerScopeProps}
          />
        );
      case 'learning-tracker':
        return (
          <LearningTrackerPage
            refreshToken={refreshToken}
            onDataChanged={triggerRefresh}
            {...managerScopeProps}
          />
        );
      case 'worklog-history':
        return (
          <WorklogHistoryPage
            refreshToken={refreshToken}
            onDataChanged={triggerRefresh}
            {...managerScopeProps}
          />
        );
      case 'reports':
        return (
          <ReportsPage
            refreshToken={refreshToken}
            {...managerScopeProps}
          />
        );
      case 'settings':
        return <ProfileSettingsPage />;
      default:
        return (
          <DashboardPage
            onNavigateToAddLog={() => setShowAddModal(true)}
            refreshToken={refreshToken}
            {...managerScopeProps}
          />
        );
    }
  };

  const handleNavClick = (pageId) => {
    if (pageId === 'add-worklog') {
      setShowAddModal(true);
      setActivePage('daily-worklog');
    } else {
      setActivePage(pageId);
    }
  };

  return (
    <div className="app-container">
      <Sidebar
        activePage={activePage}
        setActivePage={handleNavClick}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />
      <div className="main-content">
        <Navbar
          onQuickAdd={!isManager ? () => setShowAddModal(true) : null}
          onOpenDailyLog={() => setActivePage('daily-worklog')}
          theme={theme}
          toggleTheme={toggleTheme}
        />
        <main className="page-body">
          {renderActivePage()}
        </main>
      </div>

      {showAddModal && (
        <AddWorklogModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            triggerRefresh();
            setShowAddModal(false);
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

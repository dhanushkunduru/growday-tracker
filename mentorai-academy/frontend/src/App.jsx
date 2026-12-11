import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { AppShell } from './layouts/AppShell'
import { AssessmentsPage } from './pages/AssessmentsPage'
import { CoachPage } from './pages/CoachPage'
import { DashboardPage } from './pages/DashboardPage'
import { LearningAcademyPage } from './pages/LearningAcademyPage'
import { LessonDetailPage } from './pages/LessonDetailPage'
import { ProgressPage } from './pages/ProgressPage'
import { ReportsPage } from './pages/ReportsPage'
import { SettingsPage } from './pages/SettingsPage'
import { SimulationsPage } from './pages/SimulationsPage'
import { SpeakingPage } from './pages/SpeakingPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'

function ProtectedAppPage({ children }) {
  return (
    <ProtectedRoute>
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedAppPage>
            <DashboardPage />
          </ProtectedAppPage>
        }
      />
      <Route
        path="/academy"
        element={
          <ProtectedAppPage>
            <LearningAcademyPage />
          </ProtectedAppPage>
        }
      />
      <Route
        path="/academy/lesson/:lessonId"
        element={
          <ProtectedAppPage>
            <LessonDetailPage />
          </ProtectedAppPage>
        }
      />
      <Route
        path="/coach"
        element={
          <ProtectedAppPage>
            <CoachPage />
          </ProtectedAppPage>
        }
      />
      <Route
        path="/speaking"
        element={
          <ProtectedAppPage>
            <SpeakingPage />
          </ProtectedAppPage>
        }
      />
      <Route
        path="/simulations"
        element={
          <ProtectedAppPage>
            <SimulationsPage />
          </ProtectedAppPage>
        }
      />
      <Route
        path="/assessments"
        element={
          <ProtectedAppPage>
            <AssessmentsPage />
          </ProtectedAppPage>
        }
      />
      <Route
        path="/progress"
        element={
          <ProtectedAppPage>
            <ProgressPage />
          </ProtectedAppPage>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedAppPage>
            <ReportsPage />
          </ProtectedAppPage>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedAppPage>
            <SettingsPage />
          </ProtectedAppPage>
        }
      />

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}

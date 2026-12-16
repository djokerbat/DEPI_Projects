import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { AssistantDashboardPage } from '@/pages/AssistantDashboardPage'
import { AuthPage } from '@/pages/AuthPage'
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage'
import { LandingPage } from '@/pages/LandingPage'
import { LoginPage } from '@/pages/LoginPage'
import { PatientPortalPage } from '@/pages/PatientPortalPage'
import { RoleSelectPage } from '@/pages/RoleSelectPage'
import { SettingsPage } from '@/pages/SettingsPage'

function ProtectedRoute({ allowedRole, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={user.role === 'patient' ? '/patient' : '/assistant'} replace />
  }
  return children
}

export default function App() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to={user.role === 'patient' ? '/patient' : '/assistant'} replace />
          ) : (
            <LoginPage />
          )
        }
      />
      <Route
        path="/forgot-password"
        element={
          user ? (
            <Navigate to={user.role === 'patient' ? '/patient' : '/assistant'} replace />
          ) : (
            <ForgotPasswordPage />
          )
        }
      />
      <Route
        path="/choose-role"
        element={
          user ? (
            <Navigate to={user.role === 'patient' ? '/patient' : '/assistant'} replace />
          ) : (
            <RoleSelectPage />
          )
        }
      />
      <Route
        path="/auth"
        element={
          user ? (
            <Navigate to={user.role === 'patient' ? '/patient' : '/assistant'} replace />
          ) : (
            <AuthPage />
          )
        }
      />
      <Route
        path="/patient"
        element={
          <ProtectedRoute allowedRole="patient">
            <PatientPortalPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/assistant"
        element={
          <ProtectedRoute allowedRole="assistant">
            <AssistantDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

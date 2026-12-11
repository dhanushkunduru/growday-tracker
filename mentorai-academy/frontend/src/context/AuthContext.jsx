import { useEffect, useState } from 'react'
import { authService } from '../services/authService'
import { AuthContext } from './authContextObject'

export function AuthProvider({ children }) {
  const isCloudEnabled = authService.isCloudEnabled()
  const [user, setUser] = useState(() =>
    isCloudEnabled ? null : authService.getLocalUser()
  )
  const [loading, setLoading] = useState(isCloudEnabled)

  useEffect(() => {
    if (!isCloudEnabled) {
      return undefined
    }

    let mounted = true
    authService.getSessionUser().then((sessionUser) => {
      if (mounted) {
        setUser(sessionUser)
        setLoading(false)
      }
    })

    const unsubscribe = authService.onAuthStateChange((sessionUser) => {
      if (mounted) {
        setUser(sessionUser)
        setLoading(false)
      }
    })

    return () => {
      mounted = false
      unsubscribe()
    }
  }, [isCloudEnabled])

  async function login(credentials) {
    const sessionUser = await authService.login(credentials)
    setUser(sessionUser)
    return sessionUser
  }

  async function register(details) {
    const result = await authService.register(details)
    if (result.user) {
      setUser(result.user)
    }
    return result
  }

  async function loginDemo() {
    const demoUser = await authService.loginDemo()
    setUser(demoUser)
    return demoUser
  }

  async function updateProfile(updates) {
    const updated = await authService.updateProfile(updates)
    setUser(updated)
    return updated
  }

  async function logout() {
    await authService.logout()
    setUser(null)
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isCloudEnabled,
    authMode: authService.mode,
    login,
    register,
    loginDemo,
    updateProfile,
    logout,
    requestPasswordReset: authService.requestPasswordReset,
    updatePassword: authService.updatePassword,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

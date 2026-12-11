import { isSupabaseConfigured, supabase } from './supabaseClient'

const USERS_STORAGE_KEY = 'mentorai_stage1_users'
const SESSION_STORAGE_KEY = 'mentorai_stage1_session'

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users))
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

function mapSupabaseUser(sbUser) {
  if (!sbUser) return null
  return {
    id: sbUser.id,
    email: sbUser.email || '',
    fullName: sbUser.user_metadata?.full_name || 'Learner',
    isDemo: false,
  }
}

export const authService = {
  mode: isSupabaseConfigured ? 'supabase' : 'local-preview',

  isCloudEnabled() {
    return isSupabaseConfigured
  },

  async getSessionUser() {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.getSession()
      if (error) return null
      return mapSupabaseUser(data?.session?.user)
    }
    return this.getLocalUser()
  },

  getLocalUser() {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },

  onAuthStateChange(callback) {
    if (!isSupabaseConfigured || !supabase) {
      return () => {}
    }
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(mapSupabaseUser(session?.user || null))
    })
    return () => subscription.unsubscribe()
  },

  async register({ fullName, email, password }) {
    const cleanName = String(fullName || '').trim()
    const cleanEmail = normalizeEmail(email)

    if (!cleanName || cleanName.length < 2) {
      throw new Error('Please enter your full name (at least 2 characters).')
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email address.')
    }
    if (!password || password.length < 8) {
      throw new Error('Password must be at least 8 characters long.')
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: cleanName },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      })
      if (error) {
        throw new Error(error.message)
      }
      if (!data.session) {
        return {
          user: null,
          requiresEmailConfirmation: true,
          message:
            'Account created. Please check your email and click the verification link before signing in.',
        }
      }
      return {
        user: mapSupabaseUser(data.user),
        requiresEmailConfirmation: false,
      }
    }

    const users = readUsers()
    if (users.some((u) => u.email === cleanEmail)) {
      throw new Error('An account with this email already exists. Please sign in.')
    }

    const newUser = {
      id: `local-${Date.now()}`,
      fullName: cleanName,
      email: cleanEmail,
      passwordPreview: password,
      createdAt: new Date().toISOString(),
    }
    writeUsers([...users, newUser])

    const sessionUser = {
      id: newUser.id,
      fullName: newUser.fullName,
      email: newUser.email,
      isDemo: false,
    }
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser))
    return { user: sessionUser, requiresEmailConfirmation: false }
  },

  async login({ email, password }) {
    const cleanEmail = normalizeEmail(email)
    if (!cleanEmail || !password) {
      throw new Error('Please enter both your email and password.')
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      })
      if (error) {
        throw new Error(error.message)
      }
      return mapSupabaseUser(data.user)
    }

    const users = readUsers()
    const matched = users.find(
      (u) => u.email === cleanEmail && u.passwordPreview === password
    )
    if (!matched) {
      throw new Error(
        'Invalid email or password. If you are new, please create an account.'
      )
    }

    const sessionUser = {
      id: matched.id,
      fullName: matched.fullName,
      email: matched.email,
      isDemo: false,
    }
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionUser))
    return sessionUser
  },

  async loginDemo() {
    if (isSupabaseConfigured) {
      throw new Error('Demo preview is disabled when Supabase Auth is active.')
    }
    const demoUser = {
      id: 'demo-learner',
      fullName: 'Alex Learner',
      email: 'alex.learner@mentorai.local',
      isDemo: true,
    }
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(demoUser))
    return demoUser
  },

  async requestPasswordReset(email) {
    const cleanEmail = normalizeEmail(email)
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email address.')
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) {
        throw new Error(error.message)
      }
      return {
        message:
          'Password reset instructions have been sent to your email address.',
      }
    }

    return {
      message:
        'Local Preview Mode: Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to send real password reset emails.',
    }
  },

  async updatePassword(newPassword) {
    if (!newPassword || newPassword.length < 8) {
      throw new Error('New password must be at least 8 characters long.')
    }
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) {
        throw new Error(error.message)
      }
      return { message: 'Your password has been updated. You can now continue learning.' }
    }
    throw new Error('Password reset requires Supabase Auth configuration.')
  },

  async updateProfile({ fullName }) {
    const cleanName = String(fullName || '').trim()
    if (!cleanName || cleanName.length < 2) {
      throw new Error('Full name must be at least 2 characters.')
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.updateUser({
        data: { full_name: cleanName },
      })
      if (error) {
        throw new Error(error.message)
      }
      const updated = mapSupabaseUser(data.user)
      if (updated) {
        await supabase
          .from('profiles')
          .upsert({ id: updated.id, full_name: cleanName })
      }
      return updated
    }

    const current = this.getLocalUser()
    if (!current) {
      throw new Error('No active session found.')
    }
    const updated = { ...current, fullName: cleanName }
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updated))

    if (!current.isDemo) {
      const users = readUsers().map((u) =>
        u.id === current.id ? { ...u, fullName: cleanName } : u
      )
      writeUsers(users)
    }

    return updated
  },

  async logout() {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
      return
    }
    localStorage.removeItem(SESSION_STORAGE_KEY)
  },
}

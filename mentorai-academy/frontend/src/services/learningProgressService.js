import { FULL_CURRICULUM } from '../data/curriculum'
import { isSupabaseConfigured, supabase } from './supabaseClient'

const PROGRESS_KEY_PREFIX = 'mentorai_learning_progress_'

function getTodayDateKey() {
  return new Date().toISOString().slice(0, 10)
}

function getWeekStartKey() {
  const now = new Date()
  const day = now.getDay()
  const diff = now.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(now.setDate(diff))
  return monday.toISOString().slice(0, 10)
}

function createEmptyState() {
  return {
    lessons: {}, // { [lessonId]: { status, score, updatedAt, completedAt } }
    dailyMinutesByDate: {}, // { 'YYYY-MM-DD': { lessons: 0, sentences: 0, ... } }
    completedActivitiesByDate: {}, // { 'YYYY-MM-DD': ['lessons', ...] }
    lastLessonId: 'm1-l1',
  }
}

function readLocalState(userId) {
  if (!userId) return createEmptyState()
  try {
    const raw = localStorage.getItem(`${PROGRESS_KEY_PREFIX}${userId}`)
    if (!raw) return createEmptyState()
    return { ...createEmptyState(), ...JSON.parse(raw) }
  } catch {
    return createEmptyState()
  }
}

function writeLocalState(userId, state) {
  if (!userId) return
  localStorage.setItem(`${PROGRESS_KEY_PREFIX}${userId}`, JSON.stringify(state))
}

export const learningProgressService = {
  getState(userId) {
    return readLocalState(userId)
  },

  async syncFromCloud(userId) {
    if (!isSupabaseConfigured || !supabase || !userId || userId === 'demo-learner') {
      return readLocalState(userId)
    }

    const local = readLocalState(userId)
    const [{ data: lessonRows }, { data: sessionRows }] = await Promise.all([
      supabase
        .from('lesson_progress')
        .select('lesson_id, status, score, completed_at, updated_at')
        .eq('user_id', userId),
      supabase
        .from('learning_sessions')
        .select('activity_type, verified_minutes, started_at')
        .eq('user_id', userId)
        .eq('is_verified', true),
    ])

    const mergedLessons = { ...local.lessons }
    if (Array.isArray(lessonRows)) {
      for (const row of lessonRows) {
        mergedLessons[row.lesson_id] = {
          status: row.status,
          score: row.score,
          completedAt: row.completed_at,
          updatedAt: row.updated_at,
        }
      }
    }

    const dailyMinutesByDate = { ...local.dailyMinutesByDate }
    if (Array.isArray(sessionRows)) {
      const rebuilt = {}
      for (const row of sessionRows) {
        const dateKey = String(row.started_at || '').slice(0, 10)
        if (!dateKey) continue
        if (!rebuilt[dateKey]) rebuilt[dateKey] = {}
        rebuilt[dateKey][row.activity_type] =
          (rebuilt[dateKey][row.activity_type] || 0) + Number(row.verified_minutes || 0)
      }
      Object.assign(dailyMinutesByDate, rebuilt)
    }

    const merged = {
      ...local,
      lessons: mergedLessons,
      dailyMinutesByDate,
    }
    writeLocalState(userId, merged)
    return merged
  },

  async saveLessonProgress(userId, { moduleId, lessonId, status, score = null }) {
    const state = readLocalState(userId)
    const nowIso = new Date().toISOString()
    state.lessons[lessonId] = {
      status,
      score,
      updatedAt: nowIso,
      completedAt: status === 'completed' ? nowIso : state.lessons[lessonId]?.completedAt || null,
    }
    state.lastLessonId = lessonId
    writeLocalState(userId, state)

    if (isSupabaseConfigured && supabase && userId && userId !== 'demo-learner') {
      await supabase.from('lesson_progress').upsert(
        {
          user_id: userId,
          module_id: moduleId,
          lesson_id: lessonId,
          status,
          score,
          completed_at: status === 'completed' ? nowIso : null,
          updated_at: nowIso,
        },
        { onConflict: 'user_id,module_id,lesson_id' }
      )
    }

    return state
  },

  async recordVerifiedMinutes(userId, { activityType, moduleId = null, lessonId = null, minutes }) {
    const cleanMinutes = Math.max(0, Math.floor(Number(minutes) || 0))
    const state = readLocalState(userId)
    if (cleanMinutes <= 0) return state

    const today = getTodayDateKey()
    if (!state.dailyMinutesByDate[today]) {
      state.dailyMinutesByDate[today] = {}
    }
    state.dailyMinutesByDate[today][activityType] =
      (state.dailyMinutesByDate[today][activityType] || 0) + cleanMinutes

    writeLocalState(userId, state)

    if (isSupabaseConfigured && supabase && userId && userId !== 'demo-learner') {
      const nowIso = new Date().toISOString()
      await supabase.from('learning_sessions').insert({
        user_id: userId,
        activity_type: activityType,
        module_id: moduleId,
        lesson_id: lessonId,
        started_at: nowIso,
        ended_at: nowIso,
        verified_minutes: cleanMinutes,
        is_verified: true,
      })
    }

    return state
  },

  toggleDailyActivityCompleted(userId, activityId) {
    const state = readLocalState(userId)
    const today = getTodayDateKey()
    const current = state.completedActivitiesByDate[today] || []
    const exists = current.includes(activityId)
    state.completedActivitiesByDate[today] = exists
      ? current.filter((id) => id !== activityId)
      : [...current, activityId]
    writeLocalState(userId, state)
    return state
  },

  getSummary(userId) {
    const state = readLocalState(userId)
    const today = getTodayDateKey()
    const weekStart = getWeekStartKey()

    const todayBreakdown = state.dailyMinutesByDate[today] || {}
    const todayMinutes = Object.values(todayBreakdown).reduce((a, b) => a + b, 0)

    let weeklyMinutes = 0
    let activeDaysThisWeek = 0
    for (const [dateKey, breakdown] of Object.entries(state.dailyMinutesByDate)) {
      if (dateKey >= weekStart && dateKey <= today) {
        const dayTotal = Object.values(breakdown).reduce((a, b) => a + b, 0)
        weeklyMinutes += dayTotal
        if (dayTotal > 0) activeDaysThisWeek += 1
      }
    }

    let completedLessonsCount = 0
    let completedModulesCount = 0
    for (const mod of FULL_CURRICULUM) {
      const allDone = mod.lessons.every(
        (lesson) => state.lessons[lesson.id]?.status === 'completed'
      )
      if (allDone) completedModulesCount += 1
      for (const lesson of mod.lessons) {
        if (state.lessons[lesson.id]?.status === 'completed') {
          completedLessonsCount += 1
        }
      }
    }

    return {
      todayMinutes,
      todayBreakdown,
      completedActivitiesToday: state.completedActivitiesByDate[today] || [],
      weeklyMinutes,
      activeDaysThisWeek,
      completedLessonsCount,
      completedModulesCount,
      lastLessonId: state.lastLessonId || 'm1-l1',
      lessonsMap: state.lessons,
    }
  },
}

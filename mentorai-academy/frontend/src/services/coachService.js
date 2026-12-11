import { apiRequest } from './apiClient'
import { isSupabaseConfigured, supabase } from './supabaseClient'

const COACH_HISTORY_PREFIX = 'mentorai_coach_history_'

function readHistory(userId) {
  if (!userId) return []
  try {
    const raw = localStorage.getItem(`${COACH_HISTORY_PREFIX}${userId}`)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeHistory(userId, items) {
  if (!userId) return
  localStorage.setItem(
    `${COACH_HISTORY_PREFIX}${userId}`,
    JSON.stringify(items.slice(0, 30))
  )
}

export const coachService = {
  getHistory(userId) {
    return readHistory(userId)
  },

  getRecurringMistakes(userId) {
    const history = readHistory(userId)
    const counts = {}
    for (const item of history) {
      const cat = item.mistake_category
      if (!cat || cat === 'clear_and_respectful' || cat === 'general') continue
      counts[cat] = (counts[cat] || 0) + 1
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([category, count]) => ({ category, count }))
  },

  async analyzeSentence(userId, { sentence, context }) {
    const recurring = this.getRecurringMistakes(userId).map((m) => m.category)

    const result = await apiRequest('/api/coach/analyze', {
      method: 'POST',
      body: JSON.stringify({
        sentence,
        context: context || null,
        recurring_mistakes: recurring,
      }),
    })

    const entry = {
      ...result,
      createdAt: new Date().toISOString(),
    }

    const updated = [entry, ...readHistory(userId)]
    writeHistory(userId, updated)

    if (isSupabaseConfigured && supabase && userId && userId !== 'demo-learner') {
      await supabase.from('coach_interactions').insert({
        user_id: userId,
        original_text: result.original_sentence,
        tone_summary: result.tone_assessment,
        professional_alt: result.professional_alternative,
        polite_alt: result.polite_alternative,
        confident_alt: result.confident_respectful_alternative,
        grammar_notes: result.grammar_corrections,
        mistake_category: result.mistake_category,
      })
    }

    return result
  },
}

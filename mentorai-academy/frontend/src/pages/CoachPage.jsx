import { useState } from 'react'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { StatusBadge } from '../components/StatusBadge'
import { COACH_EXAMPLES } from '../data/curriculumPreview'
import { useAuth } from '../hooks/useAuth'
import { coachService } from '../services/coachService'
import './SectionPages.css'

const CONTEXT_OPTIONS = [
  'General workplace communication',
  'Student asking a repeated question',
  'Explaining a project delay to a manager',
  'Disagreeing with a colleague respectfully',
  'Apologising professionally',
]

export function CoachPage() {
  const { user } = useAuth()
  const [sentence, setSentence] = useState('')
  const [context, setContext] = useState(CONTEXT_OPTIONS[0])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [liveResult, setLiveResult] = useState(null)

  const [selectedSampleId, setSelectedSampleId] = useState(COACH_EXAMPLES[0].id)
  const [, setHistoryVersion] = useState(0)

  const recurringMistakes = coachService.getRecurringMistakes(user?.id)
  const sample =
    COACH_EXAMPLES.find((item) => item.id === selectedSampleId) || COACH_EXAMPLES[0]

  async function handleAnalyze(event) {
    event.preventDefault()
    setError('')

    const trimmed = sentence.trim()
    if (trimmed.length < 2) {
      setError('Please enter a sentence or workplace message (at least 2 characters).')
      return
    }

    setLoading(true)
    try {
      const result = await coachService.analyzeSentence(user?.id, {
        sentence: trimmed,
        context,
      })
      setLiveResult(result)
      setHistoryVersion((v) => v + 1)
    } catch (err) {
      setError(
        err.message ||
          'AI Coach is temporarily unavailable. You can still review the sample breakdowns or continue Learning Academy lessons.'
      )
    } finally {
      setLoading(false)
    }
  }

  function handleLoadPracticePrompt(promptText) {
    const cleaned = promptText.replace(/^Rewrite:\s*/i, '').replace(/^["']|["']$/g, '')
    setSentence(cleaned)
    setLiveResult(null)
    setError('')
  }

  const activeFeedback = liveResult
    ? {
        original: liveResult.original_sentence,
        toneSummary: liveResult.tone_assessment,
        negativeImpact: liveResult.negative_impression_reason,
        professional: liveResult.professional_alternative,
        polite: liveResult.polite_alternative,
        confidentRespectful: liveResult.confident_respectful_alternative,
        grammarNotes: liveResult.grammar_corrections,
        lessonTip: liveResult.communication_lesson,
        practicePrompt: liveResult.practice_question,
      }
    : sample

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="section-header-row">
          <div>
            <h1>AI Communication Coach</h1>
            <p className="page-subtitle">
              Type any sentence or workplace message to get calm, constructive 9-part feedback and targeted practice.
            </p>
          </div>
          <StatusBadge tone={liveResult ? 'success' : 'info'}>
            {liveResult ? 'Live AI Feedback' : 'Gemini Coach Ready'}
          </StatusBadge>
        </div>
      </header>

      <Card>
        <h2>Practise Your Own Sentence</h2>
        <form className="auth-form" onSubmit={handleAnalyze} noValidate>
          {error && (
            <div className="form-alert form-alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="coach-context">
              Workplace situation
            </label>
            <select
              id="coach-context"
              className="form-input"
              value={context}
              onChange={(e) => setContext(e.target.value)}
            >
              {CONTEXT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="coach-sentence">
              Your sentence or message
            </label>
            <textarea
              id="coach-sentence"
              className="form-input"
              rows={3}
              placeholder='e.g. "I already told you this. Why are you asking again?"'
              value={sentence}
              onChange={(e) => setSentence(e.target.value)}
            />
          </div>

          <div className="tab-row">
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'Analyzing...' : 'Analyze & Coach Me'}
            </Button>
            {liveResult && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setLiveResult(null)}
              >
                View Sample Examples
              </Button>
            )}
          </div>
        </form>
      </Card>

      {recurringMistakes.length > 0 && (
        <Card>
          <h3>Recurring Focus Areas</h3>
          <p className="page-subtitle">
            The AI Coach uses your recent patterns to generate targeted follow-up questions.
          </p>
          <div className="tab-row" style={{ marginTop: 10 }}>
            {recurringMistakes.map((item) => (
              <StatusBadge key={item.category} tone="info">
                {item.category.replace(/_/g, ' ')} ({item.count})
              </StatusBadge>
            ))}
          </div>
        </Card>
      )}

      {!liveResult && (
        <Card>
          <h3>Sample Coaching Examples</h3>
          <div className="tab-row" style={{ marginTop: 10 }}>
            {COACH_EXAMPLES.map((item) => (
              <Button
                key={item.id}
                variant={item.id === selectedSampleId ? 'primary' : 'secondary'}
                onClick={() => setSelectedSampleId(item.id)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </Card>
      )}

      <div className="coach-grid">
        <Card>
          <span className="coach-block-label">1. Original Sentence</span>
          <p className="coach-quote">{activeFeedback.original}</p>
        </Card>

        <div className="grid-2">
          <Card>
            <span className="coach-block-label">2. Tone Assessment</span>
            <p>{activeFeedback.toneSummary}</p>
            <span className="coach-block-label">3. Why It May Create a Negative Impression</span>
            <p style={{ marginBottom: 0 }}>{activeFeedback.negativeImpact}</p>
          </Card>

          <Card>
            <span className="coach-block-label">7. Grammar &amp; Clarity Notes</span>
            <p>{activeFeedback.grammarNotes}</p>
            <span className="coach-block-label">8. Communication Lesson</span>
            <p style={{ marginBottom: 0 }}>{activeFeedback.lessonTip}</p>
          </Card>
        </div>

        <Card>
          <span className="coach-block-label">4. Professional Alternative</span>
          <p className="coach-quote coach-quote-good">{activeFeedback.professional}</p>
          <div style={{ height: 12 }} />
          <span className="coach-block-label">5. Polite Alternative</span>
          <p className="coach-quote coach-quote-good">{activeFeedback.polite}</p>
          <div style={{ height: 12 }} />
          <span className="coach-block-label">6. Confident &amp; Respectful Alternative</span>
          <p className="coach-quote coach-quote-good">{activeFeedback.confidentRespectful}</p>
        </Card>

        <Card highlight>
          <span className="coach-block-label">9. Follow-up Practice Question</span>
          <p>{activeFeedback.practicePrompt}</p>
          <Button
            variant="soft"
            onClick={() => handleLoadPracticePrompt(activeFeedback.practicePrompt)}
          >
            Try This Practice Question
          </Button>
        </Card>
      </div>
    </div>
  )
}

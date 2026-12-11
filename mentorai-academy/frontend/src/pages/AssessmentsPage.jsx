import { useState } from 'react'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { StatusBadge } from '../components/StatusBadge'
import { ASSESSMENT_MODULES } from '../data/assessmentsData'
import { useAuth } from '../hooks/useAuth'
import { learningProgressService } from '../services/learningProgressService'
import { supabase, isSupabaseConfigured } from '../services/supabaseClient'
import './SectionPages.css'

const ATTEMPTS_KEY_PREFIX = 'mentorai_assessment_attempts_'

function readAttempts(userId) {
  if (!userId) return []
  try {
    const raw = localStorage.getItem(`${ATTEMPTS_KEY_PREFIX}${userId}`)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function AssessmentsPage() {
  const { user } = useAuth()
  const [selectedId, setSelectedId] = useState(ASSESSMENT_MODULES[0].id)
  const [answers, setAnswers] = useState({})
  const [submittedResult, setSubmittedResult] = useState(null)
  const [attempts, setAttempts] = useState(() => readAttempts(user?.id))

  const activeAssessment =
    ASSESSMENT_MODULES.find((a) => a.id === selectedId) || ASSESSMENT_MODULES[0]

  function handleSelectAssessment(id) {
    setSelectedId(id)
    setAnswers({})
    setSubmittedResult(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    let earned = 0
    const maxScore = activeAssessment.questions.length
    const breakdown = activeAssessment.questions.map((q) => {
      const val = answers[q.id]
      if (q.kind === 'rubric-text') {
        const text = String(val || '').trim()
        const words = text ? text.split(/\s+/).length : 0
        const lowered = text.toLowerCase()
        const hasKeyword = q.requiredKeywordsAny.some((kw) => lowered.includes(kw))
        const hasAvoidWord = q.avoidWords.some((bw) => lowered.includes(bw))
        const passed = words >= q.minWords && hasKeyword && !hasAvoidWord
        if (passed) earned += 1
        return {
          id: q.id,
          passed,
          explanation: passed
            ? `Met rubric (${words} words, neutral wording, key context included).`
            : `${q.explanation} (Current word count: ${words}/${q.minWords}.)`,
        }
      }

      const passed = val === q.correctIndex
      if (passed) earned += 1
      return {
        id: q.id,
        passed,
        explanation: q.explanation,
      }
    })

    const percent = Math.round((earned / maxScore) * 100)
    const attempt = {
      assessmentId: activeAssessment.id,
      title: activeAssessment.title,
      moduleId: activeAssessment.moduleId,
      score: earned,
      maxScore,
      percent,
      createdAt: new Date().toISOString(),
    }

    const updatedAttempts = [attempt, ...attempts].slice(0, 20)
    setAttempts(updatedAttempts)
    if (user?.id) {
      localStorage.setItem(
        `${ATTEMPTS_KEY_PREFIX}${user.id}`,
        JSON.stringify(updatedAttempts)
      )
      await learningProgressService.recordVerifiedMinutes(user.id, {
        activityType: 'quiz',
        moduleId: activeAssessment.moduleId,
        minutes: 10,
      })
      if (isSupabaseConfigured && supabase && user.id !== 'demo-learner') {
        await supabase.from('assessment_attempts').insert({
          user_id: user.id,
          module_id: activeAssessment.moduleId,
          assessment_type: activeAssessment.type,
          score: earned,
          max_score: maxScore,
          feedback_json: { percent, breakdown },
        })
      }
    }

    setSubmittedResult({ earned, maxScore, percent, breakdown })
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="section-header-row">
          <div>
            <h1>Assessments</h1>
            <p className="page-subtitle">
              Measure real communication progress with transparent rubrics, answer explanations, and unlimited retries.
            </p>
          </div>
          <StatusBadge tone="info">{attempts.length} Attempt(s) Recorded</StatusBadge>
        </div>
      </header>

      <div className="tab-row">
        {ASSESSMENT_MODULES.map((item) => (
          <Button
            key={item.id}
            variant={item.id === activeAssessment.id ? 'primary' : 'secondary'}
            onClick={() => handleSelectAssessment(item.id)}
          >
            {item.title}
          </Button>
        ))}
      </div>

      <Card>
        <span className="module-code">{activeAssessment.type}</span>
        <h2>{activeAssessment.title}</h2>
        <p className="page-subtitle">{activeAssessment.description}</p>

        <form className="auth-form" onSubmit={handleSubmit} style={{ marginTop: 16 }}>
          {activeAssessment.questions.map((q, idx) => (
            <div key={q.id} style={{ paddingBottom: 14, borderBottom: '1px solid var(--color-border)' }}>
              <p>
                <strong>
                  {idx + 1}. {q.prompt}
                </strong>
              </p>

              {q.kind === 'rubric-text' ? (
                <textarea
                  className="form-input"
                  rows={3}
                  placeholder="Write your workplace message here..."
                  value={answers[q.id] || ''}
                  onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                  disabled={Boolean(submittedResult)}
                />
              ) : (
                <div className="option-list">
                  {q.options.map((opt, optIdx) => (
                    <label key={opt} className="option-label">
                      <input
                        type="radio"
                        name={q.id}
                        checked={answers[q.id] === optIdx}
                        onChange={() => setAnswers({ ...answers, [q.id]: optIdx })}
                        disabled={Boolean(submittedResult)}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              )}

              {submittedResult && (
                <div
                  className={`form-alert ${
                    submittedResult.breakdown[idx].passed
                      ? 'form-alert-success'
                      : 'form-alert-error'
                  }`}
                >
                  <strong>
                    {submittedResult.breakdown[idx].passed ? 'Correct: ' : 'Review: '}
                  </strong>
                  {submittedResult.breakdown[idx].explanation}
                </div>
              )}
            </div>
          ))}

          <div className="tab-row">
            {!submittedResult ? (
              <Button type="submit" variant="primary">
                Submit Assessment
              </Button>
            ) : (
              <Button
                type="button"
                variant="secondary"
                onClick={() => handleSelectAssessment(activeAssessment.id)}
              >
                Retry Assessment
              </Button>
            )}
          </div>
        </form>
      </Card>

      {submittedResult && (
        <Card highlight>
          <h2>
            Result: {submittedResult.earned} / {submittedResult.maxScore} ({submittedResult.percent}%)
          </h2>
          <p style={{ marginBottom: 0 }}>
            {submittedResult.percent >= 80
              ? 'Strong mastery. Continue to the next module or practise speaking aloud.'
              : 'Recommended improvement path: review the explanations above, revisit the matching module in Learning Academy, and retry this assessment.'}
          </p>
        </Card>
      )}
    </div>
  )
}

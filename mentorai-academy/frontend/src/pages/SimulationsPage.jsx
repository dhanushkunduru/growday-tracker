import { useState } from 'react'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { StatusBadge } from '../components/StatusBadge'
import { EXTENDED_SIMULATIONS } from '../data/assessmentsData'
import { useAuth } from '../hooks/useAuth'
import { apiRequest } from '../services/apiClient'
import { learningProgressService } from '../services/learningProgressService'
import './SectionPages.css'

export function SimulationsPage() {
  const { user } = useAuth()
  const [activeId, setActiveId] = useState(EXTENDED_SIMULATIONS[0].id)
  const scenario =
    EXTENDED_SIMULATIONS.find((s) => s.id === activeId) || EXTENDED_SIMULATIONS[0]

  const [messages, setMessages] = useState([
    { speaker: 'ai', text: EXTENDED_SIMULATIONS[0].openingLine },
  ])
  const [replyText, setReplyText] = useState('')
  const [tip, setTip] = useState('')
  const [evaluation, setEvaluation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleSelectScenario(nextScenario) {
    setActiveId(nextScenario.id)
    setMessages([{ speaker: 'ai', text: nextScenario.openingLine }])
    setReplyText('')
    setTip('')
    setEvaluation(null)
    setError('')
  }

  function handleRestart() {
    handleSelectScenario(scenario)
  }

  async function handleSendReply(event) {
    event.preventDefault()
    setError('')
    const trimmed = replyText.trim()
    if (!trimmed) return

    const updatedMessages = [...messages, { speaker: 'user', text: trimmed }]
    setMessages(updatedMessages)
    setReplyText('')
    setLoading(true)

    try {
      const res = await apiRequest('/api/simulations/turn', {
        method: 'POST',
        body: JSON.stringify({
          scenario_title: scenario.title,
          ai_role: scenario.aiRole,
          messages: updatedMessages,
        }),
      })
      setMessages([...updatedMessages, { speaker: 'ai', text: res.ai_reply }])
      setTip(res.conversation_tip)
    } catch (err) {
      setError(
        err.message ||
          'AI role-play is temporarily unavailable. Check backend/.env GEMINI_API_KEY.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleEvaluate() {
    setError('')
    setLoading(true)
    try {
      const res = await apiRequest('/api/simulations/evaluate', {
        method: 'POST',
        body: JSON.stringify({
          scenario_title: scenario.title,
          goal: scenario.goal,
          messages,
        }),
      })
      setEvaluation(res)
      if (user?.id) {
        await learningProgressService.recordVerifiedMinutes(user.id, {
          activityType: 'roleplay',
          minutes: 10,
        })
      }
    } catch (err) {
      setError(err.message || 'Unable to evaluate role-play right now.')
    } finally {
      setLoading(false)
    }
  }

  const hasUserSpoken = messages.some((m) => m.speaker === 'user')

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="section-header-row">
          <div>
            <h1>Workplace Simulations</h1>
            <p className="page-subtitle">
              Practise realistic student, colleague, and manager conversations and receive 6-criteria feedback.
            </p>
          </div>
          <StatusBadge tone="info">AI Role-Play</StatusBadge>
        </div>
      </header>

      <div className="grid-2">
        {EXTENDED_SIMULATIONS.map((item) => {
          const isSelected = item.id === scenario.id
          return (
            <Card key={item.id} highlight={isSelected}>
              <h3>{item.title}</h3>
              <p className="page-subtitle">AI Role: {item.aiRole}</p>
              <div style={{ marginTop: 12 }}>
                <Button
                  variant={isSelected ? 'primary' : 'secondary'}
                  onClick={() => handleSelectScenario(item)}
                >
                  {isSelected ? 'Active Scenario' : 'Start Scenario'}
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      <Card>
        <div className="section-header-row">
          <div>
            <h2>{scenario.title}</h2>
            <p className="page-subtitle">
              <strong>Goal:</strong> {scenario.goal}
            </p>
          </div>
          <Button variant="secondary" onClick={handleRestart}>
            Restart Scenario
          </Button>
        </div>

        {error && (
          <div className="form-alert form-alert-error" role="alert" style={{ marginTop: 12 }}>
            {error}
          </div>
        )}

        <div className="coach-grid" style={{ marginTop: 16 }}>
          {messages.map((msg, idx) => (
            <div
              key={`${msg.speaker}-${idx}`}
              className={`coach-quote ${msg.speaker === 'user' ? 'coach-quote-good' : ''}`}
            >
              <strong>{msg.speaker === 'ai' ? scenario.aiRole : 'You'}:</strong> {msg.text}
            </div>
          ))}
        </div>

        {tip && (
          <div className="form-alert form-alert-info" style={{ marginTop: 14 }}>
            <strong>Coaching hint:</strong> {tip}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSendReply} style={{ marginTop: 16 }}>
          <div className="form-field">
            <label className="form-label" htmlFor="sim-reply">
              Your response
            </label>
            <textarea
              id="sim-reply"
              className="form-input"
              rows={2}
              placeholder="Write your calm, professional response..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
          </div>

          <div className="tab-row">
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'Sending...' : 'Send Response'}
            </Button>
            <Button
              type="button"
              variant="soft"
              onClick={handleEvaluate}
              disabled={loading || !hasUserSpoken}
            >
              End &amp; Evaluate Role-Play
            </Button>
          </div>
        </form>
      </Card>

      {evaluation && (
        <Card highlight>
          <h2>6-Criteria Role-Play Evaluation</h2>
          <ul className="clean-list">
            <li><strong>Respectfulness:</strong> {evaluation.respectfulness}</li>
            <li><strong>Clarity:</strong> {evaluation.clarity}</li>
            <li><strong>Grammar:</strong> {evaluation.grammar}</li>
            <li><strong>Professional Wording:</strong> {evaluation.professional_wording}</li>
            <li><strong>Listening &amp; Responsiveness:</strong> {evaluation.listening_responsiveness}</li>
            <li><strong>Constructive Problem-Solving:</strong> {evaluation.constructive_problem_solving}</li>
          </ul>
          <p style={{ marginTop: 12, marginBottom: 0 }}>
            <strong>Summary:</strong> {evaluation.overall_summary}
          </p>
        </Card>
      )}
    </div>
  )
}

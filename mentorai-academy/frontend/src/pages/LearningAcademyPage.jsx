import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { StatusBadge } from '../components/StatusBadge'
import { FULL_CURRICULUM, WEEKLY_LEARNING_PLAN } from '../data/curriculum'
import {
  DAILY_PLAN_DISTRIBUTION,
  DAILY_PLAN_TARGET_MINUTES,
} from '../data/curriculumPreview'
import { useAuth } from '../hooks/useAuth'
import { learningProgressService } from '../services/learningProgressService'
import './SectionPages.css'

export function LearningAcademyPage() {
  const { user } = useAuth()
  const [expandedModuleId, setExpandedModuleId] = useState(1)
  const [, setVersion] = useState(0)

  useEffect(() => {
    if (user?.id) {
      learningProgressService.syncFromCloud(user.id).then(() => {
        setVersion((v) => v + 1)
      })
    }
  }, [user?.id])

  const summary = learningProgressService.getSummary(user?.id)
  const remainingMinutes = Math.max(0, DAILY_PLAN_TARGET_MINUTES - summary.todayMinutes)
  const remainingActivitiesCount =
    DAILY_PLAN_DISTRIBUTION.length - summary.completedActivitiesToday.length

  function toggleModule(id) {
    setExpandedModuleId((current) => (current === id ? null : id))
  }

  function handleToggleActivity(activityId) {
    if (!user?.id) return
    learningProgressService.toggleDailyActivityCompleted(user.id, activityId)
    setVersion((v) => v + 1)
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="section-header-row">
          <div>
            <h1>Learning Academy</h1>
            <p className="page-subtitle">
              Eight structured modules taking you from sentence fundamentals to advanced workplace mastery.
            </p>
          </div>
          <StatusBadge tone="info">
            {summary.completedLessonsCount} Lessons Completed
          </StatusBadge>
        </div>
      </header>

      <Card highlight>
        <div className="section-header-row">
          <div>
            <h2>Daily Learning Plan – {DAILY_PLAN_TARGET_MINUTES} Minutes Target</h2>
            <p className="page-subtitle">
              Verified today: <strong>{summary.todayMinutes} min</strong> • Remaining:{' '}
              <strong>{remainingMinutes} min</strong> ({remainingActivitiesCount} activities left)
            </p>
          </div>
          <Button variant="primary" to={`/academy/lesson/${summary.lastLessonId}`}>
            Resume Next Lesson
          </Button>
        </div>

        <ul className="plan-list">
          {DAILY_PLAN_DISTRIBUTION.map((item) => {
            const isDone = summary.completedActivitiesToday.includes(item.id)
            const loggedMins = summary.todayBreakdown[item.id] || 0
            return (
              <li key={item.id} className="plan-item">
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() => handleToggleActivity(item.id)}
                  />
                  <span style={{ textDecoration: isDone ? 'line-through' : 'none' }}>
                    {item.label}
                  </span>
                </label>
                <span className="plan-item-minutes">
                  {loggedMins} / {item.minutes} min
                </span>
              </li>
            )
          })}
        </ul>
      </Card>

      <div className="module-list">
        {FULL_CURRICULUM.map((mod) => {
          const isExpanded = expandedModuleId === mod.id
          const completedInModule = mod.lessons.filter(
            (l) => summary.lessonsMap[l.id]?.status === 'completed'
          ).length
          return (
            <Card key={mod.id}>
              <div className="module-card-header">
                <div>
                  <span className="module-code">
                    {mod.code} • {completedInModule} / {mod.lessons.length} completed
                  </span>
                  <h2>{mod.title}</h2>
                  <p className="page-subtitle">{mod.description}</p>
                </div>
                <Button
                  variant={isExpanded ? 'soft' : 'secondary'}
                  onClick={() => toggleModule(mod.id)}
                  aria-expanded={isExpanded}
                >
                  {isExpanded ? 'Hide Lessons' : `Open ${mod.lessons.length} Lessons`}
                </Button>
              </div>

              {isExpanded && (
                <ul className="plan-list" style={{ marginTop: 16 }}>
                  {mod.lessons.map((lesson) => {
                    const record = summary.lessonsMap[lesson.id]
                    const status = record?.status || 'not_started'
                    const badgeTone =
                      status === 'completed'
                        ? 'success'
                        : status === 'in_progress'
                          ? 'info'
                          : 'neutral'
                    const badgeLabel =
                      status === 'completed'
                        ? 'Completed'
                        : status === 'in_progress'
                          ? 'In Progress'
                          : 'Start'
                    return (
                      <li key={lesson.id} className="plan-item">
                        <Link to={`/academy/lesson/${lesson.id}`} style={{ fontWeight: 500 }}>
                          {lesson.lessonNumber}. {lesson.title}
                        </Link>
                        <StatusBadge tone={badgeTone}>{badgeLabel}</StatusBadge>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Card>
          )
        })}
      </div>

      <Card>
        <h2>Weekly Learning Plan (Progressive Difficulty)</h2>
        <p className="page-subtitle">
          Follow this 7-day sequence to build foundational grammar first and finish with integrated workplace simulations.
        </p>
        <ul className="plan-list">
          {WEEKLY_LEARNING_PLAN.map((day) => (
            <li key={day.day} className="plan-item">
              <span>
                <strong>{day.day}:</strong> {day.focus} ({day.recommendedModule})
              </span>
              <StatusBadge tone="neutral">{day.difficulty}</StatusBadge>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

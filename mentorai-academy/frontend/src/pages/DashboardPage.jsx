import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { FULL_CURRICULUM, findLessonById } from '../data/curriculum'
import { useAuth } from '../hooks/useAuth'
import { learningProgressService } from '../services/learningProgressService'
import './DashboardPage.css'

const DASHBOARD_SECTIONS = [
  {
    title: 'Learning Academy',
    description: '8 structured modules covering grammar, tone, teaching, and conflict management.',
    path: '/academy',
  },
  {
    title: 'AI Communication Coach',
    description: 'Turn direct or unclear sentences into polite, confident workplace communication.',
    path: '/coach',
  },
  {
    title: 'Speaking Practice',
    description: 'Practise calm pacing, clarity, and structured speaking with transcripts.',
    path: '/speaking',
  },
  {
    title: 'Workplace Simulations',
    description: 'Role-play realistic student, colleague, and manager conversations.',
    path: '/simulations',
  },
  {
    title: 'Assessments',
    description: 'Test sentence writing, email clarity, and communication decisions.',
    path: '/assessments',
  },
  {
    title: 'Weekly Reports',
    description: 'Review your verified learning hours, strengths, and next targets.',
    path: '/reports',
  },
]

export function DashboardPage() {
  const { user } = useAuth()
  const firstName = user?.fullName?.split(' ')[0] || 'Learner'
  const summary = learningProgressService.getSummary(user?.id)

  const currentMatch = findLessonById(summary.lastLessonId) || {
    module: FULL_CURRICULUM[0],
    lesson: FULL_CURRICULUM[0].lessons[0],
  }

  const weeklyDaysTarget = 7
  const weeklyPercent = Math.min(
    100,
    Math.round((summary.activeDaysThisWeek / weeklyDaysTarget) * 100)
  )
  const totalModulesCount = FULL_CURRICULUM.length

  return (
    <div className="page-container">
      {/* 1. Welcome message */}
      <header className="page-header">
        <h1>Welcome back, {firstName}</h1>
        <p className="page-subtitle">
          Follow the daily learning cycle: Learn, Understand, Practise, Get AI Feedback, Correct, Retest, and Improve.
        </p>
      </header>

      {/* 2. Today's learning task + 3. Continue Learning button */}
      <Card highlight>
        <div className="dashboard-hero">
          <div className="dashboard-hero-text">
            <span className="dashboard-task-label">Today&apos;s Learning Task</span>
            <h2>
              {currentMatch.module.code}, Lesson {currentMatch.lesson.lessonNumber}:{' '}
              {currentMatch.lesson.title}
            </h2>
            <p className="dashboard-task-meta">
              Daily target: 150 minutes ({summary.todayMinutes} / 150 minutes verified today).
            </p>
          </div>
          <Button variant="primary" to={`/academy/lesson/${currentMatch.lesson.id}`}>
            Continue Learning
            <ArrowRight size={18} aria-hidden="true" />
          </Button>
        </div>
      </Card>

      {/* 4. Simple weekly progress & 5. Completed modules */}
      <div className="grid-2">
        <Card>
          <h2>Weekly Progress</h2>
          <p className="metric-value">
            {summary.activeDaysThisWeek} of {weeklyDaysTarget} days
          </p>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuenow={weeklyPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Weekly learning progress"
          >
            <div className="progress-fill" style={{ width: `${weeklyPercent}%` }} />
          </div>
          <p className="metric-note">
            {summary.weeklyMinutes} verified minutes completed this week.
          </p>
        </Card>

        <Card>
          <h2>Completed Modules</h2>
          <p className="metric-value">
            {summary.completedModulesCount} of {totalModulesCount} modules
          </p>
          <p className="metric-note">
            {summary.completedLessonsCount} individual lessons completed. Current focus: {currentMatch.module.code} – {currentMatch.module.title}.
          </p>
        </Card>
      </div>

      {/* 6. Main learning sections */}
      <div>
        <h2 className="section-heading">Main Learning Sections</h2>
        <div className="learning-sections-grid">
          {DASHBOARD_SECTIONS.map((section) => (
            <Link key={section.path} to={section.path} className="section-link-card">
              <div>
                <h3 className="section-link-title">{section.title}</h3>
                <p className="section-link-desc">{section.description}</p>
              </div>
              <span className="section-link-action">Open section →</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

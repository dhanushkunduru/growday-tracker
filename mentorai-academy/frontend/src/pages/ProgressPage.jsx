import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { FULL_CURRICULUM, getTotalLessonCount } from '../data/curriculum'
import { useAuth } from '../hooks/useAuth'
import { learningProgressService } from '../services/learningProgressService'
import { reportService } from '../services/reportService'
import './SectionPages.css'

export function ProgressPage() {
  const { user } = useAuth()
  const summary = learningProgressService.getSummary(user?.id)
  const report = reportService.buildWeeklyReport(user)
  const totalLessons = getTotalLessonCount()
  const hours = Math.floor(summary.weeklyMinutes / 60)
  const mins = summary.weeklyMinutes % 60

  return (
    <div className="page-container">
      <header className="page-header">
        <h1>My Progress</h1>
        <p className="page-subtitle">
          A clear record of verified study hours, completed modules, assessment results, and next targets.
        </p>
      </header>

      <div className="stat-grid">
        <Card>
          <h3>Modules Completed</h3>
          <p className="metric-value">
            {summary.completedModulesCount} / {FULL_CURRICULUM.length}
          </p>
          <p className="metric-note">
            {summary.completedLessonsCount} of {totalLessons} lessons completed
          </p>
        </Card>

        <Card>
          <h3>Verified Learning Time</h3>
          <p className="metric-value">
            {hours}h {String(mins).padStart(2, '0')}m
          </p>
          <p className="metric-note">Only active, non-idle study sessions are counted</p>
        </Card>

        <Card>
          <h3>Assessment Attempts</h3>
          <p className="metric-value">{report.assessmentAttempts.length}</p>
          <p className="metric-note">
            Today: {summary.todayMinutes} / 150 active min
          </p>
        </Card>
      </div>

      <div className="grid-2">
        <Card>
          <h2>Strengths</h2>
          <ul className="clean-list">
            {report.strengths.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2>Areas to Improve</h2>
          <ul className="clean-list">
            {report.improvementAreas.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <h2>Next Learning Targets</h2>
        <ul className="clean-list" style={{ marginBottom: 16 }}>
          {report.nextTargets.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="tab-row">
          <Button variant="primary" to={`/academy/lesson/${summary.lastLessonId}`}>
            Continue Learning
          </Button>
          <Button variant="secondary" to="/reports">
            View Weekly Report
          </Button>
        </div>
      </Card>
    </div>
  )
}

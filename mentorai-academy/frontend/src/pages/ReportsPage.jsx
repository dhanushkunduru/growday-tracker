import { useState } from 'react'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { StatusBadge } from '../components/StatusBadge'
import { useAuth } from '../hooks/useAuth'
import { reportService } from '../services/reportService'
import './SectionPages.css'

export function ReportsPage() {
  const { user } = useAuth()
  const [shared, setShared] = useState(() => reportService.isShared(user?.id))
  const [exportNotice, setExportNotice] = useState('')

  const report = reportService.buildWeeklyReport(user)

  function handleToggleShare() {
    if (!user?.id) return
    const next = reportService.setShared(user.id, !shared)
    setShared(next)
  }

  async function handleExportPdf() {
    await reportService.exportPdf({ ...report, isPrivate: !shared })
    setExportNotice(
      `Downloaded MentorAI-Weekly-Report-Week-${report.weekNumber}.pdf`
    )
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="section-header-row">
          <div>
            <h1>Weekly Reports</h1>
            <p className="page-subtitle">
              Week {report.weekNumber} ({report.dateRange}) • Private weekly summary of your verified progress.
            </p>
          </div>
          <StatusBadge tone={shared ? 'info' : 'success'}>
            {shared ? 'Shared (Explicitly Enabled)' : 'Private by default'}
          </StatusBadge>
        </div>
      </header>

      {exportNotice && (
        <div className="form-alert form-alert-success" role="status">
          {exportNotice}
        </div>
      )}

      <Card highlight>
        <div className="section-header-row">
          <div>
            <h2>Export &amp; Privacy Controls</h2>
            <p className="page-subtitle">
              Reports remain strictly private unless you explicitly choose to share or export them.
            </p>
          </div>
          <div className="tab-row">
            <Button variant="primary" onClick={handleExportPdf}>
              Export Weekly Report as PDF
            </Button>
            <Button variant="secondary" onClick={handleToggleShare}>
              {shared ? 'Make Report Private' : 'Enable Sharing'}
            </Button>
          </div>
        </div>
      </Card>

      <div className="stat-grid">
        <Card>
          <h3>Verified Learning Time</h3>
          <p className="metric-value">{report.verifiedMinutes} min</p>
          <p className="metric-note">{report.activeDays} active day(s) this week</p>
        </Card>
        <Card>
          <h3>Lessons Completed</h3>
          <p className="metric-value">{report.completedLessonsCount}</p>
          <p className="metric-note">{report.completedModulesCount} / 8 modules completed</p>
        </Card>
        <Card>
          <h3>Assessment Attempts</h3>
          <p className="metric-value">{report.assessmentAttempts.length}</p>
          <p className="metric-note">Recorded with transparent rubrics</p>
        </Card>
      </div>

      {report.correctedExamples.length > 0 && (
        <Card>
          <h2>Examples of Corrected Sentences</h2>
          <div className="coach-grid">
            {report.correctedExamples.map((ex, idx) => (
              <div key={`${ex.original}-${idx}`}>
                <p className="coach-quote">
                  <strong>Original:</strong> {ex.original}
                </p>
                <p className="coach-quote coach-quote-good" style={{ marginTop: 8 }}>
                  <strong>Professional:</strong> {ex.improved}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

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
          <h2>Areas Requiring Improvement</h2>
          <ul className="clean-list">
            {report.improvementAreas.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <h2>Next Week&apos;s Targets</h2>
        <ul className="clean-list">
          {report.nextTargets.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

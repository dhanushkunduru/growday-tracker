import { coachService } from './coachService'
import { learningProgressService } from './learningProgressService'

const ATTEMPTS_KEY_PREFIX = 'mentorai_assessment_attempts_'
const SHARE_PREF_PREFIX = 'mentorai_report_shared_'

function getWeekMetadata(referenceDate = new Date()) {
  const date = new Date(referenceDate)
  const day = date.getDay()
  const diffToMonday = date.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(date)
  monday.setDate(diffToMonday)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)

  // ISO week number
  const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = temp.getUTCDay() || 7
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1))
  const weekNumber = Math.ceil(((temp - yearStart) / 86400000 + 1) / 7)

  const formatShort = (d) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  return {
    weekNumber,
    dateRange: `${formatShort(monday)} – ${formatShort(sunday)}`,
    weekStartIso: monday.toISOString().slice(0, 10),
  }
}

function readAssessments(userId) {
  if (!userId) return []
  try {
    const raw = localStorage.getItem(`${ATTEMPTS_KEY_PREFIX}${userId}`)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export const reportService = {
  isShared(userId) {
    if (!userId) return false
    return localStorage.getItem(`${SHARE_PREF_PREFIX}${userId}`) === 'true'
  },

  setShared(userId, shared) {
    if (!userId) return false
    localStorage.setItem(`${SHARE_PREF_PREFIX}${userId}`, shared ? 'true' : 'false')
    return shared
  },

  buildWeeklyReport(user) {
    const userId = user?.id
    const week = getWeekMetadata()
    const summary = learningProgressService.getSummary(userId)
    const assessments = readAssessments(userId)
    const coachHistory = coachService.getHistory(userId)
    const recurring = coachService.getRecurringMistakes(userId)

    const correctedExamples = coachHistory.slice(0, 3).map((item) => ({
      original: item.original_sentence,
      improved: item.professional_alternative,
      lesson: item.communication_lesson,
    }))

    const strengths = []
    if (summary.completedLessonsCount > 0) {
      strengths.push(`Completed ${summary.completedLessonsCount} structured lesson(s).`)
    }
    if (assessments.some((a) => a.percent >= 80)) {
      strengths.push('Scored 80%+ on one or more communication assessments.')
    }
    if (coachHistory.length > 0) {
      strengths.push('Actively practising sentence refinement with the AI Coach.')
    }
    if (strengths.length === 0) {
      strengths.push('No completed activities recorded yet—start Module 1 to build your baseline.')
    }

    const improvementAreas = recurring.map(
      (r) => `${r.category.replace(/_/g, ' ')} (${r.count} occurrence(s))`
    )
    if (assessments.some((a) => a.percent < 80)) {
      improvementAreas.push('Review missed assessment questions and retest for 80%+ mastery.')
    }
    if (improvementAreas.length === 0) {
      improvementAreas.push('Continue daily practice across speaking, writing, and role-play.')
    }

    const nextTargets = [
      `Aim for 150 verified active minutes per day (currently ${summary.todayMinutes} min today).`,
      'Complete at least 1 Workplace Simulation and 1 Speaking Practice session this week.',
    ]

    return {
      learnerName: user?.fullName || 'Learner',
      weekNumber: week.weekNumber,
      dateRange: week.dateRange,
      verifiedMinutes: summary.weeklyMinutes,
      activeDays: summary.activeDaysThisWeek,
      completedLessonsCount: summary.completedLessonsCount,
      completedModulesCount: summary.completedModulesCount,
      completedActivitiesToday: summary.completedActivitiesToday.length,
      assessmentAttempts: assessments,
      correctedExamples,
      strengths,
      improvementAreas,
      nextTargets,
      isPrivate: !this.isShared(userId),
    }
  },

  async exportPdf(report) {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF({ unit: 'pt', format: 'a4' })
    let y = 48
    const left = 48
    const maxWidth = 495

    const addHeading = (text) => {
      if (y > 740) {
        doc.addPage()
        y = 48
      }
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(13)
      doc.setTextColor(22, 50, 79)
      doc.text(text, left, y)
      y += 18
    }

    const addLine = (text) => {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(10.5)
      doc.setTextColor(30, 41, 59)
      const wrapped = doc.splitTextToSize(String(text), maxWidth)
      for (const line of wrapped) {
        if (y > 770) {
          doc.addPage()
          y = 48
        }
        doc.text(line, left, y)
        y += 15
      }
    }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    doc.setTextColor(22, 50, 79)
    doc.text('MentorAI Academy – Weekly Development Report', left, y)
    y += 22

    addLine(`Learner: ${report.learnerName}`)
    addLine(`Week ${report.weekNumber} (${report.dateRange})`)
    addLine(`Privacy Status: ${report.isPrivate ? 'Private' : 'Shared by Learner'}`)
    y += 10

    addHeading('Verified Activity Summary')
    addLine(`• Verified learning time this week: ${report.verifiedMinutes} minutes (${report.activeDays} active day(s))`)
    addLine(`• Lessons completed: ${report.completedLessonsCount} | Modules completed: ${report.completedModulesCount} / 8`)
    addLine(`• Assessment attempts recorded: ${report.assessmentAttempts.length}`)
    y += 8

    if (report.assessmentAttempts.length > 0) {
      addHeading('Recent Assessment Results')
      for (const attempt of report.assessmentAttempts.slice(0, 5)) {
        addLine(`• ${attempt.title}: ${attempt.score}/${attempt.maxScore} (${attempt.percent}%)`)
      }
      y += 8
    }

    if (report.correctedExamples.length > 0) {
      addHeading('Examples of Corrected Sentences')
      for (const ex of report.correctedExamples) {
        addLine(`Original: "${ex.original}"`)
        addLine(`Professional: "${ex.improved}"`)
        y += 4
      }
      y += 6
    }

    addHeading('Observed Strengths')
    for (const item of report.strengths) addLine(`• ${item}`)
    y += 8

    addHeading('Areas Requiring Improvement')
    for (const item of report.improvementAreas) addLine(`• ${item}`)
    y += 8

    addHeading("Next Week's Targets")
    for (const item of report.nextTargets) addLine(`• ${item}`)

    doc.save(`MentorAI-Weekly-Report-Week-${report.weekNumber}.pdf`)
  },
}

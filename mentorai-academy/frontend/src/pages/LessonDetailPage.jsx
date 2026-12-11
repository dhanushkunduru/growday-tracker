import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { StatusBadge } from '../components/StatusBadge'
import { FULL_CURRICULUM, findLessonById } from '../data/curriculum'
import { useActiveStudyTimer } from '../hooks/useActiveStudyTimer'
import { useAuth } from '../hooks/useAuth'
import { learningProgressService } from '../services/learningProgressService'
import './LessonDetailPage.css'

function formatDuration(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function LessonDetailPage() {
  const { lessonId } = useParams()
  const { user } = useAuth()
  const match = findLessonById(lessonId)

  const [progressState, setProgressState] = useState(() =>
    learningProgressService.getState(user?.id)
  )
  const [exerciseChoice, setExerciseChoice] = useState(null)
  const [exerciseChecked, setExerciseChecked] = useState(false)

  const [assessmentChoice, setAssessmentChoice] = useState(null)
  const [assessmentSubmitted, setAssessmentSubmitted] = useState(false)
  const [savedNotice, setSavedNotice] = useState('')

  const timer = useActiveStudyTimer({
    onCommitMinutes: async (minutes) => {
      if (!user?.id || !match) return
      const next = await learningProgressService.recordVerifiedMinutes(user.id, {
        activityType: 'lessons',
        moduleId: match.module.id,
        lessonId: match.lesson.id,
        minutes,
      })
      setProgressState({ ...next })
      setSavedNotice(`Saved ${minutes} verified active minute(s).`)
    },
  })

  if (!match) {
    return (
      <div className="page-container">
        <Card>
          <h1>Lesson not found</h1>
          <p className="page-subtitle">Please return to Learning Academy to select a lesson.</p>
          <Button variant="primary" to="/academy">
            Back to Learning Academy
          </Button>
        </Card>
      </div>
    )
  }

  const { module: mod, lesson } = match
  const lessonRecord = progressState.lessons[lesson.id] || { status: 'not_started', score: null }

  const flatLessons = FULL_CURRICULUM.flatMap((m) => m.lessons)
  const currentIdx = flatLessons.findIndex((l) => l.id === lesson.id)
  const nextLesson = currentIdx >= 0 && currentIdx + 1 < flatLessons.length
    ? flatLessons[currentIdx + 1]
    : null

  async function handleStartOrResume() {
    if (timer.status === 'idle' || timer.status === 'paused') {
      timer.start()
      if (lessonRecord.status === 'not_started' && user?.id) {
        const next = await learningProgressService.saveLessonProgress(user.id, {
          moduleId: mod.id,
          lessonId: lesson.id,
          status: 'in_progress',
        })
        setProgressState({ ...next })
      }
    }
  }

  async function handleSubmitAssessment() {
    if (assessmentChoice === null) return
    setAssessmentSubmitted(true)
    const passed = assessmentChoice === lesson.assessment.correctIndex
    const score = passed ? 100 : 0

    if (user?.id) {
      const next = await learningProgressService.saveLessonProgress(user.id, {
        moduleId: mod.id,
        lessonId: lesson.id,
        status: passed ? 'completed' : 'in_progress',
        score,
      })
      setProgressState({ ...next })
    }
  }

  function handleRetest() {
    setAssessmentChoice(null)
    setAssessmentSubmitted(false)
  }

  async function handleMarkCompleted() {
    await timer.commitPendingMinutes()
    if (user?.id) {
      const next = await learningProgressService.saveLessonProgress(user.id, {
        moduleId: mod.id,
        lessonId: lesson.id,
        status: 'completed',
        score: lessonRecord.score ?? 100,
      })
      setProgressState({ ...next })
      setSavedNotice('Lesson marked as completed.')
    }
  }

  const statusTone =
    lessonRecord.status === 'completed'
      ? 'success'
      : lessonRecord.status === 'in_progress'
        ? 'info'
        : 'neutral'

  const statusText =
    lessonRecord.status === 'completed'
      ? 'Completed'
      : lessonRecord.status === 'in_progress'
        ? 'In Progress'
        : 'Not Started'

  return (
    <div className="page-container">
      <div className="lesson-breadcrumb">
        <Link to="/academy">← Back to Learning Academy</Link>
        <StatusBadge tone={statusTone}>{statusText}</StatusBadge>
      </div>

      <header className="page-header">
        <span className="module-code">
          {mod.code} – {mod.title} • Lesson {lesson.lessonNumber}
        </span>
        <h1>{lesson.title}</h1>
      </header>

      {/* Active Learning Session Timer (Idle-Protected) */}
      <Card highlight>
        <div className="timer-bar">
          <div>
            <strong>Active Study Session</strong>
            <div className="timer-readout">{formatDuration(timer.elapsedSeconds)}</div>
            <p className="page-subtitle">
              {timer.pausedReason === 'inactivity'
                ? 'Paused due to inactivity — idle time is never counted.'
                : 'Only active, focused study time is saved.'}
            </p>
            {savedNotice && <p className="page-subtitle">{savedNotice}</p>}
          </div>
          <div className="timer-controls">
            {timer.status === 'running' ? (
              <Button variant="secondary" onClick={timer.pause}>
                Pause Session
              </Button>
            ) : (
              <Button variant="primary" onClick={handleStartOrResume}>
                {timer.status === 'paused' ? 'Resume Session' : 'Start Learning Session'}
              </Button>
            )}
            <Button variant="soft" onClick={handleMarkCompleted}>
              Mark Completed
            </Button>
          </div>
        </div>
      </Card>

      {/* 1. Learning Objectives */}
      <Card>
        <h2>1. Learning Objectives</h2>
        <ul className="clean-list">
          {lesson.objectives.map((obj) => (
            <li key={obj}>{obj}</li>
          ))}
        </ul>
      </Card>

      {/* 2. Beginner-Friendly Explanation */}
      <Card>
        <h2>2. Explanation</h2>
        <p style={{ marginBottom: 0 }}>{lesson.explanation}</p>
      </Card>

      {/* 3. Correct and Incorrect Examples */}
      <div className="grid-2">
        <Card>
          <h3>3a. Example to Avoid</h3>
          <div className="example-box example-incorrect">{lesson.examples.incorrect}</div>
        </Card>
        <Card>
          <h3>3b. Professional Example</h3>
          <div className="example-box example-correct">{lesson.examples.correct}</div>
        </Card>
      </div>

      {/* 4. Real Workplace Situation */}
      <Card>
        <h2>4. Real Workplace Situation</h2>
        <p style={{ marginBottom: 0 }}>{lesson.workplaceSituation}</p>
      </Card>

      {/* 5. Practice Exercise */}
      <Card>
        <h2>5. Practice Exercise</h2>
        <p>{lesson.exercise.prompt}</p>
        <div className="option-list">
          {lesson.exercise.options.map((opt, idx) => (
            <label key={opt} className="option-label">
              <input
                type="radio"
                name="practice-exercise"
                checked={exerciseChoice === idx}
                onChange={() => {
                  setExerciseChoice(idx)
                  setExerciseChecked(false)
                }}
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>
        <Button
          variant="secondary"
          onClick={() => setExerciseChecked(true)}
          disabled={exerciseChoice === null}
        >
          Check Practice Answer
        </Button>

        {exerciseChecked && (
          <div
            className={`form-alert ${
              exerciseChoice === lesson.exercise.correctIndex
                ? 'form-alert-success'
                : 'form-alert-error'
            }`}
            style={{ marginTop: 14 }}
          >
            <strong>
              {exerciseChoice === lesson.exercise.correctIndex
                ? 'Correct! '
                : 'Not quite. '}
            </strong>
            {lesson.exercise.explanation}
          </div>
        )}
      </Card>

      {/* 6. Lesson Assessment + 7. Feedback + 8. Retest */}
      <Card>
        <h2>6. Lesson Assessment &amp; Retest</h2>
        <p>{lesson.assessment.question}</p>
        <div className="option-list">
          {lesson.assessment.options.map((opt, idx) => (
            <label key={opt} className="option-label">
              <input
                type="radio"
                name="lesson-assessment"
                checked={assessmentChoice === idx}
                onChange={() => setAssessmentChoice(idx)}
                disabled={assessmentSubmitted}
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>

        <div className="timer-controls">
          <Button
            variant="primary"
            onClick={handleSubmitAssessment}
            disabled={assessmentChoice === null || assessmentSubmitted}
          >
            Submit Assessment
          </Button>
          {assessmentSubmitted && (
            <Button variant="secondary" onClick={handleRetest}>
              Retest Assessment
            </Button>
          )}
        </div>

        {assessmentSubmitted && (
          <div
            className={`form-alert ${
              assessmentChoice === lesson.assessment.correctIndex
                ? 'form-alert-success'
                : 'form-alert-error'
            }`}
            style={{ marginTop: 14 }}
          >
            <strong>
              {assessmentChoice === lesson.assessment.correctIndex
                ? 'Passed (100%): '
                : 'Needs Review (0%): '}
            </strong>
            {lesson.assessment.explanation}
          </div>
        )}
      </Card>

      <div className="lesson-actions-row">
        <Button variant="soft" to="/coach">
          Practise Sentences in AI Coach
        </Button>
        {nextLesson && (
          <Button variant="primary" to={`/academy/lesson/${nextLesson.id}`}>
            Next Lesson: {nextLesson.title} →
          </Button>
        )}
      </div>
    </div>
  )
}

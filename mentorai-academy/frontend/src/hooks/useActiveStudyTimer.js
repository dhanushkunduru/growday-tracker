import { useCallback, useEffect, useRef, useState } from 'react'

const IDLE_TIMEOUT_MS = 60_000

/**
 * Tracks verified active study seconds.
 * Automatically pauses if the tab is hidden or the learner is idle for 60 seconds,
 * ensuring idle time is never falsely counted as learning time.
 */
export function useActiveStudyTimer({ onCommitMinutes }) {
  const [status, setStatus] = useState('idle') // 'idle' | 'running' | 'paused'
  const [pausedReason, setPausedReason] = useState('') // '' | 'manual' | 'inactivity'
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  const lastActivityRef = useRef(0)
  const uncreditedSecondsRef = useRef(0)

  const markActivity = useCallback(() => {
    lastActivityRef.current = Date.now()
  }, [])

  const start = useCallback(() => {
    lastActivityRef.current = Date.now()
    setPausedReason('')
    setStatus('running')
  }, [])

  const pause = useCallback((reason = 'manual') => {
    setPausedReason(reason)
    setStatus('paused')
  }, [])

  const commitPendingMinutes = useCallback(async () => {
    const wholeMinutes = Math.floor(uncreditedSecondsRef.current / 60)
    if (wholeMinutes > 0 && onCommitMinutes) {
      uncreditedSecondsRef.current -= wholeMinutes * 60
      await onCommitMinutes(wholeMinutes)
      return wholeMinutes
    }
    return 0
  }, [onCommitMinutes])

  useEffect(() => {
    if (status !== 'running') return undefined

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
    events.forEach((evt) => window.addEventListener(evt, markActivity, { passive: true }))

    function handleVisibility() {
      if (document.visibilityState !== 'visible') {
        pause('inactivity')
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)

    const intervalId = window.setInterval(() => {
      if (Date.now() - lastActivityRef.current >= IDLE_TIMEOUT_MS) {
        pause('inactivity')
        return
      }
      setElapsedSeconds((prev) => prev + 1)
      uncreditedSecondsRef.current += 1
      if (uncreditedSecondsRef.current >= 60) {
        commitPendingMinutes()
      }
    }, 1000)

    return () => {
      window.clearInterval(intervalId)
      events.forEach((evt) => window.removeEventListener(evt, markActivity))
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [status, markActivity, pause, commitPendingMinutes])

  return {
    status,
    pausedReason,
    elapsedSeconds,
    start,
    pause: () => pause('manual'),
    resume: start,
    commitPendingMinutes,
  }
}

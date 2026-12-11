import { useRef, useState } from 'react'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { StatusBadge } from '../components/StatusBadge'
import { useAuth } from '../hooks/useAuth'
import { apiRequest } from '../services/apiClient'
import { learningProgressService } from '../services/learningProgressService'
import { supabase } from '../services/supabaseClient'
import './SectionPages.css'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(
  /\/$/,
  ''
)

export function SpeakingPage() {
  const { user } = useAuth()
  const [permissionState, setPermissionState] = useState('idle') // idle | granted | denied
  const [recording, setRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState('')
  const [audioBlob, setAudioBlob] = useState(null)
  const [recordSeconds, setRecordSeconds] = useState(0)

  const [fallbackText, setFallbackText] = useState('')
  const [evaluation, setEvaluation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const startTimeRef = useRef(0)

  async function handleStartRecording() {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setPermissionState('denied')
      setError(
        'Microphone recording is not supported in this browser. Please upload an audio file or use Text Practice below.'
      )
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      setPermissionState('granted')
      chunksRef.current = []

      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      recorder.ondataavailable = (evt) => {
        if (evt.data.size > 0) chunksRef.current.push(evt.data)
      }
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        setAudioBlob(blob)
        setAudioUrl(URL.createObjectURL(blob))
        stream.getTracks().forEach((t) => t.stop())
      }

      startTimeRef.current = Date.now()
      setRecordSeconds(0)
      recorder.start()
      setRecording(true)

      timerRef.current = window.setInterval(() => {
        setRecordSeconds(Math.round((Date.now() - startTimeRef.current) / 1000))
      }, 1000)
    } catch {
      setPermissionState('denied')
      setError(
        'Microphone permission was denied or unavailable. You can still use Text Practice below.'
      )
    }
  }

  function handleStopRecording() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop()
      setRecording(false)
    }
  }

  function handleDeleteAll() {
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl('')
    setAudioBlob(null)
    setRecordSeconds(0)
    setEvaluation(null)
    setFallbackText('')
    setError('')
  }

  async function handleTranscribeBlob(blobToUpload, filename, durationSec) {
    setError('')
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('audio', blobToUpload, filename)
      if (durationSec > 0) {
        formData.append('duration_seconds', String(durationSec))
      }

      const headers = {}
      if (supabase) {
        const { data } = await supabase.auth.getSession()
        if (data?.session?.access_token) {
          headers.Authorization = `Bearer ${data.session.access_token}`
        }
      }

      const res = await fetch(`${API_BASE_URL}/api/speaking/transcribe`, {
        method: 'POST',
        headers,
        body: formData,
      })
      const body = await res.json()
      if (!res.ok) {
        throw new Error(body?.detail || 'Audio transcription failed.')
      }
      setEvaluation(body)
      if (user?.id) {
        await learningProgressService.recordVerifiedMinutes(user.id, {
          activityType: 'speaking',
          minutes: Math.max(1, Math.round((durationSec || 60) / 60)),
        })
      }
    } catch (err) {
      setError(
        err.message ||
          'Audio transcription is unavailable. Please use Text Practice below.'
      )
    } finally {
      setLoading(false)
    }
  }

  function handleFileUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setAudioBlob(file)
    setAudioUrl(URL.createObjectURL(file))
    handleTranscribeBlob(file, file.name, 0)
  }

  async function handleTextEvaluate(event) {
    event.preventDefault()
    setError('')
    if (fallbackText.trim().length < 2) {
      setError('Please enter what you would say (at least 2 characters).')
      return
    }
    setLoading(true)
    try {
      const result = await apiRequest('/api/speaking/evaluate', {
        method: 'POST',
        body: JSON.stringify({
          transcript: fallbackText.trim(),
          duration_seconds: recordSeconds > 0 ? recordSeconds : null,
        }),
      })
      setEvaluation(result)
      if (user?.id) {
        await learningProgressService.recordVerifiedMinutes(user.id, {
          activityType: 'speaking',
          minutes: 5,
        })
      }
    } catch (err) {
      setError(err.message || 'Unable to evaluate speaking response.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container">
      <header className="page-header">
        <div className="section-header-row">
          <div>
            <h1>Speaking Practice</h1>
            <p className="page-subtitle">
              Practise calm speaking pace, clear pauses, and filler-free explanations.
            </p>
          </div>
          <StatusBadge tone={permissionState === 'granted' ? 'success' : 'info'}>
            {recording ? `Recording (${recordSeconds}s)` : 'Mic & Text Fallback Ready'}
          </StatusBadge>
        </div>
      </header>

      {error && (
        <div className="form-alert form-alert-error" role="alert">
          {error}
        </div>
      )}

      <Card>
        <h2>1. Microphone Recording or Audio Upload</h2>
        <p className="page-subtitle">
          We ask your permission before accessing the microphone, and you can delete recordings and transcripts anytime.
        </p>

        <div className="tab-row" style={{ marginTop: 14 }}>
          {!recording ? (
            <Button variant="primary" onClick={handleStartRecording}>
              Start Recording
            </Button>
          ) : (
            <Button variant="accent" onClick={handleStopRecording}>
              Stop Recording ({recordSeconds}s)
            </Button>
          )}

          {audioBlob && !recording && (
            <Button
              variant="secondary"
              onClick={() => handleTranscribeBlob(audioBlob, 'recording.webm', recordSeconds)}
              disabled={loading}
            >
              {loading ? 'Transcribing...' : 'Transcribe & Evaluate Audio'}
            </Button>
          )}

          {(audioUrl || evaluation) && (
            <Button variant="secondary" onClick={handleDeleteAll}>
              Delete Recording &amp; Transcript
            </Button>
          )}
        </div>

        <div className="form-field" style={{ marginTop: 16 }}>
          <label className="form-label" htmlFor="audio-upload">
            Or upload a supported audio clip
          </label>
          <input
            id="audio-upload"
            type="file"
            accept="audio/*"
            onChange={handleFileUpload}
          />
        </div>

        {audioUrl && (
          <div style={{ marginTop: 14 }}>
            <audio controls src={audioUrl} />
          </div>
        )}
      </Card>

      <Card>
        <h2>2. Text-Based Speaking Practice (Fallback)</h2>
        <p className="page-subtitle">
          Type out your spoken explanation if microphone access or server transcription is unavailable.
        </p>
        <form className="auth-form" onSubmit={handleTextEvaluate} style={{ marginTop: 12 }}>
          <div className="form-field">
            <label className="form-label" htmlFor="speaking-fallback">
              What you would say aloud
            </label>
            <textarea
              id="speaking-fallback"
              className="form-input"
              rows={3}
              placeholder='e.g. "Hi Sam, I reviewed your question. Let me walk through the two steps slowly so it is clear."'
              value={fallbackText}
              onChange={(e) => setFallbackText(e.target.value)}
            />
          </div>
          <div>
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? 'Evaluating...' : 'Evaluate Speaking Clarity'}
            </Button>
          </div>
        </form>
      </Card>

      {evaluation && (
        <Card highlight>
          <h2>Speaking Evaluation</h2>
          <p>
            <strong>Transcript:</strong> {evaluation.transcript}
          </p>
          <p>
            <strong>Words:</strong> {evaluation.word_count} •{' '}
            <strong>Filler words detected:</strong> {evaluation.filler_count}{' '}
            {evaluation.filler_words.length > 0
              ? `(${evaluation.filler_words.join(', ')})`
              : ''}
          </p>
          <p>
            <strong>Pace:</strong> {evaluation.pace_feedback}
          </p>
          <p>
            <strong>Clarity:</strong> {evaluation.clarity_feedback}
          </p>
          <strong>Suggested Improvements:</strong>
          <ul className="clean-list">
            {evaluation.suggested_improvements.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}

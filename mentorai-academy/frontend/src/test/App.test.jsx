import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '../App'
import { AuthProvider } from '../context/AuthContext'
import { MAIN_NAV_ITEMS } from '../data/curriculumPreview'
import { reportService } from '../services/reportService'

function renderApp(initialPath = '/dashboard') {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  )
}

describe('MentorAI Academy – Stage 1 Frontend', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('redirects unauthenticated users from /dashboard to /login', () => {
    renderApp('/dashboard')
    expect(
      screen.getByRole('heading', { name: /sign in to your account/i })
    ).toBeInTheDocument()
  })

  it('validates registration form and creates a learner session', async () => {
    const user = userEvent.setup()
    renderApp('/register')

    await user.type(screen.getByLabelText(/full name/i), 'Priya Sharma')
    await user.type(screen.getByLabelText(/email address/i), 'priya@example.com')
    await user.type(screen.getByLabelText(/^password$/i), 'SecurePass123')
    await user.type(screen.getByLabelText(/confirm password/i), 'DifferentPass')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(/passwords do not match/i)

    await user.clear(screen.getByLabelText(/confirm password/i))
    await user.type(screen.getByLabelText(/confirm password/i), 'SecurePass123')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(
      await screen.findByRole('heading', { name: /welcome back, priya/i })
    ).toBeInTheDocument()
  })

  it('displays the 6 required dashboard sections and all 9 navigation items', async () => {
    const user = userEvent.setup()
    renderApp('/login')

    await user.click(
      screen.getByRole('button', { name: /continue with demo learner/i })
    )

    expect(
      await screen.findByRole('heading', { name: /welcome back, alex/i })
    ).toBeInTheDocument()
    expect(screen.getByText(/today's learning task/i)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /continue learning/i })
    ).toHaveAttribute('href', '/academy/lesson/m1-l1')
    expect(
      screen.getByRole('heading', { name: /weekly progress/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /completed modules/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /main learning sections/i })
    ).toBeInTheDocument()

    const nav = screen.getByRole('navigation')
    for (const item of MAIN_NAV_ITEMS) {
      expect(nav).toHaveTextContent(item.label)
    }
  })

  it('navigates across all 9 main sections and supports signing out and back in', async () => {
    const user = userEvent.setup()
    renderApp('/register')

    await user.type(screen.getByLabelText(/full name/i), 'Rohan Verma')
    await user.type(screen.getByLabelText(/email address/i), 'rohan@example.com')
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPass99')
    await user.type(screen.getByLabelText(/confirm password/i), 'StrongPass99')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    await user.click(await screen.findByRole('link', { name: 'Learning Academy' }))
    expect(
      screen.getByRole('heading', { name: /learning academy/i })
    ).toBeInTheDocument()
    expect(
      screen.getByText(/english communication fundamentals/i)
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'AI Communication Coach' }))
    expect(
      screen.getByRole('heading', { name: /ai communication coach/i })
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Speaking Practice' }))
    expect(
      screen.getByRole('heading', { level: 1, name: /^speaking practice$/i })
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Workplace Simulations' }))
    expect(
      screen.getByRole('heading', { name: /workplace simulations/i })
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Assessments' }))
    expect(
      screen.getByRole('heading', { name: /assessments/i })
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'My Progress' }))
    expect(
      screen.getByRole('heading', { name: /my progress/i })
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Weekly Reports' }))
    expect(
      screen.getByRole('heading', { name: /weekly reports/i })
    ).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Settings' }))
    expect(
      screen.getByRole('heading', { name: /^settings$/i })
    ).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: /sign out/i })[0])
    expect(
      await screen.findByRole('heading', { name: /sign in to your account/i })
    ).toBeInTheDocument()

    await user.type(screen.getByLabelText(/email address/i), 'rohan@example.com')
    await user.type(screen.getByLabelText(/password/i), 'StrongPass99')
    await user.click(screen.getByRole('button', { name: /^sign in$/i }))

    expect(
      await screen.findByRole('heading', { name: /welcome back, rohan/i })
    ).toBeInTheDocument()
  })

  it('completes a lesson exercise, assessment retest, and updates progress', async () => {
    const user = userEvent.setup()
    renderApp('/login')

    await user.click(
      screen.getByRole('button', { name: /continue with demo learner/i })
    )
    await user.click(await screen.findByRole('link', { name: /continue learning/i }))

    expect(
      await screen.findByRole('heading', { level: 1, name: /sentence formation/i })
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /1\. learning objectives/i })).toBeInTheDocument()

    // Practice exercise
    await user.click(
      screen.getByLabelText(/our team meeting starts at 3:00 pm/i)
    )
    await user.click(screen.getByRole('button', { name: /check practice answer/i }))
    expect(screen.getByText(/correct!/i)).toBeInTheDocument()

    // Assessment: fail first, then retest and pass
    await user.click(screen.getByLabelText(/at least fifteen words/i))
    await user.click(screen.getByRole('button', { name: /submit assessment/i }))
    expect(screen.getByText(/needs review \(0%\)/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /retest assessment/i }))
    await user.click(
      screen.getByLabelText(/a subject and a verb expressing a complete thought/i)
    )
    await user.click(screen.getByRole('button', { name: /submit assessment/i }))
    expect(screen.getByText(/passed \(100%\)/i)).toBeInTheDocument()
    expect(screen.getByText('Completed')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'My Progress' }))
    expect(screen.getByText(/1 of 57 lessons completed/i)).toBeInTheDocument()
  })

  it('analyzes a sentence in AI Communication Coach and tracks recurring mistakes', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        original_sentence: 'Why are you asking again?',
        tone_assessment: 'May sound impatient.',
        negative_impression_reason: 'May discourage questions.',
        professional_alternative: 'Let me explain that step once more.',
        polite_alternative: 'Happy to go over this again.',
        confident_respectful_alternative: 'Let us review the key step together.',
        grammar_corrections: 'Grammar is accurate.',
        communication_lesson: 'Stay patient when repeating explanations.',
        practice_question: 'Rewrite: "This is obvious."',
        mistake_category: 'impatient_phrasing',
      }),
    })

    renderApp('/login')
    await user.click(
      screen.getByRole('button', { name: /continue with demo learner/i })
    )
    await user.click(
      await screen.findByRole('link', { name: 'AI Communication Coach' })
    )

    await user.type(
      screen.getByLabelText(/your sentence or message/i),
      'Why are you asking again?'
    )
    await user.click(screen.getByRole('button', { name: /analyze & coach me/i }))

    expect(
      await screen.findByText(/let me explain that step once more\./i)
    ).toBeInTheDocument()
    expect(screen.getByText(/impatient phrasing \(1\)/i)).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: /try this practice question/i })
    )
    expect(screen.getByLabelText(/your sentence or message/i)).toHaveValue(
      'This is obvious.'
    )
  })

  it('evaluates speaking practice text fallback and deletes transcript cleanly', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        transcript: 'Um, I will send the file by 4 PM.',
        word_count: 9,
        filler_count: 1,
        filler_words: ['um'],
        words_per_minute: null,
        pace_feedback: 'Requires 5 seconds of audio.',
        clarity_feedback: 'Captured 9 word(s) with 1 filler word(s).',
        suggested_improvements: ['Replace filler words (um) with a brief silent pause.'],
      }),
    })

    renderApp('/login')
    await user.click(
      screen.getByRole('button', { name: /continue with demo learner/i })
    )
    await user.click(
      await screen.findByRole('link', { name: 'Speaking Practice' })
    )

    await user.type(
      screen.getByLabelText(/what you would say aloud/i),
      'Um, I will send the file by 4 PM.'
    )
    await user.click(
      screen.getByRole('button', { name: /evaluate speaking clarity/i })
    )

    expect(
      await screen.findByRole('heading', { name: /speaking evaluation/i })
    ).toBeInTheDocument()
    expect(screen.getByText(/filler words detected:/i)).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: /delete recording & transcript/i })
    )
    expect(
      screen.queryByRole('heading', { name: /speaking evaluation/i })
    ).not.toBeInTheDocument()
  })

  it('completes an assessment, shows transparent score, and allows retry', async () => {
    const user = userEvent.setup()
    renderApp('/login')
    await user.click(
      screen.getByRole('button', { name: /continue with demo learner/i })
    )
    await user.click(await screen.findByRole('link', { name: 'Assessments' }))

    await user.click(screen.getByLabelText(/the list of tasks is ready for review\./i))
    await user.click(screen.getByLabelText('at / on'))
    await user.click(
      screen.getByLabelText(/i have uploaded the updated schedule/i)
    )
    await user.click(screen.getByRole('button', { name: /submit assessment/i }))

    expect(
      await screen.findByRole('heading', { name: /result: 3 \/ 3 \(100%\)/i })
    ).toBeInTheDocument()
    expect(screen.getByText(/1 attempt\(s\) recorded/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /retry assessment/i }))
    expect(
      screen.queryByRole('heading', { name: /result:/i })
    ).not.toBeInTheDocument()
  })

  it('keeps Weekly Reports private by default, toggles sharing, and exports PDF', async () => {
    const user = userEvent.setup()
    const exportSpy = vi.spyOn(reportService, 'exportPdf').mockImplementation(() => {})

    renderApp('/login')
    await user.click(
      screen.getByRole('button', { name: /continue with demo learner/i })
    )
    await user.click(
      await screen.findByRole('link', { name: 'Weekly Reports' })
    )

    expect(screen.getByText(/private by default/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /enable sharing/i }))
    expect(screen.getByText(/shared \(explicitly enabled\)/i)).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: /export weekly report as pdf/i })
    )
    expect(exportSpy).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toHaveTextContent(/mentorai-weekly-report/i)
  })
})

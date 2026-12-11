export const ASSESSMENT_MODULES = [
  {
    id: 'assess-grammar',
    title: 'Grammar & Sentence Formation Check',
    moduleId: 1,
    type: 'MCQ & Fill-in-the-blank',
    description: 'Verify subject-verb agreement, prepositions, and complete workplace sentences.',
    questions: [
      {
        id: 'g1',
        kind: 'mcq',
        prompt: 'Select the grammatically accurate update:',
        options: [
          'The list of tasks are ready for review.',
          'The list of tasks is ready for review.',
          'The list of tasks were ready tomorrow.',
        ],
        correctIndex: 1,
        explanation: 'The main subject is "list" (singular), so "is" is correct.',
      },
      {
        id: 'g2',
        kind: 'fill',
        prompt: 'Fill in the blank: "Our review meeting starts ___ 10:30 AM ___ Friday."',
        options: ['on / at', 'at / on', 'in / at'],
        correctIndex: 1,
        explanation: 'Use "at" for clock times and "on" for days of the week.',
      },
      {
        id: 'g3',
        kind: 'mcq',
        prompt: 'Choose the clearest complete sentence for Microsoft Teams:',
        options: [
          'File sent. Check fast.',
          'I have uploaded the updated schedule. Please review it before 4:00 PM.',
          'Schedule uploaded now.',
        ],
        correctIndex: 1,
        explanation: 'A complete subject, verb, and polite action remove ambiguity.',
      },
    ],
  },
  {
    id: 'assess-writing',
    title: 'Workplace Email & Teams Writing Assessment',
    moduleId: 6,
    type: 'Sentence Rewriting & Written Rubric',
    description: 'Practise turning abrupt or blame-focused messages into respectful, clear communication.',
    questions: [
      {
        id: 'w1',
        kind: 'mcq',
        prompt:
          'Rewrite: "I already told you this. Why are you asking again?" — Choose the best professional alternative:',
        options: [
          'Check the previous chat yourself.',
          'I explained this earlier, but let me walk through it once more so everything is clear.',
          'Why did you forget?',
        ],
        correctIndex: 1,
        explanation: 'Patiently restating the explanation preserves respect and clarity.',
      },
      {
        id: 'w2',
        kind: 'rubric-text',
        prompt:
          'Write a short Teams message (at least 12 words) to your manager explaining that a report will be 2 hours late because you are waiting on final figures, and state when you will deliver it.',
        minWords: 12,
        requiredKeywordsAny: ['update', 'report', 'waiting', 'figures', 'delay', 'pm', 'am', 'hours'],
        avoidWords: ['fault', 'nobody', 'stupid', 'blame'],
        explanation:
          'Strong delay updates include a polite greeting/context, neutral reason, and a concrete delivery time without blaming teammates.',
      },
    ],
  },
  {
    id: 'assess-final',
    title: 'Final Communication Readiness Assessment',
    moduleId: 8,
    type: 'Comprehensive Assessment',
    description: 'Covers tone, teaching patience, active listening, and conflict resolution.',
    questions: [
      {
        id: 'f1',
        kind: 'mcq',
        prompt: 'When a student asks the same question a third time, what should you change?',
        options: [
          'Repeat the exact same words louder',
          'Try a simpler example or ask which specific step feels unclear',
          'Tell them to read the docs alone',
        ],
        correctIndex: 1,
        explanation: 'Changing your example or locating the exact sticking point helps the learner.',
      },
      {
        id: 'f2',
        kind: 'mcq',
        prompt: 'Which apology takes genuine professional ownership?',
        options: [
          'Sorry if you felt upset, but I was busy.',
          'I apologize for missing the 2:00 PM deadline. I have attached the completed report now.',
          'My bad, chill.',
        ],
        correctIndex: 1,
        explanation: 'A real apology owns the mistake without "but" excuses and states the fix.',
      },
      {
        id: 'f3',
        kind: 'mcq',
        prompt: 'What is the best immediate response to critical manager feedback?',
        options: [
          'Argue immediately',
          'Listen calmly, thank them, and ask for a specific example to improve',
          'Stay silent and ignore it',
        ],
        correctIndex: 1,
        explanation: 'Listening and asking clarifying questions turns feedback into progress.',
      },
    ],
  },
]

export const EXTENDED_SIMULATIONS = [
  {
    id: 'sim-1',
    title: 'A student repeatedly asks the same question',
    aiRole: 'Confused Beginner Student',
    openingLine:
      'Sorry to ask again, I still do not understand why we need a backend if React already runs in the browser.',
    goal: 'Stay patient, use a simple analogy, and check which part is unclear.',
  },
  {
    id: 'sim-2',
    title: 'Explaining a project delay to your manager',
    aiRole: 'Team Manager',
    openingLine:
      'Hi, I noticed the weekly summary has not been uploaded yet. What is the status?',
    goal: 'Communicate the delay early, explain the cause neutrally, and propose a realistic recovery plan.',
  },
  {
    id: 'sim-3',
    title: 'A colleague disagrees with your technical approach',
    aiRole: 'Senior Colleague',
    openingLine:
      'I think adding validation on both frontend and backend is unnecessary work. Why not just skip it?',
    goal: 'Listen actively, acknowledge their time concern, and explain your reasoning respectfully.',
  },
  {
    id: 'sim-4',
    title: 'Receiving critical feedback from a manager',
    aiRole: 'Department Lead',
    openingLine:
      'In yesterday\'s demo, your explanation moved too fast and several people looked lost.',
    goal: 'Respond calmly without defensiveness, ask clarifying questions, and agree on next steps.',
  },
  {
    id: 'sim-5',
    title: 'Resolving a misunderstanding & apologising professionally',
    aiRole: 'Project Teammate',
    openingLine:
      'Your message this morning sounded pretty curt, and I was not sure if you were upset with my part.',
    goal: 'Acknowledge the misunderstanding, apologize professionally if tone came across sharp, and align.',
  },
]

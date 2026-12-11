export const MAIN_NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Learning Academy', path: '/academy' },
  { label: 'AI Communication Coach', path: '/coach' },
  { label: 'Speaking Practice', path: '/speaking' },
  { label: 'Workplace Simulations', path: '/simulations' },
  { label: 'Assessments', path: '/assessments' },
  { label: 'My Progress', path: '/progress' },
  { label: 'Weekly Reports', path: '/reports' },
  { label: 'Settings', path: '/settings' },
]

export const DAILY_PLAN_TARGET_MINUTES = 150

export const DAILY_PLAN_DISTRIBUTION = [
  { id: 'lessons', label: 'Lesson learning', minutes: 35 },
  { id: 'sentences', label: 'Sentence improvement', minutes: 25 },
  { id: 'writing', label: 'Written communication', minutes: 25 },
  { id: 'speaking', label: 'Speaking practice', minutes: 25 },
  { id: 'roleplay', label: 'Workplace role-play', minutes: 20 },
  { id: 'quiz', label: 'Quiz and assessment', minutes: 20 },
]

export const LEARNING_MODULES = [
  {
    id: 1,
    code: 'Module 1',
    title: 'English Communication Fundamentals',
    description:
      'Build clear, grammatically accurate sentences for everyday workplace communication.',
    lessons: [
      'Sentence formation',
      'Subject, verb, and sentence structure',
      'Basic and advanced grammar',
      'Vocabulary development',
      'Common English mistakes',
      'Constructing complete sentences',
      'Everyday workplace English',
    ],
  },
  {
    id: 2,
    code: 'Module 2',
    title: 'How to Speak Professionally',
    description:
      'Learn polite vs. direct phrasing, opening and closing conversations, and giving clear instructions.',
    lessons: [
      'Polite versus direct communication',
      'How to start conversations',
      'How to end conversations',
      'How to request help',
      'How to give instructions',
      'How to ask questions respectfully',
      'How to explain something step by step',
    ],
  },
  {
    id: 3,
    code: 'Module 3',
    title: 'Tone, Clarity and Confidence',
    description:
      'Speak calmly at an appropriate pace while avoiding impatient or aggressive expressions.',
    lessons: [
      'Speaking calmly',
      'Speaking at an appropriate pace',
      'Pauses and clarity',
      'Pronunciation practice',
      'Avoiding impatient wording',
      'Communicating confidently',
      'Avoiding aggressive or arrogant expressions',
    ],
  },
  {
    id: 4,
    code: 'Module 4',
    title: 'Explaining and Teaching Skills',
    description:
      'Break complex technical concepts into simple steps, analogies, and patient demonstrations.',
    lessons: [
      'Explaining difficult topics simply',
      'Breaking concepts into steps',
      'Using examples and analogies',
      'Checking understanding',
      'Handling repeated questions patiently',
      'Explaining technical concepts to beginners',
      'Giving demonstrations',
    ],
  },
  {
    id: 5,
    code: 'Module 5',
    title: 'Student and Colleague Communication',
    description:
      'Practise active listening, constructive feedback, respectful disagreement, and group discussions.',
    lessons: [
      'Respectful communication',
      'Active listening',
      'Giving constructive feedback',
      'Handling repeated questions',
      'Disagreeing respectfully',
      'Helping someone who is confused',
      'Managing group discussions',
    ],
  },
  {
    id: 6,
    code: 'Module 6',
    title: 'Workplace and Manager Communication',
    description:
      'Write clear emails and Teams messages, report problems early, and handle manager feedback.',
    lessons: [
      'Professional Teams messages',
      'Professional email writing',
      'Giving work updates',
      'Reporting problems',
      'Asking for clarification',
      'Communicating with managers',
      'Receiving negative feedback',
      'Professional meetings',
    ],
  },
  {
    id: 7,
    code: 'Module 7',
    title: 'Conflict Management and Emotional Intelligence',
    description:
      'Respond thoughtfully under pressure, apologise professionally, and resolve misunderstandings.',
    lessons: [
      'Managing frustration',
      'Responding instead of reacting',
      'Handling misunderstandings',
      'Apologising professionally',
      'Managing disagreements',
      'Maintaining respect during difficult conversations',
      "Understanding another person's perspective",
    ],
  },
  {
    id: 8,
    code: 'Module 8',
    title: 'Advanced Communication Assessment',
    description:
      'Demonstrate mastery across speaking, writing, teaching, role-play, and conflict management.',
    lessons: [
      'Professional speaking',
      'Written communication',
      'Teaching demonstration',
      'Workplace role-play',
      'Conflict management',
      'Listening and comprehension',
      'Final communication assessment',
    ],
  },
]

export const COACH_EXAMPLES = [
  {
    id: 'repeated-question',
    label: 'Handling a repeated question',
    original: 'I already told you this. Why are you asking again?',
    toneSummary: 'May sound impatient or dismissive.',
    negativeImpact:
      'Focusing on "Why are you asking again?" can make a student or colleague feel embarrassed to ask follow-up questions.',
    professional:
      'I explained this earlier, but let me go through it once again so everything is clear.',
    polite:
      'Happy to go over this again—let us walk through the key step together.',
    confidentRespectful:
      'We covered this briefly earlier, so let me clarify the main point now and confirm it makes sense.',
    grammarNotes: 'Grammatically correct; the issue is tone rather than grammar.',
    lessonTip:
      'Acknowledge that repetition is normal when learning, then restate the core step calmly.',
    practicePrompt:
      'Rewrite: "This is basic. You should already know how this works."',
  },
  {
    id: 'delay-update',
    label: 'Reporting a task delay',
    original: 'The report is not done because nobody sent me the numbers on time.',
    toneSummary: 'May sound defensive and blame-focused.',
    negativeImpact:
      'Managers look for ownership and a clear next step rather than blaming teammates first.',
    professional:
      'The report is still in progress because I am waiting on the final figures. I have followed up and expect to share it by 4:00 PM.',
    polite:
      'I wanted to give you a quick update: I am waiting on the final numbers to complete the report, and I will send it over as soon as they arrive.',
    confidentRespectful:
      'I am currently waiting on the remaining figures for the report. I have reminded the team and will deliver the finished version by 4:00 PM.',
    grammarNotes: 'Clear sentence structure; improve impact by adding a realistic delivery time.',
    lessonTip:
      'State status + reason neutrally + concrete next step or revised time.',
    practicePrompt:
      'Rewrite: "I cannot finish this task because your instructions were confusing."',
  },
]

export const SIMULATION_SCENARIOS = [
  {
    id: 'sim-1',
    title: 'A student repeatedly asks the same question',
    role: 'Learner / Student',
    goal: 'Stay patient, identify which specific step is unclear, and verify understanding.',
  },
  {
    id: 'sim-2',
    title: 'Explaining a project delay to your manager',
    role: 'Team Manager',
    goal: 'Communicate the delay early, explain the cause neutrally, and propose a realistic recovery plan.',
  },
  {
    id: 'sim-3',
    title: 'A colleague disagrees with your technical approach',
    role: 'Senior Colleague',
    goal: 'Listen actively, acknowledge valid points, and explain your reasoning respectfully.',
  },
  {
    id: 'sim-4',
    title: 'Receiving critical feedback from a manager',
    role: 'Department Lead',
    goal: 'Respond calmly without becoming defensive, ask clarifying questions, and agree on next steps.',
  },
]

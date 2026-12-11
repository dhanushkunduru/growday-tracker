function buildLesson({
  moduleId,
  index,
  title,
  objectives,
  explanation,
  incorrectExample,
  correctExample,
  workplaceSituation,
  exercisePrompt,
  exerciseOptions,
  exerciseAnswerIndex,
  exerciseExplanation,
  assessmentQuestion,
  assessmentOptions,
  assessmentAnswerIndex,
  assessmentExplanation,
}) {
  return {
    id: `m${moduleId}-l${index}`,
    moduleId,
    lessonNumber: index,
    title,
    estimatedMinutes: 35,
    objectives,
    explanation,
    examples: {
      incorrect: incorrectExample,
      correct: correctExample,
    },
    workplaceSituation,
    exercise: {
      prompt: exercisePrompt,
      options: exerciseOptions,
      correctIndex: exerciseAnswerIndex,
      explanation: exerciseExplanation,
    },
    assessment: {
      question: assessmentQuestion,
      options: assessmentOptions,
      correctIndex: assessmentAnswerIndex,
      explanation: assessmentExplanation,
    },
  }
}

export const MODULES_PART_2 = [
  {
    id: 5,
    code: 'Module 5',
    title: 'Student and Colleague Communication',
    description:
      'Practise active listening, constructive feedback, respectful disagreement, and group discussions.',
    lessons: [
      buildLesson({
        moduleId: 5,
        index: 1,
        title: 'Respectful communication',
        objectives: [
          'Treat every question and learner with dignity regardless of skill level.',
          'Avoid sarcasm or condescending remarks.',
        ],
        explanation:
          'Respectful communication builds psychological safety. People learn and collaborate better when they are not afraid of being judged.',
        incorrectExample: 'That is a really basic question, why don\'t you know that?',
        correctExample: 'That is a great question—many learners run into this at first. Let us look at it together.',
        workplaceSituation:
          'Responding to a beginner student in front of a group.',
        exercisePrompt: 'Which response protects the learner\'s confidence?',
        exerciseOptions: [
          'Everyone else already knows this.',
          'Good catch—let us review that rule quickly so it is clear for everyone.',
          'Look it up yourself.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Validating the question encourages participation.',
        assessmentQuestion: 'What does respectful communication achieve in a team or classroom?',
        assessmentOptions: [
          'Fear of asking questions',
          'Trust, openness, and faster learning',
          'Longer arguments',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'Safety encourages people to ask questions early and fix mistakes.',
      }),
      buildLesson({
        moduleId: 5,
        index: 2,
        title: 'Active listening',
        objectives: [
          'Listen to understand rather than preparing your reply while someone speaks.',
          'Paraphrase the speaker\'s key point before responding.',
        ],
        explanation:
          'Active listening means giving full attention, avoiding interruptions, and briefly confirming what you heard ("So if I understand correctly, the main issue is...") before offering your solution.',
        incorrectExample: 'Interrupting mid-sentence: "Yeah yeah, just restart it."',
        correctExample: 'Waiting until they finish, then saying: "So the error only happens after you click Save—did I get that right?"',
        workplaceSituation:
          'A colleague is explaining a tricky bug they encountered.',
        exercisePrompt: 'Which behavior shows active listening?',
        exerciseOptions: [
          'Checking your phone while nodding',
          'Summarizing what you heard to confirm accuracy',
          'Interrupting to finish their sentence',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Summarizing proves you understood their point.',
        assessmentQuestion: 'Why is paraphrasing useful before giving advice?',
        assessmentOptions: [
          'It confirms you are solving the right problem',
          'It wastes time',
          'It changes the subject',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Confirming the problem prevents mismatched solutions.',
      }),
      buildLesson({
        moduleId: 5,
        index: 3,
        title: 'Giving constructive feedback',
        objectives: [
          'Focus feedback on specific behaviors or work items, never on personality.',
          'Pair an observation with a clear, actionable suggestion.',
        ],
        explanation:
          'Helpful feedback is specific, kind, and actionable: name what worked, name what needs improvement, and suggest how to improve it.',
        incorrectExample: 'Your writing is sloppy and careless.',
        correctExample: 'Your summary covers the key points well. Adding bullet points for the action items would make it even easier for the team to scan.',
        workplaceSituation:
          'Reviewing a teammate\'s draft report.',
        exercisePrompt: 'Which feedback is constructive and actionable?',
        exerciseOptions: [
          'This is bad.',
          'The introduction is clear; splitting the third paragraph into two shorter ones will improve readability.',
          'You are not good at writing.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'It focuses on the text and gives a concrete fix.',
        assessmentQuestion: 'Constructive feedback should always target:',
        assessmentOptions: [
          'The person\'s character',
          'Specific work or behavior with a practical improvement',
          'Vague complaints',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'Targeting the work—not the person—keeps feedback fair and useful.',
      }),
      buildLesson({
        moduleId: 5,
        index: 4,
        title: 'Handling repeated questions',
        objectives: [
          'Stay calm and welcoming when a colleague or student asks again.',
          'Provide a quick written note or checklist so they can refer back easily.',
        ],
        explanation:
          'Alongside patient verbal explanation, sharing a 3-line written summary gives the learner something to check later without feeling embarrassed.',
        incorrectExample: 'Check the chat, I already posted it.',
        correctExample: 'Here is the quick 3-step checklist again—feel free to bookmark it for next time.',
        workplaceSituation:
          'A teammate asks again how to run the local server.',
        exercisePrompt: 'What is a practical way to reduce repeated questions kindly?',
        exerciseOptions: [
          'Refuse to answer',
          'Share a short written checklist they can reference anytime',
          'Complain to the manager',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'A short reference note empowers the learner.',
        assessmentQuestion: 'How should your tone sound when answering a repeated question?',
        assessmentOptions: ['Impatient', 'Calm and supportive', 'Sarcastic'],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'Calm support builds confidence and trust.',
      }),
      buildLesson({
        moduleId: 5,
        index: 5,
        title: 'Disagreeing respectfully',
        objectives: [
          'Acknowledge the other person\'s goal before sharing a different view.',
          'Use calm, evidence-based language.',
        ],
        explanation:
          'Healthy teams disagree on ideas while staying respectful to each other. Start by recognizing what makes sense in their view, then share your concern and an alternative.',
        incorrectExample: 'No, you are completely wrong about this.',
        correctExample: 'I appreciate how simple that option is. My concern is that it may not handle multiple users well—could we compare it with option B?',
        workplaceSituation:
          'A colleague suggests skipping automated tests to save time.',
        exercisePrompt: 'Which phrase opens a respectful disagreement?',
        exerciseOptions: [
          'That makes zero sense.',
          'I see why that would save time today, though I am concerned it could cause bugs later.',
          'Do not listen to them.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Acknowledging their goal first lowers defensiveness.',
        assessmentQuestion: 'What is the key rule of respectful disagreement?',
        assessmentOptions: [
          'Critique the idea or trade-off, never the person',
          'Speak louder until they agree',
          'Stay silent even when you see a major risk',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Focusing on trade-offs keeps discussions productive.',
      }),
      buildLesson({
        moduleId: 5,
        index: 6,
        title: 'Helping someone who is confused',
        objectives: [
          'Identify the exact step where confusion started.',
          'Encourage the learner so they do not give up.',
        ],
        explanation:
          'When someone says "I am completely lost", do not restart a 20-minute lecture. Ask: "What was the last step that made sense?" Start right from there.',
        incorrectExample: 'How can you be lost? It is easy.',
        correctExample: 'That is completely fine—let us rewind to the last step that felt clear and build forward from there.',
        workplaceSituation:
          'A student feels overwhelmed halfway through an exercise.',
        exercisePrompt: 'What is the best question to help someone who feels lost?',
        exerciseOptions: [
          'Why didn\'t you pay attention?',
          'Which part felt clear so far, and where did it start feeling confusing?',
          'Just copy my screen.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Locating the exact break point saves time and reduces stress.',
        assessmentQuestion: 'Why is "Let us find the last clear step" effective?',
        assessmentOptions: [
          'It pinpoints the gap without shaming the learner',
          'It skips the whole topic',
          'It tests memory only',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Pinpointing the gap makes helping fast and encouraging.',
      }),
      buildLesson({
        moduleId: 5,
        index: 7,
        title: 'Managing group discussions',
        objectives: [
          'Invite quieter participants into the conversation.',
          'Keep discussions focused on the agenda and time.',
        ],
        explanation:
          'In group calls, one or two voices can dominate. Gently invite others ("Priya, what is your perspective on this?") and summarize decisions before moving on.',
        incorrectExample: 'Letting two people argue for 20 minutes while others stay silent.',
        correctExample: 'Thank you both for those points. Let us hear from anyone who has not spoken yet, then decide our next step.',
        workplaceSituation:
          'Leading a 30-minute project planning meeting.',
        exercisePrompt: 'How can you include a quiet teammate respectfully?',
        exerciseOptions: [
          'Put them on the spot harshly',
          'Invite them warmly: "Alex, would you like to add anything from the frontend side?"',
          'Ignore them',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'A specific, warm invitation makes it easy to contribute.',
        assessmentQuestion: 'What keeps a group discussion on track?',
        assessmentOptions: [
          'Periodic summaries and clear time checks',
          'Talking over others',
          'Having no agenda',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Summaries keep everyone aligned and respectful of time.',
      }),
    ],
  },
  {
    id: 6,
    code: 'Module 6',
    title: 'Workplace and Manager Communication',
    description:
      'Write clear emails and Teams messages, report problems early, and handle manager feedback.',
    lessons: [
      buildLesson({
        moduleId: 6,
        index: 1,
        title: 'Professional Teams messages',
        objectives: [
          'Avoid sending "Hi" alone and waiting; include your question in one clear message.',
          'Use formatting (bullet points) for multi-part updates.',
        ],
        explanation:
          'Sending just "Hi" and waiting interrupts someone twice. Combine your greeting and clear request in one polite message so they can respond in one go.',
        incorrectExample: 'Hi [waits 15 minutes for reply]',
        correctExample: 'Hi Riya, hope you are doing well. Could you confirm if the 3:00 PM review room is booked? Thank you!',
        workplaceSituation:
          'Messaging a colleague on Microsoft Teams.',
        exercisePrompt: 'Why is combining greeting + question better on Teams?',
        exerciseOptions: [
          'It saves time and respects the other person\'s focus',
          'It looks rude',
          'It forces an instant call',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Complete messages let colleagues reply asynchronously without back-and-forth.',
        assessmentQuestion: 'Which Teams message is best?',
        assessmentOptions: [
          'Hey',
          'Hey, quick question: is the weekly report due at 4 PM or 5 PM today?',
          'Call me now.',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'It is polite, direct, and easy to answer in seconds.',
      }),
      buildLesson({
        moduleId: 6,
        index: 2,
        title: 'Professional email writing',
        objectives: [
          'Write clear subject lines that summarize the email topic.',
          'Structure emails with Greeting -> Purpose -> Details/Action -> Closing.',
        ],
        explanation:
          'Busy managers scan emails quickly. A clear subject line ("Action Needed: Feedback on Module 1 Draft by Friday"), short paragraphs, and a bolded or bulleted action item make your email effortless to read.',
        incorrectExample: 'Subject: Update | Body: Please see attached and do it fast thanks.',
        correctExample: 'Subject: Review Request – Stage 2 Schema Draft\n\nHi Manager,\nI have attached the schema draft for Stage 2. Could you please share any feedback by Thursday at 3:00 PM?\n\nBest regards,\nAlex',
        workplaceSituation:
          'Sending a deliverable to your manager for approval.',
        exercisePrompt: 'Which email subject line is clearest?',
        exerciseOptions: [
          'Urgent',
          'Weekly Progress Report – Week 2 Summary',
          'Hello',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Specific subject lines help recipients prioritize and search later.',
        assessmentQuestion: 'What should appear near the top of a workplace email?',
        assessmentOptions: [
          'Your main purpose or request',
          'A long story before the point',
          'No greeting',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Putting the purpose first respects the reader\'s time.',
      }),
      buildLesson({
        moduleId: 6,
        index: 3,
        title: 'Giving work updates',
        objectives: [
          'Share concise updates covering Done, In Progress, and Blockers.',
          'State realistic completion times.',
        ],
        explanation:
          'Managers value predictability. A three-part update—what is finished, what is underway, and any risks—gives complete visibility in 30 seconds.',
        incorrectExample: 'I am working on it.',
        correctExample: 'Completed: Login validation. In progress: Dashboard layout (expected by 4:00 PM). Blocker: None.',
        workplaceSituation:
          'Posting your afternoon update to your manager.',
        exercisePrompt: 'What makes a work update truly helpful?',
        exerciseOptions: [
          'Saying "Almost done" every day',
          'Naming completed items, current work, and realistic ETAs',
          'Listing every keystroke',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Specificity + ETA helps managers plan reliably.',
        assessmentQuestion: 'Which detail should always accompany "In progress"?',
        assessmentOptions: [
          'An expected completion time (ETA)',
          'An excuse',
          'Nothing else',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'An ETA removes uncertainty.',
      }),
      buildLesson({
        moduleId: 6,
        index: 4,
        title: 'Reporting problems',
        objectives: [
          'Report blockers early rather than waiting until the deadline passes.',
          'Pair every problem with what you checked and a proposed option.',
        ],
        explanation:
          'Surprises at deadlines hurt trust. When you spot a problem early, share: (1) What happened, (2) Impact on timeline, (3) Options to resolve it.',
        incorrectExample: 'I didn\'t finish because the API was broken.',
        correctExample: 'The transcription API returned a timeout during testing. This may delay the demo by 2 hours. I have a text-fallback ready—should I proceed with that while investigating?',
        workplaceSituation:
          'Discovering a technical issue hours before a review.',
        exercisePrompt: 'When should you report a blocker to your manager?',
        exerciseOptions: [
          'After the deadline has passed',
          'As soon as you confirm it affects your timeline',
          'Never',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Early reporting gives the team time to adapt.',
      }),
      buildLesson({
        moduleId: 6,
        index: 5,
        title: 'Asking for clarification',
        objectives: [
          'Confirm ambiguous requirements before investing hours in the wrong direction.',
          'Offer two clear interpretations so your manager can pick quickly.',
        ],
        explanation:
          'Instead of guessing—or asking "What do you mean?"—show you thought it through: "Would you prefer Option A (a 1-page summary) or Option B (detailed tables)?"',
        incorrectExample: 'Your instructions were unclear.',
        correctExample: 'To make sure I format this correctly, would you prefer a brief 1-page summary or a full breakdown table?',
        workplaceSituation:
          'Receiving a short, ambiguous task from a busy manager.',
        exercisePrompt: 'Which clarification request is easiest for a manager to answer?',
        exerciseOptions: [
          'I don\'t get this.',
          'Should I include last week\'s metrics too, or focus only on this week?',
          'Explain everything again.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Specific A-or-B questions take seconds to answer.',
        assessmentQuestion: 'Why is offering two options helpful when asking for clarification?',
        assessmentOptions: [
          'It shows initiative and makes replying fast',
          'It forces the manager to do your work',
          'It hides confusion',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Structured questions demonstrate ownership.',
      }),
      buildLesson({
        moduleId: 6,
        index: 6,
        title: 'Communicating with managers',
        objectives: [
          'Respect a manager\'s time with concise, solution-oriented messages.',
          'Be transparent about progress and risks.',
        ],
        explanation:
          'Managers juggle many priorities. Lead with the headline ("We are on track for Friday" or "We need a decision on X"), then provide brief supporting facts.',
        incorrectExample: 'Writing a 400-word story before stating what decision you need.',
        correctExample: 'Decision needed by 2:00 PM: Should we deploy Stage 2 with email verification enabled for all testers?',
        workplaceSituation:
          'Requesting sign-off from a busy team lead.',
        exercisePrompt: 'What does "bottom-line up front" mean?',
        exerciseOptions: [
          'Putting your main point or request in the first sentence',
          'Hiding the main point at the end',
          'Skipping details completely',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Putting the key point first respects busy schedules.',
        assessmentQuestion: 'Which quality do managers value most in communication?',
        assessmentOptions: [
          'Honesty, clarity, and early notice of risks',
          'Long, vague updates',
          'Hiding mistakes',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Clarity and early transparency build strong manager trust.',
      }),
      buildLesson({
        moduleId: 6,
        index: 7,
        title: 'Receiving negative feedback',
        objectives: [
          'Listen without interrupting or making immediate excuses.',
          'Ask a clarifying question and commit to a concrete improvement.',
        ],
        explanation:
          'Critical feedback can sting, especially when you worked hard. Pause, breathe, thank the person for the feedback, ask what good looks like, and confirm your next step.',
        incorrectExample: 'That is not fair! Everyone else did the same thing!',
        correctExample: 'Thank you for pointing that out. Could you share an example of how I can make the explanation clearer next time?',
        workplaceSituation:
          'Your manager says your recent presentation felt rushed.',
        exercisePrompt: 'What is the best immediate response to negative feedback?',
        exerciseOptions: [
          'Argue immediately',
          'Listen calmly, thank them, and ask how to improve',
          'Stop speaking for the rest of the meeting',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Calm curiosity turns criticism into growth.',
        assessmentQuestion: 'Why should you avoid defending yourself immediately?',
        assessmentOptions: [
          'Defensiveness blocks listening and escalates tension',
          'You should never explain anything',
          'Managers never have context',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Listening first lets you understand the real gap.',
      }),
      buildLesson({
        moduleId: 6,
        index: 8,
        title: 'Professional meetings',
        objectives: [
          'Prepare one or two clear points before joining a meeting.',
          'Take brief notes on decisions and action items.',
        ],
        explanation:
          'Good meeting habits include joining on time, muting when not speaking on calls, staying concise when it is your turn, and confirming action items at the end.',
        incorrectExample: 'Joining late without context and talking off-topic.',
        correctExample: 'Joining on time with your status note ready, and posting action items in chat afterward.',
        workplaceSituation:
          'Participating in a weekly team review call.',
        exercisePrompt: 'What is a helpful habit right after a meeting ends?',
        exerciseOptions: [
          'Forgetting what was decided',
          'Posting a 3-line summary of decisions and owners',
          'Scheduling another meeting immediately',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Written action items prevent forgotten commitments.',
        assessmentQuestion: 'How long should your status turn usually take in a team standup?',
        assessmentOptions: ['30–60 seconds', '15 minutes', '5 seconds'],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Brief, structured updates keep standups energizing.',
      }),
    ],
  },
  {
    id: 7,
    code: 'Module 7',
    title: 'Conflict Management and Emotional Intelligence',
    description:
      'Respond thoughtfully under pressure, apologise professionally, and resolve misunderstandings.',
    lessons: [
      buildLesson({
        moduleId: 7,
        index: 1,
        title: 'Managing frustration',
        objectives: [
          'Recognize physical and mental signs of rising frustration.',
          'Pause before typing or speaking when frustrated.',
        ],
        explanation:
          'Messages typed in anger almost always create bigger problems later. If you feel frustrated, write a draft in a private note or step away for two minutes before replying.',
        incorrectExample: 'Sending an angry Teams reply within 5 seconds.',
        correctExample: 'Taking a 2-minute pause, removing emotional words, and sending a calm, solution-focused reply.',
        workplaceSituation:
          'A teammate misses a handoff for the second time this week.',
        exercisePrompt: 'What should you do when you feel angry while reading an email?',
        exerciseOptions: [
          'Reply immediately while emotions are high',
          'Pause, draft calmly, and re-read before sending',
          'Forward it to everyone to complain',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'A short pause prevents regrettable wording.',
        assessmentQuestion: 'Why is a 2-minute pause effective before replying?',
        assessmentOptions: [
          'It shifts you from emotional reaction to thoughtful response',
          'It ignores the problem',
          'It delays work forever',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Self-regulation protects relationships and professionalism.',
      }),
      buildLesson({
        moduleId: 7,
        index: 2,
        title: 'Responding instead of reacting',
        objectives: [
          'Distinguish between an impulsive reaction and a chosen response.',
          'Focus on the shared goal when tension rises.',
        ],
        explanation:
          'A reaction is automatic and defensive; a response is deliberate and aligned with your values. Ask yourself: "What outcome do I want from this conversation?" before speaking.',
        incorrectExample: '"Well, you didn\'t tell me either!"',
        correctExample: '"I see how that caused confusion. Let us agree on how we will share updates going forward."',
        workplaceSituation:
          'Someone blames you unfairly in a group chat.',
        exercisePrompt: 'Which statement is a thoughtful response rather than a reaction?',
        exerciseOptions: [
          'Stop blaming me!',
          'I want to make sure this is resolved—can we review the timeline together?',
          'Whatever, do it yourself.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Redirecting to facts and resolution de-escalates tension.',
        assessmentQuestion: 'What question helps you choose a response instead of a reaction?',
        assessmentOptions: [
          '"How can I win this argument?"',
          '"What constructive outcome do I want here?"',
          '"Who can I blame?"',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'Outcome focus keeps communication mature and effective.',
      }),
      buildLesson({
        moduleId: 7,
        index: 3,
        title: 'Handling misunderstandings',
        objectives: [
          'Assume good intent first before assuming disrespect.',
          'Switch from text to a quick call when tone is being misread.',
        ],
        explanation:
          'Text messages lack facial expressions and voice tone, making misunderstandings common. If a chat thread gets tense, suggest a 5-minute call to align calmly.',
        incorrectExample: 'Arguing back and forth in 20 chat messages.',
        correctExample: '"I think we might be reading this differently over text—do you have 5 minutes for a quick call to align?"',
        workplaceSituation:
          'A colleague misinterprets your short message as rude.',
        exercisePrompt: 'When is a quick call better than continuing a text thread?',
        exerciseOptions: [
          'When tone is being misunderstood or emotions are rising',
          'Never—always keep arguing in chat',
          'Only for casual greetings',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Voice or video restores warmth and clears up tone fast.',
        assessmentQuestion: 'Why do misunderstandings happen often in chat?',
        assessmentOptions: [
          'Text lacks tone of voice and body language',
          'People cannot read',
          'Chat is always rude',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Missing tone cues make neutral text easy to misread.',
      }),
      buildLesson({
        moduleId: 7,
        index: 4,
        title: 'Apologising professionally',
        objectives: [
          'Take clear responsibility without "if" or "but" excuses.',
          'State what you are doing to fix the issue and prevent it next time.',
        ],
        explanation:
          'A real professional apology has three parts: (1) Acknowledge the mistake clearly ("I apologize for missing the 2:00 PM deadline"), (2) Own the impact without blaming others, (3) State your fix ("I am sending the completed file now and setting a morning reminder going forward").',
        incorrectExample: 'Sorry if you were upset, but nobody reminded me.',
        correctExample: 'I apologize for the delay in sending the report. I am sharing the completed version now and will set an earlier checkpoint so this does not happen again.',
        workplaceSituation:
          'You missed an agreed deadline or sent incorrect numbers.',
        exercisePrompt: 'Which apology takes genuine professional ownership?',
        exerciseOptions: [
          'Sorry, but I was super busy.',
          'I apologize for the error in yesterday\'s summary. I have corrected it and attached the updated file.',
          'My bad, chill.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Clear apology + fix builds respect.',
        assessmentQuestion: 'Which word often weakens an apology?',
        assessmentOptions: ['"But"', '"Updated"', '"Attached"'],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          '"Sorry, but..." usually shifts blame away from ownership.',
      }),
      buildLesson({
        moduleId: 7,
        index: 5,
        title: 'Managing disagreements',
        objectives: [
          'Separate people from positions and look for shared interests.',
          'Propose small experiments when two approaches compete.',
        ],
        explanation:
          'When two people disagree, both usually want the project to succeed. Identify the shared goal, list pros and cons of each option fairly, and suggest a small test if needed.',
        incorrectExample: 'My way or nothing.',
        correctExample: 'We both want the onboarding flow to be simple. Let us list the pros and cons of both layouts and pick the clearest one.',
        workplaceSituation:
          'Two teammates disagree on how to structure a lesson page.',
        exercisePrompt: 'How do you move a stuck disagreement forward?',
        exerciseOptions: [
          'Find the shared goal and compare options objectively',
          'Repeat your opinion louder',
          'Avoid talking to the teammate',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Shared goals turn opponents into collaborators.',
        assessmentQuestion: 'What is a practical way to resolve a technical disagreement?',
        assessmentOptions: [
          'Compare trade-offs against user needs or run a small test',
          'Vote based on volume',
          'Ignore the issue',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Evidence and user needs settle debates fairly.',
      }),
      buildLesson({
        moduleId: 7,
        index: 6,
        title: 'Maintaining respect during difficult conversations',
        objectives: [
          'Keep your voice steady and avoid personal labels.',
          'Use "I" statements to describe impact calmly.',
        ],
        explanation:
          'Difficult conversations—like addressing missed work or setting boundaries—require both honesty and dignity. Describe the observable facts and their impact rather than attacking character.',
        incorrectExample: 'You are unreliable and lazy.',
        correctExample: 'When updates arrive after 5:00 PM, it leaves little time to review before the client call. Could we aim for 3:00 PM?',
        workplaceSituation:
          'Addressing a recurring late handoff with a colleague.',
        exercisePrompt: 'Which statement addresses a difficult issue respectfully?',
        exerciseOptions: [
          'You never care about deadlines.',
          'When the draft arrives late, I cannot complete my review on time. Can we set a 2:00 PM check-in?',
          'Stop being irresponsible.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Fact + impact + solution keeps dignity intact.',
        assessmentQuestion: 'What should you avoid in every difficult conversation?',
        assessmentOptions: [
          'Personal insults and character labels',
          'Clear boundaries',
          'Specific examples',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Personal labels destroy trust and shut down dialogue.',
      }),
      buildLesson({
        moduleId: 7,
        index: 7,
        title: "Understanding another person's perspective",
        objectives: [
          'Ask curious questions to see constraints from the other side.',
          'Validate feelings without needing to agree with every point.',
        ],
        explanation:
          'Empathy in the workplace means understanding what pressures, deadlines, or confusion the other person is facing. Saying "I can see why that tight deadline felt stressful" opens the door to teamwork.',
        incorrectExample: 'That is not my problem.',
        correctExample: 'I understand you are juggling three deadlines today. Let us see which part of this task I can take off your plate.',
        workplaceSituation:
          'A colleague snaps briefly because they are overloaded.',
        exercisePrompt: 'What does empathy look like in a busy workplace?',
        exerciseOptions: [
          'Recognizing the other person\'s constraints and offering constructive support',
          'Ignoring all deadlines',
          'Taking everything personally',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Perspective-taking reduces conflict and strengthens teams.',
        assessmentQuestion: 'Does validating someone\'s perspective mean you must agree with everything?',
        assessmentOptions: [
          'No—it simply shows you understand how they see the situation',
          'Yes, always',
          'Only if you are the manager',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Understanding is the foundation for fair problem-solving.',
      }),
    ],
  },
  {
    id: 8,
    code: 'Module 8',
    title: 'Advanced Communication Assessment',
    description:
      'Demonstrate mastery across speaking, writing, teaching, role-play, and conflict management.',
    lessons: [
      buildLesson({
        moduleId: 8,
        index: 1,
        title: 'Professional speaking',
        objectives: [
          'Deliver a structured 60-second spoken explanation with steady pace and pauses.',
          'Eliminate impatient or unclear phrasing.',
        ],
        explanation:
          'Combine clarity, calm pacing, and structured opening/closing in a real workplace speaking task.',
        incorrectExample: 'Speaking rapidly without structure or summary.',
        correctExample: 'Opening with the goal, explaining 3 clear steps with pauses, and closing with next steps.',
        workplaceSituation:
          'Presenting a short project status update to leadership.',
        exercisePrompt: 'Which structure works best for a 60-second spoken update?',
        exerciseOptions: [
          'Headline -> 2–3 Key Facts -> Next Step',
          'Unplanned rambling',
          'Reading raw logs aloud',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Headline -> Facts -> Next Step is crisp and executive-ready.',
        assessmentQuestion: 'What signals confident spoken delivery?',
        assessmentOptions: [
          'Steady pace, clear pauses, and respectful wording',
          'Speaking as fast as possible',
          'Using filler words continuously',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Pace and pauses demonstrate composure.',
      }),
      buildLesson({
        moduleId: 8,
        index: 2,
        title: 'Written communication',
        objectives: [
          'Write error-free, respectful workplace emails and Teams messages.',
          'State clear requests and deadlines.',
        ],
        explanation:
          'Apply grammar accuracy, precise vocabulary, and polite structure to realistic written prompts.',
        incorrectExample: 'Check doc asap, wrong numbers again.',
        correctExample: 'Hi Team, I updated the Q3 numbers in the shared document. Could you please review section 2 by 4:00 PM today? Thank you!',
        workplaceSituation:
          'Coordinating a cross-team review via email and Teams.',
        exercisePrompt: 'Which written message is clearest and most professional?',
        exerciseOptions: [
          'Fix it now.',
          'Hi Maya, could you update slide 4 with today\'s figures before 3:00 PM? Thanks!',
          'Slide 4.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Includes greeting, exact action, and deadline.',
        assessmentQuestion: 'What should you always check before sending an important email?',
        assessmentOptions: [
          'Clarity, tone, grammar, and exact action/deadline',
          'Nothing—send immediately',
          'Add extra jargon',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'A 15-second review catches tone and clarity issues.',
      }),
      buildLesson({
        moduleId: 8,
        index: 3,
        title: 'Teaching demonstration',
        objectives: [
          'Explain a technical concept clearly to a beginner using an analogy and step-by-step check.',
        ],
        explanation:
          'Bring together Module 4 skills: plain-language purpose, 3-step breakdown, concrete example, and an open check-in question.',
        incorrectExample: 'Reading documentation word-for-word without examples.',
        correctExample: 'Using a simple analogy, showing one concrete example, and asking a gentle check-in question.',
        workplaceSituation:
          'Teaching a new teammate how authentication protects user data.',
        exercisePrompt: 'What makes a teaching demo effective for beginners?',
        exerciseOptions: [
          'Simple analogy + concrete example + check-in question',
          'Heavy jargon only',
          'Skipping questions',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Analogy, example, and check-in ensure real comprehension.',
        assessmentQuestion: 'How do you know your teaching demo succeeded?',
        assessmentOptions: [
          'The learner can explain or apply the core step themselves',
          'You spoke for 30 minutes without stopping',
          'Nobody asked any questions',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Learner application is the true test of teaching.',
      }),
      buildLesson({
        moduleId: 8,
        index: 4,
        title: 'Workplace role-play',
        objectives: [
          'Navigate multi-turn workplace conversations with calm professionalism.',
        ],
        explanation:
          'Apply active listening, clear phrasing, and collaborative problem-solving across realistic scenarios.',
        incorrectExample: 'Reacting defensively when a stakeholder raises a concern.',
        correctExample: 'Listening, acknowledging their concern, and proposing a realistic next step.',
        workplaceSituation:
          'Handling a scope change request from a project manager.',
        exercisePrompt: 'What is the strongest first move in a tense role-play?',
        exerciseOptions: [
          'Acknowledge the other person\'s concern calmly',
          'Interrupt immediately',
          'Refuse to listen',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Acknowledgement opens constructive dialogue.',
        assessmentQuestion: 'Which six qualities define strong workplace role-play?',
        assessmentOptions: [
          'Respect, clarity, grammar, professional wording, listening, and problem-solving',
          'Speed, volume, and winning arguments',
          'Silence only',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'All six criteria work together in real workplace conversations.',
      }),
      buildLesson({
        moduleId: 8,
        index: 5,
        title: 'Conflict management',
        objectives: [
          'De-escalate misunderstandings and deliver sincere professional apologies.',
        ],
        explanation:
          'Demonstrate emotional intelligence by responding instead of reacting, owning mistakes, and finding shared solutions.',
        incorrectExample: 'Blaming teammates when a delay occurs.',
        correctExample: 'Owning the status transparently, apologizing if needed, and proposing a recovery plan.',
        workplaceSituation:
          'Resolving a misunderstanding between two team members.',
        exercisePrompt: 'Which approach resolves conflict sustainably?',
        exerciseOptions: [
          'Listening to both sides and focusing on shared solutions',
          'Picking a favorite side immediately',
          'Avoiding the topic forever',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Fair listening + shared solutions restore teamwork.',
        assessmentQuestion: 'What is the hallmark of emotional intelligence during conflict?',
        assessmentOptions: [
          'Staying calm, listening, and focusing on resolution',
          'Winning at all costs',
          'Sending sarcastic replies',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Composure and empathy resolve conflict respectfully.',
      }),
      buildLesson({
        moduleId: 8,
        index: 6,
        title: 'Listening and comprehension',
        objectives: [
          'Extract key requirements and action items accurately from spoken or written briefs.',
        ],
        explanation:
          'Strong communicators listen carefully to capture exact constraints, deadlines, and unspoken concerns.',
        incorrectExample: 'Missing half the requirements because you stopped listening early.',
        correctExample: 'Noting key constraints and repeating back the main action items to confirm.',
        workplaceSituation:
          'Receiving multi-part instructions from a manager.',
        exercisePrompt: 'How do you verify you captured all requirements accurately?',
        exerciseOptions: [
          'Briefly restate the key items and deadline',
          'Guess later',
          'Ask someone else next week',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Confirming requirements prevents rework.',
        assessmentQuestion: 'Active comprehension means:',
        assessmentOptions: [
          'Understanding both the explicit request and the context behind it',
          'Hearing words without checking meaning',
          'Interrupting early',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Full comprehension connects details to purpose.',
      }),
      buildLesson({
        moduleId: 8,
        index: 7,
        title: 'Final communication assessment',
        objectives: [
          'Demonstrate readiness across grammar, tone, teaching, workplace messaging, and conflict resolution.',
        ],
        explanation:
          'This capstone brings together every skill from Modules 1–7. Review your weak areas, practise with the AI Coach, and complete the final rubric check.',
        incorrectExample: 'Rushing through answers without reviewing tone and clarity.',
        correctExample: 'Applying the full cycle: Learn -> Understand -> Practise -> AI Feedback -> Correct -> Retest -> Improve.',
        workplaceSituation:
          'Full-day professional communication readiness review.',
        exercisePrompt: 'Which mindset supports lifelong communication growth?',
        exerciseOptions: [
          'Seeking feedback, practising regularly, and refining clarity',
          'Assuming communication cannot be improved',
          'Avoiding difficult conversations',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Deliberate practice and feedback build lasting confidence.',
        assessmentQuestion: 'What is the core learning cycle of MentorAI Academy?',
        assessmentOptions: [
          'Learn -> Understand -> Practise -> Get AI Feedback -> Correct -> Retest -> Improve',
          'Read once -> Never practise',
          'Memorize scripts without understanding',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Every stage of the cycle turns knowledge into real workplace skill.',
      }),
    ],
  },
]

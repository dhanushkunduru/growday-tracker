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

export const MODULES_PART_1 = [
  {
    id: 1,
    code: 'Module 1',
    title: 'English Communication Fundamentals',
    description:
      'Build clear, grammatically accurate sentences for everyday workplace communication.',
    lessons: [
      buildLesson({
        moduleId: 1,
        index: 1,
        title: 'Sentence formation',
        objectives: [
          'Form complete English sentences with a clear subject and action.',
          'Avoid fragmented thoughts in workplace chats and emails.',
        ],
        explanation:
          'A complete sentence expresses one clear thought. It needs someone or something performing an action (the subject) and what they do or are (the verb). Short, complete sentences are much easier for colleagues and students to understand than rushed fragments.',
        incorrectExample: 'Sent the file. Please check.',
        correctExample: 'I have sent the project file. Please review it when you have a moment.',
        workplaceSituation:
          'You finish a task and message your team lead on Microsoft Teams. Writing a complete sentence shows professionalism and removes guesswork.',
        exercisePrompt: 'Which sentence is complete and clear for a workplace message?',
        exerciseOptions: [
          'Meeting at 3 PM. Join fast.',
          'Our team meeting starts at 3:00 PM. Please join a few minutes early.',
          'Finished task now.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'The second option includes a clear subject ("Our team meeting"), verb ("starts"), and polite action.',
        assessmentQuestion: 'What two core parts does every complete English sentence require?',
        assessmentOptions: [
          'An adjective and an exclamation mark',
          'A subject and a verb expressing a complete thought',
          'At least fifteen words',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'Every complete sentence needs a subject and a verb that form a full thought.',
      }),
      buildLesson({
        moduleId: 1,
        index: 2,
        title: 'Subject, verb, and sentence structure',
        objectives: [
          'Match singular and plural subjects with the correct verb form.',
          'Keep Subject-Verb-Object order natural and easy to read.',
        ],
        explanation:
          'In English, standard sentences follow Subject + Verb + Object order (e.g., "The student asked a question"). When the subject is singular (he, she, the report), the present-tense verb usually ends in -s ("The report explains"). When plural (they, the reports), drop the -s ("The reports explain").',
        incorrectExample: 'The team members has completed the report.',
        correctExample: 'The team members have completed the report.',
        workplaceSituation:
          'Writing a status summary for your manager where multiple team members contributed.',
        exercisePrompt: 'Choose the sentence with correct subject-verb agreement:',
        exerciseOptions: [
          'Each of the students understand the topic.',
          'Each of the students understands the topic.',
          'The students understands the topic.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          '"Each" is singular, so it pairs with the singular verb "understands".',
        assessmentQuestion: 'Select the grammatically accurate update:',
        assessmentOptions: [
          'The list of tasks are ready for review.',
          'The list of tasks is ready for review.',
          'The list of tasks were ready for review tomorrow.',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'The main subject is "list" (singular), so "is" is correct.',
      }),
      buildLesson({
        moduleId: 1,
        index: 3,
        title: 'Basic and advanced grammar',
        objectives: [
          'Use past, present, and future tenses accurately when giving updates.',
          'Use conditional phrasing ("If...", "Would you...") for polite requests.',
        ],
        explanation:
          'Tenses tell the listener when something happened. Use past tense for completed work ("I tested the page"), present continuous for ongoing work ("I am testing the page"), and future tense for planned work ("I will test the page tomorrow").',
        incorrectExample: 'Yesterday I am sending the email to the client.',
        correctExample: 'Yesterday I sent the email to the client.',
        workplaceSituation:
          'Explaining in a morning standup what you finished yesterday versus what you are doing today.',
        exercisePrompt: 'Which sentence correctly describes a completed action from yesterday?',
        exerciseOptions: [
          'I have finish the lesson plan yesterday.',
          'I finished the lesson plan yesterday.',
          'I finishing the lesson plan yesterday.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'With a specific past time like "yesterday", use simple past tense ("finished").',
        assessmentQuestion: 'Which sentence best expresses a polite conditional request?',
        assessmentOptions: [
          'Send me the notes now.',
          'Could you please share the notes when you are free?',
          'You will give me the notes.',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          '"Could you please..." uses modal phrasing to sound respectful and clear.',
      }),
      buildLesson({
        moduleId: 1,
        index: 4,
        title: 'Vocabulary development',
        objectives: [
          'Replace vague words ("thing", "stuff", "issue") with precise workplace terms.',
          'Build professional alternatives for everyday verbs.',
        ],
        explanation:
          'Precise vocabulary saves time and reduces misunderstandings. Instead of saying "There is a thing with the file", say "The spreadsheet is missing Tuesday\'s figures." Clear nouns and verbs help others act quickly.',
        incorrectExample: 'Can you fix that stuff in the doc before the call?',
        correctExample: 'Could you update the timeline table in the document before our 2:00 PM call?',
        workplaceSituation:
          'Asking a colleague to revise a shared presentation before a client or manager review.',
        exercisePrompt: 'Which phrase is most precise for a workplace message?',
        exerciseOptions: [
          'Let us talk about the stuff later.',
          'Let us review the onboarding checklist at 4:00 PM.',
          'Do the thing we discussed.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          '"Review the onboarding checklist at 4:00 PM" names the exact item and time.',
        assessmentQuestion: 'What is the best replacement for "got" in "I got your feedback"?',
        assessmentOptions: [
          'I received your feedback',
          'I took your feedback away',
          'I grabbed your feedback',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          '"Received" is clear, neutral, and standard in professional communication.',
      }),
      buildLesson({
        moduleId: 1,
        index: 5,
        title: 'Common English mistakes',
        objectives: [
          'Avoid common workplace errors such as "revert back", "prepone", and double negatives.',
          'Use prepositions ("in", "on", "at") accurately for dates and times.',
        ],
        explanation:
          'Small habits like saying "revert back" (redundant, since revert already means return) or mixing up "in/on/at" can distract listeners. Use "at" for exact times ("at 3:00 PM"), "on" for days/dates ("on Monday"), and "in" for months or longer periods ("in March").',
        incorrectExample: 'Please revert back to me on 4 PM in Monday.',
        correctExample: 'Please reply to me by 4:00 PM on Monday.',
        workplaceSituation:
          'Scheduling a follow-up session with a student or colleague.',
        exercisePrompt: 'Choose the sentence with correct prepositions:',
        exerciseOptions: [
          'Our workshop begins on 10:30 AM in Friday.',
          'Our workshop begins at 10:30 AM on Friday.',
          'Our workshop begins in 10:30 AM at Friday.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Use "at" for clock times and "on" for days of the week.',
        assessmentQuestion: 'Which phrase is cleaner than "Please do the needful"?',
        assessmentOptions: [
          'Please take the necessary action.',
          'Do it fast.',
          'Revert back needful.',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          '"Please take the necessary action" (or naming the exact action) is clear globally.',
      }),
      buildLesson({
        moduleId: 1,
        index: 6,
        title: 'Constructing complete sentences',
        objectives: [
          'Connect related ideas cleanly using linking words ("because", "however", "therefore").',
          'Break run-on sentences into two readable statements.',
        ],
        explanation:
          'Run-on sentences pack too many ideas without punctuation. Use linking words or a period to separate ideas so the reader can follow your logic effortlessly.',
        incorrectExample: 'I checked the code it had an error so I fixed it now it works.',
        correctExample: 'I checked the code and found a small error. I have fixed it, and it now works properly.',
        workplaceSituation:
          'Writing a bug resolution note for your manager or team.',
        exercisePrompt: 'How can you best improve: "The session ran late we skipped the quiz"?',
        exerciseOptions: [
          'The session ran late, so we moved the quiz to tomorrow.',
          'The session ran late skipped quiz.',
          'Session late quiz skipped.',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Adding ", so" and a clear action makes the cause and result easy to follow.',
        assessmentQuestion: 'Which linking word introduces a contrast?',
        assessmentOptions: ['Therefore', 'However', 'Because'],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          '"However" signals contrast between two ideas.',
      }),
      buildLesson({
        moduleId: 1,
        index: 7,
        title: 'Everyday workplace English',
        objectives: [
          'Use natural, polite phrases for greetings, acknowledgements, and handoffs.',
          'Close conversations clearly without sounding abrupt.',
        ],
        explanation:
          'Everyday workplace English relies on warm, concise phrases: "Good morning, I hope your day is going well", "Thank you for the update", and "Please let me know if anything is unclear."',
        incorrectExample: 'Ok noted.',
        correctExample: 'Thank you for sharing this update. I have noted the changes and will follow up by 5:00 PM.',
        workplaceSituation:
          'Acknowledging instructions from a manager in a group channel.',
        exercisePrompt: 'Which reply sounds most professional and helpful?',
        exerciseOptions: [
          'Seen.',
          'Thanks for letting me know. I will review this before 3:00 PM.',
          'Why did you send this now?',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'It acknowledges receipt and states a clear next step.',
        assessmentQuestion: 'What makes an everyday workplace reply effective?',
        assessmentOptions: [
          'Using slang and abbreviations',
          'Acknowledging the message and stating your next step',
          'Sending a single-word reply without context',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'Acknowledgement + next step builds trust and clarity.',
      }),
    ],
  },
  {
    id: 2,
    code: 'Module 2',
    title: 'How to Speak Professionally',
    description:
      'Learn polite vs. direct phrasing, opening and closing conversations, and giving clear instructions.',
    lessons: [
      buildLesson({
        moduleId: 2,
        index: 1,
        title: 'Polite versus direct communication',
        objectives: [
          'Distinguish between healthy directness and unintended bluntness.',
          'Keep direct messages respectful by adding brief context.',
        ],
        explanation:
          'Being direct is not automatically rude—clear communication is valuable at work. However, bare commands ("Fix this") can feel harsh. Adding brief context or a polite opener ("Could you update section 2 before 4:00 PM so we can submit?") keeps your message direct and respectful.',
        incorrectExample: 'Your summary is wrong. Redo it.',
        correctExample: 'Section 2 needs updated figures before we submit. Could you revise that part by 4:00 PM?',
        workplaceSituation:
          'Requesting a correction from a teammate when a deadline is close.',
        exercisePrompt: 'Which version is both direct and respectful?',
        exerciseOptions: [
          'You always forget this detail.',
          'Please add the client name to slide 3 so the deck is ready for review.',
          'Maybe if you want, whenever, fix slide 3?',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'It states the exact action and reason without blaming or sounding vague.',
        assessmentQuestion: 'When does directness become a problem at work?',
        assessmentOptions: [
          'When it states a clear deadline',
          'When it sounds blaming, dismissive, or lacks basic courtesy',
          'When it uses short sentences',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'Clear directness is helpful; blame or dismissive wording creates friction.',
      }),
      buildLesson({
        moduleId: 2,
        index: 2,
        title: 'How to start conversations',
        objectives: [
          'Open conversations with a calm greeting and clear purpose.',
          'Check if the other person has a moment before diving into details.',
        ],
        explanation:
          'Starting abruptly with a problem can put people on edge. A brief greeting plus a purpose statement ("Hi Sam, do you have two minutes to discuss the lab schedule?") sets a cooperative tone.',
        incorrectExample: 'Hey, the schedule is messed up again.',
        correctExample: 'Hi Sam, do you have two minutes? I noticed a conflict in tomorrow\'s lab schedule and want to align on a fix.',
        workplaceSituation:
          'Walking up to a colleague\'s desk or starting a quick call.',
        exercisePrompt: 'Choose the best conversation opener:',
        exerciseOptions: [
          'Listen to me right now.',
          'Hi Maya, are you free for a quick question about the assignment?',
          'Why is nobody answering?',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Checking availability and stating the topic shows respect for the other person\'s focus.',
        assessmentQuestion: 'What are the two best parts of a professional opener?',
        assessmentOptions: [
          'A greeting and a clear topic/purpose',
          'A complaint and a demand',
          'No greeting to save time',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Greeting + purpose creates a calm, focused start.',
      }),
      buildLesson({
        moduleId: 2,
        index: 3,
        title: 'How to end conversations',
        objectives: [
          'Summarize agreed next steps before ending a discussion.',
          'Close warmly and professionally.',
        ],
        explanation:
          'A strong ending prevents confusion later. Confirm who is doing what and by when, then thank the person for their time.',
        incorrectExample: 'Okay bye.',
        correctExample: 'Thank you for clarifying that. I will update the document and share it by 3:00 PM.',
        workplaceSituation:
          'Wrapping up a 1-on-1 check-in with your manager.',
        exercisePrompt: 'Which closing confirms alignment?',
        exerciseOptions: [
          'Got it, talk later.',
          'Thanks for your time. To confirm, I will send the draft tomorrow morning.',
          'That is all.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Restating the next step ensures both people share the same expectation.',
        assessmentQuestion: 'Why should you summarize next steps at the end of a call?',
        assessmentOptions: [
          'To make the call longer',
          'To confirm both people agree on actions and timelines',
          'To avoid writing emails',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'Summarizing prevents misunderstandings about responsibilities.',
      }),
      buildLesson({
        moduleId: 2,
        index: 4,
        title: 'How to request help',
        objectives: [
          'Explain what you already tried before asking for help.',
          'Ask a specific question so others can assist quickly.',
        ],
        explanation:
          'Saying "It is not working, help me" forces the other person to guess what happened. Instead, share what you tried, what happened, and what specific guidance you need.',
        incorrectExample: 'This code is broken. Fix it for me.',
        correctExample: 'I tested the login form and received a 401 error after checking the URL. Could you help me review the token header?',
        workplaceSituation:
          'Asking a senior developer or mentor for assistance.',
        exercisePrompt: 'Which help request is easiest for a mentor to answer?',
        exerciseOptions: [
          'Nothing works.',
          'I followed steps 1–3, and step 4 gives a timeout error. Could you check if my port setting is right?',
          'Can you just do this task?',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Sharing context and a specific question respects the helper\'s time.',
        assessmentQuestion: 'What should you include when asking a colleague for help?',
        assessmentOptions: [
          'Only "Please help ASAP"',
          'What you tried, the specific issue, and what you need',
          'Complaints about the tool',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'Context + specific question leads to faster, friendlier help.',
      }),
      buildLesson({
        moduleId: 2,
        index: 5,
        title: 'How to give instructions',
        objectives: [
          'Break instructions into numbered, actionable steps.',
          'Verify that the listener understands the sequence.',
        ],
        explanation:
          'Long paragraphs hide key actions. Use numbered steps starting with clear action verbs ("1. Open...", "2. Select...", "3. Save...") and invite questions at the end.',
        incorrectExample: 'Just go into settings and change the thing after you log in and then save it somewhere.',
        correctExample: '1. Sign in to your account. 2. Open Settings. 3. Update your display name and click Save Profile.',
        workplaceSituation:
          'Guiding a new student or teammate through a setup process.',
        exercisePrompt: 'What makes instructions easiest to follow?',
        exerciseOptions: [
          'Numbered steps with one action per step',
          'A single 10-line paragraph',
          'Technical jargon without explanation',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Numbered steps reduce cognitive load and prevent skipped actions.',
        assessmentQuestion: 'Which opening word works best for a step-by-step instruction?',
        assessmentOptions: ['Maybe', 'An action verb like "Open" or "Click"', 'Somehow'],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'Action verbs make each step concrete and unambiguous.',
      }),
      buildLesson({
        moduleId: 2,
        index: 6,
        title: 'How to ask questions respectfully',
        objectives: [
          'Ask clarifying questions without sounding accusatory.',
          'Use "I" statements ("Could you help me understand...") instead of "Why did you...".',
        ],
        explanation:
          'Questions starting with "Why did you..." often sound like an interrogation. Rephrasing with curiosity ("Could you walk me through the reasoning behind this choice?") invites an open, constructive answer.',
        incorrectExample: 'Why did you write this report like that?',
        correctExample: 'Could you help me understand the reasoning behind this section so I can align my part?',
        workplaceSituation:
          'Asking a colleague or manager about a decision you do not understand yet.',
        exercisePrompt: 'Choose the most respectful clarifying question:',
        exerciseOptions: [
          'Why would anyone do it this way?',
          'Could you clarify what format you prefer for tomorrow\'s summary?',
          'This makes no sense.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Asking for clarification neutrally keeps the conversation collaborative.',
        assessmentQuestion: 'Why is "Could you clarify..." better than "Why didn\'t you..."?',
        assessmentOptions: [
          'It avoids putting the other person on the defensive',
          'It hides your real question',
          'It is longer',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Neutral curiosity invites helpful answers rather than defensiveness.',
      }),
      buildLesson({
        moduleId: 2,
        index: 7,
        title: 'How to explain something step by step',
        objectives: [
          'Structure explanations using Goal -> Steps -> Check.',
          'Avoid jumping ahead before the listener grasps the first step.',
        ],
        explanation:
          'Great explainers start with the big picture ("First, let us see what this feature does"), walk through 2–3 logical steps, and pause to check understanding.',
        incorrectExample: 'You just configure the middleware, set CORS, and deploy.',
        correctExample: 'First, our backend checks if the user is signed in. Next, it verifies their token. Let me know if that first part makes sense before we look at deployment.',
        workplaceSituation:
          'Explaining a workflow to a beginner teammate.',
        exercisePrompt: 'What is the ideal order for a clear explanation?',
        exerciseOptions: [
          'Jargon -> Details -> End abruptly',
          'Goal -> Clear Steps -> Check Understanding',
          'Random facts -> Apology',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Goal -> Steps -> Check keeps beginners oriented.',
        assessmentQuestion: 'When explaining step by step, what should you do after a complex step?',
        assessmentOptions: [
          'Speak faster to finish sooner',
          'Pause briefly and check if the listener has questions',
          'Repeat the exact same jargon louder',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'Pausing to check understanding catches confusion early.',
      }),
    ],
  },
  {
    id: 3,
    code: 'Module 3',
    title: 'Tone, Clarity and Confidence',
    description:
      'Speak calmly at an appropriate pace while avoiding impatient or aggressive expressions.',
    lessons: [
      buildLesson({
        moduleId: 3,
        index: 1,
        title: 'Speaking calmly',
        objectives: [
          'Keep your tone steady even when a situation is urgent or frustrating.',
          'Separate the problem from the person.',
        ],
        explanation:
          'Calm speaking signals reliability and leadership. When something goes wrong, lowering your speed slightly and focusing on the solution helps everyone think clearly.',
        incorrectExample: 'Everything is breaking and nobody is listening!',
        correctExample: 'We have an urgent issue with the login page. Let us check the error log together and decide the first fix.',
        workplaceSituation:
          'Addressing a sudden issue right before a team demo.',
        exercisePrompt: 'Which response keeps a team calm under pressure?',
        exerciseOptions: [
          'This is a disaster!',
          'Here is what happened, and here are the two steps we can take right now.',
          'Whose fault is this?',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Focusing on facts and immediate steps reduces panic.',
        assessmentQuestion: 'What does speaking calmly communicate in a tense moment?',
        assessmentOptions: [
          'That you do not care',
          'Composure, clarity, and problem-solving focus',
          'Weakness',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'Calmness builds trust and helps others focus on solutions.',
      }),
      buildLesson({
        moduleId: 3,
        index: 2,
        title: 'Speaking at an appropriate pace',
        objectives: [
          'Recognize when rushing makes explanations hard to follow.',
          'Aim for a steady conversational pace (around 120–150 words per minute).',
        ],
        explanation:
          'When people feel nervous or impatient, they speed up. Listeners need time to process new words, especially technical terms. Slowing down slightly on key points makes you sound more confident, not less.',
        incorrectExample: 'Rushing through five instructions in ten seconds without pausing.',
        correctExample: 'Delivering one instruction clearly, pausing for one second, and then moving to the next.',
        workplaceSituation:
          'Walking a student through a new concept during a live call.',
        exercisePrompt: 'Why does slowing down slightly on key terms help listeners?',
        exerciseOptions: [
          'It gives listeners time to process new information',
          'It makes you sound uncertain',
          'It fills silence with filler words',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'A steady pace improves comprehension and retention.',
        assessmentQuestion: 'What should you do when you notice yourself speaking too fast?',
        assessmentOptions: [
          'Keep rushing to finish',
          'Take a brief breath at the end of a sentence and slow down',
          'Speak more quietly',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'A natural pause resets your pace cleanly.',
      }),
      buildLesson({
        moduleId: 3,
        index: 3,
        title: 'Pauses and clarity',
        objectives: [
          'Use short pauses instead of filler words ("um", "like", "actually").',
          'Pause between distinct ideas so listeners know when a point ends.',
        ],
        explanation:
          'A one-second silent pause feels long to the speaker, but to the listener it sounds thoughtful and clear. Replacing "um" with a silent pause instantly sharpens your clarity.',
        incorrectExample: 'So, um, basically we like need to, uh, update the form.',
        correctExample: 'We need to update the registration form. [pause] First, let us check the email field.',
        workplaceSituation:
          'Giving a 2-minute update in a team meeting.',
        exercisePrompt: 'What is the best replacement for filler words like "um" or "uh"?',
        exerciseOptions: [
          'Speaking louder',
          'A brief silent pause',
          'Adding "basically" to every sentence',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Silent pauses give both speaker and listener a clear mental break.',
        assessmentQuestion: 'How do strategic pauses affect your speaking?',
        assessmentOptions: [
          'They make explanations clearer and more confident',
          'They make you look unprepared',
          'They confuse listeners',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Deliberate pauses signal confidence and structure.',
      }),
      buildLesson({
        moduleId: 3,
        index: 4,
        title: 'Pronunciation practice',
        objectives: [
          'Articulate word endings clearly so key words are not swallowed.',
          'Focus on clarity and intelligibility rather than chasing a specific accent.',
        ],
        explanation:
          'Professional communication does not require losing your natural accent. What matters is clear articulation—especially pronouncing word endings (-ed, -s, -t) and stressing the right syllable in key workplace words.',
        incorrectExample: 'Mumbling technical terms quickly at the end of sentences.',
        correctExample: 'Articulating each syllable of key terms ("au-then-ti-ca-tion", "sched-ule") at a steady volume.',
        workplaceSituation:
          'Explaining technical terms on a remote video call.',
        exercisePrompt: 'What is the main goal of pronunciation practice?',
        exerciseOptions: [
          'Imitating one specific accent',
          'Clear, easy-to-understand articulation',
          'Speaking as fast as possible',
        ],
        assessmentAnswerIndex: 1,
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Intelligibility and clarity are what matter in global workplaces.',
        assessmentQuestion: 'Which habit most improves clarity on video calls?',
        assessmentOptions: [
          'Dropping word endings',
          'Articulating key terms and maintaining steady volume',
          'Whispering',
        ],
        assessmentExplanation:
          'Clear articulation prevents misheard words over microphones.',
      }),
      buildLesson({
        moduleId: 3,
        index: 5,
        title: 'Avoiding impatient wording',
        objectives: [
          'Spot phrases that signal irritation ("I already said", "Obviously", "Just").',
          'Replace impatient phrasing with neutral, helpful wording.',
        ],
        explanation:
          'Words like "obviously", "clearly", "just", or "as I already told you" can make the other person feel belittled. Removing those trigger words keeps the exact same message while preserving respect.',
        incorrectExample: 'Obviously you just need to click Save. I already told you that.',
        correctExample: 'To save your changes, click the Save button at the bottom of the form.',
        workplaceSituation:
          'Helping a colleague who missed a step you explained earlier.',
        exercisePrompt: 'Which sentence removes impatient wording while keeping the instruction clear?',
        exerciseOptions: [
          'It is obvious—just refresh the page.',
          'Please refresh the page, and the updated status should appear.',
          'Why haven\'t you refreshed it yet?',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Dropping "obvious" and "just" makes the guidance calm and welcoming.',
        assessmentQuestion: 'Which word often makes simple instructions sound dismissive?',
        assessmentOptions: ['Please', 'Obviously', 'Next'],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          '"Obviously" implies the listener should have known better.',
      }),
      buildLesson({
        moduleId: 3,
        index: 6,
        title: 'Communicating confidently',
        objectives: [
          'Avoid over-apologizing when sharing normal updates or questions.',
          'State ideas clearly using grounded, polite language.',
        ],
        explanation:
          'Confidence is quiet clarity—not loudness. Instead of "Sorry to bother you, I might be wrong, maybe we could...", say "Hi Jordan, I have a suggestion for the layout. May I share it?"',
        incorrectExample: 'Sorry, sorry to waste your time, this is probably a silly idea...',
        correctExample: 'I would like to share a suggestion that could save the team 15 minutes each day.',
        workplaceSituation:
          'Proposing an improvement during a team meeting.',
        exercisePrompt: 'Which phrasing sounds confident and respectful?',
        exerciseOptions: [
          'I am probably wrong, so ignore me, but...',
          'Based on our test results, I recommend we update the validation message.',
          'Do what I say because I know best.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Citing evidence ("Based on our test results") + clear recommendation is confident and respectful.',
        assessmentQuestion: 'What is the difference between confidence and arrogance?',
        assessmentOptions: [
          'Confidence shares ideas clearly while respecting others; arrogance dismisses others',
          'There is no difference',
          'Confidence means never asking questions',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Confident communicators stay open to feedback and respect others.',
      }),
      buildLesson({
        moduleId: 3,
        index: 7,
        title: 'Avoiding aggressive or arrogant expressions',
        objectives: [
          'Recognize all-or-nothing language ("always", "never", "ridiculous").',
          'Use collaborative phrasing ("Let us look at...", "From my perspective...").',
        ],
        explanation:
          'Aggressive expressions attack people or exaggerate ("You never test anything"). Collaborative phrasing focuses on facts and shared goals ("I noticed two edge cases we can test together").',
        incorrectExample: 'Your idea makes no sense and will never work.',
        correctExample: 'I see a potential risk with scaling this approach. Could we test how it handles 100 users?',
        workplaceSituation:
          'Reviewing a teammate\'s proposal that has a technical flaw.',
        exercisePrompt: 'Which sentence addresses a flaw without sounding arrogant?',
        exerciseOptions: [
          'That is a terrible design.',
          'One concern I have is load time on mobile. How might we simplify it?',
          'Anyone can see this is broken.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Naming the specific concern and inviting discussion keeps respect intact.',
        assessmentQuestion: 'Which phrase helps avoid sounding aggressive during disagreement?',
        assessmentOptions: [
          '"You always..."',
          '"One concern I noticed is..."',
          '"That is ridiculous."',
        ],
        assessmentAnswerIndex: 1,
        assessmentExplanation:
          'Specific, observation-based phrasing keeps dialogue constructive.',
      }),
    ],
  },
  {
    id: 4,
    code: 'Module 4',
    title: 'Explaining and Teaching Skills',
    description:
      'Break complex technical concepts into simple steps, analogies, and patient demonstrations.',
    lessons: [
      buildLesson({
        moduleId: 4,
        index: 1,
        title: 'Explaining difficult topics simply',
        objectives: [
          'Start with plain language before introducing technical vocabulary.',
          'Focus on what the learner needs to know right now.',
        ],
        explanation:
          'Experts often forget what it felt like to be a beginner. Start with the everyday purpose ("An API is like a waiter taking your order to the kitchen and bringing back your food") before naming technical details.',
        incorrectExample: 'JWT uses HMAC-SHA256 asymmetric claims in HTTP bearer headers.',
        correctExample: 'When you sign in, the server gives your browser a small digital pass. Each time you open a page, your browser shows that pass so the server knows it is you.',
        workplaceSituation:
          'Explaining authentication to a non-technical teammate or beginner student.',
        exercisePrompt: 'What is the best first step when explaining a complex topic?',
        exerciseOptions: [
          'List every edge case immediately',
          'Give a plain-language summary of its purpose',
          'Use acronyms without defining them',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Purpose first gives the learner a mental anchor.',
        assessmentQuestion: 'Why should you limit jargon at the start of an explanation?',
        assessmentOptions: [
          'Beginners learn faster when new terms are attached to familiar ideas',
          'Technical terms are never useful',
          'To avoid answering questions',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Connecting new ideas to familiar ones reduces overwhelm.',
      }),
      buildLesson({
        moduleId: 4,
        index: 2,
        title: 'Breaking concepts into steps',
        objectives: [
          'Chunk a large topic into 3–4 digestible parts.',
          'Teach one step completely before introducing the next.',
        ],
        explanation:
          'Human working memory can only hold a few new pieces at once. Group a process into clear stages—for example: Step 1 (Input), Step 2 (Validation), Step 3 (Save)—so learners see the path.',
        incorrectExample: 'Explaining database setup, API routes, CSS, and deployment all in one breath.',
        correctExample: 'Let us break this into three parts: first we design the form, second we validate the inputs, and third we save the data.',
        workplaceSituation:
          'Onboarding a junior developer or mentoring a student.',
        exercisePrompt: 'How many main chunks work best in a single explanation?',
        exerciseOptions: ['10–12 chunks', '3–4 clear chunks', '1 giant paragraph'],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          '3–4 chunks are easy to remember and verify.',
        assessmentQuestion: 'What should you do before moving from Step 1 to Step 2?',
        assessmentOptions: [
          'Confirm Step 1 is clear',
          'Assume they understood',
          'Skip to Step 4',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Confirming Step 1 prevents confusion from compounding.',
      }),
      buildLesson({
        moduleId: 4,
        index: 3,
        title: 'Using examples and analogies',
        objectives: [
          'Pair abstract rules with concrete examples.',
          'Choose simple analogies from everyday life.',
        ],
        explanation:
          'Abstract explanations fade quickly; concrete examples stick. Whenever you state a rule ("Always validate user input"), immediately follow it with a real example ("For instance, checking that an email includes @").',
        incorrectExample: 'You must always implement proper input sanitization.',
        correctExample: 'Always validate user input before saving it—for example, checking that a password is at least 8 characters and both password fields match.',
        workplaceSituation:
          'Teaching best practices during a code review or workshop.',
        exercisePrompt: 'Which explanation is easiest for a beginner to apply?',
        exerciseOptions: [
          'Use proper error handling.',
          'Show a helpful message when something fails—for example, "Invalid password" instead of a blank screen.',
          'Handle exceptions.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'A concrete example shows exactly what "good" looks like.',
        assessmentQuestion: 'When is an analogy most helpful?',
        assessmentOptions: [
          'When connecting an unfamiliar technical concept to an everyday experience',
          'When it is more complicated than the topic itself',
          'Instead of ever showing the real example',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Simple analogies bridge unfamiliar concepts to familiar life.',
      }),
      buildLesson({
        moduleId: 4,
        index: 4,
        title: 'Checking understanding',
        objectives: [
          'Ask open check-in questions instead of "Got it?"',
          'Create a safe space for learners to say what is still unclear.',
        ],
        explanation:
          'Asking "Do you understand?" often gets a polite "Yes" even when someone is lost. Instead, ask "Which part would you like me to clarify?" or "How would you explain this first step in your own words?"',
        incorrectExample: 'Got it? Okay, moving on.',
        correctExample: 'Which part of this step feels clearest, and is there anything we should walk through one more time?',
        workplaceSituation:
          'Mentoring a student who may hesitate to admit confusion.',
        exercisePrompt: 'Which question best checks real understanding?',
        exerciseOptions: [
          'You understand, right?',
          'What would you expect to happen if we leave this field blank?',
          'Is this easy?',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Asking a prediction question reveals true understanding gently.',
        assessmentQuestion: 'Why does "You understand, right?" often fail?',
        assessmentOptions: [
          'Listeners may feel pressured to say yes even if confused',
          'It is too polite',
          'It takes too long to ask',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Leading yes/no questions discourage honest follow-ups.',
      }),
      buildLesson({
        moduleId: 4,
        index: 5,
        title: 'Handling repeated questions patiently',
        objectives: [
          'Respond calmly when asked the same question multiple times.',
          'Adjust your explanation method instead of repeating the exact same words.',
        ],
        explanation:
          'When someone asks the same question again, it usually means our first explanation did not click for them yet—not that they are ignoring us. Stay patient, try a different angle or example, and verify which exact word or step caused the block.',
        incorrectExample: 'I already explained this twice. Why aren\'t you listening?',
        correctExample: 'No problem at all—let me explain it a different way with a quick example so it clicks.',
        workplaceSituation:
          'A student asks the same question for the third time during a lab session.',
        exercisePrompt: 'What should you change when a learner repeats a question?',
        exerciseOptions: [
          'Your volume—say the exact same words louder',
          'Your approach—try a simpler example or ask where they got stuck',
          'Your patience—tell them to figure it out alone',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'Changing the example or checking the exact sticking point solves the confusion.',
        assessmentQuestion: 'What is the best mindset when a student repeats a question?',
        assessmentOptions: [
          'See it as a signal to try a clearer example or smaller step',
          'Assume they are wasting your time',
          'Refuse to answer again',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Patiently adapting your explanation is a core teaching skill.',
      }),
      buildLesson({
        moduleId: 4,
        index: 6,
        title: 'Explaining technical concepts to beginners',
        objectives: [
          'Translate technical architecture into user-facing outcomes.',
          'Avoid overwhelming beginners with internal implementation details too early.',
        ],
        explanation:
          'Beginners care first about what something does and why it matters. Explain the visible behavior first, then peel back one layer at a time as their curiosity grows.',
        incorrectExample: 'React uses a virtual DOM reconciliation fiber tree.',
        correctExample: 'React updates only the part of the screen that changed, which keeps the page fast and smooth.',
        workplaceSituation:
          'Explaining your project stack to a beginner teammate or stakeholder.',
        exercisePrompt: 'Which explanation is best for a beginner?',
        exerciseOptions: [
          'Row Level Security enforces PostgreSQL predicates on JWT sub claims.',
          'Row Level Security makes sure each signed-in learner can only view their own private records.',
          'RLS is a DB policy.',
        ],
        exerciseAnswerIndex: 1,
        exerciseExplanation:
          'It clearly explains the real-world benefit in plain English.',
        assessmentQuestion: 'What should come first when explaining tech to a beginner?',
        assessmentOptions: [
          'What it does and why it matters',
          'Every configuration flag',
          'Historical trivia',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Purpose and outcome make technical ideas meaningful.',
      }),
      buildLesson({
        moduleId: 4,
        index: 7,
        title: 'Giving demonstrations',
        objectives: [
          'Narrate what you are clicking and why during a live demo.',
          'Keep your pace steady so viewers can follow your cursor and screen.',
        ],
        explanation:
          'During a screen-share demo, viewers cannot read your mind. Announce what you are about to do ("Next, I will click Create Account to test validation"), perform the action slowly, and point out the result.',
        incorrectExample: 'Clicking rapidly across five tabs in silence.',
        correctExample: 'First, I will enter a mismatched password to show our validation alert. Now let us enter matching passwords and click Create Account.',
        workplaceSituation:
          'Demonstrating a newly built feature to your manager or students.',
        exercisePrompt: 'What makes a live demonstration easy to follow?',
        exerciseOptions: [
          'Narrating each action before clicking and pausing on the result',
          'Scrolling as fast as possible',
          'Hiding errors instead of explaining them',
        ],
        exerciseAnswerIndex: 0,
        exerciseExplanation:
          'Narrating before clicking helps viewers track your screen effortlessly.',
        assessmentQuestion: 'Why should you pause briefly after showing a result in a demo?',
        assessmentOptions: [
          'So viewers can read the screen and absorb what happened',
          'To test your microphone',
          'There is no reason to pause',
        ],
        assessmentAnswerIndex: 0,
        assessmentExplanation:
          'Visual changes take a moment for viewers to process.',
      }),
    ],
  },
]

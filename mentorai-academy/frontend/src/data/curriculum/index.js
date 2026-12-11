import { MODULES_PART_1 } from './modulesPart1'
import { MODULES_PART_2 } from './modulesPart2'

export const FULL_CURRICULUM = [...MODULES_PART_1, ...MODULES_PART_2]

export const WEEKLY_LEARNING_PLAN = [
  {
    day: 'Day 1',
    focus: 'Sentence Structure & Clarity',
    difficulty: 'Foundation',
    targetMinutes: 150,
    recommendedModule: 'Module 1',
  },
  {
    day: 'Day 2',
    focus: 'Polite Openings, Requests & Closings',
    difficulty: 'Foundation',
    targetMinutes: 150,
    recommendedModule: 'Module 2',
  },
  {
    day: 'Day 3',
    focus: 'Calm Tone, Pacing & Pauses',
    difficulty: 'Intermediate',
    targetMinutes: 150,
    recommendedModule: 'Module 3',
  },
  {
    day: 'Day 4',
    focus: 'Step-by-Step Teaching & Analogies',
    difficulty: 'Intermediate',
    targetMinutes: 150,
    recommendedModule: 'Module 4',
  },
  {
    day: 'Day 5',
    focus: 'Active Listening & Constructive Feedback',
    difficulty: 'Intermediate+',
    targetMinutes: 150,
    recommendedModule: 'Module 5',
  },
  {
    day: 'Day 6',
    focus: 'Manager Updates, Emails & Difficult Feedback',
    difficulty: 'Advanced',
    targetMinutes: 150,
    recommendedModule: 'Module 6',
  },
  {
    day: 'Day 7',
    focus: 'Conflict Resolution & Integrated Assessment',
    difficulty: 'Mastery',
    targetMinutes: 150,
    recommendedModule: 'Modules 7 & 8',
  },
]

export function findLessonById(lessonId) {
  for (const mod of FULL_CURRICULUM) {
    const found = mod.lessons.find((lesson) => lesson.id === lessonId)
    if (found) {
      return { module: mod, lesson: found }
    }
  }
  return null
}

export function getTotalLessonCount() {
  return FULL_CURRICULUM.reduce((sum, mod) => sum + mod.lessons.length, 0)
}

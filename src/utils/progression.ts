import { Achievement } from '../types'

export interface ProgressStats {
  completedBooks: number
  quizCount: number
  perfectQuizzes: number
  completedStories: number
  points: number
  streak: number
  minutesRead: number
}

/** Maps each seed achievement id to the stat that drives its progress. */
const STAT_FOR_ACHIEVEMENT: Record<string, (stats: ProgressStats) => number> = {
  'achievement-1': (s) => s.completedBooks, // First Steps: first reading session
  'achievement-2': (s) => s.quizCount, // Quiz Master: complete 10 quizzes
  'achievement-3': (s) => s.completedStories, // Story Explorer: finish 5 stories
  'achievement-4': (s) => s.points, // Point Collector: earn 5000 points
}

export interface AchievementUpdate {
  updated: Achievement[]
  newlyCompleted: Achievement[]
}

/**
 * Pure function: recompute achievement progress from live stats.
 * Completed achievements never regress or re-complete.
 */
export function computeAchievements(
  achievements: Achievement[],
  stats: ProgressStats
): AchievementUpdate {
  const newlyCompleted: Achievement[] = []

  const updated = achievements.map((achievement) => {
    if (achievement.completed) {
      return achievement
    }

    const statSelector = STAT_FOR_ACHIEVEMENT[achievement.id]
    if (!statSelector) {
      return achievement
    }

    const progress = Math.min(statSelector(stats), achievement.target)
    const completed = progress >= achievement.target
    const next = { ...achievement, progress, completed }

    if (completed) {
      newlyCompleted.push(next)
    }
    return next
  })

  return { updated, newlyCompleted }
}

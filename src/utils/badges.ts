import { BookProgress, QuizResult, StoryProgress, User } from '../types'
import contentService from '../services/ContentService'

interface BadgeInputs {
  user: User
  bookProgress: BookProgress[]
  quizResults: QuizResult[]
  storyProgress: StoryProgress[]
}

/** Derive which badges are unlocked from the current app state. */
export function getUnlockedBadgeIds({
  user,
  bookProgress,
  quizResults,
  storyProgress,
}: BadgeInputs): Set<string> {
  const completedBooks = bookProgress.filter((p) => p.completed)
  const genresRead = new Set(
    bookProgress
      .filter((p) => p.progress > 0)
      .map((p) => contentService.getBookById(p.bookId)?.genre)
      .filter(Boolean)
  )
  const acedQuizzes = quizResults.filter((r) => r.totalQuestions > 0 && r.score / r.totalQuestions >= 0.8)
  const storiesWithChoices = storyProgress.filter((p) => p.choices.length > 0)
  const readBefore8am = bookProgress.some((p) => {
    const hour = new Date(p.lastRead).getHours()
    return !Number.isNaN(hour) && hour < 8
  })

  const unlocked = new Set<string>()
  const rules: Record<string, boolean> = {
    'badge-1': quizResults.length >= 1,
    'badge-2': completedBooks.length >= 5,
    'badge-3': user.streak >= 7,
    'badge-4': user.points >= 1000,
    'badge-5': storiesWithChoices.length >= 3,
    'badge-6': user.streak >= 30,
    'badge-7': acedQuizzes.length >= 10,
    'badge-8': completedBooks.length >= 20,
    'badge-9': user.minutesRead >= 60,
    'badge-10': quizResults.some((r) => r.totalQuestions > 0 && r.score === r.totalQuestions),
    'badge-11': readBefore8am,
    'badge-12': genresRead.size >= 5,
  }

  for (const [id, met] of Object.entries(rules)) {
    if (met) unlocked.add(id)
  }
  return unlocked
}

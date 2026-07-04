import { createContext } from 'react'
import { User, BookProgress, QuizResult, StoryProgress, Achievement } from '../types'

export interface AppContextType {
  user: User
  bookProgress: BookProgress[]
  quizResults: QuizResult[]
  storyProgress: StoryProgress[]
  achievements: Achievement[]
  updateUser: (updates: Partial<User>) => void
  addPoints: (points: number) => void
  updateBookProgress: (bookId: string, progress: number) => void
  addQuizResult: (result: QuizResult) => void
  updateStoryProgress: (storyId: string, sceneId: string, choice?: string) => void
  unlockAchievement: (achievementId: string) => void
  resetApp: () => void
}

export const AppContext = createContext<AppContextType | undefined>(undefined)

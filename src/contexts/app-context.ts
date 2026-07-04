import { createContext } from 'react'
import { User, BookProgress, QuizResult, StoryProgress, Achievement } from '../types'

export interface AppContextType {
  user: User
  bookProgress: BookProgress[]
  quizResults: QuizResult[]
  storyProgress: StoryProgress[]
  achievements: Achievement[]
  purchasedItems: string[]
  /** True once saved state has been loaded from storage */
  isReady: boolean
  updateUser: (updates: Partial<User>) => void
  addPoints: (points: number) => void
  addMinutesRead: (minutes: number) => void
  updateBookProgress: (bookId: string, progress: number) => void
  addQuizResult: (result: QuizResult) => void
  updateStoryProgress: (storyId: string, sceneId: string, choice?: string) => void
  completeStory: (storyId: string, points: number) => void
  purchaseItem: (itemId: string, price: number) => boolean
  resetApp: () => void
}

export const AppContext = createContext<AppContextType | undefined>(undefined)

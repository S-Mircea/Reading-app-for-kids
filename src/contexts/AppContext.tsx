import { useState, useEffect, ReactNode } from 'react'
import { AppState, User, BookProgress, QuizResult, StoryProgress, Achievement } from '../types'
import { StorageService } from '../services/StorageService'
import contentService from '../services/ContentService'
import { AppContext } from './app-context'

const storageService = new StorageService()

// Load default user from content service
const defaultUser: User = contentService.getDefaultUser() as User

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(defaultUser)
  const [bookProgress, setBookProgress] = useState<BookProgress[]>([])
  const [quizResults, setQuizResults] = useState<QuizResult[]>([])
  const [storyProgress, setStoryProgress] = useState<StoryProgress[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [purchasedItems, setPurchasedItems] = useState<string[]>([])

  // Load data from localStorage on mount
  useEffect(() => {
    const loadData = async () => {
      const savedState = await storageService.loadAppState()
      if (savedState) {
        setUser(savedState.user || defaultUser)
        setBookProgress(savedState.bookProgress || [])
        setQuizResults(savedState.quizResults || [])
        setStoryProgress(savedState.storyProgress || [])
        setAchievements(savedState.achievements || contentService.getAllAchievements())
        setPurchasedItems(savedState.purchasedItems || [])
      } else {
        // Initialize with achievements from content service on first load
        setAchievements(contentService.getAllAchievements())
      }
    }
    loadData()
  }, [])

  // Save data to localStorage whenever state changes
  useEffect(() => {
    const state: AppState = {
      user,
      bookProgress,
      quizResults,
      storyProgress,
      achievements,
      purchasedItems,
    }
    storageService.saveAppState(state)
  }, [user, bookProgress, quizResults, storyProgress, achievements, purchasedItems])

  const updateUser = (updates: Partial<User>) => {
    setUser((prev) => ({ ...prev, ...updates }))
  }

  const addPoints = (points: number) => {
    setUser((prev) => {
      const newPoints = prev.points + points
      const newLevel = Math.floor(newPoints / 1000) + 1
      return {
        ...prev,
        points: newPoints,
        level: newLevel,
      }
    })
  }

  const updateBookProgress = (bookId: string, progress: number) => {
    setBookProgress((prev) => {
      const existing = prev.find((p) => p.bookId === bookId)
      if (existing) {
        return prev.map((p) =>
          p.bookId === bookId
            ? {
                ...p,
                progress,
                lastRead: new Date().toISOString(),
                completed: progress >= 100,
              }
            : p
        )
      } else {
        return [
          ...prev,
          {
            bookId,
            progress,
            lastRead: new Date().toISOString(),
            completed: progress >= 100,
          },
        ]
      }
    })

    // Award points for completing a book
    if (progress >= 100) {
      addPoints(100)
    }
  }

  const addQuizResult = (result: QuizResult) => {
    setQuizResults((prev) => [...prev, result])
    addPoints(result.pointsEarned)
  }

  const updateStoryProgress = (storyId: string, sceneId: string, choice?: string) => {
    setStoryProgress((prev) => {
      const existing = prev.find((p) => p.storyId === storyId)
      if (existing) {
        return prev.map((p) =>
          p.storyId === storyId
            ? {
                ...p,
                currentSceneId: sceneId,
                choices: choice ? [...p.choices, choice] : p.choices,
              }
            : p
        )
      } else {
        return [
          ...prev,
          {
            storyId,
            currentSceneId: sceneId,
            choices: choice ? [choice] : [],
            pointsEarned: 0,
          },
        ]
      }
    })
  }

  const unlockAchievement = (achievementId: string) => {
    setAchievements((prev) =>
      prev.map((a) =>
        a.id === achievementId && !a.completed
          ? { ...a, completed: true, progress: a.target }
          : a
      )
    )
  }

  const resetApp = () => {
    setUser(defaultUser)
    setBookProgress([])
    setQuizResults([])
    setStoryProgress([])
    setAchievements([])
    storageService.clearAll()
  }

  return (
    <AppContext.Provider
      value={{
        user,
        bookProgress,
        quizResults,
        storyProgress,
        achievements,
        updateUser,
        addPoints,
        updateBookProgress,
        addQuizResult,
        updateStoryProgress,
        unlockAchievement,
        resetApp,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

import { useState, useEffect, useCallback, useContext, ReactNode } from 'react'
import { AppState, User, BookProgress, QuizResult, StoryProgress, Achievement } from '../types'
import { StorageService } from '../services/StorageService'
import contentService from '../services/ContentService'
import { getLevelForPoints } from '../utils/levels'
import { computeAchievements } from '../utils/progression'
import { fireConfetti } from '../utils/confetti'
import { ToastContext } from '../components/ui/toast-context'
import { AppContext } from './app-context'

const storageService = new StorageService()

const defaultUser: User = contentService.getDefaultUser() as User

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(defaultUser)
  const [bookProgress, setBookProgress] = useState<BookProgress[]>([])
  const [quizResults, setQuizResults] = useState<QuizResult[]>([])
  const [storyProgress, setStoryProgress] = useState<StoryProgress[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [purchasedItems, setPurchasedItems] = useState<string[]>([])
  const [isReady, setIsReady] = useState(false)
  // Toast is optional so the provider also works without a ToastProvider (e.g. in tests)
  const toast = useContext(ToastContext)

  // Load data from localStorage on mount
  useEffect(() => {
    let cancelled = false
    const loadData = async () => {
      const savedState = await storageService.loadAppState()
      if (cancelled) return
      if (savedState) {
        setUser(savedState.user || defaultUser)
        setBookProgress(savedState.bookProgress || [])
        setQuizResults(savedState.quizResults || [])
        setStoryProgress(savedState.storyProgress || [])
        setAchievements(savedState.achievements || contentService.getAllAchievements())
        setPurchasedItems(savedState.purchasedItems || [])
      } else {
        setAchievements(contentService.getAllAchievements())
      }
      setIsReady(true)
    }
    loadData()
    return () => {
      cancelled = true
    }
  }, [])

  // Persist state changes — only after hydration, so saved data is never
  // overwritten with defaults before the initial load completes.
  useEffect(() => {
    if (!isReady) return
    const state: AppState = {
      user,
      bookProgress,
      quizResults,
      storyProgress,
      achievements,
      purchasedItems,
    }
    storageService.saveAppState(state)
  }, [isReady, user, bookProgress, quizResults, storyProgress, achievements, purchasedItems])

  // Recompute achievement progress from live stats; award rewards on unlock
  useEffect(() => {
    if (!isReady || achievements.length === 0) return

    const stats = {
      completedBooks: bookProgress.filter((p) => p.completed).length,
      quizCount: quizResults.length,
      perfectQuizzes: quizResults.filter((r) => r.score === r.totalQuestions).length,
      completedStories: storyProgress.filter((p) => p.completedAt).length,
      points: user.points,
      streak: user.streak,
      minutesRead: user.minutesRead,
    }
    const { updated, newlyCompleted } = computeAchievements(achievements, stats)

    const changed = updated.some(
      (a, i) => a.progress !== achievements[i].progress || a.completed !== achievements[i].completed
    )
    if (!changed) return

    // Deliberate derived-state sync: the `changed` guard above terminates the
    // effect cascade after one settle pass, so this cannot loop.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAchievements(updated)
    if (newlyCompleted.length > 0) {
      const rewardTotal = newlyCompleted.reduce((sum, a) => sum + a.reward, 0)
      setUser((prev) => {
        const newPoints = prev.points + rewardTotal
        return { ...prev, points: newPoints, level: getLevelForPoints(newPoints).level }
      })
      fireConfetti()
      for (const a of newlyCompleted) {
        toast?.showToast(`Achievement unlocked: ${a.title}! +${a.reward} ⭐`, 'achievement')
      }
    }
  }, [isReady, achievements, bookProgress, quizResults, storyProgress, user.points, user.streak, user.minutesRead, toast])

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => ({ ...prev, ...updates }))
  }, [])

  const addPoints = useCallback((points: number) => {
    setUser((prev) => {
      const newPoints = Math.max(0, prev.points + points)
      return {
        ...prev,
        points: newPoints,
        level: getLevelForPoints(newPoints).level,
      }
    })
  }, [])

  const addMinutesRead = useCallback((minutes: number) => {
    setUser((prev) => ({ ...prev, minutesRead: prev.minutesRead + minutes }))
  }, [])

  const updateBookProgress = useCallback(
    (bookId: string, progress: number) => {
      const clamped = Math.max(0, Math.min(100, progress))
      const existing = bookProgress.find((p) => p.bookId === bookId)
      const wasAlreadyCompleted = existing?.completed ?? false

      const entry: BookProgress = {
        bookId,
        progress: clamped,
        lastRead: new Date().toISOString(),
        completed: wasAlreadyCompleted || clamped >= 100,
      }
      setBookProgress((prev) =>
        prev.some((p) => p.bookId === bookId)
          ? prev.map((p) => (p.bookId === bookId ? entry : p))
          : [...prev, entry]
      )

      // Award completion points only the first time a book is finished
      if (clamped >= 100 && !wasAlreadyCompleted) {
        addPoints(100)
      }
    },
    [bookProgress, addPoints]
  )

  const addQuizResult = useCallback(
    (result: QuizResult) => {
      setQuizResults((prev) => [...prev, result])
      addPoints(result.pointsEarned)
    },
    [addPoints]
  )

  const updateStoryProgress = useCallback(
    (storyId: string, sceneId: string, choice?: string) => {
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
        }
        return [
          ...prev,
          { storyId, currentSceneId: sceneId, choices: choice ? [choice] : [], pointsEarned: 0 },
        ]
      })
    },
    []
  )

  const completeStory = useCallback(
    (storyId: string, points: number) => {
      const existing = storyProgress.find((p) => p.storyId === storyId)
      if (existing?.completedAt) return

      const completedAt = new Date().toISOString()
      setStoryProgress((prev) => {
        const current = prev.find((p) => p.storyId === storyId)
        if (current) {
          return prev.map((p) =>
            p.storyId === storyId
              ? { ...p, completedAt, pointsEarned: p.pointsEarned + points }
              : p
          )
        }
        return [
          ...prev,
          { storyId, currentSceneId: '', choices: [], pointsEarned: points, completedAt },
        ]
      })
      addPoints(points)
    },
    [storyProgress, addPoints]
  )

  const purchaseItem = useCallback(
    (itemId: string, price: number): boolean => {
      if (user.points < price || purchasedItems.includes(itemId)) {
        return false
      }
      setPurchasedItems((prev) => [...prev, itemId])
      addPoints(-price)
      return true
    },
    [user.points, purchasedItems, addPoints]
  )

  const resetApp = useCallback(() => {
    setUser(defaultUser)
    setBookProgress([])
    setQuizResults([])
    setStoryProgress([])
    setAchievements(contentService.getAllAchievements())
    setPurchasedItems([])
    storageService.clearAll()
  }, [])

  return (
    <AppContext.Provider
      value={{
        user,
        bookProgress,
        quizResults,
        storyProgress,
        achievements,
        purchasedItems,
        isReady,
        updateUser,
        addPoints,
        addMinutesRead,
        updateBookProgress,
        addQuizResult,
        updateStoryProgress,
        completeStory,
        purchaseItem,
        resetApp,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

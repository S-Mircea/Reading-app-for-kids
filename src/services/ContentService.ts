import { Book, Quiz, Story, Badge, Achievement } from '../types'
import booksData from '../data/books.json'
import quizzesData from '../data/quizzes.json'
import storiesData from '../data/stories.json'
import badgesData from '../data/badges.json'
import shopData from '../data/shop.json'
import configData from '../data/config.json'
import seedData from '../data/seed-data.json'

export interface ShopItem {
  id: string
  name: string
  description: string
  icon: string
  price: number
  purchased: boolean
}

export interface LeaderboardEntry {
  id: string
  name: string
  avatar: string
  points: number
  rank: number
}

export interface Goal {
  id: string
  title: string
  type: 'books' | 'minutes' | 'quizzes'
  target: number
  current: number
  reward: number
  icon: string
}

export interface AppConfig {
  app: {
    name: string
    version: string
    mascot: {
      name: string
      emoji: string
      greeting: string
    }
  }
  points: {
    readingPerMinute: number
    quizCorrectAnswer: number
    quizCompletion: number
    storyCompletion: number
    dailyGoal: number
    weeklyStreak: number
  }
  levels: Record<string, { title: string; pointsRequired: number }>
  goals: {
    dailyReadingMinutes: number
    weeklyBooks: number
    monthlyQuizzes: number
  }
  ui: {
    welcomeScreenDuration: number
    notificationDuration: number
    animationSpeed: string
    soundEffects: boolean
  }
}

class ContentService {
  private books: Book[] = []
  private quizzes: Quiz[] = []
  private stories: Story[] = []
  private badges: Badge[] = []
  private shopItems: ShopItem[] = []
  private config: AppConfig | null = null
  private leaderboard: LeaderboardEntry[] = []
  private achievements: Achievement[] = []
  private goals: Goal[] = []

  constructor() {
    this.loadContent()
  }

  private loadContent() {
    try {
      this.books = booksData as Book[]
      this.quizzes = quizzesData as Quiz[]
      this.stories = storiesData as Story[]
      this.badges = badgesData as Badge[]
      this.shopItems = shopData as ShopItem[]
      this.config = configData as AppConfig
      this.leaderboard = seedData.leaderboard as LeaderboardEntry[]
      this.achievements = seedData.achievements as Achievement[]
      this.goals = seedData.initialGoals as Goal[]
    } catch (error) {
      console.error('Error loading content:', error)
    }
  }

  // Books
  getAllBooks(): Book[] {
    return this.books
  }

  getBookById(id: string): Book | undefined {
    return this.books.find(book => book.id === id)
  }

  getBooksByGenre(genre: string): Book[] {
    return this.books.filter(book => book.genre === genre)
  }

  getFeaturedBooks(): Book[] {
    return this.books.filter(book => book.featured)
  }

  searchBooks(query: string): Book[] {
    const lowercaseQuery = query.toLowerCase()
    return this.books.filter(book =>
      book.title.toLowerCase().includes(lowercaseQuery) ||
      book.author.toLowerCase().includes(lowercaseQuery) ||
      book.description.toLowerCase().includes(lowercaseQuery)
    )
  }

  // Quizzes
  getAllQuizzes(): Quiz[] {
    return this.quizzes
  }

  getQuizById(id: string): Quiz | undefined {
    return this.quizzes.find(quiz => quiz.id === id)
  }

  getQuizzesByCategory(category: string): Quiz[] {
    return this.quizzes.filter(quiz => quiz.category === category)
  }

  getQuizzesByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): Quiz[] {
    return this.quizzes.filter(quiz => quiz.difficulty === difficulty)
  }

  // Stories
  getAllStories(): Story[] {
    return this.stories
  }

  getStoryById(id: string): Story | undefined {
    return this.stories.find(story => story.id === id)
  }

  getStoriesByCategory(category: string): Story[] {
    return this.stories.filter(story => story.category === category)
  }

  getStoriesByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): Story[] {
    return this.stories.filter(story => story.difficulty === difficulty)
  }

  // Badges
  getAllBadges(): Badge[] {
    return this.badges
  }

  getBadgeById(id: string): Badge | undefined {
    return this.badges.find(badge => badge.id === id)
  }

  getUnlockedBadges(): Badge[] {
    return this.badges.filter(badge => badge.unlocked)
  }

  getLockedBadges(): Badge[] {
    return this.badges.filter(badge => !badge.unlocked)
  }

  // Shop
  getAllShopItems(): ShopItem[] {
    return this.shopItems
  }

  getShopItemById(id: string): ShopItem | undefined {
    return this.shopItems.find(item => item.id === id)
  }

  getPurchasedItems(): ShopItem[] {
    return this.shopItems.filter(item => item.purchased)
  }

  getAvailableItems(): ShopItem[] {
    return this.shopItems.filter(item => !item.purchased)
  }

  // Config
  getConfig(): AppConfig | null {
    return this.config
  }

  getPointsConfig() {
    return this.config?.points
  }

  getLevelConfig() {
    return this.config?.levels
  }

  getMascot() {
    return this.config?.app.mascot
  }

  // Leaderboard
  getLeaderboard(): LeaderboardEntry[] {
    return this.leaderboard.sort((a, b) => b.points - a.points)
  }

  // Achievements
  getAllAchievements(): Achievement[] {
    return this.achievements
  }

  getCompletedAchievements(): Achievement[] {
    return this.achievements.filter(a => a.completed)
  }

  getActiveAchievements(): Achievement[] {
    return this.achievements.filter(a => !a.completed)
  }

  // Goals
  getAllGoals(): Goal[] {
    return this.goals
  }

  getActiveGoals(): Goal[] {
    return this.goals.filter(goal => goal.current < goal.target)
  }

  // Default user
  getDefaultUser() {
    return seedData.defaultUser
  }

  // Utility methods
  getGenres(): string[] {
    const genres = new Set(this.books.map(book => book.genre))
    return Array.from(genres)
  }

  getCategories(): string[] {
    const categories = new Set([
      ...this.quizzes.map(q => q.category),
      ...this.stories.map(s => s.category)
    ])
    return Array.from(categories)
  }

  getTotalContent() {
    return {
      books: this.books.length,
      quizzes: this.quizzes.length,
      stories: this.stories.length,
      badges: this.badges.length,
      shopItems: this.shopItems.length
    }
  }
}

// Export singleton instance
export const contentService = new ContentService()
export default contentService

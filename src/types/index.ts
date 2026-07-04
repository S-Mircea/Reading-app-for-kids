export interface User {
  name: string
  level: number
  points: number
  streak: number
  avatar: string
  badges: Badge[]
  readingGoal: number
  minutesRead: number
}

export interface Book {
  id: string
  title: string
  author: string
  cover: string
  description: string
  ageRange: string
  genre: string
  pages: number
  difficulty: 'easy' | 'medium' | 'hard'
  rating: number
  content?: string
  featured?: boolean
}

export interface BookProgress {
  bookId: string
  progress: number
  /** ISO date string */
  lastRead: string
  completed: boolean
}

export interface Quiz {
  id: string
  title: string
  description: string
  difficulty: 'easy' | 'medium' | 'hard'
  questions: QuizQuestion[]
  points: number
  category: string
}

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
}

export interface QuizResult {
  quizId: string
  score: number
  totalQuestions: number
  /** ISO date string */
  completedAt: string
  pointsEarned: number
}

export interface Story {
  id: string
  title: string
  description: string
  cover: string
  difficulty: 'easy' | 'medium' | 'hard'
  scenes: StoryScene[]
  category: string
}

export interface StoryScene {
  id: string
  text: string
  image?: string
  choices?: StoryChoice[]
  isEnding?: boolean
}

export interface StoryChoice {
  text: string
  nextSceneId: string
  points?: number
}

export interface StoryProgress {
  storyId: string
  currentSceneId: string
  choices: string[]
  pointsEarned: number
  /** ISO date string, set when the story reaches an ending */
  completedAt?: string
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  unlocked: boolean
  /** ISO date string */
  unlockedAt?: string
}

export interface Achievement {
  id: string
  title: string
  description: string
  progress: number
  target: number
  reward: number
  icon: string
  completed: boolean
}

export interface AppState {
  user: User
  bookProgress: BookProgress[]
  quizResults: QuizResult[]
  storyProgress: StoryProgress[]
  achievements: Achievement[]
  /** Shop item ids the user has bought */
  purchasedItems: string[]
}

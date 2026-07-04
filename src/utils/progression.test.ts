import { computeAchievements, ProgressStats } from './progression'
import { Achievement } from '../types'

const baseStats: ProgressStats = {
  completedBooks: 0,
  quizCount: 0,
  perfectQuizzes: 0,
  completedStories: 0,
  points: 0,
  streak: 0,
  minutesRead: 0,
}

function seedAchievements(): Achievement[] {
  return [
    {
      id: 'achievement-1',
      title: 'First Steps',
      description: 'Complete your first reading session',
      progress: 0,
      target: 1,
      reward: 50,
      icon: '🌟',
      completed: false,
    },
    {
      id: 'achievement-2',
      title: 'Quiz Master',
      description: 'Complete 10 quizzes',
      progress: 0,
      target: 10,
      reward: 200,
      icon: '🎓',
      completed: false,
    },
    {
      id: 'achievement-3',
      title: 'Story Explorer',
      description: 'Finish 5 interactive stories',
      progress: 0,
      target: 5,
      reward: 150,
      icon: '✨',
      completed: false,
    },
    {
      id: 'achievement-4',
      title: 'Point Collector',
      description: 'Earn 5000 total points',
      progress: 0,
      target: 5000,
      reward: 500,
      icon: '💰',
      completed: false,
    },
  ]
}

describe('computeAchievements', () => {
  it('updates progress from stats without completing', () => {
    const { updated, newlyCompleted } = computeAchievements(seedAchievements(), {
      ...baseStats,
      quizCount: 3,
      points: 1200,
    })
    expect(newlyCompleted).toHaveLength(0)
    expect(updated.find((a) => a.id === 'achievement-2')!.progress).toBe(3)
    expect(updated.find((a) => a.id === 'achievement-4')!.progress).toBe(1200)
  })

  it('detects newly completed achievements and caps progress at target', () => {
    const { updated, newlyCompleted } = computeAchievements(seedAchievements(), {
      ...baseStats,
      completedBooks: 2,
      quizCount: 12,
    })
    expect(newlyCompleted.map((a) => a.id).sort()).toEqual(['achievement-1', 'achievement-2'])
    const quizMaster = updated.find((a) => a.id === 'achievement-2')!
    expect(quizMaster.completed).toBe(true)
    expect(quizMaster.progress).toBe(10)
  })

  it('is idempotent: already-completed achievements are never newly completed again', () => {
    const first = computeAchievements(seedAchievements(), { ...baseStats, quizCount: 12 })
    const second = computeAchievements(first.updated, { ...baseStats, quizCount: 15 })
    expect(second.newlyCompleted).toHaveLength(0)
  })

  it('completed achievements stay completed even if stats drop', () => {
    const first = computeAchievements(seedAchievements(), { ...baseStats, quizCount: 12 })
    const second = computeAchievements(first.updated, { ...baseStats, quizCount: 0 })
    expect(second.updated.find((a) => a.id === 'achievement-2')!.completed).toBe(true)
  })
})

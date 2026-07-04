import { StorageService } from './StorageService'
import { AppState } from '../types'

const STATE_KEY = 'reading-adventure-app-state'

function makeState(overrides: Partial<AppState> = {}): AppState {
  return {
    user: {
      name: 'Alex',
      level: 2,
      points: 1200,
      streak: 3,
      avatar: '👦',
      badges: [],
      readingGoal: 20,
      minutesRead: 45,
    },
    bookProgress: [
      { bookId: 'book-1', progress: 50, lastRead: '2026-07-01T10:00:00.000Z', completed: false },
    ],
    quizResults: [
      {
        quizId: 'quiz-1',
        score: 4,
        totalQuestions: 5,
        completedAt: '2026-07-02T10:00:00.000Z',
        pointsEarned: 90,
      },
    ],
    storyProgress: [
      { storyId: 'story-1', currentSceneId: 'scene-2', choices: ['a'], pointsEarned: 10 },
    ],
    achievements: [],
    purchasedItems: ['item-1'],
    ...overrides,
  }
}

describe('StorageService', () => {
  const service = new StorageService()

  it('round-trips app state', async () => {
    const state = makeState()
    await service.saveAppState(state)
    const loaded = await service.loadAppState()
    expect(loaded).toEqual(state)
  })

  it('returns null when nothing is stored', async () => {
    expect(await service.loadAppState()).toBeNull()
  })

  it('returns null for corrupt JSON instead of throwing', async () => {
    localStorage.setItem(STATE_KEY, '{not valid json!!!')
    expect(await service.loadAppState()).toBeNull()
  })

  it('migrates a v1 payload: adds purchasedItems and keeps data', async () => {
    const v1State = makeState()
    // v1 had no purchasedItems and stored Date objects (serialized to ISO strings by JSON)
    const { purchasedItems: _purchasedItems, ...v1Data } = v1State
    localStorage.setItem(
      STATE_KEY,
      JSON.stringify({ version: '1.0', timestamp: '2026-07-01T00:00:00.000Z', data: v1Data })
    )

    const loaded = await service.loadAppState()
    expect(loaded).not.toBeNull()
    expect(loaded!.purchasedItems).toEqual([])
    expect(loaded!.user.points).toBe(1200)
    expect(loaded!.bookProgress[0].lastRead).toBe('2026-07-01T10:00:00.000Z')

    // migrated payload is re-persisted as v2
    const raw = JSON.parse(localStorage.getItem(STATE_KEY)!)
    expect(raw.version).toBe('2.0')
  })

  it('saves under version 2.0', async () => {
    await service.saveAppState(makeState())
    const raw = JSON.parse(localStorage.getItem(STATE_KEY)!)
    expect(raw.version).toBe('2.0')
  })

  it('reports availability', () => {
    expect(service.isAvailable()).toBe(true)
  })
})

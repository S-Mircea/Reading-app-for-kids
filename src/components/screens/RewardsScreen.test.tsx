import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppProvider } from '../../contexts/AppContext'
import { ToastProvider } from '../ui/Toast'
import RewardsScreen from './RewardsScreen'
import { AppState } from '../../types'

function seedState(overrides: Partial<AppState['user']> = {}, extra: Partial<AppState> = {}) {
  const state: AppState = {
    user: {
      name: 'Alex',
      level: 2,
      points: 600,
      streak: 0,
      avatar: '👦',
      badges: [],
      readingGoal: 20,
      minutesRead: 0,
      ...overrides,
    },
    bookProgress: [],
    // 3 completed quizzes back the Quiz Master progress of 3
    quizResults: [1, 2, 3].map((n) => ({
      quizId: `quiz-${n}`,
      score: 3,
      totalQuestions: 5,
      completedAt: '2026-07-01T10:00:00.000Z',
      pointsEarned: 110,
    })),
    storyProgress: [],
    achievements: [
      {
        id: 'achievement-2',
        title: 'Quiz Master',
        description: 'Complete 10 quizzes',
        progress: 3,
        target: 10,
        reward: 200,
        icon: '🎓',
        completed: false,
      },
    ],
    purchasedItems: [],
    ...extra,
  }
  localStorage.setItem(
    'reading-adventure-app-state',
    JSON.stringify({ version: '2.0', timestamp: new Date().toISOString(), data: state })
  )
}

function renderRewards() {
  return render(
    <AppProvider>
      <ToastProvider>
        <RewardsScreen />
      </ToastProvider>
    </AppProvider>
  )
}

describe('RewardsScreen', () => {
  it('shows achievements with progress', async () => {
    seedState()
    renderRewards()
    expect(await screen.findByText('Quiz Master')).toBeInTheDocument()
    expect(screen.getByText(/3 \/ 10/)).toBeInTheDocument()
  })

  it('purchases a shop item and deducts points', async () => {
    seedState({ points: 600 })
    renderRewards()
    await userEvent.click(await screen.findByRole('tab', { name: /shop/i }))

    // Custom Avatar costs 500
    const buyButtons = screen.getAllByRole('button', { name: /buy for 500/i })
    await userEvent.click(buyButtons[0])

    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem('reading-adventure-app-state')!)
      expect(raw.data.purchasedItems).toContain('shop-1')
      expect(raw.data.user.points).toBe(100)
    })
    expect(screen.getByText(/owned/i)).toBeInTheDocument()
  })

  it('cannot afford expensive items', async () => {
    seedState({ points: 50 })
    renderRewards()
    await userEvent.click(await screen.findByRole('tab', { name: /shop/i }))

    const buyButton = screen.getAllByRole('button', { name: /buy for/i })[0]
    expect(buyButton).toBeDisabled()
  })

  it('unlocks badges derived from stats', async () => {
    seedState(
      {},
      {
        quizResults: [
          {
            quizId: 'quiz-1',
            score: 5,
            totalQuestions: 5,
            completedAt: '2026-07-01T10:00:00.000Z',
            pointsEarned: 150,
          },
        ],
      }
    )
    renderRewards()
    await userEvent.click(await screen.findByRole('tab', { name: /badges/i }))

    const firstQuiz = screen.getByText('First Quiz').closest('.badge-card')!
    expect(firstQuiz.className).toContain('unlocked')
    const perfectScore = screen.getByText('Perfect Score').closest('.badge-card')!
    expect(perfectScore.className).toContain('unlocked')
    const monthMaster = screen.getByText('Month Master').closest('.badge-card')!
    expect(monthMaster.className).not.toContain('unlocked')
  })

  it('shows the user in the leaderboard', async () => {
    seedState({ points: 1300 })
    renderRewards()
    await userEvent.click(await screen.findByRole('tab', { name: /leaderboard/i }))

    const youRow = screen.getByText(/alex \(you\)/i).closest('.leaderboard-row')!
    expect(youRow.className).toContain('me')
    // 1300 points ranks 3rd among seeds (1450, 1380)
    expect(within(youRow as HTMLElement).getByText('#3')).toBeInTheDocument()
  })
})

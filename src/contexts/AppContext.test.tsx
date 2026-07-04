import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode } from 'react'
import { AppProvider } from './AppContext'
import { useApp } from '../hooks/useApp'
import { AppState } from '../types'

const STATE_KEY = 'reading-adventure-app-state'

function seedStorage(points: number) {
  const state: AppState = {
    user: {
      name: 'Zoe',
      level: 3,
      points,
      streak: 5,
      avatar: '👧',
      badges: [],
      readingGoal: 30,
      minutesRead: 100,
    },
    bookProgress: [],
    quizResults: [],
    storyProgress: [],
    achievements: [],
    purchasedItems: ['item-9'],
  }
  localStorage.setItem(
    STATE_KEY,
    JSON.stringify({ version: '2.0', timestamp: new Date().toISOString(), data: state })
  )
}

function Probe() {
  const { user, isReady, purchasedItems, addPoints, purchaseItem } = useApp()
  return (
    <div>
      <div data-testid="ready">{String(isReady)}</div>
      <div data-testid="name">{user.name}</div>
      <div data-testid="points">{user.points}</div>
      <div data-testid="level">{user.level}</div>
      <div data-testid="purchased">{purchasedItems.join(',')}</div>
      <button onClick={() => addPoints(150)}>earn</button>
      <button onClick={() => purchaseItem('item-1', 100)}>buy</button>
      <button onClick={() => purchaseItem('item-2', 999999)}>buy-expensive</button>
    </div>
  )
}

function renderApp() {
  return render(
    <StrictMode>
      <AppProvider>
        <Probe />
      </AppProvider>
    </StrictMode>
  )
}

describe('AppProvider', () => {
  it('hydrates saved state without overwriting it with defaults (StrictMode)', async () => {
    seedStorage(1234)
    renderApp()

    await waitFor(() => expect(screen.getByTestId('ready')).toHaveTextContent('true'))
    expect(screen.getByTestId('name')).toHaveTextContent('Zoe')
    expect(screen.getByTestId('points')).toHaveTextContent('1234')
    expect(screen.getByTestId('purchased')).toHaveTextContent('item-9')

    // storage still holds the hydrated user, not the default one
    const raw = JSON.parse(localStorage.getItem(STATE_KEY)!)
    expect(raw.data.user.name).toBe('Zoe')
  })

  it('derives level from config tiers when earning points', async () => {
    seedStorage(100) // level tier 1 (<200)
    renderApp()
    await waitFor(() => expect(screen.getByTestId('ready')).toHaveTextContent('true'))

    await userEvent.click(screen.getByText('earn')) // 100 + 150 = 250 → tier 2
    expect(screen.getByTestId('points')).toHaveTextContent('250')
    expect(screen.getByTestId('level')).toHaveTextContent('2')
  })

  it('purchaseItem deducts points, records the item, and persists', async () => {
    seedStorage(500)
    renderApp()
    await waitFor(() => expect(screen.getByTestId('ready')).toHaveTextContent('true'))

    await userEvent.click(screen.getByText('buy'))
    expect(screen.getByTestId('points')).toHaveTextContent('400')
    expect(screen.getByTestId('purchased')).toHaveTextContent('item-9,item-1')

    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem(STATE_KEY)!)
      expect(raw.data.purchasedItems).toContain('item-1')
    })
  })

  it('purchaseItem refuses when points are insufficient', async () => {
    seedStorage(500)
    renderApp()
    await waitFor(() => expect(screen.getByTestId('ready')).toHaveTextContent('true'))

    await userEvent.click(screen.getByText('buy-expensive'))
    expect(screen.getByTestId('points')).toHaveTextContent('500')
    expect(screen.getByTestId('purchased')).toHaveTextContent('item-9')
  })
})

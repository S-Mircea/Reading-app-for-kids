import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppProvider } from '../../contexts/AppContext'
import { ToastProvider } from '../ui/Toast'
import StoriesScreen from './StoriesScreen'
import stories from '../../data/stories.json'
import { Story } from '../../types'

const story1 = (stories as Story[]).find((s) => s.id === 'story-1')!

function renderStories() {
  return render(
    <AppProvider>
      <ToastProvider>
        <StoriesScreen />
      </ToastProvider>
    </AppProvider>
  )
}

describe('StoriesScreen', () => {
  it('lists all stories', () => {
    renderStories()
    for (const story of stories as Story[]) {
      expect(screen.getByText(story.title)).toBeInTheDocument()
    }
  })

  it('navigates scenes through choices and persists progress', async () => {
    renderStories()
    await userEvent.click(screen.getByRole('button', { name: new RegExp(story1.title, 'i') }))

    // first scene text visible
    expect(screen.getByText(/misty mountain/i)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /investigate the sound/i }))

    const scene2 = story1.scenes.find((s) => s.id === 'scene-2')!
    expect(screen.getByText(scene2.text)).toBeInTheDocument()

    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem('reading-adventure-app-state')!)
      const progress = raw.data.storyProgress.find(
        (p: { storyId: string }) => p.storyId === 'story-1'
      )
      expect(progress.currentSceneId).toBe('scene-2')
    })
  })

  it('completes a story at an ending exactly once', async () => {
    renderStories()
    await userEvent.click(screen.getByRole('button', { name: new RegExp(story1.title, 'i') }))

    // "Go back to sleep" (0 choice points) leads straight to ending scene-4
    await userEvent.click(screen.getByRole('button', { name: /go back to sleep/i }))

    expect(await screen.findByText(/the end/i)).toBeInTheDocument()

    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem('reading-adventure-app-state')!)
      expect(raw.data.user.points).toBe(25) // storyCompletion bonus only
    })

    // Read again and reach the same ending — no double reward
    await userEvent.click(screen.getByRole('button', { name: /read again/i }))
    await userEvent.click(screen.getByRole('button', { name: /go back to sleep/i }))
    expect(await screen.findByText(/the end/i)).toBeInTheDocument()

    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem('reading-adventure-app-state')!)
      expect(raw.data.user.points).toBe(25)
    })
  })

  it('resumes a story from the saved scene', async () => {
    const state = {
      user: {
        name: 'Alex',
        level: 1,
        points: 10,
        streak: 0,
        avatar: '👦',
        badges: [],
        readingGoal: 20,
        minutesRead: 0,
      },
      bookProgress: [],
      quizResults: [],
      storyProgress: [
        { storyId: 'story-1', currentSceneId: 'scene-2', choices: ['Investigate the sound'], pointsEarned: 10 },
      ],
      achievements: [],
      purchasedItems: [],
    }
    localStorage.setItem(
      'reading-adventure-app-state',
      JSON.stringify({ version: '2.0', timestamp: new Date().toISOString(), data: state })
    )

    renderStories()
    const card = await screen.findByRole('button', { name: new RegExp(story1.title, 'i') })
    expect(card).toHaveTextContent(/continue/i)

    await userEvent.click(card)
    const scene2 = story1.scenes.find((s) => s.id === 'scene-2')!
    expect(screen.getByText(scene2.text)).toBeInTheDocument()
  })
})

import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppProvider } from '../../contexts/AppContext'
import { ToastProvider } from '../ui/Toast'
import LibraryScreen from './LibraryScreen'

function renderLibrary() {
  return render(
    <AppProvider>
      <ToastProvider>
        <LibraryScreen />
      </ToastProvider>
    </AppProvider>
  )
}

describe('LibraryScreen', () => {
  it('renders all 20 books', async () => {
    renderLibrary()
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /open .* by/i })).toHaveLength(20)
    })
  })

  it('narrows books with search', async () => {
    renderLibrary()
    const search = screen.getByRole('searchbox')
    await userEvent.type(search, 'dragon')

    const cards = screen.getAllByRole('button', { name: /open .* by/i })
    expect(cards.length).toBeLessThan(20)
    expect(screen.getByText("The Dragon's Secret")).toBeInTheDocument()
  })

  it('filters by genre chip', async () => {
    renderLibrary()
    await userEvent.click(screen.getByRole('button', { name: 'Mystery' }))

    const cards = screen.getAllByRole('button', { name: /open .* by/i })
    for (const card of cards) {
      expect(within(card).getByText('Mystery')).toBeInTheDocument()
    }
    expect(cards.length).toBeGreaterThan(0)
    expect(cards.length).toBeLessThan(20)
  })

  it('tracks reading progress from the book detail modal', async () => {
    renderLibrary()
    await userEvent.click(screen.getByRole('button', { name: /open the dragon's secret by/i }))

    const dialog = await screen.findByRole('dialog')
    const slider = within(dialog).getByRole('slider')

    // book-1 has 120 pages; page 60 = 50%
    await userEvent.click(slider)
    await userEvent.keyboard('{Home}')
    for (let i = 0; i < 60; i++) await userEvent.keyboard('{ArrowRight}')

    await userEvent.click(within(dialog).getByRole('button', { name: /save my page/i }))

    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem('reading-adventure-app-state')!)
      const progress = raw.data.bookProgress.find(
        (p: { bookId: string }) => p.bookId === 'book-1'
      )
      expect(progress.progress).toBe(50)
    })
  })

  it('finishing a book awards points and celebrates', async () => {
    renderLibrary()
    await userEvent.click(screen.getByRole('button', { name: /open the dragon's secret by/i }))

    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: /i finished this book/i }))

    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem('reading-adventure-app-state')!)
      expect(raw.data.user.points).toBe(100)
      expect(
        raw.data.bookProgress.find((p: { bookId: string }) => p.bookId === 'book-1').completed
      ).toBe(true)
    })
  })
})

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppProvider } from '../../contexts/AppContext'
import { ToastProvider } from '../ui/Toast'
import ProfileScreen from './ProfileScreen'

function renderProfile() {
  return render(
    <AppProvider>
      <ToastProvider>
        <ProfileScreen />
      </ToastProvider>
    </AppProvider>
  )
}

describe('ProfileScreen', () => {
  it('saves an edited name', async () => {
    renderProfile()
    const input = screen.getByLabelText(/my name/i)
    await userEvent.clear(input)
    await userEvent.type(input, 'Mira')
    await userEvent.click(screen.getByRole('button', { name: /save name/i }))

    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem('reading-adventure-app-state')!)
      expect(raw.data.user.name).toBe('Mira')
    })
  })

  it('changes the avatar', async () => {
    renderProfile()
    await userEvent.click(screen.getByRole('button', { name: /choose avatar 🦊/i }))

    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem('reading-adventure-app-state')!)
      expect(raw.data.user.avatar).toBe('🦊')
    })
  })

  it('adjusts the daily reading goal within bounds', async () => {
    renderProfile()
    const decrease = screen.getByRole('button', { name: /decrease goal/i })
    // default is 20; floor is 5
    for (let i = 0; i < 10; i++) await userEvent.click(decrease)

    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem('reading-adventure-app-state')!)
      expect(raw.data.user.readingGoal).toBe(5)
    })
  })

  it('resets the app only after confirmation', async () => {
    renderProfile()
    // give the user some progress first
    await userEvent.click(screen.getByRole('button', { name: /choose avatar 🦄/i }))

    await userEvent.click(screen.getByRole('button', { name: /start over/i }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent(/are you sure/i)

    await userEvent.click(screen.getByRole('button', { name: /yes, reset everything/i }))
    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem('reading-adventure-app-state')!)
      expect(raw.data.user.avatar).toBe('👦') // back to default
      expect(raw.data.user.points).toBe(0)
    })
  })
})

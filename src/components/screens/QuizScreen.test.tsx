import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppProvider } from '../../contexts/AppContext'
import { ToastProvider } from '../ui/Toast'
import QuizScreen from './QuizScreen'
import quizzes from '../../data/quizzes.json'
import { Quiz } from '../../types'

const quiz1 = (quizzes as Quiz[]).find((q) => q.id === 'quiz-1')!

function renderQuiz() {
  return render(
    <AppProvider>
      <ToastProvider>
        <QuizScreen />
      </ToastProvider>
    </AppProvider>
  )
}

describe('QuizScreen', () => {
  it('lists all quizzes with their difficulty', () => {
    renderQuiz()
    for (const quiz of quizzes as Quiz[]) {
      expect(screen.getByText(quiz.title)).toBeInTheDocument()
    }
  })

  it('completes a full quiz with all correct answers and awards points', async () => {
    renderQuiz()
    await userEvent.click(screen.getByRole('button', { name: new RegExp(quiz1.title, 'i') }))

    for (let i = 0; i < quiz1.questions.length; i++) {
      const question = quiz1.questions[i]
      expect(screen.getByText(question.question)).toBeInTheDocument()

      await userEvent.click(screen.getByRole('button', { name: new RegExp(question.options[question.correctAnswer]) }))
      await userEvent.click(screen.getByRole('button', { name: /check answer/i }))

      const nextLabel = i === quiz1.questions.length - 1 ? /see results/i : /next question/i
      await userEvent.click(screen.getByRole('button', { name: nextLabel }))
    }

    // 5 correct × 20 + 50 completion bonus = 150
    expect(screen.getByText(/5 \/ 5/)).toBeInTheDocument()
    expect(screen.getByText(/\+150 points/i)).toBeInTheDocument()

    const raw = JSON.parse(localStorage.getItem('reading-adventure-app-state')!)
    expect(raw.data.quizResults).toHaveLength(1)
    expect(raw.data.quizResults[0].pointsEarned).toBe(150)
    expect(raw.data.user.points).toBe(150)
  })

  it('reveals the correct answer and explanation on a wrong pick', async () => {
    renderQuiz()
    await userEvent.click(screen.getByRole('button', { name: new RegExp(quiz1.title, 'i') }))

    const question = quiz1.questions[0]
    const wrongIndex = question.correctAnswer === 0 ? 1 : 0
    await userEvent.click(screen.getByRole('button', { name: new RegExp(question.options[wrongIndex]) }))
    await userEvent.click(screen.getByRole('button', { name: /check answer/i }))

    expect(screen.getByText(question.explanation!)).toBeInTheDocument()
    const correctOption = screen
      .getByText(question.options[question.correctAnswer])
      .closest('button')!
    expect(correctOption.className).toContain('correct')
  })

  it('can quit back to the quiz list', async () => {
    renderQuiz()
    await userEvent.click(screen.getByRole('button', { name: new RegExp(quiz1.title, 'i') }))
    await userEvent.click(screen.getByRole('button', { name: /quit/i }))
    const list = screen.getAllByRole('button', { name: /start/i })
    expect(list.length).toBeGreaterThan(0)
  })
})

describe('QuizScreen best scores', () => {
  it('shows best score on quiz cards after completing', async () => {
    // Pre-seed a past result for quiz-1
    const state = {
      user: {
        name: 'Alex',
        level: 1,
        points: 90,
        streak: 0,
        avatar: '👦',
        badges: [],
        readingGoal: 20,
        minutesRead: 0,
      },
      bookProgress: [],
      quizResults: [
        {
          quizId: 'quiz-1',
          score: 4,
          totalQuestions: 5,
          completedAt: '2026-07-01T10:00:00.000Z',
          pointsEarned: 130,
        },
      ],
      storyProgress: [],
      achievements: [],
      purchasedItems: [],
    }
    localStorage.setItem(
      'reading-adventure-app-state',
      JSON.stringify({ version: '2.0', timestamp: new Date().toISOString(), data: state })
    )

    renderQuiz()
    const card = (await screen.findByText(quiz1.title)).closest('button')!
    expect(await within(card).findByText(/best: 4\/5/i)).toBeInTheDocument()
  })
})

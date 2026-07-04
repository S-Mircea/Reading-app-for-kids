import { useState } from 'react'
import { Quiz } from '../../types'
import contentService from '../../services/ContentService'
import { useApp } from '../../hooks/useApp'
import { fireConfetti } from '../../utils/confetti'
import ProgressBar from '../ui/ProgressBar'
import './QuizScreen.css'

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

const CATEGORY_EMOJI: Record<string, string> = {
  Adventure: '🦸',
  Fantasy: '🐉',
  'Science Fiction': '🚀',
  Science: '🔬',
  Mystery: '🌊',
}

interface ActiveState {
  quiz: Quiz
  questionIdx: number
  selected: number | null
  revealed: boolean
  correctCount: number
}

const QuizScreen = () => {
  const { quizResults, addQuizResult } = useApp()
  const [active, setActive] = useState<ActiveState | null>(null)
  const [finished, setFinished] = useState<{ quiz: Quiz; correct: number; points: number } | null>(
    null
  )

  const quizzes = contentService.getAllQuizzes()
  const pointsConfig = contentService.getPointsConfig()
  const perCorrect = pointsConfig?.quizCorrectAnswer ?? 20
  const completionBonus = pointsConfig?.quizCompletion ?? 50

  const bestScoreFor = (quizId: string) => {
    const results = quizResults.filter((r) => r.quizId === quizId)
    if (results.length === 0) return null
    return Math.max(...results.map((r) => r.score))
  }

  const startQuiz = (quiz: Quiz) => {
    setFinished(null)
    setActive({ quiz, questionIdx: 0, selected: null, revealed: false, correctCount: 0 })
  }

  const checkAnswer = () => {
    if (!active || active.selected === null) return
    const question = active.quiz.questions[active.questionIdx]
    const isCorrect = active.selected === question.correctAnswer
    setActive({
      ...active,
      revealed: true,
      correctCount: active.correctCount + (isCorrect ? 1 : 0),
    })
  }

  const nextQuestion = () => {
    if (!active) return
    const isLast = active.questionIdx >= active.quiz.questions.length - 1
    if (!isLast) {
      setActive({ ...active, questionIdx: active.questionIdx + 1, selected: null, revealed: false })
      return
    }

    const points = active.correctCount * perCorrect + completionBonus
    addQuizResult({
      quizId: active.quiz.id,
      score: active.correctCount,
      totalQuestions: active.quiz.questions.length,
      completedAt: new Date().toISOString(),
      pointsEarned: points,
    })
    setFinished({ quiz: active.quiz, correct: active.correctCount, points })
    setActive(null)
    fireConfetti()
  }

  // ---------- Results view ----------
  if (finished) {
    const total = finished.quiz.questions.length
    const perfect = finished.correct === total
    return (
      <div className="quiz-screen">
        <div className="screen-container quiz-results">
          <div className="results-card">
            <div className="results-emoji" aria-hidden="true">
              {perfect ? '🏆' : finished.correct >= total / 2 ? '🎉' : '💪'}
            </div>
            <h1>
              {perfect ? 'Perfect score!' : finished.correct >= total / 2 ? 'Great job!' : 'Nice try!'}
            </h1>
            <p className="results-score">
              You got{' '}
              <strong>
                {finished.correct} / {total}
              </strong>{' '}
              right
            </p>
            <p className="results-points">+{finished.points} points</p>
            <div className="results-actions">
              <button className="btn-primary" onClick={() => startQuiz(finished.quiz)}>
                🔁 Try again
              </button>
              <button className="btn-secondary" onClick={() => setFinished(null)}>
                📚 More quizzes
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ---------- Active quiz view ----------
  if (active) {
    const { quiz, questionIdx, selected, revealed } = active
    const question = quiz.questions[questionIdx]

    return (
      <div className="quiz-screen">
        <div className="screen-container quiz-active">
          <div className="quiz-topbar">
            <button className="quiz-quit" onClick={() => setActive(null)}>
              ← Quit
            </button>
            <span className="quiz-count">
              Question {questionIdx + 1} of {quiz.questions.length}
            </span>
          </div>
          <ProgressBar
            value={questionIdx + (revealed ? 1 : 0)}
            max={quiz.questions.length}
            label="Quiz progress"
          />

          <h2 className="quiz-question">{question.question}</h2>

          <div className="quiz-options">
            {question.options.map((option, i) => {
              let cls = 'quiz-option'
              if (revealed) {
                if (i === question.correctAnswer) cls += ' correct'
                else if (i === selected) cls += ' incorrect'
              } else if (i === selected) {
                cls += ' selected'
              }
              return (
                <button
                  key={i}
                  className={cls}
                  disabled={revealed}
                  onClick={() => setActive({ ...active, selected: i })}
                >
                  <span className="option-letter" aria-hidden="true">
                    {OPTION_LETTERS[i]}
                  </span>
                  <span>{option}</span>
                </button>
              )
            })}
          </div>

          {revealed && question.explanation && (
            <div
              className={`quiz-explanation ${selected === question.correctAnswer ? 'good' : 'bad'}`}
            >
              <strong>{selected === question.correctAnswer ? '✅ Correct!' : '❌ Not quite!'}</strong>{' '}
              {question.explanation}
            </div>
          )}

          <div className="quiz-actions">
            {revealed ? (
              <button className="btn-primary" onClick={nextQuestion}>
                {questionIdx >= quiz.questions.length - 1 ? '🏁 See results' : '➡️ Next question'}
              </button>
            ) : (
              <button className="btn-primary" disabled={selected === null} onClick={checkAnswer}>
                ✔️ Check answer
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  // ---------- Quiz list view ----------
  return (
    <div className="quiz-screen">
      <div className="screen-container">
        <header className="screen-header">
          <h1>🎯 Quiz Time</h1>
          <p>Test your knowledge and earn points for every correct answer!</p>
        </header>

        <div className="quiz-grid">
          {quizzes.map((quiz, i) => {
            const best = bestScoreFor(quiz.id)
            return (
              <button
                key={quiz.id}
                className="quiz-card"
                style={{ animationDelay: `${i * 60}ms` }}
                onClick={() => startQuiz(quiz)}
                aria-label={`Start ${quiz.title}`}
              >
                <div className="quiz-card-emoji" aria-hidden="true">
                  {CATEGORY_EMOJI[quiz.category] ?? '❓'}
                </div>
                <div className="quiz-card-body">
                  <h3>{quiz.title}</h3>
                  <p>{quiz.description}</p>
                  <div className="quiz-card-meta">
                    <span className={`book-difficulty diff-${quiz.difficulty}`}>
                      {quiz.difficulty}
                    </span>
                    <span className="quiz-card-questions">{quiz.questions.length} questions</span>
                    {best !== null && (
                      <span className="quiz-card-best">
                        🏅 Best: {best}/{quiz.questions.length}
                      </span>
                    )}
                  </div>
                </div>
                <span className="quiz-card-start" aria-hidden="true">
                  Start ➜
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default QuizScreen

import { useNavigate } from 'react-router-dom'
import { useApp } from '../../hooks/useApp'
import contentService from '../../services/ContentService'
import './HomeScreen.css'

const HomeScreen = () => {
  const navigate = useNavigate()
  const { user, bookProgress } = useApp()

  const completedBooks = bookProgress.filter((p) => p.completed).length
  const booksInProgress = bookProgress.filter((p) => !p.completed && p.progress > 0).length

  const quickActions = [
    {
      icon: '📖',
      title: 'Browse Library',
      description: 'Find your next favorite book',
      path: '/library',
      color: '#6366f1',
    },
    {
      icon: '✨',
      title: 'Interactive Stories',
      description: 'Choose your own adventure',
      path: '/stories',
      color: '#ec4899',
    },
    {
      icon: '🎯',
      title: 'Take a Quiz',
      description: 'Test your knowledge',
      path: '/quiz',
      color: '#10b981',
    },
    {
      icon: '🏆',
      title: 'View Rewards',
      description: 'See your achievements',
      path: '/rewards',
      color: '#f59e0b',
    },
  ]

  return (
    <div className="home-screen">
      <div className="home-container">
        <header className="home-header">
          <div className="greeting">
            <h1>Welcome back, {user.name}! 👋</h1>
            <p>Ready to continue your reading adventure?</p>
          </div>
          <div className="user-level">
            <div className="level-badge">
              <span className="level-icon">🌟</span>
              <span className="level-text">Level {user.level}</span>
            </div>
            <div className="streak-badge">
              <span className="streak-icon">🔥</span>
              <span className="streak-text">{user.streak} day streak</span>
            </div>
          </div>
        </header>

        <section className="stats-section">
          <h2>Your Progress</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">⭐</div>
              <div className="stat-content">
                <div className="stat-value">{user.points}</div>
                <div className="stat-label">Total Points</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📚</div>
              <div className="stat-content">
                <div className="stat-value">{completedBooks}</div>
                <div className="stat-label">Books Completed</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📖</div>
              <div className="stat-content">
                <div className="stat-value">{booksInProgress}</div>
                <div className="stat-label">Books in Progress</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">⏰</div>
              <div className="stat-content">
                <div className="stat-value">{user.minutesRead}</div>
                <div className="stat-label">Minutes Read</div>
              </div>
            </div>
          </div>
        </section>

        <section className="reading-goal-section">
          <h2>Daily Reading Goal</h2>
          <div className="reading-goal-card">
            <div className="goal-info">
              <p className="goal-text">
                {user.minutesRead} / {user.readingGoal} minutes today
              </p>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.min((user.minutesRead / user.readingGoal) * 100, 100)}%` }}
                />
              </div>
            </div>
            <div className="goal-mascot">
              {user.minutesRead >= user.readingGoal ? '🎉' : '📖'}
            </div>
          </div>
        </section>

        <section className="quick-actions-section">
          <h2>What would you like to do?</h2>
          <div className="actions-grid">
            {quickActions.map((action) => (
              <button
                key={action.path}
                className="action-card"
                onClick={() => navigate(action.path)}
                style={{ borderLeftColor: action.color }}
              >
                <div className="action-icon" style={{ backgroundColor: `${action.color}20` }}>
                  {action.icon}
                </div>
                <div className="action-content">
                  <h3>{action.title}</h3>
                  <p>{action.description}</p>
                </div>
                <div className="action-arrow">→</div>
              </button>
            ))}
          </div>
        </section>

        {bookProgress.some((p) => !p.completed && p.progress > 0) && (
          <section className="continue-reading-section">
            <h2>Continue Reading</h2>
            <div className="continue-reading-list">
              {bookProgress
                .filter((p) => !p.completed && p.progress > 0)
                .slice(0, 3)
                .map((progress) => {
                  const book = contentService.getBookById(progress.bookId)
                  if (!book) return null
                  return (
                    <div key={progress.bookId} className="continue-reading-card">
                      <div className="book-info">
                        <div className="book-icon">📖</div>
                        <div className="book-details">
                          <h4>{book.title}</h4>
                          <p>
                            by {book.author} · {progress.progress}% complete
                          </p>
                        </div>
                      </div>
                      <button className="continue-btn" onClick={() => navigate(`/library`)}>
                        Continue
                      </button>
                    </div>
                  )
                })}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

export default HomeScreen

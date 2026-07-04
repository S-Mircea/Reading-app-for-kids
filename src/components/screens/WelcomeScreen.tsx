import { useNavigate } from 'react-router-dom'
import './WelcomeScreen.css'

const WelcomeScreen = () => {
  const navigate = useNavigate()

  const handleStart = () => {
    navigate('/home')
  }

  return (
    <div className="welcome-screen">
      <div className="welcome-container">
        <div className="welcome-hero">
          <h1 className="welcome-title">
            <span className="title-icon">📚</span>
            Reading Adventure
            <span className="title-icon">✨</span>
          </h1>
          <p className="welcome-subtitle">Explore magical worlds through reading!</p>

          <div className="welcome-mascot">
            <div className="mascot">🦉</div>
            <div className="speech-bubble">
              Hi! I'm Ollie the Owl. Let's start your reading adventure!
            </div>
          </div>

          <button className="start-btn" onClick={handleStart}>
            Start Adventure! 🚀
          </button>
        </div>

        <div className="welcome-features">
          <h3>What You'll Discover:</h3>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📖</div>
              <h4>Amazing Books</h4>
              <p>Read exciting stories and learn new things</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">✨</div>
              <h4>Interactive Stories</h4>
              <p>Choose your own adventure and make decisions</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h4>Fun Quizzes</h4>
              <p>Test your knowledge and earn points</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🏆</div>
              <h4>Earn Rewards</h4>
              <p>Unlock badges and achievements</p>
            </div>
          </div>
        </div>

        <div className="welcome-stats">
          <div className="stat-item">
            <div className="stat-value">100+</div>
            <div className="stat-label">Books</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">50+</div>
            <div className="stat-label">Stories</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">200+</div>
            <div className="stat-label">Quizzes</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WelcomeScreen

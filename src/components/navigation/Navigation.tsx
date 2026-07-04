import { useNavigate, useLocation } from 'react-router-dom'
import { useApp } from '../../hooks/useApp'
import './Navigation.css'

const Navigation = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useApp()

  const navItems = [
    { path: '/home', label: 'Home', icon: '🏠' },
    { path: '/library', label: 'Library', icon: '📖' },
    { path: '/stories', label: 'Stories', icon: '✨' },
    { path: '/quiz', label: 'Quiz', icon: '🎯' },
    { path: '/rewards', label: 'Rewards', icon: '🏆' },
    { path: '/profile', label: 'Profile', icon: '👤' },
  ]

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-logo" onClick={() => navigate('/home')}>
          <span className="logo-icon">📚</span>
          <span className="logo-text">Reading Adventure</span>
        </div>

        <div className="nav-menu">
          {navItems.map((item) => (
            <button
              key={item.path}
              className={`nav-btn ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="points-display">
          <span className="points-icon">⭐</span>
          <span className="points-value">{user.points}</span>
          <span className="points-label">points</span>
        </div>
      </div>
    </nav>
  )
}

export default Navigation

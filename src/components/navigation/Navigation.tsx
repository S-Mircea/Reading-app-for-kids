import { NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../../hooks/useApp'
import { NAV_ITEMS } from './nav-items'
import './Navigation.css'

const Navigation = () => {
  const navigate = useNavigate()
  const { user } = useApp()

  return (
    <nav className="navbar">
      <div className="nav-container">
        <button className="nav-logo" onClick={() => navigate('/home')} aria-label="Go home">
          <span className="logo-icon" aria-hidden="true">
            📚
          </span>
          <span className="logo-text">Reading Adventure</span>
        </button>

        <div className="nav-menu">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-btn ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
          <NavLink
            to="/profile"
            className={({ isActive }) => `nav-btn nav-btn-profile ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon" aria-hidden="true">
              👤
            </span>
            <span className="nav-label">Profile</span>
          </NavLink>
        </div>

        <div className="nav-side">
          <div className="points-display" title="Your points">
            <span className="points-icon" aria-hidden="true">
              ⭐
            </span>
            <span className="points-value">{user.points.toLocaleString()}</span>
            <span className="points-label">points</span>
          </div>
          <button
            className="nav-avatar"
            onClick={() => navigate('/profile')}
            aria-label="Open profile"
          >
            {user.avatar}
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navigation

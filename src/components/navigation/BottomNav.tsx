import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from './nav-items'
import './Navigation.css'

const BottomNav = () => {
  return (
    <nav className="bottom-nav" aria-label="Main">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) => `bottom-tab ${isActive ? 'active' : ''}`}
        >
          <span className="bottom-tab-icon" aria-hidden="true">
            {item.icon}
          </span>
          <span className="bottom-tab-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default BottomNav

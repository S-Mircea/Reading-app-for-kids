import { useState } from 'react'
import contentService from '../../services/ContentService'
import { useApp } from '../../hooks/useApp'
import { useToast } from '../../hooks/useToast'
import { getLevelForPoints } from '../../utils/levels'
import Modal from '../ui/Modal'
import ProgressBar from '../ui/ProgressBar'
import './ProfileScreen.css'

const AVATARS = ['👦', '👧', '🧒', '👶', '🦊', '🐼', '🦁', '🐸', '🦄', '🐙', '🦉', '🤖']

const GOAL_MIN = 5
const GOAL_MAX = 120
const GOAL_STEP = 5

const ProfileScreen = () => {
  const { user, bookProgress, quizResults, storyProgress, updateUser, resetApp } = useApp()
  const { showToast } = useToast()
  const [nameDraft, setNameDraft] = useState(user.name)
  const [confirmReset, setConfirmReset] = useState(false)

  const levelInfo = getLevelForPoints(user.points)
  const mascot = contentService.getMascot()

  const completedBooks = bookProgress.filter((p) => p.completed).length
  const completedStories = storyProgress.filter((p) => p.completedAt).length

  const saveName = () => {
    const name = nameDraft.trim().slice(0, 20)
    if (!name) {
      showToast('Please type a name first! ✏️', 'error')
      return
    }
    updateUser({ name })
    setNameDraft(name)
    showToast(`Nice to meet you, ${name}! 👋`, 'success')
  }

  const setGoal = (delta: number) => {
    const next = Math.max(GOAL_MIN, Math.min(GOAL_MAX, user.readingGoal + delta))
    updateUser({ readingGoal: next })
  }

  const doReset = () => {
    resetApp()
    setConfirmReset(false)
    setNameDraft(contentService.getDefaultUser().name)
    showToast('Fresh start! Welcome back to the adventure 🌟', 'info')
  }

  return (
    <div className="profile-screen">
      <div className="screen-container profile-container">
        <header className="screen-header">
          <h1>👤 My Profile</h1>
          <p>Make Reading Adventure yours!</p>
        </header>

        <section className="profile-card profile-hero">
          <div className="profile-avatar" aria-hidden="true">
            {user.avatar}
          </div>
          <div className="profile-hero-body">
            <h2>{user.name}</h2>
            <p className="profile-level-title">
              Level {levelInfo.level} · {levelInfo.title}
            </p>
            <div className="profile-level-progress">
              <ProgressBar
                value={user.points}
                max={levelInfo.nextLevelPoints ?? Math.max(user.points, 1)}
                label="Points toward next level"
              />
              <span className="profile-level-note">
                {levelInfo.nextLevelPoints
                  ? `${user.points} / ${levelInfo.nextLevelPoints} points to next level`
                  : 'Top level reached — amazing! 🌟'}
              </span>
            </div>
          </div>
        </section>

        <section className="profile-card">
          <h3>🎭 Choose your avatar</h3>
          <div className="avatar-grid">
            {AVATARS.map((avatar) => (
              <button
                key={avatar}
                className={`avatar-option ${user.avatar === avatar ? 'active' : ''}`}
                onClick={() => updateUser({ avatar })}
                aria-label={`Choose avatar ${avatar}`}
              >
                {avatar}
              </button>
            ))}
          </div>
        </section>

        <section className="profile-card">
          <h3>✏️ My name</h3>
          <div className="name-row">
            <input
              id="profile-name"
              type="text"
              maxLength={20}
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              aria-label="My name"
              className="name-input"
            />
            <button className="btn-primary name-save" onClick={saveName}>
              💾 Save name
            </button>
          </div>
        </section>

        <section className="profile-card">
          <h3>⏱️ Daily reading goal</h3>
          <div className="goal-stepper">
            <button
              className="goal-btn"
              onClick={() => setGoal(-GOAL_STEP)}
              aria-label="Decrease goal"
              disabled={user.readingGoal <= GOAL_MIN}
            >
              −
            </button>
            <div className="goal-value">
              <strong>{user.readingGoal}</strong>
              <span>minutes / day</span>
            </div>
            <button
              className="goal-btn"
              onClick={() => setGoal(GOAL_STEP)}
              aria-label="Increase goal"
              disabled={user.readingGoal >= GOAL_MAX}
            >
              +
            </button>
          </div>
        </section>

        <section className="profile-card">
          <h3>📊 My reading stats</h3>
          <div className="stats-row">
            <div className="stat-tile">
              <span className="stat-tile-value">⭐ {user.points.toLocaleString()}</span>
              <span className="stat-tile-label">Points</span>
            </div>
            <div className="stat-tile">
              <span className="stat-tile-value">📚 {completedBooks}</span>
              <span className="stat-tile-label">Books finished</span>
            </div>
            <div className="stat-tile">
              <span className="stat-tile-value">🎯 {quizResults.length}</span>
              <span className="stat-tile-label">Quizzes done</span>
            </div>
            <div className="stat-tile">
              <span className="stat-tile-value">✨ {completedStories}</span>
              <span className="stat-tile-label">Stories finished</span>
            </div>
            <div className="stat-tile">
              <span className="stat-tile-value">🔥 {user.streak}</span>
              <span className="stat-tile-label">Day streak</span>
            </div>
            <div className="stat-tile">
              <span className="stat-tile-value">⏰ {user.minutesRead}</span>
              <span className="stat-tile-label">Minutes read</span>
            </div>
          </div>
        </section>

        <section className="profile-card danger-zone">
          <h3>🧹 Start over</h3>
          <p className="danger-note">
            This erases all points, progress, and rewards. {mascot?.name ?? 'Ollie'} will miss them!
          </p>
          <button className="btn-danger" onClick={() => setConfirmReset(true)}>
            🗑️ Start over
          </button>
        </section>
      </div>

      <Modal isOpen={confirmReset} onClose={() => setConfirmReset(false)} title="Reset everything?">
        <p className="reset-question">
          Are you sure? All your points, badges, and reading progress will be gone forever.
        </p>
        <div className="reset-actions">
          <button className="btn-danger" onClick={doReset}>
            Yes, reset everything
          </button>
          <button className="btn-secondary" onClick={() => setConfirmReset(false)}>
            No, keep my progress
          </button>
        </div>
      </Modal>
    </div>
  )
}

export default ProfileScreen

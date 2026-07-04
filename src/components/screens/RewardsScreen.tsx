import { useMemo, useState } from 'react'
import contentService from '../../services/ContentService'
import { useApp } from '../../hooks/useApp'
import { useToast } from '../../hooks/useToast'
import { fireConfetti } from '../../utils/confetti'
import { getUnlockedBadgeIds } from '../../utils/badges'
import ProgressBar from '../ui/ProgressBar'
import './RewardsScreen.css'

type Tab = 'achievements' | 'badges' | 'shop' | 'leaderboard'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'achievements', label: 'Achievements', icon: '🎯' },
  { id: 'badges', label: 'Badges', icon: '🎖️' },
  { id: 'shop', label: 'Shop', icon: '🛍️' },
  { id: 'leaderboard', label: 'Leaderboard', icon: '🏅' },
]

const RewardsScreen = () => {
  const { user, achievements, purchasedItems, purchaseItem, bookProgress, quizResults, storyProgress } =
    useApp()
  const { showToast } = useToast()
  const [tab, setTab] = useState<Tab>('achievements')

  const badges = contentService.getAllBadges()
  const shopItems = contentService.getAllShopItems()

  const unlockedBadges = useMemo(
    () => getUnlockedBadgeIds({ user, bookProgress, quizResults, storyProgress }),
    [user, bookProgress, quizResults, storyProgress]
  )

  const leaderboard = useMemo(() => {
    const entries = [
      ...contentService.getLeaderboard().map((e) => ({ ...e, me: false })),
      { id: 'me', name: `${user.name} (You)`, avatar: user.avatar, points: user.points, me: true },
    ]
    return entries
      .sort((a, b) => b.points - a.points)
      .map((entry, i) => ({ ...entry, rank: i + 1 }))
  }, [user])

  const buy = (itemId: string, name: string, price: number) => {
    const ok = purchaseItem(itemId, price)
    if (ok) {
      fireConfetti(30)
      showToast(`You got ${name}! 🎁`, 'success')
    } else {
      showToast('Not enough points yet — keep reading! 📚', 'error')
    }
  }

  return (
    <div className="rewards-screen">
      <div className="screen-container">
        <header className="screen-header">
          <h1>🏆 Rewards</h1>
          <p>
            You have <strong>⭐ {user.points.toLocaleString()} points</strong> — keep collecting!
          </p>
        </header>

        <div className="rewards-tabs" role="tablist" aria-label="Reward sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              className={`rewards-tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span aria-hidden="true">{t.icon}</span> {t.label}
            </button>
          ))}
        </div>

        {tab === 'achievements' && (
          <div className="achievement-list">
            {achievements.map((a, i) => (
              <div
                key={a.id}
                className={`achievement-card ${a.completed ? 'completed' : ''}`}
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="achievement-icon" aria-hidden="true">
                  {a.icon}
                </div>
                <div className="achievement-body">
                  <div className="achievement-titleline">
                    <h3>{a.title}</h3>
                    <span className="achievement-reward">+{a.reward} ⭐</span>
                  </div>
                  <p>{a.description}</p>
                  <div className="achievement-progress">
                    <ProgressBar value={a.progress} max={a.target} label={`${a.title} progress`} />
                    <span className="achievement-count">
                      {a.completed ? '✅ Done!' : `${a.progress} / ${a.target}`}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'badges' && (
          <div className="badge-grid">
            {badges.map((badge, i) => {
              const unlocked = unlockedBadges.has(badge.id)
              return (
                <div
                  key={badge.id}
                  className={`badge-card ${unlocked ? 'unlocked' : 'locked'}`}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <div className="badge-icon" aria-hidden="true">
                    {unlocked ? badge.icon : '🔒'}
                  </div>
                  <h3>{badge.name}</h3>
                  <p>{badge.description}</p>
                </div>
              )
            })}
          </div>
        )}

        {tab === 'shop' && (
          <div className="shop-grid">
            {shopItems.map((item, i) => {
              const owned = purchasedItems.includes(item.id)
              const affordable = user.points >= item.price
              return (
                <div
                  key={item.id}
                  className={`shop-card ${owned ? 'owned' : ''}`}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <div className="shop-icon" aria-hidden="true">
                    {item.icon}
                  </div>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  {owned ? (
                    <span className="shop-owned">✅ Owned</span>
                  ) : (
                    <button
                      className="btn-primary shop-buy"
                      disabled={!affordable}
                      onClick={() => buy(item.id, item.name, item.price)}
                    >
                      Buy for {item.price} ⭐
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {tab === 'leaderboard' && (
          <div className="leaderboard">
            {leaderboard.map((entry) => (
              <div key={entry.id} className={`leaderboard-row ${entry.me ? 'me' : ''}`}>
                <span className="leaderboard-rank">#{entry.rank}</span>
                <span className="leaderboard-avatar" aria-hidden="true">
                  {entry.avatar}
                </span>
                <span className="leaderboard-name">{entry.name}</span>
                <span className="leaderboard-points">⭐ {entry.points.toLocaleString()}</span>
              </div>
            ))}
            <p className="leaderboard-note">
              The leaderboard shows practice buddies — real friends coming in a future update!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default RewardsScreen

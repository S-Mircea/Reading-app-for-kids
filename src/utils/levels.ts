import contentService from '../services/ContentService'

export interface LevelInfo {
  level: number
  title: string
  /** Points needed to reach the next level, or null at the top tier */
  nextLevelPoints: number | null
}

interface LevelTier {
  level: number
  title: string
  pointsRequired: number
}

let cachedTiers: LevelTier[] | null = null

function getTiers(): LevelTier[] {
  if (!cachedTiers) {
    const levels = contentService.getLevelConfig() ?? {}
    cachedTiers = Object.entries(levels)
      .map(([level, { title, pointsRequired }]) => ({
        level: Number(level),
        title,
        pointsRequired,
      }))
      .sort((a, b) => a.pointsRequired - b.pointsRequired)
  }
  return cachedTiers
}

export function getLevelForPoints(points: number): LevelInfo {
  const tiers = getTiers()
  let current = tiers[0]
  let next: LevelTier | null = null

  for (const tier of tiers) {
    if (points >= tier.pointsRequired) {
      current = tier
    } else {
      next = tier
      break
    }
  }

  return {
    level: current.level,
    title: current.title,
    nextLevelPoints: next ? next.pointsRequired : null,
  }
}

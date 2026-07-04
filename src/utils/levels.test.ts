import { getLevelForPoints } from './levels'

describe('getLevelForPoints', () => {
  it('starts at level 1 (Reading Rookie) with 0 points', () => {
    expect(getLevelForPoints(0)).toEqual({
      level: 1,
      title: 'Reading Rookie',
      nextLevelPoints: 200,
    })
  })

  it('stays level 1 just below the level 2 threshold', () => {
    expect(getLevelForPoints(199).level).toBe(1)
  })

  it('reaches level 2 exactly at 200 points', () => {
    expect(getLevelForPoints(200)).toEqual({
      level: 2,
      title: 'Book Explorer',
      nextLevelPoints: 500,
    })
  })

  it('handles mid-tier points', () => {
    expect(getLevelForPoints(1200)).toEqual({
      level: 4,
      title: 'Page Turner',
      nextLevelPoints: 2000,
    })
  })

  it('caps at the top tier with no next level', () => {
    expect(getLevelForPoints(999999)).toEqual({
      level: 10,
      title: 'Reading Wizard',
      nextLevelPoints: null,
    })
  })
})

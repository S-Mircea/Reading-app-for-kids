import { useState } from 'react'
import { Story, StoryScene } from '../../types'
import contentService from '../../services/ContentService'
import { useApp } from '../../hooks/useApp'
import { useToast } from '../../hooks/useToast'
import { fireConfetti } from '../../utils/confetti'
import './StoriesScreen.css'

interface PlayingState {
  story: Story
  scene: StoryScene
}

const StoriesScreen = () => {
  const { storyProgress, updateStoryProgress, completeStory, addPoints } = useApp()
  const { showToast } = useToast()
  const [playing, setPlaying] = useState<PlayingState | null>(null)

  const stories = contentService.getAllStories()
  const completionBonus = contentService.getPointsConfig()?.storyCompletion ?? 25

  const progressFor = (storyId: string) => storyProgress.find((p) => p.storyId === storyId)

  const startStory = (story: Story) => {
    const saved = progressFor(story.id)
    const savedScene = saved?.currentSceneId
      ? story.scenes.find((s) => s.id === saved.currentSceneId)
      : undefined
    // Resume mid-story; endings and completed runs start fresh
    const scene = savedScene && !savedScene.isEnding ? savedScene : story.scenes[0]
    if (!savedScene || savedScene.isEnding) {
      updateStoryProgress(story.id, story.scenes[0].id)
    }
    setPlaying({ story, scene })
  }

  const restart = (story: Story) => {
    updateStoryProgress(story.id, story.scenes[0].id)
    setPlaying({ story, scene: story.scenes[0] })
  }

  const choose = (choiceText: string, nextSceneId: string, points?: number) => {
    if (!playing) return
    const next = playing.story.scenes.find((s) => s.id === nextSceneId)
    if (!next) return

    updateStoryProgress(playing.story.id, next.id, choiceText)

    if (points && points > 0) {
      addPoints(points)
      showToast(`+${points} points for a brave choice! ⭐`, 'success')
    }

    if (next.isEnding) {
      const alreadyCompleted = Boolean(progressFor(playing.story.id)?.completedAt)
      completeStory(playing.story.id, completionBonus)
      if (!alreadyCompleted) {
        fireConfetti()
      }
    }

    setPlaying({ ...playing, scene: next })
  }

  // ---------- Scene view ----------
  if (playing) {
    const { story, scene } = playing
    return (
      <div className="stories-screen">
        <div className="screen-container story-player">
          <div className="story-topbar">
            <button className="story-back" onClick={() => setPlaying(null)}>
              ← All stories
            </button>
            <span className="story-playing-title">{story.title}</span>
          </div>

          <div className="scene-card">
            <div className="scene-image" style={{ background: story.cover }}>
              <span aria-hidden="true">{scene.image ?? '📖'}</span>
            </div>
            <p className="scene-text">{scene.text}</p>

            {scene.isEnding ? (
              <div className="scene-ending">
                <div className="ending-banner">🎉 The End! 🎉</div>
                <p className="ending-note">
                  You finished this adventure and earned bonus points!
                </p>
                <div className="ending-actions">
                  <button className="btn-primary" onClick={() => restart(story)}>
                    🔁 Read again
                  </button>
                  <button className="btn-secondary" onClick={() => setPlaying(null)}>
                    ✨ More stories
                  </button>
                </div>
              </div>
            ) : (
              <div className="scene-choices">
                <p className="choices-prompt">What should happen next?</p>
                {scene.choices?.map((choice) => (
                  <button
                    key={choice.nextSceneId + choice.text}
                    className="choice-btn"
                    onClick={() => choose(choice.text, choice.nextSceneId, choice.points)}
                  >
                    <span>{choice.text}</span>
                    {choice.points ? <span className="choice-points">+{choice.points} ⭐</span> : null}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // ---------- Story list ----------
  return (
    <div className="stories-screen">
      <div className="screen-container">
        <header className="screen-header">
          <h1>✨ Interactive Stories</h1>
          <p>Choose your own adventure — every choice changes the story!</p>
        </header>

        <div className="story-grid">
          {stories.map((story, i) => {
            const saved = progressFor(story.id)
            const inProgress =
              saved?.currentSceneId &&
              !story.scenes.find((s) => s.id === saved.currentSceneId)?.isEnding &&
              saved.currentSceneId !== story.scenes[0].id
            return (
              <button
                key={story.id}
                className="story-card"
                style={{ animationDelay: `${i * 60}ms` }}
                onClick={() => startStory(story)}
                aria-label={`${inProgress ? 'Continue' : 'Start'} ${story.title}`}
              >
                <div className="story-cover" style={{ background: story.cover }}>
                  <span aria-hidden="true">{story.scenes[0].image ?? '📖'}</span>
                  {saved?.completedAt && <span className="story-done">✅ Finished</span>}
                </div>
                <div className="story-info">
                  <h3>{story.title}</h3>
                  <p>{story.description}</p>
                  <div className="story-meta">
                    <span className={`book-difficulty diff-${story.difficulty}`}>
                      {story.difficulty}
                    </span>
                    <span className="story-scenes">{story.scenes.length} scenes</span>
                  </div>
                  <span className="story-cta">{inProgress ? '▶️ Continue' : '📖 Start reading'}</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default StoriesScreen

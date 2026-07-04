# Content Data Files

This directory contains all the static content for the Reading Adventure App. All content is stored in JSON format and loaded through the ContentService.

## Files Overview

### 📚 books.json
Contains 20 books with complete metadata:
- **Fields**: id, title, author, cover (gradient), description, ageRange, genre, pages, difficulty, rating, featured
- **Genres**: Fantasy, Science Fiction, Adventure, Mystery, Science
- **Difficulty Levels**: easy, medium, hard
- **Usage**: Library screen, reading recommendations, search/filter

### 🎯 quizzes.json
Contains 4 quizzes with 5-7 questions each (23 total questions):
- **Quizzes**: Superhero Stories, Dragons & Magic, Space Adventures, Ocean Mysteries
- **Fields**: id, title, description, difficulty, points, category, questions[]
- **Question Fields**: id, question, options[], correctAnswer (index), explanation
- **Usage**: Quiz screen, knowledge testing, point rewards

### ✨ stories.json
Contains 4 interactive stories with multiple scenes and choices:
- **Stories**: The Dragon's Secret, Space Mission, Underwater Quest, Superhero Academy
- **Fields**: id, title, description, cover, difficulty, category, scenes[]
- **Scene Fields**: id, text, image (emoji), choices[], isEnding
- **Choice Fields**: text, nextSceneId, points
- **Usage**: Stories screen, interactive reading, branching narratives

### 🏅 badges.json
Contains 12 achievement badges:
- **Fields**: id, name, description, icon (emoji), unlocked
- **Badge Types**: Reading milestones, quiz achievements, streak rewards
- **Usage**: Rewards screen, achievement system, motivation

### 🎁 shop.json
Contains 8 reward shop items:
- **Fields**: id, name, description, icon (emoji), price (in points), purchased
- **Items**: Customization options, themes, special effects, companions
- **Usage**: Rewards screen, point spending, unlockables

### ⚙️ config.json
Contains app configuration and settings:
- **Sections**: app info, points system, level progression, goals, UI settings
- **Points Config**: Reward values for different activities
- **Levels**: 10 levels with titles and point requirements
- **Usage**: Global app settings, game mechanics, progression

### 🌱 seed-data.json
Contains initial/default data:
- **defaultUser**: Starting user profile
- **leaderboard**: Sample leaderboard entries
- **initialGoals**: Default reading goals
- **achievements**: Starting achievement list
- **Usage**: First-time app initialization, reset functionality

## Using ContentService

The ContentService provides easy access to all content:

```typescript
import contentService from '../services/ContentService'

// Get all books
const allBooks = contentService.getAllBooks()

// Search books
const searchResults = contentService.searchBooks('dragon')

// Filter by genre
const fantasyBooks = contentService.getBooksByGenre('Fantasy')

// Get featured books
const featured = contentService.getFeaturedBooks()

// Get a specific book
const book = contentService.getBookById('book-1')

// Get all quizzes
const quizzes = contentService.getAllQuizzes()

// Get quiz by difficulty
const easyQuizzes = contentService.getQuizzesByDifficulty('easy')

// Get all stories
const stories = contentService.getAllStories()

// Get all badges
const badges = contentService.getAllBadges()

// Get shop items
const shopItems = contentService.getAllShopItems()

// Get config
const config = contentService.getConfig()
const pointsConfig = contentService.getPointsConfig()
const mascot = contentService.getMascot()

// Get default user
const defaultUser = contentService.getDefaultUser()

// Get leaderboard
const leaderboard = contentService.getLeaderboard()

// Get achievements
const achievements = contentService.getAllAchievements()

// Utility methods
const genres = contentService.getGenres()
const categories = contentService.getCategories()
const stats = contentService.getTotalContent()
```

## Content Guidelines

### When Adding Books:
- Use creative fictional titles and authors
- Provide clear, engaging descriptions (1-2 sentences)
- Use gradient backgrounds for variety
- Ratings should be realistic (4.0-5.0)
- Specify appropriate age ranges
- Mark special books as featured

### When Adding Quiz Questions:
- Questions should be age-appropriate (6-12 years)
- Provide 4 options (A, B, C, D)
- Only one correct answer
- Include helpful explanations
- Keep questions fun and educational

### When Adding Story Scenes:
- Keep text simple and engaging
- Use emojis for visual appeal
- Provide 2-3 meaningful choices per scene
- Include points rewards for choices
- Mark final scenes with isEnding: true

### When Adding Badges:
- Clear, achievable requirements
- Fun, motivating names
- Use appropriate emojis
- Balance difficulty (easy to hard)

### When Adding Shop Items:
- Price items reasonably (200-600 points)
- Creative, appealing descriptions
- Items should feel valuable
- Use fun emojis for icons

## Content Statistics

- **Total Books**: 20
- **Total Quizzes**: 4
- **Total Quiz Questions**: 23
- **Total Stories**: 4
- **Total Story Scenes**: 19
- **Total Badges**: 12
- **Total Shop Items**: 8

## Expanding Content

To add more content:

1. Edit the appropriate JSON file
2. Follow the existing structure
3. Ensure all required fields are included
4. Test that the app builds successfully
5. Verify content appears in the UI

The ContentService will automatically load new content on app startup.

## Type Safety

All content is TypeScript-typed through interfaces in `src/types/index.ts`:
- Book
- Quiz, QuizQuestion
- Story, StoryScene, StoryChoice
- Badge
- Achievement
- ShopItem (defined in ContentService)

This ensures type safety when working with content throughout the app.

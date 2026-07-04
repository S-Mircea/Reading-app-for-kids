# 📚 Reading Adventure App

An interactive, gamified reading application designed to make reading fun and engaging for children aged 6-12! This modern web application is built with React, TypeScript, and features a comprehensive reward system to make reading feel like an adventure.

## 🚀 Tech Stack

- **React 18** - Modern UI framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and dev server
- **React Router** - Client-side routing
- **Context API** - Global state management
- **LocalStorage** - Data persistence
- **CSS3** - Styling with CSS variables and animations

## 📁 Project Structure

```
src/
├── components/
│   ├── navigation/      # Navigation bar component
│   ├── screens/         # Main screen components
│   │   ├── WelcomeScreen.tsx    ✅ Completed
│   │   ├── HomeScreen.tsx       ✅ Completed
│   │   ├── LibraryScreen.tsx    🚧 In Progress
│   │   ├── StoriesScreen.tsx    🚧 Planned
│   │   ├── QuizScreen.tsx       🚧 Planned
│   │   ├── RewardsScreen.tsx    🚧 Planned
│   │   └── ProfileScreen.tsx    🚧 Planned
│   ├── shared/          # Shared/reusable components
│   └── ui/              # UI component library
├── contexts/            # React Context providers
│   └── AppContext.tsx   # Global app state
├── data/                # JSON data files
│   ├── books.json       # Book catalog
│   ├── quizzes.json     # Quiz questions
│   └── stories.json     # Interactive stories
├── hooks/               # Custom React hooks
├── services/            # Service layer
│   └── StorageService.ts # LocalStorage management
├── styles/              # CSS files
│   ├── index.css        # Global styles
│   └── App.css          # App-level styles
├── types/               # TypeScript type definitions
│   └── index.ts         # All app types
├── utils/               # Utility functions
├── App.tsx              # Root component
└── main.tsx             # App entry point
```

## 🌟 Features

### ✅ Completed Features

#### 🏠 Welcome Screen
- Animated hero section with mascot (Ollie the Owl)
- Feature highlights
- Statistics display
- Smooth animations and transitions

#### 🏠 Home Dashboard
- Personalized greeting
- User level and streak display
- Progress statistics (points, books completed, minutes read)
- Daily reading goal with progress bar
- Quick action cards for all sections
- Continue reading list for in-progress books

#### 🧭 Navigation
- Sticky navigation bar with gradient background
- Active route highlighting
- Responsive mobile menu
- Real-time points display

#### 💾 Data Management
- StorageService for localStorage operations
- Global state management with Context API
- Automatic data persistence
- Data versioning support

### 🚧 Planned Features

#### 📖 Book Library
- Extensive book catalog with covers
- Search functionality
- Filter by genre, difficulty, age range
- Book details modal
- Reading progress tracking

#### ✨ Interactive Stories
- Choose-your-own-adventure stories
- Animated story scenes
- Interactive word definitions
- Progress tracking
- Points for completion

#### 🎯 Quiz System
- Multiple-choice quizzes
- Various difficulty levels
- Instant feedback
- Points for correct answers
- Quiz results and history

#### 🏆 Rewards & Achievements
- Badge collection
- Achievement tracking
- Reward shop
- Leaderboard
- Unlockable avatars and themes

#### 👤 Profile
- User profile customization
- Avatar selection
- Reading statistics
- Goal setting
- Multi-user support

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
cd Reading-app-for-kids
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:3000`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## 📊 Development Progress

### Sprint 1-2: Foundation (✅ Completed)

- [✅] Set up React + TypeScript + Vite project
- [✅] Implement routing and navigation
- [✅] Create Welcome and Home screens
- [✅] Set up state management (Context API)
- [✅] Implement StorageService
- [⬜] Extract content to JSON files
- [⬜] Create reusable UI components

### Sprint 3-4: Content & Library (📋 Next)

- [⬜] Extract books, quizzes, stories to JSON
- [⬜] Complete Library screen with search/filters
- [⬜] Add book reading functionality
- [⬜] Implement working quiz system
- [⬜] Add data validation

### Sprint 5-6: Features (📋 Planned)

- [⬜] Multi-user profiles
- [⬜] Text-to-speech for stories
- [⬜] Complete achievement system
- [⬜] Parent dashboard
- [⬜] Offline support

### Sprint 7-8: Backend (📋 Planned)

- [⬜] Firebase setup
- [⬜] Authentication
- [⬜] Cloud sync
- [⬜] Real-time features

## 🎨 Design System

### Colors

- **Primary**: `#6366f1` (Indigo)
- **Secondary**: `#ec4899` (Pink)
- **Success**: `#10b981` (Green)
- **Warning**: `#f59e0b` (Amber)
- **Danger**: `#ef4444` (Red)

### Typography

- **Font Family**: System font stack
- **Sizes**: `xs` (12px) to `4xl` (36px)
- **Weights**: 400 (normal), 600 (semibold), 700 (bold), 800 (extrabold)

### Spacing

- Uses consistent spacing scale: `xs`, `sm`, `md`, `lg`, `xl`, `2xl`
- Based on `rem` units for accessibility

## 📝 Type Definitions

Key TypeScript interfaces:

- `User` - User profile and stats
- `Book` - Book metadata and content
- `BookProgress` - Reading progress tracking
- `Quiz` - Quiz data and questions
- `QuizResult` - Quiz completion data
- `Story` - Interactive story data
- `Achievement` - Achievement/badge data
- `AppState` - Global application state

## 🔄 State Management

The app uses React Context API for state management:

- **AppContext**: Global app state
  - User data
  - Book progress
  - Quiz results
  - Story progress
  - Achievements

### Available Context Methods

- `updateUser(updates)` - Update user profile
- `addPoints(points)` - Add points to user
- `updateBookProgress(bookId, progress)` - Update reading progress
- `addQuizResult(result)` - Save quiz result
- `updateStoryProgress(storyId, sceneId, choice)` - Update story progress
- `unlockAchievement(achievementId)` - Unlock an achievement
- `resetApp()` - Reset all data

## 🗂️ Old Version

The original vanilla HTML/CSS/JS version has been preserved in the `old-version/` directory for reference.

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

### Deployment Options

- **Vercel**: Connect your Git repository
- **Netlify**: Drag and drop `dist/` folder
- **Firebase Hosting**: `firebase deploy`
- **GitHub Pages**: Use `gh-pages` package

## 🐛 Known Issues

- [ ] Search functionality not yet implemented
- [ ] Filter tabs placeholder (not functional)
- [ ] Book content needs to be populated
- [ ] Quiz system needs migration

## 📚 Next Steps

1. **Extract Content** - Move books, quizzes, and stories to JSON files
2. **Build UI Library** - Create reusable Button, Card, Modal, Badge components
3. **Complete Library Screen** - Implement search and filter functionality
4. **Migrate Quiz System** - Port quiz functionality to React
5. **Add Real Content** - Populate with actual books and quiz questions
6. **Testing** - Add unit and integration tests
7. **Accessibility** - ARIA labels and keyboard navigation
8. **Backend** - Set up Firebase for cloud sync

## 🤝 Contributing

This is a personal project, but suggestions and feedback are welcome!

## 📄 License

Private project for portfolio purposes.

## 🎯 Goals

- **Phase 1**: Modernize web app with React/TypeScript ✅ In Progress
- **Phase 2**: Add backend with Firebase 📋 Planned
- **Phase 3**: Build React Native mobile app 📋 Planned

---

**Current Status**: Foundation complete, beginning content migration and feature implementation.

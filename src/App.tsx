import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './contexts/AppContext'
import WelcomeScreen from './components/screens/WelcomeScreen'
import HomeScreen from './components/screens/HomeScreen'
import LibraryScreen from './components/screens/LibraryScreen'
import StoriesScreen from './components/screens/StoriesScreen'
import QuizScreen from './components/screens/QuizScreen'
import RewardsScreen from './components/screens/RewardsScreen'
import ProfileScreen from './components/screens/ProfileScreen'
import Navigation from './components/navigation/Navigation'
import './styles/App.css'

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="app">
          <Routes>
            <Route path="/" element={<WelcomeScreen />} />
            <Route
              path="/home"
              element={
                <>
                  <Navigation />
                  <HomeScreen />
                </>
              }
            />
            <Route
              path="/library"
              element={
                <>
                  <Navigation />
                  <LibraryScreen />
                </>
              }
            />
            <Route
              path="/stories"
              element={
                <>
                  <Navigation />
                  <StoriesScreen />
                </>
              }
            />
            <Route
              path="/quiz"
              element={
                <>
                  <Navigation />
                  <QuizScreen />
                </>
              }
            />
            <Route
              path="/rewards"
              element={
                <>
                  <Navigation />
                  <RewardsScreen />
                </>
              }
            />
            <Route
              path="/profile"
              element={
                <>
                  <Navigation />
                  <ProfileScreen />
                </>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AppProvider>
  )
}

export default App

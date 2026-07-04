import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AppProvider } from './contexts/AppContext'
import { ToastProvider } from './components/ui/Toast'
import ErrorBoundary from './components/ui/ErrorBoundary'
import WelcomeScreen from './components/screens/WelcomeScreen'
import HomeScreen from './components/screens/HomeScreen'
import LibraryScreen from './components/screens/LibraryScreen'
import StoriesScreen from './components/screens/StoriesScreen'
import QuizScreen from './components/screens/QuizScreen'
import RewardsScreen from './components/screens/RewardsScreen'
import ProfileScreen from './components/screens/ProfileScreen'
import Navigation from './components/navigation/Navigation'
import BottomNav from './components/navigation/BottomNav'
import './styles/App.css'

function AppLayout() {
  return (
    <div className="app-shell">
      <Navigation />
      <main className="app-main">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <ToastProvider>
          <BrowserRouter>
            <div className="app">
              <Routes>
                <Route path="/" element={<WelcomeScreen />} />
                <Route element={<AppLayout />}>
                  <Route path="/home" element={<HomeScreen />} />
                  <Route path="/library" element={<LibraryScreen />} />
                  <Route path="/stories" element={<StoriesScreen />} />
                  <Route path="/quiz" element={<QuizScreen />} />
                  <Route path="/rewards" element={<RewardsScreen />} />
                  <Route path="/profile" element={<ProfileScreen />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </BrowserRouter>
        </ToastProvider>
      </AppProvider>
    </ErrorBoundary>
  )
}

export default App

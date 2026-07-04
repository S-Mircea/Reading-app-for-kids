import { Component, ErrorInfo, ReactNode } from 'react'
import './ErrorBoundary.css'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unexpected error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-screen">
          <div className="error-card">
            <div className="error-mascot" aria-hidden="true">
              🦉
            </div>
            <h1>Oops! Ollie tripped over a book pile.</h1>
            <p>Something went wrong, but don't worry — your reading progress is safe.</p>
            <button className="error-reload" onClick={() => window.location.reload()}>
              🔄 Try Again
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

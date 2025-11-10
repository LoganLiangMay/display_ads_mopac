// Error Boundary Component
// Catches React errors and displays user-friendly error UI

import { Component } from 'react'
import { Alert } from '@/common/Alert'
import { Button } from '@/common/Button'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }
  
  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
  }
  
  handleReset = () => {
    this.setState({ hasError: false, error: null })
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-8">
          <div className="max-w-md w-full">
            <Alert variant="error" title="Something went wrong">
              <p className="mb-4">
                An unexpected error occurred. Please try refreshing the page.
              </p>
              <div className="flex gap-2">
                <Button onClick={this.handleReset} variant="primary" size="sm">
                  Try Again
                </Button>
                <Button onClick={() => window.location.reload()} variant="secondary" size="sm">
                  Refresh Page
                </Button>
              </div>
            </Alert>
          </div>
        </div>
      )
    }
    
    return this.props.children
  }
}


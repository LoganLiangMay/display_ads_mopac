import { Authenticator } from '@aws-amplify/ui-react'
import '@aws-amplify/ui-react/styles.css'
import Dashboard from './components/Dashboard.jsx'
import Button from './components/primitives/Button.jsx'
import './App.css'

function App() {
  return (
    <Authenticator>
      {({ signOut, user }) => (
        <div className="app-container">
          <header className="app-header">
            <div className="app-header-content">
              <h1>Marin Platform</h1>
              <div className="user-info">
                <span>Welcome, {user.signInDetails?.loginId}</span>
                <Button onClick={signOut} variant="secondary" size="sm">
                  Sign Out
                </Button>
              </div>
            </div>
          </header>
          <Dashboard user={user} />
        </div>
      )}
    </Authenticator>
  )
}

export default App

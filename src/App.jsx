import { Authenticator } from '@aws-amplify/ui-react'
import '@aws-amplify/ui-react/styles.css'
import Dashboard from './components/Dashboard.jsx'
import './App.css'

function App() {
  return (
    <Authenticator>
      {({ signOut, user }) => (
        <div className="app-container">
          <header className="app-header">
            <h1>Marin Platform</h1>
            <div className="user-info">
              <span>Welcome, {user.signInDetails?.loginId}</span>
              <button onClick={signOut} className="sign-out-btn">
                Sign Out
              </button>
            </div>
          </header>
          <Dashboard user={user} />
        </div>
      )}
    </Authenticator>
  )
}

export default App

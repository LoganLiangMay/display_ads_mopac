import { useState } from 'react'
import DirectHit from './DirectHit.jsx'
import AgentPath from './AgentPath.jsx'
import './Dashboard.css'

const Dashboard = ({ user }) => {
  const [selectedMode, setSelectedMode] = useState('direct') // 'direct' or 'agent'

  return (
    <div className="dashboard">
      <div className="mode-selector">
        <button
          className={`mode-btn ${selectedMode === 'direct' ? 'active' : ''}`}
          onClick={() => setSelectedMode('direct')}
        >
          Direct Hit
          <span className="mode-description">Choose a specific service</span>
        </button>
        <button
          className={`mode-btn ${selectedMode === 'agent' ? 'active' : ''}`}
          onClick={() => setSelectedMode('agent')}
        >
          Agent Path
          <span className="mode-description">Let AI route your request</span>
        </button>
      </div>

      <div className="dashboard-content">
        {selectedMode === 'direct' ? (
          <DirectHit user={user} />
        ) : (
          <AgentPath user={user} />
        )}
      </div>
    </div>
  )
}

export default Dashboard

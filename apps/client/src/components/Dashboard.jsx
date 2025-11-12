import { useAppStore } from '../stores/appStore.js'
import LeftPanel from './layout/LeftPanel.jsx'
import CenterPanel from './layout/CenterPanel.jsx'
import RightPanel from './layout/RightPanel.jsx'
import Button from './primitives/Button.jsx'
import './Dashboard.css'

const Dashboard = ({ user }) => {
  const { leftPanelCollapsed, rightPanelCollapsed, toggleLeftPanel, toggleRightPanel } = useAppStore()

  return (
    <div className="dashboard">
      <div className="dashboard-layout">
        {/* Left Panel - Management */}
        <div className={`dashboard-left ${leftPanelCollapsed ? 'collapsed' : ''}`}>
          <LeftPanel />
        </div>

        {/* Center Panel - Main Work Area with Tabs */}
        <div className="dashboard-center">
          <CenterPanel />
        </div>

        {/* Right Panel - Agent Chat */}
        <div className={`dashboard-right ${rightPanelCollapsed ? 'collapsed' : ''}`}>
          <RightPanel />
        </div>
      </div>

      {/* Panel Toggle Buttons */}
      <button
        className="panel-toggle panel-toggle-left"
        onClick={toggleLeftPanel}
        title={leftPanelCollapsed ? 'Show left panel' : 'Hide left panel'}
      >
        {leftPanelCollapsed ? '→' : '←'}
      </button>

      <button
        className="panel-toggle panel-toggle-right"
        onClick={toggleRightPanel}
        title={rightPanelCollapsed ? 'Show right panel' : 'Hide right panel'}
      >
        {rightPanelCollapsed ? '←' : '→'}
      </button>
    </div>
  )
}

export default Dashboard

import { useAppStore } from '../../stores/appStore.js'
import Stack from '../primitives/Stack.jsx'
import Card from '../primitives/Card.jsx'
import Badge from '../primitives/Badge.jsx'
import { getAllModules } from '../../utils/moduleRegistry.js'
import './LeftPanel.css'

const LeftPanel = () => {
  const { leftPanelCollapsed, selectedModule, setSelectedModule } = useAppStore()
  const modules = getAllModules()

  if (leftPanelCollapsed) {
    return (
      <div className="left-panel collapsed">
        <div className="panel-header-collapsed">
          <span>📋</span>
        </div>
      </div>
    )
  }

  return (
    <div className="left-panel">
      <div className="panel-header">
        <h3>Modules</h3>
        <Badge variant="neutral">{modules.length}</Badge>
      </div>
      
      <Stack spacing="2" className="module-list">
        {modules.map((module) => (
          <button
            key={module.id}
            className={`module-list-item ${selectedModule === module.id ? 'active' : ''}`}
            onClick={() => setSelectedModule(module.id)}
          >
            <span className="module-icon">{module.icon}</span>
            <div className="module-info">
              <div className="module-name">{module.name}</div>
              <div className="module-description">{module.description}</div>
            </div>
          </button>
        ))}
      </Stack>

      <div className="panel-footer">
        <button className="panel-action">
          <span>⚙️</span>
          <span>Settings</span>
        </button>
      </div>
    </div>
  )
}

export default LeftPanel


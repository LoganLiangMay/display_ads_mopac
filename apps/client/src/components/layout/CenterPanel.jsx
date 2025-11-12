import { useAppStore } from '../../stores/appStore.js'
import Stack from '../primitives/Stack.jsx'
import Grid from '../primitives/Grid.jsx'
import { getAllModules } from '../../utils/moduleRegistry.js'
import './CenterPanel.css'

const CenterPanel = () => {
  const { activeTab, setActiveTab, selectedModule, moduleSuggestions } = useAppStore()
  const modules = getAllModules()

  const tabs = [
    { id: 'modules', label: 'All Modules', icon: '📦' },
    { id: 'analytics', label: 'Analytics', icon: '📊' },
    { id: 'history', label: 'History', icon: '📜' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ]

  const renderModules = () => {
    // If a module is selected, show only that one in detail
    if (selectedModule) {
      const module = modules.find(m => m.id === selectedModule)
      if (module) {
        const ModuleComponent = module.component
        const initialData = moduleSuggestions[module.id] || null
        
        return (
          <div className="module-detail-view">
            <ModuleComponent
              key={module.id}
              initialData={initialData}
              onSuccess={(result) => {
                console.log(`${module.name} completed:`, result)
              }}
              onError={(error) => {
                console.error(`${module.name} error:`, error)
              }}
            />
          </div>
        )
      }
    }

    // Otherwise show all modules in a grid
    return (
      <Grid columns="auto" gap="6">
        {modules.map((module) => {
          const ModuleComponent = module.component
          const initialData = moduleSuggestions[module.id] || null
          
          return (
            <ModuleComponent
              key={module.id}
              initialData={initialData}
              onSuccess={(result) => {
                console.log(`${module.name} completed:`, result)
              }}
              onError={(error) => {
                console.error(`${module.name} error:`, error)
              }}
            />
          )
        })}
      </Grid>
    )
  }

  return (
    <div className="center-panel">
      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'modules' && (
          <Stack spacing="6">
            {selectedModule && (
              <div className="breadcrumb">
                <button 
                  className="breadcrumb-link"
                  onClick={() => useAppStore.getState().setSelectedModule(null)}
                >
                  All Modules
                </button>
                <span className="breadcrumb-separator">/</span>
                <span className="breadcrumb-current">
                  {modules.find(m => m.id === selectedModule)?.name}
                </span>
              </div>
            )}
            {renderModules()}
          </Stack>
        )}

        {activeTab === 'analytics' && (
          <div className="placeholder-content">
            <span style={{ fontSize: '3rem' }}>📊</span>
            <h3>Analytics</h3>
            <p>Performance metrics and insights coming soon</p>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="placeholder-content">
            <span style={{ fontSize: '3rem' }}>📜</span>
            <h3>History</h3>
            <p>View your past module executions and results</p>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="placeholder-content">
            <span style={{ fontSize: '3rem' }}>⚙️</span>
            <h3>Settings</h3>
            <p>Configure your preferences and integrations</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default CenterPanel


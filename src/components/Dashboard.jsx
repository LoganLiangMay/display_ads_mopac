import { useState } from 'react'
import Container from './primitives/Container.jsx'
import Stack from './primitives/Stack.jsx'
import Grid from './primitives/Grid.jsx'
import AgentChat from './AgentChat.jsx'
import { getAllModules } from '../utils/moduleRegistry.js'
import './Dashboard.css'

const Dashboard = ({ user }) => {
  const [moduleSuggestions, setModuleSuggestions] = useState({})
  const modules = getAllModules()

  const handleModuleSuggestion = (suggestions) => {
    // Agent can suggest initial data for modules
    // suggestions format: { 'ad-fraud': { campaignId: '123', ... }, ... }
    setModuleSuggestions(suggestions)
  }

  return (
    <div className="dashboard">
      <Container size="2xl">
        <Stack spacing="8">
          <div className="dashboard-header">
            <h2>Service Modules</h2>
            <p className="dashboard-subtitle">
              Use modules directly or let the AI agent help you. All modules support both manual and agent-driven workflows.
            </p>
          </div>

          <div className="dashboard-layout">
            <div className="dashboard-agent">
              <AgentChat onModuleSuggestion={handleModuleSuggestion} />
            </div>

            <div className="dashboard-modules">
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
            </div>
          </div>
        </Stack>
      </Container>
    </div>
  )
}

export default Dashboard

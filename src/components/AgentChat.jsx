import { useState } from 'react'
import Card from './primitives/Card.jsx'
import Stack from './primitives/Stack.jsx'
import TextArea from './primitives/TextArea.jsx'
import Button from './primitives/Button.jsx'
import Alert from './primitives/Alert.jsx'
import Badge from './primitives/Badge.jsx'
import { submitToAgent, pollAgentResult } from '../utils/api.js'
import './AgentChat.css'

const AgentChat = ({ onModuleSuggestion }) => {
  const [request, setRequest] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [status, setStatus] = useState(null)
  const [response, setResponse] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!request.trim()) {
      setError('Please enter a request')
      return
    }

    setLoading(true)
    setError(null)
    setResponse(null)
    setStatus('Submitting to agent...')

    try {
      // Submit to agent
      const { jobId } = await submitToAgent(request)
      setStatus('Agent is processing your request...')

      // Poll for results
      const result = await pollAgentResult(
        jobId,
        (currentStatus, attempt, maxAttempts) => {
          setStatus(`Processing... (${currentStatus}) - ${attempt}/${maxAttempts}`)
        }
      )

      setResponse(result)
      setStatus('Completed')

      // If agent suggests modules, notify parent
      if (result.suggestedModules && onModuleSuggestion) {
        onModuleSuggestion(result.suggestedModules)
      }

    } catch (err) {
      setError(err.message)
      setStatus(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card variant="elevated" className="agent-chat">
      <Stack spacing="4">
        <Stack direction="horizontal" align="center" spacing="3">
          <span style={{ fontSize: '1.5rem' }}>🤖</span>
          <div>
            <h3 style={{ margin: 0 }}>AI Agent Assistant</h3>
            <p style={{ 
              margin: 0, 
              fontSize: 'var(--font-size-sm)', 
              color: 'var(--color-neutral-600)' 
            }}>
              Describe what you need in plain language, and I'll help you get it done
            </p>
          </div>
        </Stack>

        <form onSubmit={handleSubmit}>
          <Stack spacing="4">
            <TextArea
              placeholder="Example: Check for fraudulent activity in my recent campaigns and refresh the copy for underperforming ads"
              value={request}
              onChange={(e) => setRequest(e.target.value)}
              rows={4}
              disabled={loading}
            />
            <div>
              <Button type="submit" loading={loading} disabled={loading}>
                {loading ? 'Processing...' : 'Send to Agent'}
              </Button>
            </div>
          </Stack>
        </form>

        {status && !error && (
          <Alert variant="info">
            {status}
          </Alert>
        )}

        {error && (
          <Alert variant="error" title="Error">
            {error}
          </Alert>
        )}

        {response && (
          <Stack spacing="3" className="agent-response">
            <div className="agent-response-header">
              <h4 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>
                Agent Response
              </h4>
              {response.servicesUsed && (
                <div className="agent-services">
                  <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-neutral-600)' }}>
                    Services:
                  </span>
                  {response.servicesUsed.map((service, idx) => (
                    <Badge key={idx} variant="primary">{service}</Badge>
                  ))}
                </div>
              )}
            </div>
            
            {response.message && (
              <p style={{ 
                margin: 0, 
                fontSize: 'var(--font-size-base)',
                lineHeight: 'var(--line-height-relaxed)'
              }}>
                {response.message}
              </p>
            )}

            {response.data && (
              <pre className="agent-response-data">
                {JSON.stringify(response.data, null, 2)}
              </pre>
            )}
          </Stack>
        )}
      </Stack>
    </Card>
  )
}

export default AgentChat


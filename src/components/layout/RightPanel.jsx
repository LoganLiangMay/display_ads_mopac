import { useAppStore } from '../../stores/appStore.js'
import { useAgentStore } from '../../stores/agentStore.js'
import Stack from '../primitives/Stack.jsx'
import TextArea from '../primitives/TextArea.jsx'
import Button from '../primitives/Button.jsx'
import Alert from '../primitives/Alert.jsx'
import Badge from '../primitives/Badge.jsx'
import { submitToAgent, pollAgentResult } from '../../utils/api.js'
import './RightPanel.css'

const RightPanel = () => {
  const { rightPanelCollapsed, setModuleSuggestions } = useAppStore()
  const {
    messages,
    addMessage,
    currentRequest,
    setCurrentRequest,
    loading,
    setLoading,
    error,
    setError,
    status,
    setStatus,
    setJobId,
  } = useAgentStore()

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!currentRequest.trim()) {
      setError('Please enter a request')
      return
    }

    // Add user message to chat
    addMessage({
      type: 'user',
      content: currentRequest,
    })

    const userRequest = currentRequest
    setCurrentRequest('')
    setLoading(true)
    setError(null)
    setStatus('Submitting to agent...')

    try {
      // Submit to agent
      const { jobId } = await submitToAgent(userRequest)
      setJobId(jobId)
      setStatus('Agent is processing your request...')

      // Poll for results
      const result = await pollAgentResult(
        jobId,
        (currentStatus, attempt, maxAttempts) => {
          setStatus(`Processing... (${currentStatus}) - ${attempt}/${maxAttempts}`)
        }
      )

      // Add agent response to chat
      addMessage({
        type: 'agent',
        content: result.message || 'Request completed',
        data: result,
      })

      setStatus('Completed')

      // If agent suggests modules, update app store
      if (result.suggestedModules) {
        setModuleSuggestions(result.suggestedModules)
      }

    } catch (err) {
      setError(err.message)
      setStatus(null)
      addMessage({
        type: 'error',
        content: err.message,
      })
    } finally {
      setLoading(false)
    }
  }

  if (rightPanelCollapsed) {
    return (
      <div className="right-panel collapsed">
        <div className="panel-header-collapsed">
          <span>🤖</span>
        </div>
      </div>
    )
  }

  return (
    <div className="right-panel">
      <div className="panel-header">
        <div className="agent-header">
          <span style={{ fontSize: '1.5rem' }}>🤖</span>
          <div>
            <h3>AI Agent</h3>
            <p className="agent-subtitle">Your intelligent assistant</p>
          </div>
        </div>
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <span style={{ fontSize: '3rem', opacity: 0.3 }}>💬</span>
            <p>Start a conversation with the AI agent</p>
          </div>
        ) : (
          <Stack spacing="4">
            {messages.map((message, idx) => (
              <div key={idx} className={`chat-message ${message.type}`}>
                <div className="message-header">
                  <span className="message-icon">
                    {message.type === 'user' ? '👤' : message.type === 'error' ? '⚠️' : '🤖'}
                  </span>
                  <span className="message-type">
                    {message.type === 'user' ? 'You' : message.type === 'error' ? 'Error' : 'Agent'}
                  </span>
                </div>
                <div className="message-content">
                  {message.content}
                </div>
                {message.data?.servicesUsed && (
                  <div className="message-services">
                    <span className="services-label">Services:</span>
                    {message.data.servicesUsed.map((service, i) => (
                      <Badge key={i} variant="primary" size="sm">{service}</Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </Stack>
        )}
      </div>

      <div className="chat-input-area">
        {status && !error && (
          <Alert variant="info" className="status-alert">
            {status}
          </Alert>
        )}

        {error && (
          <Alert variant="error" className="status-alert">
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <Stack spacing="3">
            <TextArea
              placeholder="Describe what you need..."
              value={currentRequest}
              onChange={(e) => setCurrentRequest(e.target.value)}
              rows={3}
              disabled={loading}
            />
            <Button type="submit" loading={loading} disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Processing...' : 'Send to Agent'}
            </Button>
          </Stack>
        </form>
      </div>
    </div>
  )
}

export default RightPanel


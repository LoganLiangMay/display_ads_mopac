import { useState } from 'react'
import { fetchAuthSession } from 'aws-amplify/auth'
import { apiConfig } from '../aws-config.js'
import './AgentPath.css'

const AgentPath = ({ user }) => {
  const [request, setRequest] = useState('')
  const [response, setResponse] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [jobId, setJobId] = useState(null)
  const [status, setStatus] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()

    setLoading(true)
    setError(null)
    setResponse(null)
    setStatus('Submitting to agent...')

    try {
      // Get the auth token from Cognito
      const session = await fetchAuthSession()
      const token = session.tokens?.idToken?.toString()

      // Submit to agent path
      const res = await fetch(`${apiConfig.endpoint}/api/agent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ request })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || 'Request failed')
      }

      // Store job ID for polling
      setJobId(data.jobId)
      setStatus('Request queued, agent is processing...')

      // Start polling for results
      pollForResults(data.jobId, token)

    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  const pollForResults = async (id, token) => {
    const maxAttempts = 30 // 30 attempts with 2s interval = 60s max
    let attempts = 0

    const poll = async () => {
      try {
        const res = await fetch(`${apiConfig.endpoint}/api/agent/status/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })

        const data = await res.json()

        if (data.status === 'completed') {
          setResponse(data.result)
          setStatus('Completed')
          setLoading(false)
        } else if (data.status === 'failed') {
          setError(data.error || 'Agent processing failed')
          setLoading(false)
        } else if (attempts < maxAttempts) {
          attempts++
          setStatus(`Processing... (${data.status})`)
          setTimeout(poll, 2000)
        } else {
          setError('Request timed out')
          setLoading(false)
        }
      } catch (err) {
        setError('Error polling for results: ' + err.message)
        setLoading(false)
      }
    }

    poll()
  }

  return (
    <div className="agent-path">
      <h2>Agent Path - Describe What You Need</h2>
      <p className="description">
        Tell us what you want to do in plain language. Our AI agent will understand
        your request and route it to the appropriate service(s).
      </p>

      <form onSubmit={handleSubmit} className="request-form">
        <textarea
          placeholder="Example: I need to check for fraudulent activity in my recent campaigns and refresh the copy for underperforming ads"
          value={request}
          onChange={(e) => setRequest(e.target.value)}
          rows={6}
          required
        />
        <button type="submit" disabled={loading} className="submit-btn">
          {loading ? 'Processing...' : 'Submit to Agent'}
        </button>
      </form>

      {status && (
        <div className="status-message">
          {status}
        </div>
      )}

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {response && (
        <div className="response-container">
          <h3>Agent Response:</h3>
          <div className="agent-result">
            <p><strong>Services Used:</strong> {response.servicesUsed?.join(', ')}</p>
            <pre>{JSON.stringify(response.data, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  )
}

export default AgentPath

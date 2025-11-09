import { useState } from 'react'
import { fetchAuthSession } from 'aws-amplify/auth'
import { apiConfig } from '../aws-config.js'
import './DirectHit.css'

const SERVICES = [
  { id: 'ad-fraud', name: 'Ad Fraud', description: 'Fraud detection and prevention' },
  { id: 'campaign-mgmt', name: 'Campaign Management', description: 'Manage your campaigns' },
  { id: 'bulk-create', name: 'Bulk Create', description: 'Create resources in bulk' },
  { id: 'google-display', name: 'Google Display', description: 'Google Display network operations' },
  { id: 'copy-refresh', name: 'Copy Refresh', description: 'Refresh copy and content' }
]

const DirectHit = ({ user }) => {
  const [selectedService, setSelectedService] = useState(null)
  const [requestData, setRequestData] = useState('')
  const [response, setResponse] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedService) {
      setError('Please select a service')
      return
    }

    setLoading(true)
    setError(null)
    setResponse(null)

    try {
      // Get the auth token from Cognito
      const session = await fetchAuthSession()
      const token = session.tokens?.idToken?.toString()

      // Make the API call
      const res = await fetch(`${apiConfig.endpoint}/api/direct/${selectedService.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: requestData })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || 'Request failed')
      }

      setResponse(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="direct-hit">
      <h2>Direct Hit - Select a Service</h2>

      <div className="services-grid">
        {SERVICES.map(service => (
          <button
            key={service.id}
            className={`service-card ${selectedService?.id === service.id ? 'selected' : ''}`}
            onClick={() => setSelectedService(service)}
          >
            <h3>{service.name}</h3>
            <p>{service.description}</p>
          </button>
        ))}
      </div>

      {selectedService && (
        <form onSubmit={handleSubmit} className="request-form">
          <h3>Request for: {selectedService.name}</h3>
          <textarea
            placeholder="Enter your request data (JSON or plain text)"
            value={requestData}
            onChange={(e) => setRequestData(e.target.value)}
            rows={6}
            required
          />
          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Sending...' : 'Send Request'}
          </button>
        </form>
      )}

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {response && (
        <div className="response-container">
          <h3>Response:</h3>
          <pre>{JSON.stringify(response, null, 2)}</pre>
        </div>
      )}
    </div>
  )
}

export default DirectHit

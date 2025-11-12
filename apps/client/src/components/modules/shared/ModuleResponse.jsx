import Stack from '../../primitives/Stack.jsx'
import './ModuleResponse.css'

const ModuleResponse = ({ title = 'Response', data }) => {
  if (!data) return null

  return (
    <Stack spacing="3" className="module-response">
      <h4 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>{title}</h4>
      <pre className="module-response-content">
        {typeof data === 'string' ? data : JSON.stringify(data, null, 2)}
      </pre>
    </Stack>
  )
}

export default ModuleResponse


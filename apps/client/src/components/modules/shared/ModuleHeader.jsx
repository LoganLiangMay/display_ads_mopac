import Stack from '../../primitives/Stack.jsx'
import Badge from '../../primitives/Badge.jsx'

const ModuleHeader = ({ title, description, status, icon }) => {
  return (
    <Stack spacing="3">
      <Stack direction="horizontal" align="center" justify="between">
        <Stack direction="horizontal" align="center" spacing="3">
          {icon && <span style={{ fontSize: '1.5rem' }}>{icon}</span>}
          <h3 style={{ margin: 0 }}>{title}</h3>
        </Stack>
        {status && <Badge variant={status.variant || 'neutral'}>{status.text}</Badge>}
      </Stack>
      {description && (
        <p style={{ 
          margin: 0, 
          fontSize: 'var(--font-size-sm)', 
          color: 'var(--color-neutral-600)' 
        }}>
          {description}
        </p>
      )}
    </Stack>
  )
}

export default ModuleHeader


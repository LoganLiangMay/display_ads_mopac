import Alert from '../../primitives/Alert.jsx'

const ModuleStatus = ({ type, message, title }) => {
  if (!message) return null

  const variantMap = {
    error: 'error',
    success: 'success',
    loading: 'info',
    info: 'info',
    warning: 'warning',
  }

  return (
    <Alert variant={variantMap[type] || 'info'} title={title}>
      {message}
    </Alert>
  )
}

export default ModuleStatus


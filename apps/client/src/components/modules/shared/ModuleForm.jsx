import { useState } from 'react'
import Stack from '../../primitives/Stack.jsx'
import Button from '../../primitives/Button.jsx'

const ModuleForm = ({ onSubmit, children, submitLabel = 'Submit', loading = false }) => {
  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(e)
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack spacing="4">
        {children}
        <div>
          <Button type="submit" loading={loading} disabled={loading}>
            {submitLabel}
          </Button>
        </div>
      </Stack>
    </form>
  )
}

export default ModuleForm


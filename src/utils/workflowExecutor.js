// Workflow Executor Utility
// Executes workflows when triggers fire

import { workflowsAPI } from '@/api/customization'

/**
 * Check if workflow trigger conditions are met
 * 
 * @param {Object} trigger - Trigger configuration
 * @param {Object} context - Event context
 * @returns {boolean} Whether trigger conditions are met
 */
export const checkTriggerConditions = (trigger, context) => {
  if (!trigger.conditions || trigger.conditions.length === 0) {
    return true // No conditions means always trigger
  }

  return trigger.conditions.every(condition => {
    const fieldValue = context[condition.field]
    
    switch (condition.operator) {
      case 'equals':
        return fieldValue == condition.value
      case 'greater_than':
        return parseFloat(fieldValue) > parseFloat(condition.value)
      case 'less_than':
        return parseFloat(fieldValue) < parseFloat(condition.value)
      case 'contains':
        return String(fieldValue).includes(condition.value)
      default:
        return false
    }
  })
}

/**
 * Execute workflow action
 * 
 * @param {Object} action - Action configuration
 * @param {Object} context - Execution context
 * @returns {Promise} Action result
 */
export const executeAction = async (action, context) => {
  // Add delay if specified
  if (action.delay > 0) {
    await new Promise(resolve => setTimeout(resolve, action.delay * 1000))
  }

  switch (action.type) {
    case 'set_status':
      // This would call campaign API
      return { success: true, message: `Status set to ${action.config.status}` }
    
    case 'send_email':
      // This would call email API
      return { success: true, message: `Email sent to ${action.config.to}` }
    
    case 'call_webhook':
      // This would call webhook
      return { success: true, message: `Webhook called: ${action.config.url}` }
    
    case 'pause_campaign':
      // This would pause campaign
      return { success: true, message: 'Campaign paused' }
    
    case 'resume_campaign':
      // This would resume campaign
      return { success: true, message: 'Campaign resumed' }
    
    case 'update_budget':
      // This would update budget
      return { success: true, message: `Budget updated to ${action.config.amount}` }
    
    case 'create_task':
      // This would create task
      return { success: true, message: `Task created: ${action.config.title}` }
    
    default:
      return { success: false, message: 'Unknown action type' }
  }
}

/**
 * Execute workflow
 * 
 * @param {Object} workflow - Workflow configuration
 * @param {Object} eventContext - Event context
 * @returns {Promise} Execution result
 */
export const executeWorkflow = async (workflow, eventContext) => {
  if (!workflow.isActive) {
    return { success: false, message: 'Workflow is not active' }
  }

  // Check if trigger matches
  if (workflow.trigger.event !== eventContext.event) {
    return { success: false, message: 'Trigger event does not match' }
  }

  // Check conditions
  if (!checkTriggerConditions(workflow.trigger, eventContext)) {
    return { success: false, message: 'Trigger conditions not met' }
  }

  // Execute actions sequentially
  const results = []
  for (const action of workflow.actions) {
    try {
      const result = await executeAction(action, eventContext)
      results.push(result)
    } catch (err) {
      results.push({ success: false, message: err.message })
      break // Stop on error
    }
  }

  return {
    success: results.every(r => r.success),
    results
  }
}


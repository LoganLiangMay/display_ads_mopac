// Customization API endpoints
// Handles custom metrics, templates, workflows, and preferences

import { apiClient } from './client'
import { ENDPOINTS } from './endpoints'

/**
 * Custom Metrics API
 */
export const customMetricsAPI = {
  /**
   * Get all custom metrics for current user
   */
  getAll: async () => {
    const response = await apiClient.get(ENDPOINTS.CUSTOM_METRICS)
    return response.metrics || []
  },

  /**
   * Create a new custom metric
   */
  create: async (metric) => {
    const response = await apiClient.post(ENDPOINTS.CUSTOM_METRICS, metric)
    return response.metric
  },

  /**
   * Update an existing custom metric
   */
  update: async (metricId, updates) => {
    const response = await apiClient.patch(`${ENDPOINTS.CUSTOM_METRICS}/${metricId}`, updates)
    return response.metric
  },

  /**
   * Delete a custom metric
   */
  delete: async (metricId) => {
    await apiClient.delete(`${ENDPOINTS.CUSTOM_METRICS}/${metricId}`)
    return { success: true }
  }
}

/**
 * Templates API
 */
export const templatesAPI = {
  /**
   * Get all campaign templates for current user
   */
  getAll: async () => {
    const response = await apiClient.get(ENDPOINTS.TEMPLATES)
    return response.templates || []
  },

  /**
   * Create a new template
   */
  create: async (template) => {
    const response = await apiClient.post(ENDPOINTS.TEMPLATES, template)
    return response.template
  },

  /**
   * Update an existing template
   */
  update: async (templateId, updates) => {
    const response = await apiClient.patch(`${ENDPOINTS.TEMPLATES}/${templateId}`, updates)
    return response.template
  },

  /**
   * Delete a template
   */
  delete: async (templateId) => {
    await apiClient.delete(`${ENDPOINTS.TEMPLATES}/${templateId}`)
    return { success: true }
  },

  /**
   * Use a template to create a campaign
   */
  useTemplate: async (templateId, transformRules = {}) => {
    const response = await apiClient.post(`${ENDPOINTS.TEMPLATES}/${templateId}/use`, {
      transformRules
    })
    return response.campaign
  }
}

/**
 * Workflows API
 */
export const workflowsAPI = {
  /**
   * Get all workflows for current user
   */
  getAll: async () => {
    const response = await apiClient.get(ENDPOINTS.WORKFLOWS)
    return response.workflows || []
  },

  /**
   * Create a new workflow
   */
  create: async (workflow) => {
    const response = await apiClient.post(ENDPOINTS.WORKFLOWS, workflow)
    return response.workflow
  },

  /**
   * Update an existing workflow
   */
  update: async (workflowId, updates) => {
    const response = await apiClient.patch(`${ENDPOINTS.WORKFLOWS}/${workflowId}`, updates)
    return response.workflow
  },

  /**
   * Delete a workflow
   */
  delete: async (workflowId) => {
    await apiClient.delete(`${ENDPOINTS.WORKFLOWS}/${workflowId}`)
    return { success: true }
  },

  /**
   * Execute a workflow manually
   */
  execute: async (workflowId, context = {}) => {
    const response = await apiClient.post(`${ENDPOINTS.WORKFLOWS}/${workflowId}/execute`, context)
    return response.result
  }
}

/**
 * Preferences API
 */
export const preferencesAPI = {
  /**
   * Get user preferences
   */
  get: async () => {
    const response = await apiClient.get(ENDPOINTS.PREFERENCES)
    return response.preferences || {}
  },

  /**
   * Update user preferences
   */
  update: async (preferences) => {
    const response = await apiClient.patch(ENDPOINTS.PREFERENCES, preferences)
    return response.preferences
  },

  /**
   * Sync preferences (merge local and remote)
   */
  sync: async (localPreferences) => {
    const response = await apiClient.post(ENDPOINTS.PREFERENCES_SYNC, {
      localPreferences
    })
    return response.preferences
  }
}


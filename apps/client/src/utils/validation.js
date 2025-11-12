// Validation Utilities
// Form validation schemas and helpers

/**
 * Campaign Form Validation Schema
 * Based on PRD requirements
 */
export const campaignFormSchema = {
  name: {
    required: true,
    minLength: 3,
    maxLength: 100,
    errorMessages: {
      required: 'Campaign name is required',
      minLength: 'Campaign name must be at least 3 characters',
      maxLength: 'Campaign name must be no more than 100 characters'
    }
  },
  budget: {
    daily: {
      min: 10,
      max: 10000,
      errorMessages: {
        min: 'Daily budget must be at least $10',
        max: 'Daily budget must be no more than $10,000'
      }
    },
    total: {
      min: 100,
      max: 100000,
      errorMessages: {
        min: 'Total budget must be at least $100',
        max: 'Total budget must be no more than $100,000'
      }
    }
  },
  status: {
    required: true,
    allowedValues: ['active', 'paused', 'ended']
  }
}

/**
 * Validate campaign form
 * @param {Object} formData - Form data to validate
 * @returns {Object} Validation result with isValid and errors
 */
export const validateCampaignForm = (formData) => {
  const errors = {}
  
  // Validate name
  if (!formData.name || formData.name.trim().length === 0) {
    errors.name = campaignFormSchema.name.errorMessages.required
  } else if (formData.name.length < campaignFormSchema.name.minLength) {
    errors.name = campaignFormSchema.name.errorMessages.minLength
  } else if (formData.name.length > campaignFormSchema.name.maxLength) {
    errors.name = campaignFormSchema.name.errorMessages.maxLength
  }
  
  // Validate budget
  if (formData.budget?.daily !== undefined && formData.budget.daily !== null && formData.budget.daily !== '') {
    const dailyBudget = Number(formData.budget.daily)
    if (isNaN(dailyBudget) || dailyBudget < campaignFormSchema.budget.daily.min) {
      errors['budget.daily'] = campaignFormSchema.budget.daily.errorMessages.min
    } else if (dailyBudget > campaignFormSchema.budget.daily.max) {
      errors['budget.daily'] = campaignFormSchema.budget.daily.errorMessages.max
    }
  }
  
  if (formData.budget?.total !== undefined && formData.budget.total !== null && formData.budget.total !== '') {
    const totalBudget = Number(formData.budget.total)
    if (isNaN(totalBudget) || totalBudget < campaignFormSchema.budget.total.min) {
      errors['budget.total'] = campaignFormSchema.budget.total.errorMessages.min
    } else if (totalBudget > campaignFormSchema.budget.total.max) {
      errors['budget.total'] = campaignFormSchema.budget.total.errorMessages.max
    }
  }
  
  // Validate status
  if (!formData.status) {
    errors.status = 'Status is required'
  } else if (!campaignFormSchema.status.allowedValues.includes(formData.status)) {
    errors.status = 'Invalid status'
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}


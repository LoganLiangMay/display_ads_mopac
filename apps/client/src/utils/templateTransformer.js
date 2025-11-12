// Template Transformer Utility
// Applies transformations to template campaign config

/**
 * Apply transform rules to campaign config
 * 
 * @param {Object} campaignConfig - Original campaign configuration
 * @param {Object} transformRules - Transformation rules
 * @returns {Object} Transformed campaign configuration
 */
export const applyTransformRules = (campaignConfig, transformRules) => {
  if (!campaignConfig) {
    return {}
  }

  let transformed = JSON.parse(JSON.stringify(campaignConfig)) // Deep clone

  // Text replacement
  if (transformRules.textReplace?.find && transformRules.textReplace?.replace) {
    const find = transformRules.textReplace.find
    const replace = transformRules.textReplace.replace
    
    // Replace in campaign name
    if (transformed.name) {
      transformed.name = transformed.name.replace(new RegExp(find, 'g'), replace)
    }
    
    // Replace in ad copy, descriptions, etc.
    if (transformed.ads) {
      transformed.ads = transformed.ads.map(ad => ({
        ...ad,
        headline: ad.headline?.replace(new RegExp(find, 'g'), replace),
        description: ad.description?.replace(new RegExp(find, 'g'), replace)
      }))
    }
  }

  // Budget multiplication
  if (transformRules.budgetMultiply && transformRules.budgetMultiply !== 1) {
    const multiplier = transformRules.budgetMultiply
    
    if (transformed.budget) {
      if (transformed.budget.daily) {
        transformed.budget.daily = Math.round(transformed.budget.daily * multiplier)
      }
      if (transformed.budget.total) {
        transformed.budget.total = Math.round(transformed.budget.total * multiplier)
      }
    }
  }

  // Date offset
  if (transformRules.dateOffset) {
    const offset = transformRules.dateOffset
    
    if (transformed.startDate) {
      const startDate = new Date(transformed.startDate)
      startDate.setDate(startDate.getDate() + offset)
      transformed.startDate = startDate.toISOString()
    }
    
    if (transformed.endDate) {
      const endDate = new Date(transformed.endDate)
      endDate.setDate(endDate.getDate() + offset)
      transformed.endDate = endDate.toISOString()
    }
  }

  return transformed
}

/**
 * Generate transform rules from template
 * 
 * @param {Object} template - Template object
 * @returns {Object} Default transform rules
 */
export const getDefaultTransformRules = (template) => {
  return {
    textReplace: template.transformRules?.textReplace || {},
    budgetMultiply: template.transformRules?.budgetMultiply || 1,
    dateOffset: template.transformRules?.dateOffset || 0
  }
}


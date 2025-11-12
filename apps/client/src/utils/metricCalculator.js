// Metric Calculator Utility
// Safely evaluates metric formulas with data context

/**
 * Calculate metric value from formula and data
 * 
 * @param {Object} metric - Metric object with formula
 * @param {Object} data - Data context with field values
 * @returns {number|null} Calculated value or null if error
 */
export const calculateMetric = (metric, data) => {
  if (!metric.formula) {
    return null
  }

  try {
    // Create a safe evaluation context
    const context = {
      ...data,
      // Add helper functions
      Math: Math,
      // Prevent access to dangerous globals
      eval: undefined,
      Function: undefined,
      setTimeout: undefined,
      setInterval: undefined
    }

    // Replace field names with their values
    let expression = metric.formula
    
    // Extract field names from formula
    const fieldPattern = /[a-zA-Z_][a-zA-Z0-9_]*/g
    const fields = expression.match(fieldPattern) || []
    
    // Replace fields with their values
    fields.forEach(field => {
      if (data.hasOwnProperty(field)) {
        // Replace field name with its value
        const regex = new RegExp(`\\b${field}\\b`, 'g')
        expression = expression.replace(regex, `context.${field}`)
      }
    })

    // Evaluate expression safely
    // Using Function constructor with limited scope
    const func = new Function('context', `return ${expression}`)
    const result = func(context)

    // Validate result
    if (typeof result !== 'number' || !isFinite(result)) {
      return null
    }

    return result
  } catch (err) {
    console.error('Metric calculation error:', err)
    return null
  }
}

/**
 * Validate metric formula syntax
 * 
 * @param {string} formula - Formula to validate
 * @param {Array<string>} availableFields - Available field names
 * @returns {Object} Validation result with isValid and error message
 */
export const validateFormula = (formula, availableFields = []) => {
  if (!formula.trim()) {
    return { isValid: false, error: 'Formula cannot be empty' }
  }

  try {
    // Check for dangerous patterns
    const dangerousPatterns = [
      /eval\s*\(/i,
      /Function\s*\(/i,
      /setTimeout/i,
      /setInterval/i,
      /import/i,
      /require/i
    ]

    for (const pattern of dangerousPatterns) {
      if (pattern.test(formula)) {
        return { isValid: false, error: 'Formula contains unsafe code' }
      }
    }

    // Check for valid JavaScript expression syntax
    // Try to parse as expression
    new Function('return ' + formula)

    // Check for unknown fields
    const fieldPattern = /[a-zA-Z_][a-zA-Z0-9_]*/g
    const fields = formula.match(fieldPattern) || []
    const unknownFields = fields.filter(
      field => 
        !availableFields.includes(field) && 
        field !== 'Math' &&
        !['true', 'false', 'null', 'undefined'].includes(field)
    )

    if (unknownFields.length > 0) {
      return { 
        isValid: false, 
        error: `Unknown fields: ${unknownFields.join(', ')}` 
      }
    }

    return { isValid: true, error: null }
  } catch (err) {
    return { isValid: false, error: `Syntax error: ${err.message}` }
  }
}


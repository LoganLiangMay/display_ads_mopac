# Date Range Implementation Approaches

## Current State

**What's Working:**
- API contract already defines `date_range` parameter (preset or custom)
- Notebook has `build_date_filter()` function that creates GAQL date filters
- Templates include `segments.date` in SELECT clause

**What's Missing:**
- Lambda code doesn't process `date_range` from input
- Templates have hardcoded `WHERE segments.date DURING LAST_7_DAYS` (invalid when segments.date is in SELECT)
- No query building logic to inject date filters dynamically

## Google Ads API v22 Rules (from Context7)

1. **Date segments can be filtered without being in SELECT** (v4+)
   - `segments.date`, `segments.week`, `segments.month`, `segments.quarter`, `segments.year` can be in WHERE without SELECT

2. **If date segment is in SELECT, MUST use finite date range in WHERE**
   - Cannot use relative ranges like `DURING LAST_7_DAYS`
   - Must use `BETWEEN 'YYYY-MM-DD' AND 'YYYY-MM-DD'` or comparison operators

3. **Two date range types:**
   - **Preset/Relative**: `DURING LAST_7_DAYS`, `DURING LAST_30_DAYS` (only when segments.date NOT in SELECT)
   - **Finite/Custom**: `BETWEEN '2021-01-01' AND '2021-01-07'` (required when segments.date IS in SELECT)

## Approach 1: Simple String Replacement (Recommended for MVP)

**Concept**: Extract base query (SELECT/FROM), inject date filter into WHERE clause.

### Implementation

**Step 1: Create `queryBuilder.js` module**
```javascript
/**
 * Builds GAQL queries with dynamic date filters
 */

const PRESET_RANGES = {
  'LAST_7_DAYS': { type: 'relative', value: 'LAST_7_DAYS' },
  'LAST_30_DAYS': { type: 'relative', value: 'LAST_30_DAYS' },
  'LAST_90_DAYS': { type: 'relative', value: 'LAST_90_DAYS' }
};

/**
 * Build date filter clause for GAQL query
 * @param {Object} dateRange - Date range from input
 * @param {boolean} hasDateInSelect - Whether segments.date is in SELECT clause
 * @returns {string} GAQL WHERE clause for date filtering
 */
function buildDateFilter(dateRange, hasDateInSelect = true) {
  // CRITICAL: If segments.date is in SELECT, MUST use finite range (BETWEEN)
  // Cannot use relative ranges (DURING) when segments.date is in SELECT
  
  if (!dateRange) {
    // Default: last 7 days (always use finite range if segments.date in SELECT)
    if (hasDateInSelect) {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
      return `WHERE segments.date BETWEEN '${formatDate(startDate)}' AND '${formatDate(endDate)}'`;
    }
    // If segments.date NOT in SELECT, can use relative range
    return 'WHERE segments.date DURING LAST_7_DAYS';
  }

  // Preset range
  if (dateRange.preset) {
    const preset = PRESET_RANGES[dateRange.preset];
    if (!preset) {
      throw new Error(`Invalid preset: ${dateRange.preset}`);
    }
    
    // ALWAYS convert preset to finite range if segments.date is in SELECT
    if (hasDateInSelect) {
      return convertPresetToFiniteRange(dateRange.preset);
    }
    
    // Only use DURING if segments.date is NOT in SELECT
    return `WHERE segments.date DURING ${dateRange.preset}`;
  }

  // Custom date range (always finite)
  if (dateRange.start_date && dateRange.end_date) {
    return `WHERE segments.date BETWEEN '${dateRange.start_date}' AND '${dateRange.end_date}'`;
  }

  throw new Error('Invalid date_range: must have preset or start_date/end_date');
}

function convertPresetToFiniteRange(preset) {
  const endDate = new Date();
  const startDate = new Date();
  
  switch (preset) {
    case 'LAST_7_DAYS':
      startDate.setDate(startDate.getDate() - 7);
      break;
    case 'LAST_30_DAYS':
      startDate.setDate(startDate.getDate() - 30);
      break;
    case 'LAST_90_DAYS':
      startDate.setDate(startDate.getDate() - 90);
      break;
    default:
      throw new Error(`Unknown preset: ${preset}`);
  }
  
  return `WHERE segments.date BETWEEN '${formatDate(startDate)}' AND '${formatDate(endDate)}'`;
}

function formatDate(date) {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
}

/**
 * Inject date filter into base GAQL query
 * @param {string} baseQuery - Base query (SELECT/FROM, may have WHERE)
 * @param {Object} dateRange - Date range from input
 * @returns {string} Complete query with date filter
 */
function injectDateFilter(baseQuery, dateRange) {
  // Check if segments.date is in SELECT
  const hasDateInSelect = /segments\.date/i.test(baseQuery);
  
  // Build date filter
  const dateFilter = buildDateFilter(dateRange, hasDateInSelect);
  
  // Extract SELECT and FROM clauses (remove existing WHERE)
  const queryUpper = baseQuery.toUpperCase();
  const whereIndex = queryUpper.indexOf('WHERE');
  
  if (whereIndex >= 0) {
    // Remove existing WHERE clause
    const selectFrom = baseQuery.substring(0, whereIndex).trim();
    return `${selectFrom}\n${dateFilter}`;
  }
  
  // No WHERE clause, just add date filter
  return `${baseQuery}\n${dateFilter}`;
}

module.exports = {
  buildDateFilter,
  injectDateFilter
};
```

**Step 2: Update `templates.js`**
```javascript
// Remove hardcoded WHERE clause from base query
const CAMPAIGN_PERFORMANCE_QUERY = 
  'SELECT campaign.id, campaign.name, segments.date, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions ' +
  'FROM campaign';
  // No WHERE clause - will be injected dynamically
```

**Step 3: Update `index.js`**
```javascript
const { injectDateFilter } = require('./queryBuilder');

// In get_report handler:
const baseQuery = getQueryForTemplate(templateId);
const dateRange = data.date_range; // From input
const gaqlQuery = injectDateFilter(baseQuery, dateRange);
```

### Pros
- ✅ Simple and straightforward
- ✅ Minimal changes to existing code
- ✅ Works with current template structure
- ✅ Handles both preset and custom ranges
- ✅ Automatically converts presets to finite ranges when needed

### Cons
- ⚠️ String manipulation (fragile if query format changes)
- ⚠️ Doesn't handle complex WHERE clauses with multiple conditions

---

## Approach 2: Template with Placeholder

**Concept**: Use placeholder in template, replace with actual date filter.

### Implementation

**Step 1: Update `templates.js`**
```javascript
const CAMPAIGN_PERFORMANCE_QUERY = 
  'SELECT campaign.id, campaign.name, segments.date, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions ' +
  'FROM campaign ' +
  'WHERE {{DATE_FILTER}}'; // Placeholder
```

**Step 2: Create replacement function**
```javascript
function buildQueryWithDateFilter(templateQuery, dateRange) {
  const hasDateInSelect = /segments\.date/i.test(templateQuery);
  const dateFilter = buildDateFilter(dateRange, hasDateInSelect);
  
  return templateQuery.replace('{{DATE_FILTER}}', dateFilter.replace('WHERE ', ''));
}
```

### Pros
- ✅ Very simple
- ✅ Clear separation of template and dynamic parts

### Cons
- ⚠️ Only works if template has placeholder
- ⚠️ Doesn't handle queries without WHERE clause
- ⚠️ Less flexible than Approach 1

---

## Approach 3: AST-Based Query Building (Future)

**Concept**: Parse GAQL into AST, modify WHERE clause, regenerate query.

### Implementation
- Use a GAQL parser library (if available)
- Build AST from base query
- Inject/modify WHERE clause node
- Regenerate query string

### Pros
- ✅ Robust and flexible
- ✅ Handles complex queries
- ✅ Can validate query structure

### Cons
- ❌ Requires GAQL parser library (may not exist)
- ❌ More complex implementation
- ❌ Overkill for MVP

---

## Recommended Approach: Hybrid (Approach 1 + Validation)

**Use Approach 1 (String Replacement) with these enhancements:**

1. **Validation**: Check if query has `segments.date` in SELECT
2. **Smart Defaults**: If no date_range provided, use last 7 days (finite range)
3. **Error Handling**: Clear errors if date_range format is invalid
4. **Preset Conversion**: Automatically convert presets to finite ranges when segments.date is in SELECT

### Implementation Flow

```
Input: { date_range: { start_date: "2021-01-01", end_date: "2021-01-07" } }
  ↓
1. Get base query from template (no WHERE clause)
  ↓
2. Check if segments.date is in SELECT
  ↓
3. Build date filter (BETWEEN for finite, DURING for relative if no date in SELECT)
  ↓
4. Inject date filter into query
  ↓
5. Execute via Dispatcher
```

### Code Structure

```
src/reports-service/
  ├── templates.js          # Base queries (no WHERE)
  ├── queryBuilder.js       # NEW: Date filter building
  ├── index.js              # Updated: Use queryBuilder
  └── ...
```

---

## Migration Path

1. **Phase 1 (Now)**: Implement Approach 1
   - Create `queryBuilder.js`
   - Update templates to remove WHERE clauses
   - Update `index.js` to use queryBuilder
   - Test with both preset and custom ranges

2. **Phase 2 (Later)**: Add validation and error handling
   - Validate date_range format
   - Better error messages
   - Support for more preset ranges

3. **Phase 3 (Future)**: Consider AST-based if needed
   - Only if string replacement becomes limiting
   - If we need complex query manipulation

---

## Example: Complete Flow

**Input:**
```json
{
  "action": "get_report",
  "data": {
    "customer_id": "5533110357",
    "template_id": "campaign_performance",
    "date_range": {
      "start_date": "2021-01-01",
      "end_date": "2021-01-07"
    }
  }
}
```

**Base Query (from template):**
```sql
SELECT campaign.id, campaign.name, segments.date, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions
FROM campaign
```

**After queryBuilder:**
```sql
SELECT campaign.id, campaign.name, segments.date, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions
FROM campaign
WHERE segments.date BETWEEN '2021-01-01' AND '2021-01-07'
```

**Sent to Dispatcher:**
```json
{
  "customerId": "5533110357",
  "query": "SELECT campaign.id, campaign.name, segments.date, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions\nFROM campaign\nWHERE segments.date BETWEEN '2021-01-01' AND '2021-01-07'",
  "pageSize": 100,
  "pageToken": null
}
```

---

## Summary

**Recommended: Approach 1 (String Replacement)**
- Simple and elegant
- Handles current needs
- Easy to test and maintain
- Can be enhanced later if needed

**Key Implementation Points:**
1. Remove WHERE clauses from base templates
2. Create `queryBuilder.js` with `injectDateFilter()` function
3. Update `index.js` to use queryBuilder before calling Dispatcher
4. Handle both preset and custom date ranges
5. Automatically convert presets to finite ranges when segments.date is in SELECT

This approach is already partially implemented in the notebook (`build_date_filter()` and `rebuild_template_queries()`), so we can reuse that logic pattern.


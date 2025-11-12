# Date Range Implementation Walkthrough

## Complete Flow: From Input to Dispatcher

This document walks through exactly how the simple string replacement method handles date ranges from Lambda invocation to Dispatcher call.

---

## Step 1: Input (Orchestrator → Lambda)

**What the Orchestrator sends:**

```javascript
// Orchestrator Lambda code
const event = {
  action: 'get_report',
  data: {
    customer_id: '5533110357',
    template_id: 'campaign_performance',
    date_range: {                    // ← NEW: Optional date range
      start_date: '2021-01-01',
      end_date: '2021-01-07'
    }
    // OR preset:
    // date_range: {
    //   preset: 'LAST_30_DAYS'
    // }
  },
  user: {
    sub: 'user-123',
    email: 'user@example.com'
  },
  mode: 'direct'
};

const result = await lambda.invoke({
  FunctionName: 'meridian-reports-service-dev',
  Payload: JSON.stringify(event)
}).promise();
```

**Key Points:**
- `date_range` is **optional** - if not provided, we'll use a default
- Can be either:
  - `{ preset: "LAST_7_DAYS" | "LAST_30_DAYS" | "LAST_90_DAYS" }`
  - `{ start_date: "YYYY-MM-DD", end_date: "YYYY-MM-DD" }`

---

## Step 2: Lambda Receives Event

**In `index.js` handler:**

```javascript
exports.handler = async (event, context) => {
  const action = event.action;        // "get_report"
  const data = event.data || {};     // { customer_id, template_id, date_range }
  const user = event.user || {};     // { sub, email }
  
  if (action === 'get_report') {
    // Extract required fields
    const customerId = data.customer_id;      // "5533110357"
    const templateId = data.template_id;       // "campaign_performance"
    const dateRange = data.date_range;         // ← NEW: Extract date_range (may be undefined)
    
    // ... validation ...
    
    // Get base query (no WHERE clause)
    const baseQuery = getQueryForTemplate(templateId);
    
    // ← NEW: Inject date filter here
    const gaqlQuery = injectDateFilter(baseQuery, dateRange);
    
    // Continue with existing flow...
    const columns = getColumnsForTemplate(templateId);
    // ... rest of handler
  }
};
```

**What happens:**
1. Lambda receives the event object
2. Extracts `data.date_range` (may be `undefined` if not provided)
3. Gets base query from template (no WHERE clause)
4. **NEW STEP**: Calls `injectDateFilter()` to add date filter
5. Continues with existing flow (OAuth, Dispatcher call, etc.)

---

## Step 3: Query Builder Module

**New file: `src/reports-service/queryBuilder.js`**

```javascript
/**
 * Builds GAQL queries with dynamic date filters
 */

/**
 * Check if segments.date is in SELECT clause
 */
function hasDateInSelect(query) {
  return /segments\.date/i.test(query);
}

/**
 * Format date as YYYY-MM-DD
 */
function formatDate(date) {
  return date.toISOString().split('T')[0];
}

/**
 * Convert preset to finite date range
 */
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

/**
 * Build date filter clause for GAQL query
 */
function buildDateFilter(dateRange, hasDateInSelect) {
  // If no date_range provided, use default
  if (!dateRange) {
    if (hasDateInSelect) {
      // Must use finite range if segments.date is in SELECT
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
      return `WHERE segments.date BETWEEN '${formatDate(startDate)}' AND '${formatDate(endDate)}'`;
    }
    // Can use relative range if segments.date NOT in SELECT
    return 'WHERE segments.date DURING LAST_7_DAYS';
  }

  // Preset range (e.g., { preset: "LAST_30_DAYS" })
  if (dateRange.preset) {
    // If segments.date is in SELECT, MUST convert to finite range
    if (hasDateInSelect) {
      return convertPresetToFiniteRange(dateRange.preset);
    }
    // Only use DURING if segments.date NOT in SELECT
    return `WHERE segments.date DURING ${dateRange.preset}`;
  }

  // Custom date range (e.g., { start_date: "2021-01-01", end_date: "2021-01-07" })
  if (dateRange.start_date && dateRange.end_date) {
    return `WHERE segments.date BETWEEN '${dateRange.start_date}' AND '${dateRange.end_date}'`;
  }

  throw new Error('Invalid date_range: must have preset or start_date/end_date');
}

/**
 * Inject date filter into base GAQL query
 * 
 * @param {string} baseQuery - Base query (SELECT/FROM, may have WHERE)
 * @param {Object|undefined} dateRange - Date range from input
 * @returns {string} Complete query with date filter
 */
function injectDateFilter(baseQuery, dateRange) {
  // Check if segments.date is in SELECT
  const hasDate = hasDateInSelect(baseQuery);
  
  // Build date filter
  const dateFilter = buildDateFilter(dateRange, hasDate);
  
  // Extract SELECT and FROM clauses (remove existing WHERE if present)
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
  injectDateFilter,
  buildDateFilter,
  hasDateInSelect
};
```

**Key Logic:**
1. **Detects** if `segments.date` is in SELECT clause
2. **Builds** appropriate date filter:
   - If `segments.date` in SELECT → always uses `BETWEEN` (finite range)
   - If `segments.date` NOT in SELECT → can use `DURING` (relative range)
3. **Converts** presets to finite ranges when needed
4. **Injects** date filter into base query

---

## Step 4: Updated Templates

**In `src/reports-service/templates.js`:**

```javascript
// BEFORE (has invalid WHERE clause):
const CAMPAIGN_PERFORMANCE_QUERY = 
  'SELECT campaign.id, campaign.name, segments.date, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions ' +
  'FROM campaign ' +
  'WHERE segments.date DURING LAST_7_DAYS';  // ← REMOVE THIS

// AFTER (no WHERE clause - will be injected):
const CAMPAIGN_PERFORMANCE_QUERY = 
  'SELECT campaign.id, campaign.name, segments.date, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions ' +
  'FROM campaign';
  // ← WHERE clause will be added by queryBuilder
```

**Why:**
- Base templates should be "clean" (no date filters)
- Date filters are injected dynamically based on input
- Allows same template to work with different date ranges

---

## Step 5: Updated Index Handler

**In `src/reports-service/index.js`:**

```javascript
const { injectDateFilter } = require('./queryBuilder');

// ... existing imports ...

exports.handler = async (event, context) => {
  // ... existing code ...
  
  if (action === 'get_report') {
    try {
      // Validate required fields
      const customerId = data.customer_id;
      const templateId = data.template_id;
      const dateRange = data.date_range;  // ← NEW: Extract date_range (optional)

      // ... existing validation ...

      // Get base query (no WHERE clause)
      const baseQuery = getQueryForTemplate(templateId);
      
      // ← NEW: Inject date filter
      const gaqlQuery = injectDateFilter(baseQuery, dateRange);
      
      const columns = getColumnsForTemplate(templateId);

      // Log the final query (for debugging)
      logError('Executing GAQL query', 'INFO', {
        requestId,
        customerId,
        templateId,
        dateRange: dateRange || 'default',
        queryLength: gaqlQuery.length,
        queryPreview: gaqlQuery.substring(0, 100) + '...'
      });

      // ... rest of existing code (OAuth, Dispatcher call, etc.) ...
      // The gaqlQuery is now used instead of baseQuery
    }
  }
};
```

**Changes:**
1. Import `injectDateFilter` from `queryBuilder.js`
2. Extract `dateRange` from `data` (optional)
3. Get base query (no WHERE clause)
4. **Call `injectDateFilter()`** to add date filter
5. Use `gaqlQuery` (with date filter) instead of base query

---

## Step 6: Complete Flow Example

### Example 1: Custom Date Range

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

**Flow:**
1. Lambda receives event → extracts `dateRange = { start_date: "2021-01-01", end_date: "2021-01-07" }`
2. Gets base query: `"SELECT campaign.id, campaign.name, segments.date, ... FROM campaign"`
3. `injectDateFilter()`:
   - Detects `segments.date` is in SELECT → must use finite range
   - Builds filter: `"WHERE segments.date BETWEEN '2021-01-01' AND '2021-01-07'"`
   - Combines: base query + date filter
4. Final query:
   ```sql
   SELECT campaign.id, campaign.name, segments.date, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions
   FROM campaign
   WHERE segments.date BETWEEN '2021-01-01' AND '2021-01-07'
   ```
5. Sends to Dispatcher → returns results

---

### Example 2: Preset Date Range

**Input:**
```json
{
  "action": "get_report",
  "data": {
    "customer_id": "5533110357",
    "template_id": "campaign_performance",
    "date_range": {
      "preset": "LAST_30_DAYS"
    }
  }
}
```

**Flow:**
1. Lambda receives event → extracts `dateRange = { preset: "LAST_30_DAYS" }`
2. Gets base query: `"SELECT campaign.id, campaign.name, segments.date, ... FROM campaign"`
3. `injectDateFilter()`:
   - Detects `segments.date` is in SELECT → must convert preset to finite range
   - Calculates dates: today - 30 days to today
   - Builds filter: `"WHERE segments.date BETWEEN '2024-12-16' AND '2025-01-15'"` (example)
   - Combines: base query + date filter
4. Final query:
   ```sql
   SELECT campaign.id, campaign.name, segments.date, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions
   FROM campaign
   WHERE segments.date BETWEEN '2024-12-16' AND '2025-01-15'
   ```
5. Sends to Dispatcher → returns results

---

### Example 3: No Date Range (Default)

**Input:**
```json
{
  "action": "get_report",
  "data": {
    "customer_id": "5533110357",
    "template_id": "campaign_performance"
    // No date_range provided
  }
}
```

**Flow:**
1. Lambda receives event → extracts `dateRange = undefined`
2. Gets base query: `"SELECT campaign.id, campaign.name, segments.date, ... FROM campaign"`
3. `injectDateFilter()`:
   - Detects `segments.date` is in SELECT → must use finite range
   - Uses default: last 7 days
   - Calculates dates: today - 7 days to today
   - Builds filter: `"WHERE segments.date BETWEEN '2025-01-08' AND '2025-01-15'"` (example)
   - Combines: base query + date filter
4. Final query:
   ```sql
   SELECT campaign.id, campaign.name, segments.date, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions
   FROM campaign
   WHERE segments.date BETWEEN '2025-01-08' AND '2025-01-15'
   ```
5. Sends to Dispatcher → returns results

---

## Step 7: Integration with Existing Code

**No changes needed to:**
- `dispatcherClient.js` - Still receives complete GAQL query string
- `responseNormalizer.js` - Still processes normalized response
- `errorHandler.js` - Still handles errors the same way
- `secretsManager.js` - Still retrieves OAuth tokens

**Only changes:**
- `templates.js` - Remove WHERE clauses from base queries
- `index.js` - Add `injectDateFilter()` call
- **NEW**: `queryBuilder.js` - Date filter building logic

---

## Step 8: Error Handling

**Invalid date_range formats:**

```javascript
// In queryBuilder.js buildDateFilter():
if (dateRange.start_date && !dateRange.end_date) {
  throw new Error('Invalid date_range: end_date required when start_date provided');
}

if (dateRange.end_date && !dateRange.start_date) {
  throw new Error('Invalid date_range: start_date required when end_date provided');
}

if (dateRange.preset && !['LAST_7_DAYS', 'LAST_30_DAYS', 'LAST_90_DAYS'].includes(dateRange.preset)) {
  throw new Error(`Invalid preset: ${dateRange.preset}. Must be LAST_7_DAYS, LAST_30_DAYS, or LAST_90_DAYS`);
}
```

**In index.js:**
```javascript
try {
  const gaqlQuery = injectDateFilter(baseQuery, dateRange);
} catch (error) {
  // Handle date range errors
  return handleValidationError(
    'date_range',
    error.message,
    'Provide a valid date_range with preset or start_date/end_date'
  );
}
```

---

## Summary: Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Orchestrator Lambda                                       │
│    Sends: { action: "get_report", data: {                   │
│             customer_id, template_id, date_range } }         │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Reports Service Lambda (index.js)                         │
│    - Receives event                                          │
│    - Extracts: customerId, templateId, dateRange              │
│    - Validates required fields                               │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Templates Module (templates.js)                           │
│    - getQueryForTemplate(templateId)                         │
│    - Returns: Base query (SELECT/FROM, no WHERE)             │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. Query Builder Module (queryBuilder.js)                   │
│    - injectDateFilter(baseQuery, dateRange)                  │
│    - Detects if segments.date in SELECT                      │
│    - Builds date filter (BETWEEN or DURING)                  │
│    - Injects into base query                                 │
│    - Returns: Complete query with date filter                │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. Dispatcher Client (dispatcherClient.js)                   │
│    - executeQuery(dispatcherUrl, customerId, gaqlQuery, ...) │
│    - Sends complete query to Dispatcher                      │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. Dispatcher Service                                        │
│    - Executes GAQL query against Google Ads API              │
│    - Returns results                                          │
└─────────────────────────────────────────────────────────────┘
```

---

## Key Implementation Points

1. **Input is Optional**: `date_range` doesn't need to be provided - we'll use a sensible default
2. **Automatic Conversion**: Presets are automatically converted to finite ranges when `segments.date` is in SELECT
3. **String Replacement**: Simple and reliable - extracts SELECT/FROM, adds WHERE clause
4. **Backward Compatible**: If no `date_range` provided, still works (uses default)
5. **Error Handling**: Clear errors for invalid date_range formats
6. **Minimal Changes**: Only touches templates.js, index.js, and new queryBuilder.js

This approach is simple, elegant, and handles all the edge cases while maintaining backward compatibility.


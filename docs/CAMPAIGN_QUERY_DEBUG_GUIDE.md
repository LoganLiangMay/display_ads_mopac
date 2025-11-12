# Campaign Query Debug Guide

## Problem Statement

The Campaign Performance query is returning campaigns with all metrics (clicks, impressions, cost, etc.) showing as zero, even though campaigns exist and should have performance data.

## Data Flow Map

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. Notebook/Client                                             │
│    - Builds GAQL query with date range                         │
│    - Query: SELECT campaign.id, campaign.name, metrics.clicks...│
│    - Date filter: WHERE segments.date DURING LAST_7_DAYS       │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. Dispatcher Client (dispatcherClient.js)                      │
│    - Formats request: { customerId, query, pageSize, pageToken }│
│    - POST to: /api/v2/dispatcher/google/search                 │
│    - Logs: request payload, response structure                  │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. Dispatcher Service (External)                                 │
│    - Handles OAuth token refresh                                │
│    - Executes GAQL query against Google Ads API                 │
│    - Returns: { results: [...], nextPageToken, totalResults }   │
│    - Each result: { campaign: {...}, metrics: {...} }          │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. Response Normalizer (responseNormalizer.js)                  │
│    - Extracts campaign fields: row.campaign.id, row.campaign.name│
│    - Extracts metrics: row.metrics.clicks, row.metrics.costMicros│
│    - Maps camelCase to snake_case                               │
│    - Logs: missing metrics, metric extraction issues            │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. Notebook Display                                             │
│    - Flattens nested structure                                  │
│    - Creates pandas DataFrame                                   │
│    - Displays top 10 rows                                       │
└─────────────────────────────────────────────────────────────────┘
```

## Potential Issues

### Issue 1: Date Range Problem (Most Likely)
**Symptom**: All metrics are zero  
**Cause**: The date range `2021-01-01` to `2021-01-07` is very old and may have no activity  
**Solution**: Use a more recent date range (LAST_7_DAYS, LAST_30_DAYS, or recent custom range)

### Issue 2: Metrics Not Returned
**Symptom**: Metrics object is missing from response  
**Cause**: 
- Query structure issue
- Google Ads API not returning metrics for that date range
- Campaign status (REMOVED/PAUSED campaigns may not have metrics)

**Solution**: Check response structure, verify campaign status

### Issue 3: Metrics Extraction Issue
**Symptom**: Metrics exist in response but not in final display  
**Cause**: 
- Field name mismatch (camelCase vs snake_case)
- Normalizer not finding metrics in nested structure

**Solution**: Check logs for metric extraction warnings

## Debug Tools Created

### 1. Node.js Debug Script
**File**: `scripts/debug-campaign-query.js`

**Usage**:
```bash
cd /Users/johncrimmins/Documents/Dev/marketing-copilot-reporting-analytics-service
node scripts/debug-campaign-query.js
```

**What it does**:
- Tests Campaign query with 4 different date ranges:
  - LAST_7_DAYS
  - LAST_30_DAYS
  - Custom recent (2024-01-01 to 2024-12-31)
  - Custom old (2021-01-01 to 2021-01-07) - current notebook setting
- Logs full response structure for each
- Analyzes metrics across multiple results
- Identifies which date range has non-zero metrics
- Provides recommendations

### 2. Jupyter Notebook Debug Cell
**Location**: `test-ui/dispatcher-test.ipynb` - Cell 18

**Usage**:
1. Run Cell 4 (All Function Definitions) first
2. Run Cell 18 (Debug Campaign Query)
3. Review the detailed analysis output

**What it does**:
- Tests multiple date ranges
- Shows full response structure
- Analyzes first result in detail
- Checks for metrics object presence
- Analyzes metrics across first 10 results
- Provides summary with recommendations

### 3. Enhanced Logging

**dispatcherClient.js**:
- Logs response structure details
- Logs metrics keys and sample values
- Warns if all metrics are zero
- Logs first result structure

**responseNormalizer.js**:
- Warns if metrics object is missing
- Logs when specific metrics (impressions, clicks) are not found
- Shows available metric keys for debugging

## Debugging Steps

### Step 1: Run Debug Script
```bash
node scripts/debug-campaign-query.js
```

This will:
- Test all date ranges
- Show which one has actual data
- Display full response structure

### Step 2: Check Response Structure
Look for:
- ✅ `results[0].metrics` exists
- ✅ `metrics.clicks`, `metrics.impressions` exist
- ✅ Values are non-zero (not "0" or 0)

### Step 3: Identify Working Date Range
The debug script will tell you which date range returns non-zero metrics.

### Step 4: Update Notebook
1. Open `test-ui/dispatcher-test.ipynb`
2. Go to "Date Range Configuration" cell
3. Update `DATE_RANGE` to the working date range
4. Re-run "Rebuild Queries" cell
5. Re-run "Test All 9 Templates" cell

### Step 5: Verify in Notebook
Run the debug cell (Cell 18) in the notebook to see detailed analysis.

## Expected Response Structure

```json
{
  "results": [
    {
      "campaign": {
        "resourceName": "customers/5533110357/campaigns/102800328",
        "name": "US - Paid Search Research Tools",
        "id": "102800328",
        "status": "ENABLED"
      },
      "metrics": {
        "clicks": "1234",           // String or number
        "impressions": "5678",      // String or number
        "costMicros": "12345678",   // String or number (in micros)
        "conversions": 5,           // Number
        "ctr": "2.17"               // May be missing, calculated from clicks/impressions
      }
    }
  ],
  "nextPageToken": "...",
  "totalResults": 100
}
```

## Common Issues and Solutions

### Issue: All metrics are "0" or 0
**Possible Causes**:
1. Date range has no activity (most likely)
2. Campaigns are REMOVED/PAUSED
3. Account has no performance data for that period

**Solution**: Try different date ranges (LAST_30_DAYS, LAST_90_DAYS, or recent custom range)

### Issue: Metrics object is missing
**Possible Causes**:
1. Query structure issue
2. Google Ads API not returning metrics
3. Response structure changed

**Solution**: 
- Check debug logs for response structure
- Verify query syntax
- Check Dispatcher API documentation

### Issue: Metrics exist but show as zero in display
**Possible Causes**:
1. Normalizer not extracting correctly
2. Field name mismatch
3. Data type conversion issue

**Solution**: 
- Check responseNormalizer.js logs
- Verify metric key names match (camelCase vs snake_case)
- Check debug output for extraction warnings

## Next Steps

1. **Run the debug script** to identify which date range works
2. **Update the notebook** with the correct date range
3. **Verify** that metrics are now showing correctly
4. **If still zero**, check:
   - Campaign status (should be ENABLED for active data)
   - Account activity (may need to check Google Ads UI)
   - Query syntax (verify with Google Ads Query Builder)

## Files Modified

- `scripts/debug-campaign-query.js` - New debug script
- `src/reports-service/dispatcherClient.js` - Enhanced logging
- `src/reports-service/responseNormalizer.js` - Enhanced logging
- `test-ui/dispatcher-test.ipynb` - Added debug cell (Cell 18)


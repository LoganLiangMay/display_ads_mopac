# Historical Data Retrieval Fix

## Problem
When querying historical date ranges (e.g., `2021-01-01` to `2021-01-07`), the Google Ads API was returning campaigns with all metrics as zero, even though the Google Ads UI showed data for those dates.

## Root Cause
**When using `segments.date` in the WHERE clause for date filtering, you MUST also include `segments.date` in the SELECT clause.**

Without `segments.date` in SELECT:
- API may aggregate results incorrectly
- Historical data for REMOVED campaigns may not be returned
- Metrics may show as zero even when data exists

With `segments.date` in SELECT:
- API returns properly segmented results (one row per date)
- Historical data is correctly retrieved
- REMOVED campaigns return their historical metrics

## Solution

### For Static Templates
Include `segments.date` in the SELECT clause when using date filters:

```sql
-- ❌ WRONG - Missing segments.date in SELECT
SELECT 
  campaign.id, 
  campaign.name,
  metrics.impressions, 
  metrics.clicks
FROM campaign 
WHERE segments.date BETWEEN '2021-01-01' AND '2021-01-07'

-- ✅ CORRECT - Includes segments.date in SELECT
SELECT 
  campaign.id, 
  campaign.name,
  segments.date,  -- Required when filtering by date
  metrics.impressions, 
  metrics.clicks
FROM campaign 
WHERE segments.date BETWEEN '2021-01-01' AND '2021-01-07'
```

### For Dynamic Query Building
When building queries dynamically with date ranges, ensure `segments.date` is added to the SELECT clause if it's not already present.

## Testing Results

**Query WITHOUT segments.date in SELECT:**
- Returned 100 campaigns
- All metrics were zero
- Campaigns had status REMOVED

**Query WITH segments.date in SELECT:**
- Returned 77 results (segmented by date)
- Found non-zero metrics: `impressions: "3"` for one campaign
- Properly segmented historical data

## Important Notes

1. **No Status Filter Required**: We are NOT filtering out REMOVED campaigns. The API includes them by default when querying historical dates.

2. **Data Retention**: Google Ads API has a data retention policy (11 years as of 2024), but 2021 data should still be accessible.

3. **Segmentation**: Including `segments.date` in SELECT means you'll get one row per campaign per date, which is the correct behavior for historical queries.

## Files Updated

- `src/reports-service/templates.js`: Added `segments.date` to SELECT clause in `CAMPAIGN_PERFORMANCE_QUERY`
- Updated column mapping to include `date` field

## Next Steps

1. Update all template queries to include `segments.date` when date filters are used
2. Update query builder to automatically add `segments.date` to SELECT when date ranges are applied
3. Test with various date ranges to confirm historical data retrieval works correctly


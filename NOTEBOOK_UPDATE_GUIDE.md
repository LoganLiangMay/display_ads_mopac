# Notebook Update Guide: Historical Data Fix

## Problem
The notebook queries were returning zero metrics for historical date ranges because `segments.date` was missing from the SELECT clause.

## Solution
**When using `segments.date` in the WHERE clause, you MUST also include `segments.date` in the SELECT clause.**

**CRITICAL:** When `segments.date` is in the SELECT clause, you MUST use a **finite date range** in the WHERE clause (e.g., `BETWEEN '2021-01-01' AND '2021-01-07'`). You CANNOT use relative date ranges like `DURING LAST_7_DAYS` when `segments.date` is in SELECT.

## Required Changes

### 1. Update All Template Queries

Add `segments.date` to the SELECT clause in all 9 template queries in the notebook.

**Before:**
```python
"query": """SELECT 
  campaign.id, 
  campaign.name, 
  campaign.status,
  metrics.impressions, 
  metrics.clicks
FROM campaign 
WHERE segments.date DURING LAST_7_DAYS"""
```

**After (with finite date range):**
```python
"query": """SELECT 
  campaign.id, 
  campaign.name, 
  campaign.status,
  segments.date,  # ← ADD THIS
  metrics.impressions, 
  metrics.clicks
FROM campaign 
WHERE segments.date BETWEEN '2021-01-01' AND '2021-01-07'"""  # ← MUST use finite range
```

**Note:** The base queries in TEMPLATE_QUERIES should NOT have a WHERE clause. The `rebuild_template_queries()` function will add the appropriate date filter based on the DATE_RANGE variable.

### 2. Templates to Update

Update these templates in `TEMPLATE_QUERIES`:

1. **1_account** - Add `segments.date` after `customer.descriptive_name`
2. **2_campaign** - Add `segments.date` after `campaign.status`
3. **3_ad_group** - Add `segments.date` after `campaign.name`
4. **4_ad_final_urls** - Add `segments.date` after `campaign.name`
5. **5_search_keywords** - Add `segments.date` after `campaign.name`
6. **6_search_terms** - Add `segments.date` after `campaign.name`
7. **7_paid_organic** - Add `segments.date` after `paid_organic_search_term_view.query_volume`
8. **8_landing_page** - Add `segments.date` after `landing_page_view.unexpanded_final_url`
9. **9_expanded_landing_page** - Add `segments.date` after `expanded_landing_page_view.expanded_final_url`

### 3. Update Query Rebuilding Function

The `rebuild_queries_with_date_range()` function should preserve `segments.date` in SELECT if it's already there, or add it when applying date filters.

**Current behavior:** The function extracts SELECT/FROM and replaces WHERE clause.

**Recommended:** Ensure `segments.date` is in SELECT when date filters are applied:

```python
def rebuild_queries_with_date_range(templates, date_range):
    # ... existing code ...
    
    # After rebuilding query, check if segments.date is in SELECT
    # If date filter is used but segments.date not in SELECT, add it
    if 'segments.date' in date_filter.upper() and 'segments.date' not in new_query.upper():
        # Find the SELECT clause and add segments.date
        # Insert after the first resource field (e.g., after campaign.name)
        # This is a simplified example - adjust based on your query structure
        pass
```

### 4. Update Debug Query Template

The debug cell already includes `segments.date` in SELECT (line 925), which is correct. No changes needed there.

## Quick Fix Pattern

For each template, find the SELECT clause and add `segments.date` right after the main resource identifier fields:

```python
# Pattern:
SELECT 
  [resource fields],      # e.g., campaign.id, campaign.name
  segments.date,          # ← ADD THIS LINE
  metrics.[...]           # metrics fields
FROM [resource]
WHERE segments.date [...]
```

## Testing

After updating:
1. Set `DATE_RANGE = '2021-01-01,2021-01-07'` (or your historical date range)
2. Run "Test All 9 Templates" cell
3. Verify that results show non-zero metrics
4. Check that `segments.date` appears in the DataFrame columns

## Why This Works

- **Without `segments.date` in SELECT:** API aggregates results incorrectly, returns zero metrics for historical queries
- **With `segments.date` in SELECT:** API returns properly segmented data (one row per date), historical metrics are correctly retrieved

## Notes

- This fix applies to **all queries that use date filters** (`segments.date` in WHERE clause)
- The notebook will return one row per campaign per date when `segments.date` is in SELECT
- REMOVED campaigns will return their historical metrics when querying dates when they were active
- **IMPORTANT:** When `segments.date` is in SELECT, you must use finite date ranges (BETWEEN) in WHERE clause, not relative ranges (DURING LAST_7_DAYS)
- The base queries in TEMPLATE_QUERIES have been updated to remove hardcoded WHERE clauses - they will be added by `rebuild_template_queries()` based on DATE_RANGE variable
- Always run Cell 14 ("Rebuild Queries with Current Date Range") after changing DATE_RANGE to ensure queries use the correct finite date range


# Dispatcher API Test Results

## ✅ Successfully Tested Dispatcher API

**Date:** 2025-11-11  
**Customer ID:** 5533110357 (formatted as 553-311-0357)  
**Endpoint:** `http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com`

## API Endpoint Details

### Correct Endpoint
```
POST /api/v2/dispatcher/google/search
```

**NOT:** `/dispatcher/google/reports/search` (this was incorrect)

### Request Format (camelCase)
```json
{
  "customerId": "5533110357",
  "query": "SELECT campaign.id, campaign.name, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions FROM campaign WHERE segments.date DURING LAST_7_DAYS",
  "pageSize": 100,
  "pageToken": null
}
```

**Key Points:**
- Uses `customerId` (camelCase), not `customer_id` (snake_case)
- Uses `pageSize` and `pageToken` (camelCase), not `page_size` and `page_token`
- Customer ID should be without dashes: `5533110357` not `553-311-0357`

### Response Format
```json
{
  "results": [
    {
      "campaign": {
        "resourceName": "customers/5533110357/campaigns/102800328",
        "name": "US - Paid Search Research Tools",
        "id": "102800328"
      },
      "metrics": {
        "clicks": "0",
        "conversions": 0,
        "costMicros": "0",
        "impressions": "0"
      }
    }
  ],
  "nextPageToken": "CLaWtd35zdvB0QEQZBiFp4GqpzMiFkRlLVpHekd3M0pSTzBVX0I4VVFXR3cqA1YyMjAAOABA____________AUgB",
  "totalResults": 100
}
```

**Key Points:**
- Response uses camelCase: `nextPageToken`, `totalResults`, `costMicros`
- Metrics are nested under `campaign` and `metrics` objects
- Some metrics are strings (`"0"`), some are numbers (`0`)
- CTR is not included in response - needs to be calculated from clicks/impressions
- `nextPageToken` indicates more results available

## Test Results

✅ **API Call Successful**
- Endpoint: `/api/v2/dispatcher/google/search`
- Status: 200 OK
- Results: 100 campaigns returned
- Pagination: `nextPageToken` present (more results available)

**Note:** All campaigns showed 0 metrics for LAST_7_DAYS, which suggests:
- Campaigns may be inactive/old
- Date range may need adjustment
- Or this is expected test data

## Code Updates Made

### 1. `dispatcherClient.js`
- ✅ Updated endpoint: `/api/v2/dispatcher/google/search`
- ✅ Updated request payload to camelCase: `customerId`, `pageSize`, `pageToken`
- ✅ Removed OAuth Bearer token header (Dispatcher handles auth internally)
- ✅ Updated response logging to include `totalResults` and `nextPageToken`

### 2. `responseNormalizer.js`
- ✅ Updated to handle Dispatcher's nested response structure
- ✅ Added mapping for camelCase metric names (`costMicros` → `cost_micros`)
- ✅ Added CTR calculation fallback (if not in response, calculate from clicks/impressions)
- ✅ Added string-to-number conversion for metric values
- ✅ Updated to use `totalResults` instead of `totalResultsCount`

## Next Steps

1. **Test with Lambda Function**
   - Update Lambda environment variable: `DISPATCHER_URL=http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com`
   - Deploy updated code
   - Test with customer ID: `5533110357`

2. **OAuth Handling**
   - Dispatcher handles OAuth internally - no need to pass tokens in request
   - For now, we can skip AWS Secrets Manager integration for testing
   - Eventually, Dispatcher may need customer ID mapping to OAuth tokens

3. **Response Normalization**
   - Verify CTR calculation works correctly
   - Test with campaigns that have actual metrics (non-zero values)
   - Handle edge cases (null values, missing fields)

4. **Pagination**
   - Implement pagination support using `nextPageToken`
   - Test fetching multiple pages of results

## Test Script

Created `scripts/test-dispatcher-direct.sh` for direct API testing without Lambda.

**Usage:**
```bash
./scripts/test-dispatcher-direct.sh
```

## API Documentation

Full API docs available at:
- Swagger UI: `http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com/api-docs/`
- OpenAPI Spec: `http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com/api-docs.json`


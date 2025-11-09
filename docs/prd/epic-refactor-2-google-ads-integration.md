# Epic: Google Ads API Integration via Dispatcher

**Epic ID:** Refactor-2
**Status:** Not Started
**Priority:** P0 - CRITICAL
**Created:** 2025-11-09
**Target Phase:** Phase 2 (Google Ads API Integration)
**Story Points:** TBD
**Estimated Effort:** TBD
**Target Completion:** Wednesday 2025-11-12

---

## Epic Summary

Connect Copy Refresh service (Express backend) to Google Ads API via PubGateway Dispatcher to fetch real asset performance data, apply changes to assets, and track before/after performance. This epic replaces mock data with live Google Ads data and enables asset labeling for performance tracking.

---

## Business Value

**Problem Statement:**
Copy Refresh currently uses mock data and cannot connect to real Google Ads accounts. Users cannot test the product with their actual campaigns, assets, or performance metrics. The "Apply Changes" flow is mocked and doesn't modify real ads.

**Impact:**
- Cannot demo with real customer data
- Cannot validate product value with live metrics
- Cannot apply real changes to Google Ads campaigns
- No performance tracking (before/after comparisons)

**Success Metrics:**
- ✅ Fetch real asset data from Google Ads API
- ✅ Display live performance metrics (impressions, clicks, CTR, conversions)
- ✅ Apply labels/changes to real assets
- ✅ Track performance before and after changes
- ✅ Show improvement metrics in UI

---

## Architecture Overview

### **Current State:**
```
React Frontend → Express Backend → Mock Data (JSON files)
```

### **Target State:**
```
React Frontend → Express Backend → Dispatcher → Google Ads API
                      ↓
                 Hardcoded Customer ID (env var)
```

### **Dispatcher Integration:**
- **Base URL:** `http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com/`
- **Authentication:** TBD (likely `Authorization` header, details pending)
- **Customer ID:** Hardcoded in `.env` file (e.g., `GOOGLE_ADS_CUSTOMER_ID=5533110357`)

---

## Technical Approach

### **Reading Assets (Fetch Performance Data):**

**Endpoint:** `POST /api/v2/dispatcher/google/search`

**Request:**
```json
{
  "customerId": "5533110357",
  "query": "SELECT ad_group_ad_asset_view.resource_name, asset.text_asset.text, ad_group_ad_asset_view.field_type, metrics.impressions, metrics.clicks, metrics.ctr, metrics.conversions, metrics.cost_micros, segments.date FROM ad_group_ad_asset_view WHERE segments.date DURING LAST_30_DAYS AND ad_group_ad_asset_view.field_type = 'HEADLINE'",
  "pageSize": 1000,
  "pageToken": null
}
```

**Response:**
```json
{
  "results": [
    {
      "adGroupAdAssetView": {
        "resourceName": "customers/123/adGroupAdAssetViews/456~789~HEADLINE~1",
        "fieldType": "HEADLINE"
      },
      "asset": {
        "textAsset": {
          "text": "Shop Summer Sale Now"
        }
      },
      "metrics": {
        "impressions": 12500,
        "clicks": 340,
        "ctr": 2.72,
        "conversions": 12,
        "costMicros": 4500000
      },
      "segments": {
        "date": "2024-11-01"
      }
    }
  ],
  "nextPageToken": "abc123xyz"
}
```

---

### **Writing Assets (Apply Changes):**

**Endpoint:** `POST /api/v2/dispatcher/google/batch-jobs`

**Flow:**
1. **Create Batch Job**
   ```
   POST /api/v2/dispatcher/google/batch-jobs
   Body: { "accountId": "5533110357" }
   Response: { "id": "batch_job_789", "status": "PENDING" }
   ```

2. **Add Mutations**
   ```
   POST /api/v2/dispatcher/google/batch-jobs/batch_job_789/operations
   Body: {
     "operations": [
       {
         "operationType": "UPDATE",
         "resourceType": "AD",
         "resourceId": "ad_123",
         "data": { "status": "PAUSED" }
       }
     ]
   }
   ```

3. **Run Batch Job**
   ```
   POST /api/v2/dispatcher/google/batch-jobs/batch_job_789:run
   ```

4. **Poll Status**
   ```
   GET /api/v2/dispatcher/google/batch-jobs/batch_job_789
   Response: { "status": "DONE" }
   ```

5. **Get Results**
   ```
   GET /api/v2/dispatcher/google/batch-jobs/batch_job_789/results
   Response: {
     "summary": { "total": 1, "succeeded": 1, "failed": 0 },
     "results": [...]
   }
   ```

---

## User Stories

### Story 2.1: Set Up Dispatcher Connection

**Priority:** P0
**Story Points:** TBD
**Effort:** TBD

**As a** developer
**I want** the Express backend to connect to Dispatcher
**So that** I can make authenticated requests to Google Ads API

**Acceptance Criteria:**
- [ ] Create `backend/src/services/dispatcher.service.ts`
- [ ] Add Dispatcher base URL to `.env`: `DISPATCHER_BASE_URL=http://pubgateway-dispatcher-alb-...`
- [ ] Add customer ID to `.env`: `GOOGLE_ADS_CUSTOMER_ID=5533110357`
- [ ] Implement authentication (Authorization header - details TBD)
- [ ] Create helper functions:
  - `dispatcherRequest(endpoint, method, body)` - Generic request wrapper
  - `getCustomerId()` - Returns hardcoded customer ID
- [ ] Test connection with health check: `GET /api/v2/dispatcher/health`
- [ ] Log successful connection to Dispatcher

**Technical Notes:**
```typescript
// backend/src/services/dispatcher.service.ts
import axios from 'axios';
import { config } from '../config';

const DISPATCHER_BASE_URL = process.env.DISPATCHER_BASE_URL!;
const CUSTOMER_ID = process.env.GOOGLE_ADS_CUSTOMER_ID!;

export async function dispatcherRequest(
  endpoint: string,
  method: 'GET' | 'POST' | 'PATCH',
  body?: any
) {
  const url = `${DISPATCHER_BASE_URL}${endpoint}`;

  const response = await axios({
    url,
    method,
    headers: {
      'Content-Type': 'application/json',
      // TODO: Add Authorization header when details available
    },
    data: body,
  });

  return response.data;
}

export function getCustomerId(): string {
  return CUSTOMER_ID;
}
```

**Files to Create:**
- `backend/src/services/dispatcher.service.ts`

**Files to Update:**
- `backend/src/config.ts` (add Dispatcher config)
- `.env` (add DISPATCHER_BASE_URL, GOOGLE_ADS_CUSTOMER_ID)

---

### Story 2.2: Fetch Real Asset Data via GAQL

**Priority:** P0
**Story Points:** TBD
**Effort:** TBD

**As a** user
**I want** to see real asset performance data from my Google Ads account
**So that** I can analyze and optimize my campaigns with actual metrics

**Acceptance Criteria:**
- [ ] Build GAQL query in Google Ads Query Builder for `ad_group_ad_asset_view`
- [ ] Create `backend/src/services/google-ads.service.ts`
- [ ] Implement `fetchAssets(dateRange, pageToken)` function
- [ ] Call Dispatcher `/search` endpoint with GAQL query
- [ ] Handle pagination (nextPageToken)
- [ ] Map Dispatcher response to existing `Asset` interface
- [ ] Update `GET /api/assets` endpoint to use real data (toggle via env var)
- [ ] Frontend displays real Google Ads data

**GAQL Query (Template):**
```sql
SELECT
  ad_group_ad_asset_view.resource_name,
  asset.resource_name,
  asset.text_asset.text,
  ad_group_ad_asset_view.field_type,
  ad_group.id,
  ad_group.name,
  campaign.id,
  campaign.name,
  metrics.impressions,
  metrics.clicks,
  metrics.ctr,
  metrics.conversions,
  metrics.cost_micros,
  metrics.conversions_value,
  segments.date
FROM ad_group_ad_asset_view
WHERE
  segments.date DURING LAST_30_DAYS
  AND ad_group_ad_asset_view.field_type = 'HEADLINE'
ORDER BY metrics.impressions DESC
```

**Technical Implementation:**
```typescript
// backend/src/services/google-ads.service.ts
import { dispatcherRequest, getCustomerId } from './dispatcher.service';

export async function fetchAssets(
  dateRange: string = 'LAST_30_DAYS',
  pageToken?: string
) {
  const query = `
    SELECT
      ad_group_ad_asset_view.resource_name,
      asset.text_asset.text,
      ad_group_ad_asset_view.field_type,
      ad_group.name,
      campaign.name,
      metrics.impressions,
      metrics.clicks,
      metrics.ctr,
      metrics.conversions,
      metrics.cost_micros
    FROM ad_group_ad_asset_view
    WHERE
      segments.date DURING ${dateRange}
      AND ad_group_ad_asset_view.field_type = 'HEADLINE'
    ORDER BY metrics.impressions DESC
  `;

  const response = await dispatcherRequest(
    '/api/v2/dispatcher/google/search',
    'POST',
    {
      customerId: getCustomerId(),
      query,
      pageSize: 1000,
      pageToken,
    }
  );

  return {
    assets: response.results.map(mapToAsset),
    nextPageToken: response.nextPageToken,
  };
}

function mapToAsset(result: any) {
  // Map Dispatcher response to existing Asset interface
  return {
    id: result.adGroupAdAssetView.resourceName, // Use resource name as ID
    assetText: result.asset.textAsset.text,
    assetType: 'Headline',
    campaign: result.campaign.name,
    adGroup: result.adGroup.name,
    impressions: result.metrics.impressions,
    clicks: result.metrics.clicks,
    ctr: result.metrics.ctr * 100, // Convert to percentage
    conversions: result.metrics.conversions,
    cost: result.metrics.costMicros / 1000000, // Convert micros to dollars
    // ... map other fields
  };
}
```

**Files to Create:**
- `backend/src/services/google-ads.service.ts`

**Files to Update:**
- `backend/src/routes/api.ts` (update `/api/assets` to call `fetchAssets`)

**Testing:**
1. Set env var: `USE_REAL_GOOGLE_ADS_DATA=true`
2. Start backend
3. Call `GET /api/assets`
4. Verify real Google Ads data returned
5. Check pagination works (if >1000 results)

---

### Story 2.3: Implement Asset Labeling

**Priority:** P1
**Story Points:** TBD
**Effort:** TBD

**As a** user
**I want** to label assets I've modified
**So that** I can track which assets were changed and measure their performance

**Acceptance Criteria:**
- [ ] Decide on labeling approach:
  - **Option A:** Use Google Ads Labels (via LabelService API)
  - **Option B:** Store labels in local database (Postgres/Supabase)
- [ ] Implement label storage/retrieval
- [ ] Create `POST /api/labels` endpoint
- [ ] Update frontend to allow labeling assets
- [ ] Show labels in Balance Sheet UI

**Option A: Google Ads Labels** (Recommended)
```typescript
// Use Dispatcher batch-jobs to create labels
const labelOperations = selectedAssets.map(asset => ({
  operationType: 'CREATE',
  resourceType: 'LABEL',
  data: {
    accountId: getCustomerId(),
    name: `CopyRefresh-${new Date().toISOString()}`,
    description: 'Applied via Copy Refresh',
  }
}));

// Then attach labels to assets
const attachOperations = selectedAssets.map(asset => ({
  operationType: 'UPDATE',
  resourceType: 'AD',
  resourceId: asset.id,
  data: {
    labels: ['label_123'] // Label resource name
  }
}));
```

**Option B: Local Database** (Simpler for MVP)
```typescript
// Store in memory or simple JSON file for now
interface AssetLabel {
  assetId: string;
  labelText: string;
  appliedDate: string;
  appliedBy: string;
}

const labelsStore: AssetLabel[] = [];

export function labelAssets(assetIds: string[], labelText: string) {
  assetIds.forEach(id => {
    labelsStore.push({
      assetId: id,
      labelText,
      appliedDate: new Date().toISOString(),
      appliedBy: 'demo-user',
    });
  });
}

export function getLabels(assetId: string): AssetLabel[] {
  return labelsStore.filter(l => l.assetId === assetId);
}
```

**Files to Create:**
- `backend/src/services/labels.service.ts`

**Files to Update:**
- `backend/src/routes/api.ts` (add `/api/labels` endpoints)
- `frontend/src/components/balance-sheet/BalanceSheetTable.tsx` (show labels)

---

### Story 2.4: Apply Changes to Real Assets

**Priority:** P1
**Story Points:** TBD
**Effort:** TBD

**As a** user
**I want** to apply replacement suggestions to real Google Ads assets
**So that** I can improve campaign performance with optimized copy

**Acceptance Criteria:**
- [ ] Implement batch-jobs flow in `google-ads.service.ts`
- [ ] Create `applyChanges(assetUpdates)` function
- [ ] Update `POST /api/apply-changes` endpoint to use real API
- [ ] Handle batch job polling (check status until DONE)
- [ ] Return success/failure results to frontend
- [ ] Show loading state in UI while batch job runs
- [ ] Display success/error messages

**Technical Implementation:**
```typescript
// backend/src/services/google-ads.service.ts
export async function applyChanges(assetUpdates: AssetUpdate[]) {
  // 1. Create batch job
  const batchJob = await dispatcherRequest(
    '/api/v2/dispatcher/google/batch-jobs',
    'POST',
    { accountId: getCustomerId() }
  );

  // 2. Add operations
  const operations = assetUpdates.map(update => ({
    operationType: 'UPDATE',
    resourceType: 'AD', // or 'ASSET'?
    resourceId: update.assetId,
    data: {
      headline: update.newText, // Update headline text
      status: 'ENABLED',
    }
  }));

  await dispatcherRequest(
    `/api/v2/dispatcher/google/batch-jobs/${batchJob.id}/operations`,
    'POST',
    { operations }
  );

  // 3. Run batch job
  await dispatcherRequest(
    `/api/v2/dispatcher/google/batch-jobs/${batchJob.id}:run`,
    'POST'
  );

  // 4. Poll status until DONE
  let status = 'RUNNING';
  while (status === 'RUNNING' || status === 'PENDING') {
    await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s

    const jobStatus = await dispatcherRequest(
      `/api/v2/dispatcher/google/batch-jobs/${batchJob.id}`,
      'GET'
    );
    status = jobStatus.status;
  }

  // 5. Get results
  const results = await dispatcherRequest(
    `/api/v2/dispatcher/google/batch-jobs/${batchJob.id}/results`,
    'GET'
  );

  return results;
}
```

**Files to Update:**
- `backend/src/services/google-ads.service.ts`
- `backend/src/routes/api.ts` (update `/api/apply-changes` or `/api/variations`)

**Testing:**
1. Select underperforming assets
2. Apply replacement suggestions
3. Click "Apply" button
4. Verify batch job runs successfully
5. Check Google Ads UI to confirm changes applied

---

### Story 2.5: Performance Tracking (Before/After)

**Priority:** P2
**Story Points:** TBD
**Effort:** TBD

**As a** user
**I want** to see performance improvements after applying changes
**So that** I can validate that Copy Refresh is improving my campaign results

**Acceptance Criteria:**
- [ ] Query asset performance for X weeks BEFORE changes applied
- [ ] Query asset performance for X weeks AFTER changes applied
- [ ] Calculate improvement metrics (CTR change, conversion change, etc.)
- [ ] Create `GET /api/performance-tracking` endpoint
- [ ] Build reporting UI to show before/after comparison
- [ ] Show % improvement or decline

**Technical Approach:**

**GAQL Query for Historical Data:**
```sql
SELECT
  ad_group_ad_asset_view.resource_name,
  asset.text_asset.text,
  metrics.impressions,
  metrics.clicks,
  metrics.ctr,
  metrics.conversions,
  segments.date
FROM ad_group_ad_asset_view
WHERE
  ad_group_ad_asset_view.resource_name = 'customers/123/adGroupAdAssetViews/456~789~HEADLINE~1'
  AND segments.date BETWEEN '2024-10-01' AND '2024-10-31'
```

**Implementation:**
```typescript
export async function getPerformanceComparison(
  assetId: string,
  changeDate: string,
  weeksBeforeAfter: number = 4
) {
  const beforeStartDate = getDateWeeksAgo(changeDate, weeksBeforeAfter * 2);
  const beforeEndDate = getDateWeeksAgo(changeDate, weeksBeforeAfter);
  const afterStartDate = changeDate;
  const afterEndDate = new Date().toISOString().split('T')[0];

  // Query BEFORE performance
  const beforeData = await fetchAssetPerformance(
    assetId,
    beforeStartDate,
    beforeEndDate
  );

  // Query AFTER performance
  const afterData = await fetchAssetPerformance(
    assetId,
    afterStartDate,
    afterEndDate
  );

  // Calculate improvement
  return {
    before: aggregateMetrics(beforeData),
    after: aggregateMetrics(afterData),
    improvement: {
      ctrChange: ((afterData.ctr - beforeData.ctr) / beforeData.ctr) * 100,
      conversionsChange: afterData.conversions - beforeData.conversions,
      // ... other metrics
    }
  };
}
```

**Files to Create:**
- `backend/src/services/performance-tracking.service.ts`
- `frontend/src/components/PerformanceReport.tsx`

**Files to Update:**
- `backend/src/routes/api.ts` (add `/api/performance-tracking` endpoint)

---

### Story 2.6: Toggle Real vs Mock Data

**Priority:** P2
**Story Points:** TBD
**Effort:** TBD

**As a** developer
**I want** to easily switch between real Google Ads data and mock data
**So that** I can test without hitting the API and demo without credentials

**Acceptance Criteria:**
- [ ] Add env var: `USE_REAL_GOOGLE_ADS_DATA=true|false`
- [ ] Update all data-fetching endpoints to check this flag
- [ ] If `false`, use existing mock data
- [ ] If `true`, use Dispatcher API
- [ ] Document how to toggle in README

**Implementation:**
```typescript
// backend/src/routes/api.ts
router.get('/assets', async (req, res) => {
  const useRealData = process.env.USE_REAL_GOOGLE_ADS_DATA === 'true';

  if (useRealData) {
    const { assets, nextPageToken } = await fetchAssets();
    res.json({ assets, pagination: { nextPageToken } });
  } else {
    // Use existing mock data
    const assets = getAssets();
    res.json({ assets, pagination: { nextPageToken: null } });
  }
});
```

---

## Dependencies

**Blocks:**
- Phase 3: AI Quality Improvements (can't optimize prompts until we have real data flow)

**Blocked By:**
- Phase 1: Code Quality & Bug Fixes (should complete first for stable foundation)

**External Dependencies:**
- Dispatcher API access (URL provided, auth details TBD)
- Google Ads customer account access (customer ID to be provided)
- GAQL query building (will use Google Ads Query Builder)

---

## Technical Notes

### **Dispatcher API Reference:**
- **Base URL:** `http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com/`
- **OpenAPI Spec:** Provided in conversation
- **Key Endpoints:**
  - `POST /api/v2/dispatcher/google/search` - GAQL queries
  - `POST /api/v2/dispatcher/google/batch-jobs` - Mutations
  - `GET /api/v2/dispatcher/health` - Health check

### **Google Ads API Resources:**
- **Asset Performance:** `ad_group_ad_asset_view`
- **Mutations:** Use `AssetService.mutateAssets` via batch-jobs
- **Labels:** Use `LabelService.mutateLabels` (optional)

### **Data Mapping:**
- Convert `costMicros` to dollars: `cost = costMicros / 1,000,000`
- Convert `ctr` to percentage: `ctr_percent = ctr * 100`
- Resource names are IDs: `customers/123/adGroupAdAssetViews/456~789~HEADLINE~1`

---

## Out of Scope (Phase 2)

**NOT doing in this phase:**
- ❌ A/B test experiments (complex multi-step flow - do later)
- ❌ Cognito authentication setup (hardcode customer ID for now)
- ❌ API Gateway configuration (direct Dispatcher access)
- ❌ AWS deployment (stay on localhost for now)
- ❌ Frontend consolidation with main app
- ❌ Production-ready error handling (basic error handling sufficient)

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Dispatcher auth details unclear | MEDIUM | HIGH | Get auth details from team before Story 2.1 |
| GAQL query syntax errors | MEDIUM | MEDIUM | Use Google Ads Query Builder to validate |
| Customer ID doesn't have data | LOW | HIGH | Get valid test account with data |
| Batch jobs take too long | LOW | MEDIUM | Add timeout + polling interval tuning |
| Asset mutations fail silently | MEDIUM | HIGH | Add comprehensive error logging |

---

## Testing Strategy

### **Manual Testing:**
1. **Connection Test:**
   - Hit Dispatcher health endpoint
   - Verify 200 OK response

2. **Asset Fetching:**
   - Call `/api/assets` with real data flag
   - Verify Google Ads data returned
   - Check pagination works

3. **Asset Labeling:**
   - Label 5 assets
   - Verify labels stored/retrieved correctly

4. **Apply Changes:**
   - Select assets to update
   - Apply replacement suggestions
   - Verify batch job completes successfully
   - Check Google Ads UI for changes

5. **Performance Tracking:**
   - Query before/after metrics
   - Verify calculations correct
   - Check UI displays improvement

### **Integration Tests (Optional):**
- Mock Dispatcher responses
- Test error handling
- Test pagination logic
- Test batch job polling

---

## Success Criteria

**Phase 2 Complete When:**
- ✅ Backend connects to Dispatcher successfully
- ✅ Real Google Ads asset data displays in UI
- ✅ Assets can be labeled (Google Labels OR local storage)
- ✅ Changes can be applied to real assets via batch-jobs
- ✅ Performance tracking shows before/after metrics
- ✅ Demo-ready with real customer data

---

## Next Steps (After Phase 2)

1. **Phase 3:** AI Quality Improvements (optimize prompts with real data)
2. **Cognito Integration:** Add proper authentication
3. **A/B Test Experiments:** Implement complex experiment flow
4. **Deployment:** Deploy to AWS for demo
5. **Frontend Consolidation:** Merge with main app

---

## Related Documentation

- **Dispatcher OpenAPI Spec:** Provided in conversation (saved in `docs/api/dispatcher-openapi.json` if needed)
- **Google Ads API Docs:**
  - `ad_group_ad_asset_view`: https://developers.google.com/google-ads/api/fields/v22/ad_group_ad_asset_view
  - `AssetService`: https://developers.google.com/google-ads/api/reference/rpc/v22/AssetService
  - GAQL Guide: https://developers.google.com/google-ads/api/docs/query/overview
- **Architecture Diagram:** Provided in Image #1
- **ADR:** `docs/architecture/adr-001-improvement-refactor.md`

---

**END OF PHASE 2 EPIC**

# Epic: Google Ads Integration via Dispatcher

**Epic ID:** Refactor-2
**Status:** In Progress
**Priority:** P0 - CRITICAL
**Created:** 2025-11-09
**Updated:** 2025-11-09 (Pivoted to Dispatcher-first approach)
**Target Phase:** Phase 2 (Google Ads API Integration)
**Story Points:** 10
**Estimated Effort:** 6-8 hours dev + 2-3 hours testing
**Target Completion:** Wednesday 2025-11-12

---

## Epic Summary

Connect Copy Refresh service (Express backend) to Google Ads data **via PubGateway Dispatcher API** to fetch real asset performance data, apply changes to assets, and track before/after performance. This epic replaces mock data with live Google Ads data using the dispatcher as a gateway.

**Key Change:** We have **direct access** to the Dispatcher API at `http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com`, which eliminates the need for OAuth credential management and the `google-ads-api` npm package.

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
- ✅ Fetch real asset data from Google Ads via Dispatcher
- ✅ Display live performance metrics (impressions, clicks, CTR, conversions)
- ✅ Apply labels/changes to real assets via batch jobs
- ✅ Track performance before and after changes
- ✅ Show improvement metrics in UI

---

## Architecture Overview

### **Current State:**
```
React Frontend → Express Backend → Mock Data (JSON files)
```

### **Target State (Epic 2 - Dispatcher):**
```
React Frontend → Express Backend → Dispatcher API → Google Ads API
                      ↓
              Customer ID: 5533110357
```

### **Dispatcher API Configuration:**
- **Base URL:** `http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com`
- **API Version:** 2.0.0 (OpenAPI spec available at `/api-docs.json`)
- **Authentication:** None required (direct ALB access)
- **Customer ID:** `5533110357` (configured in `.env`)
- **Key Endpoints:**
  - `/api/v2/dispatcher/health` - Health check
  - `/api/v2/dispatcher/google/search-stream` - GAQL queries (non-paginated)
  - `/api/v2/dispatcher/google/search` - GAQL queries (paginated)
  - `/api/v2/dispatcher/google/batch-jobs` - Batch operations

---

## Why Dispatcher > Direct google-ads-api Package

| Aspect | Direct `google-ads-api` | Dispatcher API | Winner |
|--------|------------------------|----------------|--------|
| **Setup Complexity** | OAuth credentials, refresh tokens, developer token | Just base URL + customer ID | ✅ Dispatcher |
| **Credential Management** | Must manage refresh token expiration | Handled by dispatcher | ✅ Dispatcher |
| **Lines of Code** | ~200 lines (auth + client setup) | ~50 lines (HTTP client) | ✅ Dispatcher |
| **Error Surface** | Auth errors, token refresh, rate limiting | HTTP errors only | ✅ Dispatcher |
| **Deployment** | Secrets in `.env` (5+ variables) | 2 variables only | ✅ Dispatcher |
| **Rate Limiting** | Must implement ourselves | Handled by dispatcher | ✅ Dispatcher |
| **Testing** | Mock OAuth flow | Mock HTTP responses | ✅ Dispatcher |

**Decision:** Use Dispatcher API for Epic 2. Simpler, fewer secrets, less code.

---

## Technical Approach

### **Dispatcher Service Setup:**

```typescript
// backend/src/services/dispatcher.service.ts
import { config } from '../config.js';

export class DispatcherService {
  private baseUrl: string;
  private customerId: string;

  constructor() {
    this.baseUrl = config.dispatcher.baseUrl;
    this.customerId = config.dispatcher.customerId;
  }

  async testConnection(): Promise<boolean> {
    const response = await this.request('/api/v2/dispatcher/health', 'GET');
    return response.status === 'UP';
  }

  async searchStream(customerId: string, query: string) {
    return this.request('/api/v2/dispatcher/google/search-stream', 'POST', {
      customerId,
      query,
    });
  }

  private async request(path: string, method: string, body?: any) {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    return response.json();
  }
}
```

---

### **Fetching Assets (Dispatcher SearchStream):**

**Key Difference:** Dispatcher returns **camelCase** field names, not snake_case like GAQL.

```typescript
export async function fetchAssets() {
  const query = `
    SELECT
      ad_group_ad_asset_view.field_type,
      asset.id,
      asset.text_asset.text,
      ad_group.name,
      campaign.name,
      metrics.impressions,
      metrics.clicks,
      metrics.ctr,
      metrics.conversions,
      metrics.cost_micros
    FROM ad_group_ad_asset_view
    WHERE
      ad_group_ad_asset_view.field_type IN ('HEADLINE', 'DESCRIPTION')
    LIMIT 1000
  `;

  const response = await dispatcher.searchStream(customerId, query);

  return response.results.map(row => ({
    assetText: row.asset.textAsset.text,              // camelCase!
    assetType: row.adGroupAdAssetView.fieldType,       // camelCase!
    campaign: row.campaign.name,
    adGroup: row.adGroup.name,                         // camelCase!
    impressions: row.metrics.impressions,
    clicks: row.metrics.clicks,
    ctr: row.metrics.ctr * 100,
    conversions: row.metrics.conversions,
    cost: row.metrics.costMicros / 1000000,           // camelCase!
  }));
}
```

---

### **Applying Changes (Dispatcher Batch Jobs):**

```typescript
export async function applyChanges(assetUpdates: AssetUpdate[]) {
  // 1. Create batch job
  const batchJob = await dispatcher.createBatchJob(customerId);

  // 2. Add operations
  const operations = assetUpdates.map(update => ({
    operationType: 'UPDATE',
    resourceType: 'ASSET',
    resourceId: update.assetId,
    data: {
      text_asset: { text: update.newText },
    },
  }));

  await dispatcher.addBatchOperations(batchJob.id, operations);

  // 3. Run batch job
  await dispatcher.runBatchJob(batchJob.id);

  // 4. Poll for completion
  let status = 'PENDING';
  while (status === 'PENDING' || status === 'RUNNING') {
    await sleep(2000);
    const jobStatus = await dispatcher.getBatchJobStatus(batchJob.id);
    status = jobStatus.status;
  }

  // 5. Get results
  return dispatcher.getBatchJobResults(batchJob.id);
}
```

---

## User Stories

### Story 2.1: Set Up Dispatcher Service ✅ **COMPLETED**

**Priority:** P0
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing
**Status:** ✅ DONE

**As a** developer
**I want** the Express backend to connect to the Dispatcher API
**So that** I can fetch real Google Ads data without managing OAuth credentials

**Acceptance Criteria:**
- [x] Create `backend/src/services/dispatcher.service.ts`
- [x] Add dispatcher config to `backend/src/config.ts`
- [x] Add `DISPATCHER_BASE_URL` and `GOOGLE_ADS_CUSTOMER_ID` to `.env`
- [x] Implement `searchStream()` method for GAQL queries
- [x] Implement batch jobs methods (create, run, poll, results)
- [x] Test connection with `/health` endpoint
- [x] Test GAQL query with `search-stream` endpoint

**Environment Variables:**
```bash
# .env
DISPATCHER_BASE_URL=http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com
GOOGLE_ADS_CUSTOMER_ID=5533110357
USE_REAL_GOOGLE_ADS_DATA=false  # Toggle real vs mock data
```

**Files Created:**
- ✅ `backend/src/services/dispatcher.service.ts` (290 lines)
- ✅ `backend/src/scripts/test-dispatcher.ts` (connection test)
- ✅ `backend/src/scripts/test-simple-assets.ts` (asset query test)
- ✅ `backend/src/scripts/test-asset-view.ts` (asset view test)

**Files Updated:**
- ✅ `backend/src/config.ts` (added dispatcher config)
- ✅ `.env` (added dispatcher URL + customer ID)
- ✅ `.env.example` (added fake examples)

**Test Results:**
```
✅ Health check: Dispatcher UP and healthy
✅ Customer query: Customer ID 5533110357 accessible
✅ Asset query: Found 10 text assets
✅ Asset view query: Found 5 headline assets with campaign/ad group data
```

---

### Story 2.2: Fetch Real Asset Data via Dispatcher

**Priority:** P0
**Story Points:** 3
**Effort:** 2-3 hours dev + 1 hour testing
**Status:** Not Started

**As a** user
**I want** to see real asset performance data from my Google Ads account
**So that** I can analyze and optimize my campaigns with actual metrics

**Acceptance Criteria:**
- [ ] Build GAQL query for `ad_group_ad_asset_view` (already tested in scripts)
- [ ] Implement `fetchAssetPerformance()` in `dispatcher.service.ts`
- [ ] Map dispatcher response (camelCase) to existing `Asset` interface
- [ ] Update `GET /api/assets` endpoint to use dispatcher data (toggle via env var)
- [ ] Frontend displays real Google Ads data in Balance Sheet
- [ ] Handle accounts with no recent metrics gracefully

**Technical Implementation:**
```typescript
// backend/src/services/dispatcher.service.ts (add method)
async fetchAssetPerformance(startDate?: string, endDate?: string): Promise<Asset[]> {
  const query = `
    SELECT
      ad_group_ad_asset_view.field_type,
      ad_group_ad_asset_view.performance_label,
      asset.id,
      asset.text_asset.text,
      ad_group.name,
      campaign.name,
      metrics.impressions,
      metrics.clicks,
      metrics.ctr,
      metrics.conversions,
      metrics.cost_micros,
      metrics.conversions_value
    FROM ad_group_ad_asset_view
    WHERE
      ad_group_ad_asset_view.field_type IN ('HEADLINE', 'DESCRIPTION')
    LIMIT 1000
  `;

  const response = await this.searchStream(this.customerId, query);

  // Transform to Asset format (handling camelCase responses)
  return this.transformToAssets(response.results);
}

private transformToAssets(data: any[]): Asset[] {
  const assets: Asset[] = [];

  for (const row of data) {
    const asset = row.asset;
    const assetView = row.adGroupAdAssetView;  // camelCase!
    const metrics = row.metrics;

    assets.push({
      assetText: asset?.textAsset?.text,
      assetType: assetView?.fieldType === 'HEADLINE' ? 'Headline' : 'Description',
      campaign: row.campaign?.name,
      adGroup: row.adGroup?.name,  // camelCase!
      impressions: parseInt(metrics?.impressions || '0'),
      clicks: parseInt(metrics?.clicks || '0'),
      ctr: parseFloat(metrics?.ctr || '0') * 100,
      conversions: parseFloat(metrics?.conversions || '0'),
      cost: parseInt(metrics?.costMicros || '0') / 1000000,
      // ... other fields
    });
  }

  return assets;
}
```

**Update API Route:**
```typescript
// backend/src/routes/api.ts
import { getDispatcherService } from '../services/dispatcher.service';
import { getAssets } from '../services/assets.service'; // Mock data

router.get('/assets', async (req, res) => {
  const useRealData = config.dispatcher.useRealData;

  if (useRealData) {
    const dispatcher = getDispatcherService();
    const assets = await dispatcher.fetchAssetPerformance();
    res.json(assets);
  } else {
    const assets = getAssets(); // Existing mock data
    res.json(assets);
  }
});
```

**Files to Update:**
- `backend/src/services/dispatcher.service.ts` (add fetchAssetPerformance)
- `backend/src/routes/api.ts` (update `/api/assets` endpoint)

**Testing:**
1. Set `USE_REAL_GOOGLE_ADS_DATA=true` in `.env`
2. Start backend
3. Call `GET /api/assets` from frontend
4. Verify real Google Ads data displays in Balance Sheet
5. Verify metrics calculate correctly (CTR, ROAS, etc.)
6. Toggle back to mock data and verify still works

**Known Limitation:**
Customer ID 5533110357 has mostly REMOVED campaigns with limited recent metrics. May need to query without date filters or use broader date ranges.

---

### Story 2.3: Implement Asset Labeling

**Priority:** P1
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing
**Status:** Not Started

**As a** user
**I want** to label assets I've modified
**So that** I can track which assets were changed and measure their performance

**Acceptance Criteria:**
- [ ] Decide on labeling approach (Option B recommended for MVP)
- [ ] Implement label storage/retrieval (in-memory or JSON file)
- [ ] Create `POST /api/labels` endpoint
- [ ] Update frontend to allow labeling assets
- [ ] Show labels in Balance Sheet UI

**Implementation Options:**

**Option A: Google Ads Labels** (Future)
- Use Dispatcher batch-jobs to create labels via LabelService
- Requires additional API calls and complexity
- Deferred to later phase

**Option B: Local Storage** (Recommended for MVP)
```typescript
// backend/src/services/labels.service.ts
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

### Story 2.4: Apply Changes via Dispatcher Batch Jobs

**Priority:** P1
**Story Points:** 3
**Effort:** 2-3 hours dev + 1 hour testing
**Status:** Not Started

**As a** user
**I want** to apply replacement suggestions to real Google Ads assets
**So that** I can improve campaign performance with optimized copy

**Acceptance Criteria:**
- [ ] Implement `applyChanges()` using dispatcher batch jobs API
- [ ] Create batch job, add operations, run, poll for completion
- [ ] Update `POST /api/apply-changes` endpoint
- [ ] Handle batch job polling (check status until DONE)
- [ ] Return success/failure results to frontend
- [ ] Show loading state in UI while batch job runs
- [ ] Display success/error messages

**Technical Implementation:**
```typescript
// backend/src/services/dispatcher.service.ts (already implemented)
async applyChanges(assetUpdates: Array<{ assetId: string; newText: string }>) {
  // 1. Create batch job
  const batchJob = await this.createBatchJob();

  // 2. Add operations
  const operations = assetUpdates.map(update => ({
    operationType: 'UPDATE',
    resourceType: 'ASSET',
    resourceId: update.assetId,
    data: { text_asset: { text: update.newText } },
  }));

  await this.addBatchOperations(batchJob.id, operations);

  // 3. Run batch job
  await this.runBatchJob(batchJob.id);

  // 4. Poll status (max 60s)
  let status = 'PENDING';
  let attempts = 0;
  while ((status === 'PENDING' || status === 'RUNNING') && attempts < 30) {
    await sleep(2000);
    const jobStatus = await this.getBatchJobStatus(batchJob.id);
    status = jobStatus.status;
    attempts++;
  }

  // 5. Get results
  return this.getBatchJobResults(batchJob.id);
}
```

**Files to Update:**
- `backend/src/routes/api.ts` (update `/api/apply-changes` endpoint)

**Testing:**
1. Select underperforming assets
2. Apply replacement suggestions
3. Click "Apply" button
4. Verify batch job runs successfully
5. Check Google Ads UI to confirm changes applied

---

### Story 2.5: Performance Tracking (Before/After)

**Priority:** P2
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing
**Status:** Not Started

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

**GAQL Query for Time-Series Data:**
```sql
SELECT
  asset.id,
  asset.text_asset.text,
  metrics.impressions,
  metrics.clicks,
  metrics.ctr,
  metrics.conversions,
  segments.date
FROM ad_group_ad_asset_view
WHERE
  asset.id = 587307335
  AND segments.date BETWEEN '2024-10-01' AND '2024-12-31'
```

**Implementation:**
```typescript
export async function getPerformanceComparison(
  assetId: string,
  changeDate: string,
  weeksBeforeAfter: number = 4
) {
  // Query BEFORE period
  const beforeData = await fetchAssetPerformance(
    assetId,
    getDateWeeksAgo(changeDate, weeksBeforeAfter * 2),
    getDateWeeksAgo(changeDate, weeksBeforeAfter)
  );

  // Query AFTER period
  const afterData = await fetchAssetPerformance(
    assetId,
    changeDate,
    new Date().toISOString().split('T')[0]
  );

  // Calculate improvement
  return {
    before: aggregateMetrics(beforeData),
    after: aggregateMetrics(afterData),
    improvement: {
      ctrChange: ((afterData.ctr - beforeData.ctr) / beforeData.ctr) * 100,
      conversionsChange: afterData.conversions - beforeData.conversions,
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

## Dependencies

**Blocks:**
- Epic Refactor-3: AI Quality Improvements (can't optimize prompts until we have real data flow)

**Blocked By:**
- Epic Refactor-1: Code Quality & Bug Fixes (should complete first for stable foundation)

**External Dependencies:**
- ✅ Dispatcher API access (URL: http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com)
- ✅ Google Ads customer account (Customer ID: 5533110357)
- ⚠️ Active campaigns with recent data (current account has mostly REMOVED campaigns)

---

## Technical Notes

### **Dispatcher API:**
- **Base URL:** `http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com`
- **API Docs:** `/api-docs/` (Swagger UI)
- **OpenAPI Spec:** `/api-docs.json`
- **Version:** 2.0.0
- **Authentication:** None required (direct ALB access)

### **Key Endpoints:**
- `GET /api/v2/dispatcher/health` - Health check
- `POST /api/v2/dispatcher/google/search-stream` - Non-paginated GAQL queries
- `POST /api/v2/dispatcher/google/search` - Paginated GAQL queries
- `POST /api/v2/dispatcher/google/batch-jobs` - Create batch job
- `POST /api/v2/dispatcher/google/batch-jobs/{id}/operations` - Add operations
- `POST /api/v2/dispatcher/google/batch-jobs/{id}:run` - Run batch job
- `GET /api/v2/dispatcher/google/batch-jobs/{id}` - Get status
- `GET /api/v2/dispatcher/google/batch-jobs/{id}/results` - Get results

### **Response Format:**
**CRITICAL:** Dispatcher returns **camelCase** field names, NOT snake_case like GAQL:
- `adGroup` (not `ad_group`)
- `adGroupAdAssetView` (not `ad_group_ad_asset_view`)
- `textAsset` (not `text_asset`)
- `fieldType` (not `field_type`)
- `costMicros` (not `cost_micros`)

### **Data Mapping:**
- Convert `costMicros` to dollars: `cost = costMicros / 1,000,000`
- Convert `ctr` to percentage: `ctr_percent = ctr * 100`
- Asset IDs are numeric strings: `"587307335"`

### **Test Account Data:**
- **Customer ID:** 5533110357
- **Account Status:** Has 5+ campaigns (mostly REMOVED)
- **Active Campaign:** "B - Marin Software - US - Search - Core (b+)"
- **Active Ad Group:** "Marin Software enterprise (b+)"
- **Sample Assets:** 5 headlines found (e.g., "#1 Cross-Channel Management")
- **Limitation:** Limited recent metrics (old/inactive campaigns)

---

## Out of Scope (Epic 2)

**NOT doing in this epic:**
- ❌ OAuth credential management (using dispatcher instead)
- ❌ `google-ads-api` npm package integration (using dispatcher HTTP API)
- ❌ AWS/Cloud deployment (staying on localhost)
- ❌ A/B test experiments (complex multi-step flow)
- ❌ Cognito authentication setup
- ❌ Frontend consolidation with main app
- ❌ Production-ready error handling (basic error handling sufficient for MVP)

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| ~~Dispatcher auth unclear~~ | ~~MEDIUM~~ | ~~HIGH~~ | ✅ RESOLVED: No auth required |
| ~~OAuth setup complex~~ | ~~HIGH~~ | ~~HIGH~~ | ✅ RESOLVED: Using dispatcher |
| GAQL query syntax errors | MEDIUM | MEDIUM | Test queries in scripts first |
| Test account has no recent data | HIGH | MEDIUM | Query without date filters, use broader ranges |
| Batch jobs take too long | LOW | MEDIUM | Add timeout + polling interval tuning |
| Asset mutations fail silently | MEDIUM | HIGH | Add comprehensive error logging |
| Dispatcher availability | LOW | HIGH | Add health check before operations |

---

## Testing Strategy

### **Connection Testing (✅ Completed):**
1. ✅ Health check: `/api/v2/dispatcher/health`
2. ✅ Customer query: Basic customer info
3. ✅ Campaign query: List campaigns
4. ✅ Asset query: Fetch text assets
5. ✅ Asset view query: Fetch asset performance views

### **Integration Testing (In Progress):**
1. **Asset Fetching:**
   - Call `/api/assets` with real data flag
   - Verify dispatcher data returned
   - Check response transformation (camelCase → Asset interface)

2. **Asset Labeling:**
   - Label 5 assets
   - Verify labels stored/retrieved correctly

3. **Apply Changes:**
   - Create mock asset updates
   - Test batch job creation
   - Test operation submission
   - Test status polling
   - Test result retrieval

4. **Performance Tracking:**
   - Query before/after metrics
   - Verify calculations correct
   - Check UI displays improvement

### **Manual Testing:**
1. Toggle `USE_REAL_GOOGLE_ADS_DATA` flag
2. Verify frontend displays real vs mock data
3. Test error handling for API failures
4. Verify loading states during batch operations

---

## Success Criteria

**Epic 2 Complete When:**
- ✅ Backend connects to Dispatcher API successfully
- ✅ Dispatcher service implemented with all methods
- ✅ Test scripts validate connection and queries
- [ ] Real Google Ads asset data displays in UI
- [ ] Assets can be labeled (local storage)
- [ ] Changes can be applied via batch jobs
- [ ] Performance tracking shows before/after metrics
- [ ] Demo-ready with real customer data (on localhost)

**Current Status:** Story 2.1 complete (dispatcher service + tests). Ready for Story 2.2 (fetch assets integration).

---

## Next Steps (After Epic 2)

1. **Epic Refactor-3:** AI Quality Improvements + Rate Limiting
2. **Epic Refactor-4:** Production deployment + monitoring
3. **Future:** Cognito Integration + A/B Test Experiments
4. **Future:** Frontend Consolidation with main app

---

## Related Documentation

- **Dispatcher API:**
  - Swagger UI: http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com/api-docs/
  - OpenAPI Spec: `/api-docs.json`

- **Google Ads GAQL:**
  - `ad_group_ad_asset_view`: https://developers.google.com/google-ads/api/fields/v22/ad_group_ad_asset_view
  - GAQL Guide: https://developers.google.com/google-ads/api/docs/query/overview

- **Project Docs:**
  - ADR: `docs/architecture/adr-001-improvement-refactor.md`
  - Test Scripts: `backend/src/scripts/test-dispatcher.ts`, `test-simple-assets.ts`, `test-asset-view.ts`

---

**END OF EPIC 2**

---

## Change Log

**2025-11-09:** Pivoted from `google-ads-api` direct integration to Dispatcher-first approach
- Removed OAuth credential management complexity
- Removed `google-ads-api` npm package dependency
- Added dispatcher service implementation
- Added test scripts for validation
- Updated all code samples to use dispatcher HTTP API
- Noted camelCase response format from dispatcher
- Story 2.1 completed (dispatcher service + tests)
- Reduced story points from 13 → 10 (simpler approach)

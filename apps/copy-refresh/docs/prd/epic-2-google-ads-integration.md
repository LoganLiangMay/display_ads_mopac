# Epic 2: Google Ads Integration via Dispatcher

**Epic ID:** Epic 2
**Status:** In Progress
**Priority:** P0 - CRITICAL
**Created:** 2025-11-09
**Updated:** 2025-11-10 (Added Story 2.2.1 - Seed Test Data)
**Target Phase:** Phase 2 (Google Ads API Integration - AFTER Epic 5)
**Story Points:** 19 (2.1: ✅ 2, 2.2: ⏸️ 3, 2.2.1: 2, 2.3: 4, 2.4: 3, 2.5: 5)
**Estimated Effort:** 12-15 hours dev + 3.5-4.5 hours testing
**Target Completion:** TBD (blocked by Epic 5: Redis Caching)

---

## Epic Summary

Connect Copy Refresh service (Express backend) to Google Ads data **via PubGateway Dispatcher API** to fetch real asset performance data, apply changes to assets, and track before/after performance. This epic replaces mock data with live Google Ads data using the dispatcher as a gateway.

**Key Change:** We have **direct access** to the Dispatcher API (see `env.allServicesAWS.env.md` for endpoint), which eliminates the need for OAuth credential management and the `google-ads-api` npm package.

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
- **Base URL:** See `DISPATCHER_ENDPOINT` in `env.allServicesAWS.env.md` (NOT tracked in git)
- **API Version:** 2.0.0 (OpenAPI spec available at `/api-docs.json`)
- **Authentication:** None required (direct ALB access)
- **Customer ID:** Configured in `.env` (test customer ID also in env.allServicesAWS.env.md)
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
# .env - Reference env.allServicesAWS.env.md for actual values (NOT tracked in git)
DISPATCHER_BASE_URL=<dispatcher_endpoint>
GOOGLE_ADS_CUSTOMER_ID=<test_customer_id>
USE_REAL_GOOGLE_ADS_DATA=false  # Toggle real vs mock data
```

**Note:** Actual Dispatcher endpoint and customer ID are stored in `env.allServicesAWS.env.md`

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
**Status:** ⏸️ Paused - Needs Update to Use `customer_asset` Resource

**Google Ads API Operation:** READ - Asset Performance Data
**Dispatcher Endpoint:** `POST /api/v2/dispatcher/google/search` (paginated)
**Resource:** `customer_asset` (account-level aggregation - UPDATED from `ad_group_ad_asset_view`)

**As a** user
**I want** to see real asset performance data from my Google Ads account
**So that** I can analyze and optimize my campaigns with actual metrics

**Acceptance Criteria:**
- [ ] Implement GAQL query for `customer_asset` with required fields:
  - `asset.id`, `asset.text_asset.text`, `asset.type`
  - `metrics.impressions`, `metrics.clicks`, `metrics.ctr`, `metrics.conversions`
  - `metrics.cost_micros`, `metrics.conversions_value`
- [ ] Use **paginated `search` endpoint** (not searchStream) with pageSize: 1000
- [ ] Implement pagination handling for 10k-30k asset IDs (already aggregated by Google per asset ID)
- [ ] Map dispatcher response (camelCase) to existing `Asset` interface
- [ ] Update `GET /api/assets` endpoint in `backend/src/routes/api.ts`:
  - Check `USE_REAL_GOOGLE_ADS_DATA` env var
  - Call `dispatcher.fetchAssetPerformance()` if true
  - Return paginated results to frontend
- [ ] Frontend displays real Google Ads data in Balance Sheet
- [ ] Handle edge cases: no recent metrics, empty campaigns, API errors

**Technical Notes:**
- **Using `customer_asset` provides account-level aggregation** (metrics already summed across all campaigns/ad groups per asset ID)
- **Expected volume: 10k-30k rows** (vs 100k+ with `ad_group_ad_asset_view`) - **3-10x fewer rows!**
- **Performance improvement: 2-3s fetch time** (vs 8-15s with granular view)
- Dispatcher returns camelCase (e.g., `costMicros`)
- Convert `cost_micros` to dollars: `cost = costMicros / 1,000,000`
- Convert `ctr` to percentage: `ctr_percent = ctr * 100`

**WRITE Operations (Future Stories):**
- [ ] Apply headline changes via Dispatcher batch jobs (Story 2.3)
- [ ] Apply Google Ads labels via Dispatcher (Story 2.4)
- [ ] Create A/B test experiments via Dispatcher (Story 2.5)

**Technical Implementation:**
```typescript
// backend/src/services/dispatcher.service.ts (add method)
async fetchAssetPerformance(startDate?: string, endDate?: string): Promise<Asset[]> {
  const query = `
    SELECT
      asset.id,
      asset.text_asset.text,
      asset.type,
      metrics.impressions,
      metrics.clicks,
      metrics.ctr,
      metrics.conversions,
      metrics.cost_micros,
      metrics.conversions_value
    FROM customer_asset
    WHERE
      asset.type IN ('TEXT')
      AND segments.date DURING LAST_30_DAYS
  `;

  const response = await this.search(this.customerId, query, { pageSize: 1000 });

  // Transform to Asset format (handling camelCase responses)
  // Note: Google already aggregated metrics per asset ID across all campaigns/ad groups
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

### Story 2.2.1: Seed Test Data in Google Ads Account

**Priority:** P0
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing
**Status:** Not Started

**As a** developer
**I want** to seed the Google Ads account (5533110357) with mock campaign/ad group/ad/headline data
**So that** I can test the fetch and update workflows with predictable, controllable test data

**Acceptance Criteria:**
- [ ] Create script `backend/src/scripts/seed-google-ads-test-data.ts`
- [ ] Use Dispatcher batch jobs to create:
  - 1 test campaign (e.g., "CopyRefresh_Test_Campaign_{timestamp}")
  - 2-3 test ad groups within the campaign
  - 5-10 test RSAs (Responsive Search Ads) with varying headline counts (3-15 headlines each)
  - Include variety: some ads with high impressions, some with low CTR, etc.
- [ ] Script is idempotent (can be run multiple times without creating duplicates)
- [ ] Document seed data structure in script comments
- [ ] Add optional cleanup mode to remove test data (--cleanup flag)
- [ ] Verify created data exists in Google Ads account via test script query

**Why This Story?**
Customer ID 5533110357 has mostly REMOVED campaigns with limited recent metrics. We need fresh, predictable test data to properly test Stories 2.2-2.5 (fetch, update, label, experiments). This story runs AFTER Story 2.2 so we can verify the `/api/assets` endpoint retrieves the seeded data.

**Test Data Structure:**
```typescript
interface TestCampaign {
  name: "CopyRefresh_Test_Campaign_{timestamp}"
  budget: 1000000 // $10 in micros
  status: "PAUSED" // Don't spend real money
}

interface TestAdGroup {
  name: "Test_AdGroup_{scenario}" // e.g., HighPerformer, LowCTR
}

interface TestRSA {
  headlines: AdTextAsset[] // 3-15 headlines
  descriptions: AdTextAsset[] // 2-4 descriptions
  finalUrls: ["https://example.com"]
}
```

**Sample Test Headlines:**
- High Performer: "Affordable Luxury Watches", "Premium Swiss Timepieces"
- Low Performer: "Buy Watches Here", "Great Deals", "Shop Now"
- Variety: "30-Day Money Back Guarantee", "Expert Watchmakers Since 1995"

**Script Usage:**
```bash
# Create test data
npx tsx src/scripts/seed-google-ads-test-data.ts --create

# Dry run (validate without creating)
npx tsx src/scripts/seed-google-ads-test-data.ts --dry-run

# Cleanup test data
npx tsx src/scripts/seed-google-ads-test-data.ts --cleanup
```

**Files to Create:**
- `backend/src/scripts/seed-google-ads-test-data.ts`

**Dependencies:**
- Requires Story 2.1 completed (Dispatcher service)
- Requires Story 2.2 completed (fetch endpoint - so we can verify data)

**Testing After Seeding:**
After running the seed script, use Story 2.2's `/api/assets` endpoint to verify the seeded data is retrievable. This validates both the seeding and the fetch workflow.

---

### Story 2.3: Update Ad Headlines in Bulk

**Priority:** P0
**Story Points:** 4
**Effort:** 3-4 hours dev + 1 hour testing
**Status:** Not Started

**Google Ads API Operation:** WRITE - Asset Changes (Update Headlines)
**Dispatcher Endpoint:** `POST /api/v2/dispatcher/google/batch-jobs` (batch operations)
**Resource:** `AdGroupAd` (specifically `responsive_search_ad.headlines`)

**As a** user
**I want** to apply replacement suggestions to real Google Ads assets in bulk
**So that** I can improve campaign performance with optimized copy at scale

**Acceptance Criteria:**
- [ ] Implement **GET → MODIFY → UPDATE workflow**:
  1. Retrieve current `AdGroupAd` resource by ID (get existing headlines)
  2. Construct new complete list of 3-15 `AdTextAsset` objects
  3. Submit UPDATE operation with complete headlines list + FieldMask
- [ ] Create `POST /api/apply-changes` endpoint in `backend/src/routes/api.ts`
- [ ] Implement batch job workflow in dispatcher service:
  - Create batch job
  - Add operations (up to 10,000 ad updates)
  - Run batch job
  - Poll status until DONE (max 60s timeout)
  - Return results
- [ ] Validate ad constraints:
  - Min 3 headlines, max 15 headlines
  - Preserve `pinned_field` status for kept headlines
  - Validate 30-char headline limit
- [ ] Handle batch job errors and return clear messages to frontend
- [ ] Frontend shows loading state during batch execution
- [ ] Display success/error messages after completion

**Request Body Example:**
```json
{
  "customerId": "5533110357",
  "adUpdates": [
    {
      "adId": "555001",
      "adGroupId": "123456",
      "headlineChanges": [
        { "action": "REMOVE", "assetTextId": "1000000123", "oldText": "Affordable Watches" },
        { "action": "ADD", "newText": "Budget-Friendly Timepieces", "pinPosition": null }
      ]
    }
  ]
}
```

**Technical Notes:**
- Must send **complete new list** of headlines (API interprets as overwrite)
- FieldMask: `responsive_search_ad.headlines`
- Batch jobs support up to 10,000 operations per job
- Polling interval: 2 seconds, max 30 attempts (60s total)

**Files to Update:**
- `backend/src/routes/api.ts` (add `POST /api/apply-changes`)
- `backend/src/services/dispatcher.service.ts` (enhance `applyChanges()` method)

---

### Story 2.4: Apply Google Ads Labels in Bulk

**Priority:** P1
**Story Points:** 3
**Effort:** 2-3 hours dev + 1 hour testing
**Status:** Not Started

**Google Ads API Operation:** WRITE - Update Ad Labels (Tracking Metadata)
**Dispatcher Endpoint:** `POST /api/v2/dispatcher/google/batch-jobs` (batch operations)
**Services:** `LabelService` (create labels) + `AdGroupAdLabelService` (apply to ads)

**As a** user
**I want** to label modified ads in Google Ads with tracking metadata
**So that** I can track which ads were changed by Copy Refresh and when

**Acceptance Criteria:**
- [ ] Create `POST /api/labels` endpoint in `backend/src/routes/api.ts`
- [ ] Implement label creation and application via dispatcher batch jobs:
  1. **Step 1:** Create labels if they don't exist (LabelService.MutateLabels)
  2. **Step 2:** Apply labels to ads (AdGroupAdLabelService.MutateAdGroupAdLabels)
- [ ] Support bulk labeling (100+ ads at once)
- [ ] Label format:
  - `CopyRefresh_Modified` - Marks ad as modified by tool
  - `CopyRefresh_Date_{YYYY-MM-DD}` - Modification date
  - `CopyRefresh_Original_Asset_{assetTextId}` - Original asset ID
- [ ] Return success/failure results to frontend
- [ ] Frontend displays confirmation message

**Request Body Example:**
```json
{
  "customerId": "5533110357",
  "adIds": ["555001", "555002"],
  "labels": [
    { "name": "CopyRefresh_Modified", "description": "Modified by Copy Refresh" },
    { "name": "CopyRefresh_Date_2025-11-10", "description": "Modification date" }
  ]
}
```

**Use Cases:**
- Filter view: "Show me all ads modified in the last 7 days"
- Audit trail: "Which headlines were replaced and when?"
- GAQL query: `WHERE label.name = 'CopyRefresh_Modified'`

**Technical Notes:**
- Labels are account-level resources (reusable across campaigns)
- Check if label exists before creating (avoid duplicates)
- Batch job supports multiple label operations at once

**Files to Update:**
- `backend/src/routes/api.ts` (add `POST /api/labels`)
- `backend/src/services/dispatcher.service.ts` (add label batch job methods)

---

### Story 2.5: Create A/B Test Experiments

**Priority:** P1-P2 (defer-able if needed)
**Story Points:** 5
**Effort:** 4-5 hours dev + 1-2 hours testing
**Status:** Not Started

**Google Ads API Operation:** WRITE - Create Experiments (A/B Tests)
**Dispatcher Endpoint:** `POST /:publisher/experiments` (direct endpoint, NOT batch jobs)
**Services:** `ExperimentService`, `ExperimentArmService`, `AdGroupAdService`

**As a** user
**I want** to create A/B test experiments to compare original headlines vs AI-optimized headlines
**So that** I can validate the performance impact of Copy Refresh changes

**Acceptance Criteria:**
- [ ] Create `POST /api/experiments` endpoint in `backend/src/routes/api.ts`
- [ ] Implement **multi-step experiment workflow** via dispatcher:
  1. **Phase 1:** Create experiment (ExperimentService.MutateExperiments)
     - `type = SEARCH_CUSTOM`
     - `status = SETUP`
     - Set `start_date` and `end_date`
  2. **Phase 2:** Create arms (ExperimentArmService.MutateExperimentArms)
     - **Control Arm:** Links to base campaign (original ads)
     - **Treatment Arm:** Creates draft campaign (will contain modified ads)
     - Set `traffic_split` (default: 50/50)
  3. **Phase 3:** Apply changes (AdGroupAdService.MutateAdGroupAds)
     - Target the **draft campaign ID** from Treatment Arm
     - Apply headline changes (as defined in Story 2.3 workflow)
  4. **Phase 4:** Launch experiment (ExperimentService.ScheduleExperiment)
     - Start traffic split on specified date
- [ ] Frontend displays experiment creation confirmation with experiment ID
- [ ] Return experiment URL for user to view in Google Ads UI

**Request Body Example:**
```json
{
  "customerId": "5533110357",
  "experimentName": "Copy Refresh Test - Campaign XYZ - 2025-11-10",
  "baseCampaignId": "123456789",
  "trafficSplit": 50,
  "startDate": "2025-11-15",
  "endDate": "2025-12-15",
  "adModifications": [
    {
      "adId": "555001",
      "headlineChanges": [
        { "remove": "Affordable Watches" },
        { "add": "Budget-Friendly Timepieces" }
      ]
    }
  ]
}
```

**Technical Notes:**
- Experiments are most complex operation (4 phases, 3 services)
- Draft campaign ID is auto-generated by Treatment Arm creation
- Changes apply to draft campaign, not base campaign
- Experiment can be paused/resumed/ended via Google Ads UI

**Files to Update:**
- `backend/src/routes/api.ts` (add `POST /api/experiments`)
- `backend/src/services/dispatcher.service.ts` (add experiment methods)

**Defer Decision:**
- This story can be deferred to after Stories 2.3-2.4 if timeline is tight
- Core "Apply Changes" (2.3) and "Labels" (2.4) are higher priority

---

## Dependencies

**Blocks:**
- Epic 3: AI Quality & Production Readiness (can't optimize prompts until we have real data flow)
- Epic 4: Lambda Deployment (depends on Google Ads integration working)

**Blocked By:**
- Epic 1: Code Quality & Bug Fixes (MUST complete first for stable foundation)

**Recommended Before (but not blocking):**
- Epic 5: Redis Caching Infrastructure (OPTIONAL - Epic 2 can use in-memory cache, but Redis provides persistence, scale, and background sync)

**Execution Order (Recommended):**
1. **First**: Epic 1 (Code Quality) completes ← REQUIRED
2. **Then**: Epic 2 (This epic) - Use in-memory cache for MVP ← Can start now
3. **Later**: Epic 5 (Redis Caching) - Upgrade to Redis for production scale ← Optional enhancement

**Execution Order (Alternative - Production Ready):**
1. **First**: Epic 1 (Code Quality) completes
2. **Then**: Epic 5 (Redis Caching) - Set up infrastructure
3. **Then**: Epic 2 (This epic) - Use Redis cache from day 1

**External Dependencies:**
- ✅ Dispatcher API access (endpoint in env.allServicesAWS.env.md)
- ✅ Google Ads customer account (Customer ID: 5533110357)
- ⚠️ Active campaigns with recent data (current account has mostly REMOVED campaigns)
- ❌ AWS ElastiCache Redis (Epic 5 dependency - must be provisioned)

---

## Technical Notes

### **Dispatcher API:**
- **Base URL:** See `env.allServicesAWS.env.md` for Dispatcher endpoint (NOT tracked in git)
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
- ❌ Performance tracking / before-after analysis (deferred to future epic)
- ❌ Cognito authentication setup
- ❌ Frontend consolidation with main app
- ❌ Production-ready error handling (basic error handling sufficient for MVP)

**Changed Scope:**
- ✅ A/B test experiments NOW IN SCOPE as Story 2.5 (defer-able)
- ✅ Google Ads labels IN SCOPE as Story 2.4 (not local labels)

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
- [ ] Real Google Ads asset data displays in UI (Story 2.2)
- [ ] Ad headlines can be updated in bulk via batch jobs (Story 2.3)
- [ ] Ads can be labeled with Google Ads labels for tracking (Story 2.4)
- [ ] A/B test experiments can be created (Story 2.5 - defer-able)
- [ ] Demo-ready with real customer data modifications (on localhost)

**Out of Scope for Epic 2:**
- ❌ Performance tracking / before-after analysis (deferred to future epic)
- ❌ Local label storage (using Google Ads labels instead)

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
  - Swagger UI: `<dispatcher_endpoint>/api-docs/` (see env.allServicesAWS.env.md)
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

**2025-11-10 (3rd Update):** Renumbered Story 2.2.0 → 2.2.1 and moved AFTER Story 2.2
- Story 2.2.1 now runs AFTER endpoint is built (Story 2.2)
- Allows verification that `/api/assets` endpoint retrieves seeded data
- Updated AC 6: "Verify created data exists via test script query" (not via 2.2 endpoint yet)
- Story order: 2.1 ✅ → 2.2 (build endpoint) → 2.2.1 (seed + verify) → 2.3-2.5
- Story points remain: 19 (2.1: ✅ 2, 2.2: 3, 2.2.1: 2, 2.3: 4, 2.4: 3, 2.5: 5)

**2025-11-10 (2nd Update):** Added Story 2.2.0 - Seed Test Data in Google Ads Account
- Initially inserted before 2.2, then moved to after 2.2 (renamed to 2.2.1)
- Addresses issue of limited test data in Customer ID 5533110357
- Story points updated: 17 → 19 (added 2 points for seed story)
- Estimated effort updated: 10-13h → 12-15h dev
- Story creates idempotent seed script with cleanup capability

**2025-11-10:** Updated stories 2.2-2.5 to align with Google Ads API operations architecture
- Story 2.2: Clarified use of paginated `search` endpoint, added detailed field requirements
- Story 2.3: REPLACED "local labels" with "Update Ad Headlines in Bulk" (batch jobs)
- Story 2.4: REPLACED bundled operations with "Apply Google Ads Labels in Bulk" (tracking)
- Story 2.5: REPLACED "Performance Tracking" with "Create A/B Test Experiments" (defer-able)
- Removed performance tracking from Epic 2 scope (deferred to future)
- Updated Success Criteria and Out of Scope sections
- Story points updated: 2+3+2+3+2=12 → 2+3+4+3+5=17 (more realistic)

**2025-11-09:** Pivoted from `google-ads-api` direct integration to Dispatcher-first approach
- Removed OAuth credential management complexity
- Removed `google-ads-api` npm package dependency
- Added dispatcher service implementation
- Added test scripts for validation
- Updated all code samples to use dispatcher HTTP API
- Noted camelCase response format from dispatcher
- Story 2.1 completed (dispatcher service + tests)
- Reduced story points from 13 → 10 (simpler approach)

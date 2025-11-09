# Epic: Google Ads API Integration (Direct)

**Epic ID:** Refactor-2
**Status:** Not Started
**Priority:** P0 - CRITICAL
**Created:** 2025-11-09
**Target Phase:** Phase 2 (Google Ads API Integration)
**Story Points:** 13
**Estimated Effort:** 8-12 hours dev + 3-4 hours testing
**Target Completion:** Wednesday 2025-11-12

---

## Epic Summary

Connect Copy Refresh service (Express backend) **directly** to Google Ads API (using `google-ads-api` npm package) to fetch real asset performance data, apply changes to assets, and track before/after performance. This epic replaces mock data with live Google Ads data.

**Note:** Dispatcher integration will be done later in **Epic Refactor-4** once Dispatcher is fixed.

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

### **Target State (Phase 2 - Direct API):**
```
React Frontend → Express Backend → Google Ads API (via google-ads-api npm)
                      ↓
                 OAuth Credentials + Customer ID (env var)
```

### **Future State (Epic Refactor-4 - Dispatcher):**
```
React Frontend → Express Backend → Dispatcher → Google Ads API
```

### **Google Ads API Configuration:**
- **Package:** `google-ads-api` (already installed in package.json)
- **Authentication:** OAuth 2.0 (refresh token in `.env`)
- **Customer ID:** Hardcoded in `.env` file (e.g., `GOOGLE_ADS_CUSTOMER_ID=5533110357`)
- **API Version:** v22 (latest stable)

---

## Technical Approach

### **Setup Google Ads Client:**

```typescript
// backend/src/services/google-ads.service.ts
import { GoogleAdsApi, Customer } from 'google-ads-api';

const client = new GoogleAdsApi({
  client_id: process.env.GOOGLE_ADS_CLIENT_ID!,
  client_secret: process.env.GOOGLE_ADS_CLIENT_SECRET!,
  developer_token: process.env.GOOGLE_ADS_DEVELOPER_TOKEN!,
});

const customer: Customer = client.Customer({
  customer_id: process.env.GOOGLE_ADS_CUSTOMER_ID!,
  refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN!,
  login_customer_id: process.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID, // Optional MCC
});
```

---

### **Reading Assets (Fetch Performance Data):**

**Using GAQL Query:**
```typescript
export async function fetchAssets(dateRange: string = 'LAST_30_DAYS') {
  const query = `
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
      metrics.conversions_value
    FROM ad_group_ad_asset_view
    WHERE
      segments.date DURING ${dateRange}
      AND ad_group_ad_asset_view.field_type = 'HEADLINE'
    ORDER BY metrics.impressions DESC
  `;

  const results = await customer.query(query);

  return results.map(row => ({
    resourceName: row.ad_group_ad_asset_view.resource_name,
    assetText: row.asset.text_asset.text,
    campaign: row.campaign.name,
    adGroup: row.ad_group.name,
    impressions: row.metrics.impressions,
    clicks: row.metrics.clicks,
    ctr: row.metrics.ctr * 100, // Convert to percentage
    conversions: row.metrics.conversions,
    cost: row.metrics.cost_micros / 1000000, // Convert micros to dollars
  }));
}
```

---

### **Writing Assets (Apply Changes):**

**Using AssetService:**
```typescript
export async function applyChanges(assetUpdates: AssetUpdate[]) {
  const operations = assetUpdates.map(update => ({
    update: {
      resource_name: update.assetResourceName,
      text_asset: {
        text: update.newText,
      },
    },
    update_mask: {
      paths: ['text_asset.text'],
    },
  }));

  const response = await customer.assets.mutate(operations);

  return response.results.map(result => ({
    resourceName: result.resource_name,
    success: true,
  }));
}
```

**Alternative: Create New Assets + Update Ad**
```typescript
// 1. Create new asset
const newAsset = await customer.assets.create({
  text_asset: {
    text: 'New headline text',
  },
  type: 'TEXT',
});

// 2. Add asset to ad group ad
await customer.ad_group_ads.mutate([{
  update: {
    resource_name: adGroupAdResourceName,
    ad: {
      responsive_search_ad: {
        headlines: [
          { asset: newAsset.resource_name, pinned_field: 'HEADLINE_1' },
        ],
      },
    },
  },
  update_mask: { paths: ['ad.responsive_search_ad.headlines'] },
}]);
```

---

## User Stories

### Story 2.1: Set Up Google Ads API Client

**Priority:** P0
**Story Points:** 3
**Effort:** 2-3 hours dev + 30 min testing

**As a** developer
**I want** the Express backend to connect directly to Google Ads API
**So that** I can fetch real asset data and apply changes without Dispatcher

**Acceptance Criteria:**
- [ ] Create `backend/src/services/google-ads.service.ts`
- [ ] Add Google Ads OAuth credentials to `.env` file
- [ ] Initialize GoogleAdsApi client with credentials
- [ ] Create Customer instance for target account
- [ ] Test connection with simple GAQL query
- [ ] Log successful connection to Google Ads API

**Environment Variables Required:**
```bash
# .env
GOOGLE_ADS_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_ADS_CLIENT_SECRET=your_client_secret
GOOGLE_ADS_DEVELOPER_TOKEN=your_developer_token
GOOGLE_ADS_REFRESH_TOKEN=your_refresh_token
GOOGLE_ADS_CUSTOMER_ID=5533110357
GOOGLE_ADS_LOGIN_CUSTOMER_ID=optional_mcc_id  # Optional, for MCC accounts
USE_REAL_GOOGLE_ADS_DATA=false  # Toggle real vs mock data
```

**Technical Implementation:**
```typescript
// backend/src/services/google-ads.service.ts
import { GoogleAdsApi, Customer } from 'google-ads-api';

let client: GoogleAdsApi;
let customer: Customer;

export function initializeGoogleAdsClient() {
  client = new GoogleAdsApi({
    client_id: process.env.GOOGLE_ADS_CLIENT_ID!,
    client_secret: process.env.GOOGLE_ADS_CLIENT_SECRET!,
    developer_token: process.env.GOOGLE_ADS_DEVELOPER_TOKEN!,
  });

  customer = client.Customer({
    customer_id: process.env.GOOGLE_ADS_CUSTOMER_ID!,
    refresh_token: process.env.GOOGLE_ADS_REFRESH_TOKEN!,
    login_customer_id: process.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID,
  });

  console.log('✅ Google Ads API client initialized');
  console.log(`   Customer ID: ${process.env.GOOGLE_ADS_CUSTOMER_ID}`);
}

export function getCustomer(): Customer {
  if (!customer) {
    throw new Error('Google Ads client not initialized. Call initializeGoogleAdsClient() first.');
  }
  return customer;
}

// Test connection
export async function testConnection() {
  try {
    const query = 'SELECT customer.id, customer.descriptive_name FROM customer LIMIT 1';
    const result = await customer.query(query);
    console.log('✅ Google Ads API connection successful');
    console.log(`   Account: ${result[0]?.customer?.descriptive_name}`);
    return true;
  } catch (error) {
    console.error('❌ Google Ads API connection failed:', error);
    return false;
  }
}
```

**Initialize on Server Start:**
```typescript
// backend/src/server.ts
import { initializeGoogleAdsClient, testConnection } from './services/google-ads.service';

// Initialize Google Ads client if using real data
if (process.env.USE_REAL_GOOGLE_ADS_DATA === 'true') {
  initializeGoogleAdsClient();
  testConnection().catch(console.error);
}
```

**Files to Create:**
- `backend/src/services/google-ads.service.ts`

**Files to Update:**
- `backend/src/config.ts` (add Google Ads config)
- `backend/src/server.ts` (initialize client on startup)
- `.env` (add all Google Ads credentials)

**Setup Instructions:**
1. Get OAuth credentials from Google Ads API Center
2. Generate refresh token using OAuth Playground or auth script
3. Add credentials to `.env` file
4. Set `USE_REAL_GOOGLE_ADS_DATA=true` to enable
5. Start server and verify connection test passes

**Testing:**
1. Start backend with real data flag
2. Verify console shows "Google Ads API client initialized"
3. Verify connection test passes
4. Check account name matches expected account

---

### Story 2.2: Fetch Real Asset Data via GAQL

**Priority:** P0
**Story Points:** 4
**Effort:** 3-4 hours dev + 1 hour testing

**As a** user
**I want** to see real asset performance data from my Google Ads account
**So that** I can analyze and optimize my campaigns with actual metrics

**Acceptance Criteria:**
- [ ] Build GAQL query for `ad_group_ad_asset_view` (test in Google Ads Query Builder first)
- [ ] Implement `fetchAssets(dateRange)` function in google-ads.service.ts
- [ ] Execute GAQL query using customer.query()
- [ ] Map Google Ads API response to existing `Asset` interface
- [ ] Update `GET /api/assets` endpoint to use real data (toggle via env var)
- [ ] Frontend displays real Google Ads data in Balance Sheet

**Technical Implementation:**
```typescript
// backend/src/services/google-ads.service.ts (add to existing file)

export async function fetchAssets(dateRange: string = 'LAST_30_DAYS') {
  const customer = getCustomer();

  const query = `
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
      metrics.conversions_value
    FROM ad_group_ad_asset_view
    WHERE
      segments.date DURING ${dateRange}
      AND ad_group_ad_asset_view.field_type = 'HEADLINE'
    ORDER BY metrics.impressions DESC
  `;

  const results = await customer.query(query);

  return results.map(row => mapToAsset(row));
}

function mapToAsset(row: any) {
  const revenue = row.metrics.conversions_value || 0;
  const cost = row.metrics.cost_micros / 1000000;
  const roas = cost > 0 ? revenue / cost : 0;

  return {
    assetTextId: row.asset.resource_name, // Unique asset ID
    assetText: row.asset.text_asset.text,
    assetType: 'Headline',
    campaign: row.campaign.name,
    adGroup: row.ad_group.name,
    impressions: row.metrics.impressions,
    clicks: row.metrics.clicks,
    ctr: row.metrics.ctr * 100, // Convert to percentage
    conversions: row.metrics.conversions,
    cost,
    revenue,
    roas,
    // ... map other fields to match Asset interface
  };
}
```

**Update API Route:**
```typescript
// backend/src/routes/api.ts
import { fetchAssets } from '../services/google-ads.service';
import { getAssets } from '../services/assets.service'; // Mock data

router.get('/assets', async (req, res) => {
  const useRealData = process.env.USE_REAL_GOOGLE_ADS_DATA === 'true';

  if (useRealData) {
    const assets = await fetchAssets('LAST_30_DAYS');
    res.json(assets);
  } else {
    const assets = getAssets(); // Existing mock data
    res.json(assets);
  }
});
```

**Files to Update:**
- `backend/src/services/google-ads.service.ts` (add fetchAssets function)
- `backend/src/routes/api.ts` (update `/api/assets` endpoint)

**Testing:**
1. Set `USE_REAL_GOOGLE_ADS_DATA=true` in `.env`
2. Start backend
3. Call `GET /api/assets` from frontend
4. Verify real Google Ads data displays in Balance Sheet table
5. Verify metrics calculate correctly (CTR, ROAS, etc.)
6. Toggle back to mock data and verify still works

---

### Story 2.3: Implement Asset Labeling

**Priority:** P1
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing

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
**Story Points:** 3
**Effort:** 2-3 hours dev + 1 hour testing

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
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing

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
**Story Points:** 1
**Effort:** 30 min dev + 15 min testing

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

### **Google Ads API Package:**
- **NPM Package:** `google-ads-api` v21.0.1 (already installed)
- **Documentation:** https://developers.google.com/google-ads/api/docs/start
- **API Version:** v22 (latest stable)
- **Authentication:** OAuth 2.0 with refresh token

### **Google Ads API Resources:**
- **Asset Performance View:** `ad_group_ad_asset_view`
  - Docs: https://developers.google.com/google-ads/api/fields/v22/ad_group_ad_asset_view
- **Asset Service:** `AssetService.mutateAssets`
  - Docs: https://developers.google.com/google-ads/api/reference/rpc/v22/AssetService
- **Ad Group Ad Service:** `AdGroupAdService.mutateAdGroupAds`
- **Label Service:** `LabelService.mutateLabels` (optional for tracking)

### **Data Mapping:**
- Convert `costMicros` to dollars: `cost = costMicros / 1,000,000`
- Convert `ctr` to percentage: `ctr_percent = ctr * 100`
- Resource names are unique IDs: `customers/123/adGroupAdAssetViews/456~789~HEADLINE~1`

### **Rate Limiting:**
- Google Ads API has rate limits per developer token
- Use Bottleneck from Epic Refactor-3 Story 3.4 to avoid hitting limits

---

## Out of Scope (Phase 2)

**NOT doing in this phase:**
- ❌ Dispatcher integration (moved to **Epic Refactor-4** - Dispatcher is currently broken)
- ❌ AWS/Cloud deployment (moved to **Epic Refactor-4** - staying on localhost for now)
- ❌ A/B test experiments (complex multi-step flow - do later)
- ❌ Cognito authentication setup (hardcode customer ID for now)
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
- ✅ Backend connects to Google Ads API directly
- ✅ Real Google Ads asset data displays in UI
- ✅ Assets can be labeled (local storage for MVP)
- ✅ Changes can be applied to real assets via API
- ✅ Performance tracking shows before/after metrics
- ✅ Demo-ready with real customer data (on localhost)

---

## Next Steps (After Phase 2)

1. **Phase 3:** AI Quality Improvements + Rate Limiting (Epic Refactor-3)
2. **Phase 4:** Dispatcher Migration + Deployment (Epic Refactor-4)
3. **Future:** Cognito Integration + A/B Test Experiments
4. **Future:** Frontend Consolidation with main app

---

## Related Documentation

- **Google Ads API Docs:**
  - `google-ads-api` npm package: https://www.npmjs.com/package/google-ads-api
  - `ad_group_ad_asset_view`: https://developers.google.com/google-ads/api/fields/v22/ad_group_ad_asset_view
  - `AssetService`: https://developers.google.com/google-ads/api/reference/rpc/v22/AssetService
  - GAQL Guide: https://developers.google.com/google-ads/api/docs/query/overview
  - OAuth Setup: https://developers.google.com/google-ads/api/docs/oauth/overview
- **ADR:** `docs/architecture/adr-001-improvement-refactor.md`
- **Epic Refactor-4:** Dispatcher migration + deployment (TBD)

---

**END OF PHASE 2 EPIC**

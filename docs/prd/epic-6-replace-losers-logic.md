# Epic 6: Replace Losers Logic

**Epic ID:** Epic-6
**Status:** Not Started
**Priority:** P1
**Created:** 2025-11-09
**Target Phase:** Phase 3 (Core Features)
**Story Points:** 8
**Estimated Effort:** 6-8 hours dev + 2 hours testing
**Target Completion:** TBD

---

## Epic Summary

Build the replacement suggestion system that finds high-performing relevant copy from other ads to replace underperforming assets. Integrates with RAG pipeline (Pinecone + OpenAI) for semantic relevance matching and displays suggestions with aggregated performance metrics.

**Key Deliverables:**
- Optimization metric selection modal
- Replacement suggestions API endpoint (`/api/suggestions`)
- De-duplication logic (exclude assets already in target ad)
- Delete headlines functionality
- Split-panel replacement UI (deferred to separate story)

---

## Business Value

**Problem Statement:**

Users can identify underperforming assets but have no way to:
- Find relevant high-performing replacements
- Choose which metric to optimize for (CTR, ROAS, Conversions, etc.)
- See cross-ad performance (avoid cherry-picking)
- Apply replacements to their campaigns

**Impact:**
- Manual copy research is time-consuming
- Users don't know which replacements will perform well
- Risk of cherry-picking (asset performs well in ONE ad, poorly overall)
- No systematic way to improve underperformers

**Success Metrics:**
- ✅ Users can select optimization metric (12 options)
- ✅ API returns 10+ relevant suggestions in <5 seconds
- ✅ All suggestions show aggregated metrics (anti-cherry-picking)
- ✅ De-duplication prevents suggesting assets already in target ad
- ✅ Users can delete underperforming headlines

---

## Architecture Overview

### **Current State:**
```
User marks assets as underperformers → No suggestion flow
```

### **Target State (Epic 6):**
```
1. User marks assets as underperformers
   ↓
2. Modal: "What metric do you want to optimize for?"
   ↓ User selects: ROAS, CTR, Conversions, etc.
   ↓
3. Backend: POST /api/suggestions
   ↓ Query RAG pipeline (Pinecone + OpenAI)
   ↓ Filter by aggregated metrics (clicks >= 100)
   ↓ Sort by optimization metric
   ↓ De-duplicate (exclude assets already in target ad)
   ↓
4. Return 10 suggestions with aggregated metrics
   ↓
5. User reviews suggestions
   ↓
6. User applies replacements or deletes headlines
```

### **Integration with Epic 5:**
- Uses Redis-cached aggregated assets for filtering/sorting (24-hour TTL)
- Uses Pinecone RAG pipeline for semantic relevance
- Leverages daily background sync worker for fresh data (matches Google Ads daily refresh)
- Cache remains valid throughout work hours (no mid-day expiration)

---

## User Stories

### Story 6.1: Build Optimization Metric Selection Modal

**Priority:** P1
**Story Points:** 1
**Effort:** 1 hour dev + 30 min testing

**As a** user,
**I want** to choose which metric to optimize for when replacing underperformers,
**So that** suggestions align with my campaign goals.

**Acceptance Criteria:**
- [ ] Modal appears when user clicks "Mark as Under Performers"
- [ ] Modal displays title "Finding Replacements"
- [ ] Modal displays subtitle "What metric do you want us to optimize for?"
- [ ] Dropdown contains all 12 numerical metrics:
  - **Volume Metrics**: Impressions, Clicks, Conversions
  - **Rate Metrics**: Click Through Rate (CTR), Conversion Rate (CVR)
  - **Cost Metrics**: Total Cost, Cost Per Click (CPC), Cost Per Acquisition (CPA), Cost Per Conversion
  - **Revenue Metrics**: Total Revenue, Revenue Per Conversion, Return on Ad Spend (ROAS)
- [ ] Default selection: ROAS
- [ ] "Continue" button triggers navigation to Screen 2A (replacement panel)
- [ ] Pass selected metric to suggestion API
- [ ] Use shadcn/ui Dialog and Select components
- [ ] ESC key or overlay click closes modal

**Files to Create:**
- `frontend/src/components/OptimizationMetricModal.tsx`

**Files to Update:**
- `frontend/src/contexts/AppContext.tsx` (add selectedMetric state)
- `frontend/src/components/BalanceSheetTable.tsx` (trigger modal on button click)

**Testing:**
1. Click "Mark as Under Performers" → verify modal opens
2. Select different metrics → verify dropdown updates
3. Click "Continue" → verify navigation to replacement panel
4. Press ESC → verify modal closes
5. Click overlay → verify modal closes

---

### Story 6.2: Build Replacement Suggestions API Endpoint

**Priority:** P1
**Story Points:** 3
**Effort:** 2-3 hours dev + 1 hour testing

**As a** developer,
**I want** to create `/api/suggestions` endpoint that returns 10 relevant replacement suggestions,
**So that** users can select the best replacement for underperformers.

**Acceptance Criteria:**
- [ ] Accept input: `{ assetIds: string[], optimizationMetric: string }`
- [ ] For each asset, query RAG pipeline (Pinecone semantic search)
- [ ] Filter by minimum sample size: clicks >= 100
- [ ] Filter by aggregated metrics (from Redis cache)
- [ ] Sort by selected optimization metric (descending for most metrics, ascending for cost metrics)
- [ ] De-duplicate: exclude assets already in target ad (Story 6.3)
- [ ] Calculate `adsAffected` count for each suggestion (from aggregated data)
- [ ] Return up to 10 suggestions per asset with:
  - Asset text
  - All 12 metrics (aggregated across all ads)
  - `adsAffected` count (number of ads using this headline)
  - `vectorScore` (semantic similarity score)
- [ ] Complete in <5 seconds per request
- [ ] Handle edge case: no valid suggestions (return empty array with message)

**Anti-Cherry-Picking Strategy:**

All metrics shown are **aggregated across ALL ads** where the asset appears:
- Example: "Free Shipping Today" appears in 12 ads
- Aggregate CTR = Total Clicks (all 12 ads) / Total Impressions (all 12 ads)
- Aggregate ROAS = Total Revenue (all 12 ads) / Total Cost (all 12 ads)
- This prevents cherry-picking (asset performs well in ONE ad, poorly overall)

**API Request:**
```typescript
POST /api/suggestions
{
  "assetIds": ["1000000123"],
  "optimizationMetric": "ROAS"
}
```

**API Response:**
```typescript
{
  "suggestions": [
    {
      "assetId": "1000000456",
      "assetText": "Premium Quality Dive Watches",
      "adsAffected": 12,
      "vectorScore": 85.3,
      "impressions": 50000,
      "clicks": 2500,
      "ctr": 5.0,
      "conversions": 125,
      "cvr": 5.0,
      "cpc": 1.50,
      "cpa": 30.00,
      "cost": 3750.00,
      "revenue": 15000.00,
      "roas": 4.0
    },
    // ... up to 10 suggestions
  ],
  "metadata": {
    "originalAsset": "Durable Dive Watches Await",
    "optimizationMetric": "ROAS",
    "totalCandidates": 50,
    "filteredCount": 10
  }
}
```

**Files to Create:**
- `backend/src/routes/suggestions.ts` (or add to existing `api.ts`)

**Files to Update:**
- `backend/src/services/rag.service.ts` (use existing `getRelevantCandidates`)
- `backend/src/routes/api.ts` (add `/api/suggestions` endpoint)

**Testing:**
1. POST with valid assetIds + ROAS metric → verify 200 OK with suggestions
2. Verify suggestions filtered by clicks >= 100
3. Verify suggestions sorted by ROAS descending
4. Verify all metrics are aggregated (not per-ad)
5. Verify `adsAffected` count is correct
6. POST with no valid suggestions → verify empty array with message
7. POST with invalid metric → verify 400 error

---

### Story 6.3: Implement De-Duplication Logic

**Priority:** P1
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing

**As a** system,
**I want** to fetch the target ad's asset list before suggesting replacements,
**So that** I don't suggest assets already in the same ad.

**Acceptance Criteria:**
- [ ] Create endpoint or service to fetch ad context (all assets in target ad by Ad ID)
- [ ] Integrate with Story 6.2 suggestion API
- [ ] De-dupe logic excludes assets already in target ad
- [ ] Handle edge case: no valid suggestions after deduplication (show message)
- [ ] Similar copy across different ads is acceptable (not deduplicated)
- [ ] Log deduplication stats: "Filtered 50 → 10 after removing duplicates"

**De-Duplication Logic:**
```typescript
// Get all asset texts in target ad
const adContext = await getAdContext(targetAdId);
const existingAssetTexts = new Set(adContext.assets.map(a => a.assetText));

// Filter suggestions
const deduplicated = suggestions.filter(
  s => !existingAssetTexts.has(s.assetText)
);
```

**Files to Create:**
- `backend/src/services/ads.service.ts` (if not exists) - `getAdContext(adId)`

**Files to Update:**
- `backend/src/routes/api.ts` (integrate deduplication in `/api/suggestions`)

**Testing:**
1. Fetch ad context for Ad ID "100404" → verify returns all assets in ad
2. Request suggestions for asset in ad with 3 existing headlines
3. Verify suggestions exclude those 3 headlines
4. Verify suggestions from other ads are included
5. Edge case: all suggestions are duplicates → verify empty array with message

---

### Story 6.4: Implement Delete Headlines Functionality

**Priority:** P2
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing

**As a** user,
**I want** to delete underperforming headlines from my campaigns,
**So that** I can remove poor performers without replacing them.

**Acceptance Criteria:**
- [ ] Create endpoint: `DELETE /api/assets`
- [ ] Accept input: `{ assetIds: string[] }`
- [ ] For MVP: Mark assets as "deleted" in mock data (status flag)
- [ ] For production: Call Google Ads API to remove asset from ad
- [ ] Return success/failure status per asset
- [ ] Handle partial failures (some delete succeed, some fail)
- [ ] Update frontend to remove deleted assets from UI
- [ ] Show confirmation modal before deleting
- [ ] Log deletion actions for audit trail

**API Request:**
```typescript
DELETE /api/assets
{
  "assetIds": ["1000000123", "1000000124"]
}
```

**API Response:**
```typescript
{
  "results": [
    { "assetId": "1000000123", "status": "success" },
    { "assetId": "1000000124", "status": "failed", "error": "Asset not found" }
  ],
  "summary": {
    "total": 2,
    "succeeded": 1,
    "failed": 1
  }
}
```

**Files to Create:**
- `backend/src/routes/delete-assets.ts` (or add to existing `api.ts`)

**Files to Update:**
- `frontend/src/components/SelectedHeadlinesPanel.tsx` (add delete button handler)
- `frontend/src/contexts/AppContext.tsx` (remove deleted assets from state)

**Testing:**
1. DELETE with valid assetIds → verify 200 OK with success status
2. DELETE with invalid assetIds → verify partial failure response
3. Verify deleted assets removed from frontend state
4. Verify confirmation modal appears before deletion
5. Verify audit log entries created

---

### Story 6.5: Build Replacement Panel UI (DEFERRED)

**Priority:** P2
**Story Points:** 0 (Deferred to separate story/epic)

**Note:** This story is being implemented separately and is not part of Epic 6 scope.

**Acceptance Criteria:**
- Split-panel layout (left: underperformers, right: suggestions)
- Action buttons: "Delete Headlines", "Apply Replacements", "Start A/B Test"
- Display aggregated metrics with `adsAffected` count
- Checkboxes for row selection
- Button state management (enable/disable based on selection)

**Deferred because:**
- UX complexity requires separate design review
- Frontend work can be done after API is complete
- API-first approach allows testing with tools like Postman

---

## Dependencies

**Blocks:**
- Epic 7: A/B Testing (needs suggestion API)
- Epic 8: Apply Changes (needs replacement flow)

**Blocked By:**
- Epic 5: Redis Caching Infrastructure (needs aggregated assets in cache)
- Story 1.9: Optimize Pinecone with Unique Vectors (needs unique vector storage)

**External Dependencies:**
- Pinecone API (RAG semantic search)
- OpenAI API (embeddings for target asset)
- Redis (aggregated assets cache) - Configuration in `env.allServicesAWS.env.md`
  - Uses `redis_endpoint` from Epic 5 infrastructure
  - Accesses aggregated assets cache with 24-hour TTL

---

## Technical Notes

### Optimization Metrics

**12 Available Metrics:**

| Category | Metrics | Sort Order |
|----------|---------|------------|
| Volume | Impressions, Clicks, Conversions | Descending (higher is better) |
| Rate | CTR, CVR | Descending (higher is better) |
| Cost | Total Cost, CPC, CPA, Cost Per Conversion | Ascending (lower is better) |
| Revenue | Total Revenue, Revenue Per Conversion, ROAS | Descending (higher is better) |

**Default:** ROAS (most users optimize for return on ad spend)

---

### Aggregated Metrics Strategy

**Why Aggregation Matters:**

Without aggregation, users could cherry-pick assets that:
- Perform well in ONE high-traffic ad
- Perform poorly across all other ads
- Result in bad replacements

**Solution:**

All metrics shown are aggregated across ALL ads where the asset appears:

```typescript
// Example: "Free Shipping Today" appears in 12 ads
const aggregated = {
  assetText: "Free Shipping Today",
  adsAffected: 12,
  impressions: sum(all 12 ads' impressions),
  clicks: sum(all 12 ads' clicks),
  ctr: totalClicks / totalImpressions * 100,  // True cross-ad CTR
  // ... other metrics
};
```

**Implementation:**

Use `aggregateAssets()` utility from `backend/src/utils/aggregate-assets.ts`:
- Input: All assets from `getAssets()`
- Output: Unique headlines with aggregated performance
- Used by: Story 6.2 suggestion API

---

### RAG Pipeline Integration

**Story 6.2 uses the existing RAG pipeline:**

```typescript
// backend/src/services/rag.service.ts
const suggestions = await getRelevantCandidates(
  targetAdId,
  targetAssetText,
  optimizationMetric,
  customFilters,
  limit
);
```

**Flow:**
1. Embed target asset text (OpenAI)
2. Query Pinecone with semantic search
3. Filter by clicks >= 100 (minimum sample size)
4. Filter by aggregated metrics (Redis cache)
5. Sort by optimization metric
6. De-duplicate (exclude assets in target ad)
7. Return top 10 suggestions

**Performance:** <5 seconds end-to-end

---

## Out of Scope (Epic 6)

**NOT doing in this epic:**
- ❌ Replacement panel UI (Story 6.5 - deferred)
- ❌ Apply replacements functionality (Epic 8)
- ❌ A/B testing setup (Epic 7)
- ❌ Performance tracking (before/after metrics)
- ❌ LLM re-ranking (already implemented in RAG pipeline)

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| RAG pipeline too slow (>5s) | MEDIUM | HIGH | Optimize Pinecone queries, add caching |
| No valid suggestions for some assets | MEDIUM | MEDIUM | Handle edge case gracefully, show message |
| Cherry-picking despite aggregation | LOW | MEDIUM | Clear UI messaging about aggregated metrics |
| De-duplication fails (suggests duplicates) | LOW | HIGH | Add logging, unit tests for edge cases |
| Users confused by metric selection | MEDIUM | LOW | Add tooltips, default to ROAS |

---

## Testing Strategy

### Manual Testing Checklist

**Story 6.1 (Metric Modal):**
- [ ] Click "Mark as Under Performers" → verify modal opens
- [ ] Try all 12 metrics → verify dropdown works
- [ ] Click "Continue" → verify navigation
- [ ] Press ESC → verify modal closes

**Story 6.2 (Suggestions API):**
- [ ] POST with ROAS metric → verify suggestions sorted by ROAS
- [ ] POST with CTR metric → verify suggestions sorted by CTR
- [ ] POST with CPC metric → verify suggestions sorted by CPC ascending
- [ ] Verify all suggestions have clicks >= 100
- [ ] Verify metrics are aggregated (not per-ad)
- [ ] Verify `adsAffected` count is correct
- [ ] Edge case: asset with no valid suggestions → verify empty array

**Story 6.3 (De-duplication):**
- [ ] Request suggestions for asset in ad with 3 existing headlines
- [ ] Verify suggestions exclude those 3 headlines
- [ ] Verify suggestions from other ads included
- [ ] Edge case: all suggestions are duplicates → verify empty array

**Story 6.4 (Delete Headlines):**
- [ ] DELETE with valid assetIds → verify success
- [ ] DELETE with invalid assetIds → verify partial failure
- [ ] Verify confirmation modal appears
- [ ] Verify deleted assets removed from UI

---

## Success Criteria

**Epic 6 Complete When:**
- ✅ Optimization metric modal working (12 metrics)
- ✅ Suggestions API returns 10+ relevant suggestions in <5s
- ✅ All suggestions show aggregated metrics (anti-cherry-picking)
- ✅ `adsAffected` count displayed correctly
- ✅ De-duplication prevents suggesting assets already in ad
- ✅ Delete headlines functionality working
- ✅ All manual tests pass
- ✅ API documented and ready for frontend integration

---

## Next Steps (After Epic 6)

1. **Story 6.5:** Build Replacement Panel UI (deferred)
2. **Epic 7:** A/B Testing Setup
3. **Epic 8:** Apply Changes (modify Google Ads campaigns)

---

## Related Documentation

- **Epic 5:** Redis Caching Infrastructure
- **Story 1.9:** Optimize Pinecone with Unique Headline Vectors
- **Architecture:** `docs/architecture/rag-embedding-strategy.md`
- **RAG Service:** `backend/src/services/rag.service.ts`

---

**END OF EPIC 6**

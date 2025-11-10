# Future Additions & Deferred Work

This document tracks features and integrations that are out of scope for the current 4-phase refactor but may be implemented later.

## Backend Integration

**Status:** Deferred  
**Priority:** Medium  
**Effort:** TBD

### Current State
Backend runs as standalone Express server on localhost (port 3001).

### Future State
Backend will be **integrated into unified Express backend server** alongside other Marin Software services.

**Integration Considerations:**
- Routes will need to be namespaced (e.g., `/api/copy-refresh/*`)
- Shared middleware (auth, CORS, logging) will be consolidated
- Environment variables may need prefix (e.g., `COPY_REFRESH_*`)
- Database connections may be shared with main application
- Deployment will be part of unified deployment pipeline

**Migration Path:**
1. Extract backend routes/services as importable modules
2. Test routes in isolation (existing Vitest tests help here)
3. Import into unified backend codebase
4. Update frontend `API_BASE_URL` to point to unified backend
5. Deprecate standalone backend server

**For now:** Keep backend as standalone server on localhost - no integration work needed until after Phase 4.

---

## Pinecone Dispatcher Integration

**Status:** Deferred  
**Priority:** Low  
**Effort:** 2-3 hours

### Current State
Pinecone API calls are direct from backend using `@pinecone-database/pinecone` npm package.

### Future State
Route Pinecone calls through Dispatcher for centralized auth and monitoring (similar to Google Ads API integration in Phase 4).

**Why Deferred:**
- Pinecone integration is working well with direct API
- Dispatcher doesn't currently support Pinecone (Google Ads only)
- No immediate business need for centralized Pinecone auth

**Migration Path:**
1. Wait for Dispatcher to add Pinecone support
2. Create `dispatcher.pinecone.service.ts`
3. Add feature flag `USE_DISPATCHER_FOR_PINECONE`
4. Migrate using same pattern as Google Ads (Epic 4)

---

## Cloud Deployment

**Status:** Deferred (Removed from Epic 4)  
**Priority:** Low  
**Effort:** 3-4 hours

### Current State
- Backend runs on localhost (port 3001)
- Frontend integrates into existing application (Wednesday-Friday work)

### Future State
Backend deployed to cloud platform (Render.com, AWS ECS, or similar).

**Why Deferred:**
- Frontend integration into existing app is higher priority
- Backend will eventually merge into unified backend (see above)
- No immediate need for cloud hosting
- Localhost deployment adequate for MVP and integration

**If Cloud Deployment Needed:**
- Use Render.com for quick deployment (free tier, zero config)
- Or AWS ECS for enterprise-grade hosting
- See archived Epic 4 stories for deployment guides

---

## Multi-Tenant Support

**Status:** Deferred  
**Priority:** Low  
**Effort:** 5-8 hours

### Current State
Backend configured for single Google Ads customer ID (hardcoded in .env).

### Future State
Support multiple customer IDs with tenant isolation and authentication.

**Requirements:**
- User authentication (Cognito or Auth0)
- Customer ID stored per user
- Row-level security if using database
- Tenant-scoped caching

**Migration Path:**
1. Add authentication layer
2. Store customer ID per authenticated user
3. Pass customer ID from frontend to backend
4. Update all Google Ads API calls to use user-specific customer ID
5. Implement tenant-scoped caching/labels

---

## Automated CI/CD Pipeline

**Status:** Deferred  
**Priority:** Low  
**Effort:** 2-3 hours

### Current State
Manual testing, manual deployment.

### Future State
Automated testing and deployment via GitHub Actions or similar.

**Workflow:**
```yaml
# .github/workflows/test-and-deploy.yml
on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: npm install
      - run: npm test (frontend + backend)
  
  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - deploy to cloud platform
```

**For now:** Manual testing in Phase 4 is adequate for MVP.

---

## Descriptions Support (Beyond Headlines)

**Status:** Deferred (Noted in PRD)  
**Priority:** Medium  
**Effort:** 3-5 hours

### Current State
MVP supports headlines only (`field_type = 'HEADLINE'`).

### Future State
Support RSA descriptions in addition to headlines.

**Changes Required:**
1. Update GAQL query: `WHERE field_type IN ('HEADLINE', 'DESCRIPTION')`
2. Update UI to show asset type
3. Update character limits (descriptions: 90 chars vs headlines: 30 chars)
4. Update variant generation prompts for descriptions
5. Add filtering by asset type

---

## Mobile-Responsive UI

**Status:** Deferred (Noted in PRD)
**Priority:** Low
**Effort:** 4-6 hours

### Current State
Desktop-first UX, not optimized for mobile.

### Future State
Responsive design that works on tablets and mobile devices.

**Changes Required:**
- Update Tailwind breakpoints
- Add mobile navigation
- Optimize table display for small screens
- Test on iOS/Android browsers

---

## Display Similarity Score in Suggestion UI

**Status:** Deferred
**Priority:** Medium
**Effort:** 1-2 hours

### Current State
Suggestions show performance metrics (ROAS, CTR, clicks, etc.) but not the semantic similarity score that determined why they were selected.

### Future State
Add similarity percentage to the suggestion display alongside existing metrics.

**Benefits:**
- **Transparency:** Users understand why each suggestion was selected
- **Trust:** See the balance between performance (ROAS) and relevance (similarity)
- **Decision-making:** Users can choose suggestions based on how similar vs. how high-performing they want

**Implementation:**
1. Add `similarityScore` field to suggestion response (backend already calculates it)
2. Display in UI as a metric column or badge (e.g., "85% similar")
3. Consider showing composite score breakdown: "Score: 77 (ROAS: 60%, Similarity: 40%)"

**Example UI:**
```
Suggestion: "Durable Dive Watches Await"
ROAS: 2.62 | CTR: 7.5% | Similarity: 77.7% ←  NEW
```

**Related:**
- Story 1.9 implemented weighted scoring (60% ROAS + 40% similarity)
- Helps users understand the weighted ranking algorithm
- May want to make weights configurable per-user in future

---

## Redis Caching Strategy for Large Accounts

**Status:** Needs Evaluation (Low Priority)
**Priority:** Low (unlikely to hit limits with single-account caching)
**Effort:** 2-4 hours design + testing

### Current State (Epic 5 Design)
Redis caches BOTH datasets per account:
- **Raw assets** (100k assets → ~20MB per account)
- **Aggregated assets** (5k unique → ~2MB per account)
- **Total**: ~23MB per 100k-asset account

**Important:** Users work with ONE Google Ads account at a time (not multiple simultaneously). Even with MCC (manager accounts), users select one sub-account to process.

### The Problem (Edge Case)
Some individual accounts might have WAY more than 100k assets:

| Account Size | Cache Required | Redis Instance | Cost/Month | Likelihood |
|--------------|----------------|----------------|------------|------------|
| 100k assets | 23MB | cache.t4g.micro (512MB) | $11 | ✅ Common |
| 500k assets | 115MB | cache.t4g.small (1.37GB) | $23 | ✅ Possible |
| 1M assets | 230MB | cache.t4g.small (1.37GB) | $23 | ⚠️ Rare |
| 5M assets | 1.15GB | cache.t4g.medium (3.09GB) | $46 | ❌ Very rare |
| 10M+ assets | 2.3GB+ | cache.r7g.large (13GB) | $115+ | ❌ Extreme edge case |

**Reality check:** Since users process ONE account at a time, even 1M asset accounts fit comfortably in cache.t4g.small ($23/month). Only extreme accounts (5M+) would need larger Redis instances.

### Solution Options

**Option A: Never cache raw assets (query Google Ads API every time)**
- **Pro**: Zero Redis memory for raw data
- **Pro**: Always fresh data (no TTL issues)
- **Con**: 20-30 seconds on every page load/sort/filter
- **Con**: Rate limit concerns (many requests)
- **Verdict**: ❌ Too slow for production UX

**Option B: Hybrid caching (cache small accounts, query large accounts)**
- **Pro**: Balance memory vs performance
- **Pro**: Most accounts are small (<100k assets)
- **Con**: Complex logic (cache if < 100k, else query)
- **Example**:
  ```typescript
  if (accountSize < 100000) {
    return await redis.get('assets:raw'); // Fast (100-350ms)
  } else {
    return await fetchFromGoogleAds();    // Slow (20-30s)
  }
  ```
- **Verdict**: ✅ Best trade-off for mixed workloads

**Option C: Server-side filtering at Google Ads API level**
- **Pro**: No raw cache needed, query only what's displayed
- **Pro**: Handles unlimited account sizes
- **Con**: Google Ads API doesn't support semantic/metric-based filtering
- **Con**: Would need to fetch all data anyway to filter/sort by ROAS/CTR
- **Verdict**: ❌ Not feasible with current API

**Option D: Paginated caching (cache only requested pages)**
- **Pro**: Lower memory (only cache 50-500 rows per user)
- **Con**: Cache invalidation complexity
- **Con**: Can't pre-sort data (need to sort all before paging)
- **Verdict**: ❌ Doesn't solve core problem

**Option E: Database instead of Redis (PostgreSQL with indexes)**
- **Pro**: Scales to any account size
- **Pro**: Efficient sorting/filtering with SQL indexes
- **Con**: Slower than Redis for small datasets
- **Con**: Adds database infrastructure complexity
- **Verdict**: 🤔 Consider for scale-out (10+ large accounts)

### Recommendation

**For MVP (Epic 5):**
- ✅ Keep current design (cache raw + aggregated in Redis)
- Works great for 95%+ of accounts (<1M assets)
- Only extreme edge cases (5M+ assets) would hit limits

**For Production (after launch):**
- **Most scenarios**: Current design is fine (just upgrade Redis instance if needed)
- **If extreme accounts (5M+ assets) become common**: Consider Option B (hybrid) or Option E (PostgreSQL)

### When to Revisit

**This is a LOW PRIORITY concern** since users process one account at a time.

**Only revisit if:**
- User reports slow loading for accounts with >1M assets
- Redis memory usage consistently >70% (unlikely with single-account model)
- AWS ElastiCache costs >$50/month (would need 5M+ asset account)
- Multiple enterprise customers with 5M+ asset accounts

### Implementation Notes

**For Option B (Hybrid Caching):**
```typescript
// backend/src/services/cache-strategy.service.ts
const CACHE_THRESHOLD = 100000; // Only cache accounts < 100k assets

async function getAssets(customerId: string) {
  const metadata = await redis.get(`assets:${customerId}:metadata`);

  if (metadata.totalAssets < CACHE_THRESHOLD) {
    // Small account: Use Redis cache (fast)
    return await redis.get(`assets:${customerId}:raw`);
  } else {
    // Large account: Query Google Ads API (slow but saves memory)
    return await fetchFromGoogleAds(customerId);
  }
}
```

**Add observability:**
- Log cache hits/misses per account
- Track query latency by account size
- Alert on Redis memory usage >70%

---

**Last Updated:** 2025-11-09 by Winston (Architect)
**Review Date:** After Phase 4 completion / After production usage data available

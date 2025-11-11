# Epic 5: ElastiCache Redis Caching & Background Sync Infrastructure

**Epic ID:** Epic 5
**Status:** Ready to Start (ElastiCache Provisioned ✅)
**Priority:** P0 - CRITICAL (Blocks Epic 2: Google Ads Integration)
**Created:** 2025-11-09
**Updated:** 2025-11-10 (AWS infrastructure provisioned, blocker removed)
**Target Phase:** Phase 2 (Infrastructure - BEFORE Epic 2)
**Story Points:** 6
**Estimated Effort:** 4-6 hours dev + 2 hours testing
**Target Completion:** TBD
**Prerequisite:** ✅ AWS ElastiCache provisioned and ready

---

## Epic Summary

Build AWS ElastiCache Redis caching infrastructure with background embedding worker to handle 100,000+ Google Ads assets without performance bottlenecks. Implements date-range-aware caching and incremental embedding strategy for Pinecone RAG pipeline.

**Key Deliverables:**
- AWS ElastiCache Redis integration (provisioned by infra team)
- Date-range-aware caching (cache key includes start/end dates)
- On-demand asset fetching with 24-hour cache TTL (matches Google Ads daily refresh)
- Daily background worker embeds headline TEXT only (no metrics)
- Incremental embedding (only embed new headlines, 99% cost savings)
- Per-account Pinecone namespaces for vector storage (MVP)
- Server startup <1 second (no blocking operations)

**Future Migration (Phase 4):**
- Migrate from Pinecone to MongoDB Atlas (inside AWS VPC)

**Prerequisites:**
- AWS ElastiCache Redis cluster provisioned and accessible
- Pinecone API key and index configured
- Environment variables configured: `REDIS_URL`, `PINECONE_API_KEY`

---

## Business Value

**Problem Statement:**

Copy Refresh currently uses in-memory caching that:
- Doesn't persist across server restarts
- Has no TTL/expiration (stale data forever)
- Cannot handle 100k+ assets at scale
- Blocks server startup with embedding operations
- Wastes API costs with unnecessary frequent syncs

**Impact:**
- Cannot scale to real Google Ads accounts (100k+ assets)
- Poor developer experience (slow server restarts)
- High OpenAI API costs (wasteful re-embedding)
- No multi-account support
- Stale data after server restart

**Success Metrics:**
- ✅ Server starts in <1 second (no embedding at startup)
- ✅ ElastiCache Redis caching with TTL (24-hour auto-expiration, matches Google Ads daily updates)
- ✅ Background sync handles 100k assets in <2 minutes
- ✅ Incremental embedding reduces costs by 99% ($0.30/month vs $30/month)
- ✅ Per-account data isolation (Pinecone namespaces)
- ✅ Graceful fallback to in-memory if ElastiCache unavailable

---

## Architecture Overview

### **Current State:**
```
Server Startup:
- Load assets.json into memory (2,000 assets)
- NO persistence, NO TTL

RAG Pipeline:
- Embed all headlines on first request (blocking)
- Store in Pinecone (duplicates, ~2000 vectors)
```

### **Target State (Epic 5):**
```
Server Startup (<1 second):
- Initialize ElastiCache Redis connection (or fallback to in-memory)
- Initialize Google Ads client
- Schedule background worker (non-blocking)
- ✅ Server ready immediately

User Loads Balance Sheet (On-Demand with Date Range):
- User selects date range: Jan 1-31, 2024
- Frontend: GET /api/assets?start=2024-01-01&end=2024-01-31
- Backend checks Redis: assets:{customerId}:2024-01-01:2024-01-31:raw
  - Cache HIT (within 24h) → Return cached assets (instant, <100ms)
  - Cache MISS (new range or expired) → Fetch from Dispatcher, cache with 24h TTL, return (~2.9s)
- Frontend displays Balance Sheet table with raw assets

User Changes Date Range:
- User selects new range: Feb 1-28, 2024
- Backend checks Redis: assets:{customerId}:2024-02-01:2024-02-28:raw
  - Cache MISS (different date range) → Fetch from Dispatcher, cache with 24h TTL
- Old cache (Jan) remains until 24h TTL expires

User Requests Suggestions (RAG Query):
- Backend checks Redis: assets:{customerId}:2024-01-01:2024-01-31:aggregated
  - Cache HIT → Use cached aggregated assets
  - Cache MISS → Aggregate from raw cache, cache with 24h TTL
- Query Pinecone namespace for semantic matches (TEXT only, no metrics)
  - Namespace: customer_{customerId}
  - Cosine similarity search
- Filter/sort using Redis-cached aggregated data (fresh metrics from cache)
- Return top 10 suggestions

Background Worker (Daily at 2am - Embeddings Only):
- For each customer, fetch aggregated headlines from default date range (last 30 days)
- Extract unique headline TEXT only (ignore metrics)
- Check existing vectors in Pinecone namespace (customer_{customerId})
- Embed ONLY new headlines (200 new vs 4,800 existing) → Incremental embedding
- Upsert new vectors to Pinecone namespace
- ✅ NO caching of assets or metrics (caching happens on-demand)
```

### **Related Architecture Docs:**
- `docs/architecture/rag-embedding-strategy.md` - Full design details
- `docs/stories/1.9.optimize-pinecone-unique-vectors.md` - Unique vector optimization

---

## User Stories

### Story 5.1: Set Up ElastiCache Redis Integration

**Priority:** P0 (Blocks all other stories)
**Story Points:** 1
**Effort:** 1 hour dev + 30 min testing
**Blocked By:** Infrastructure team ElastiCache provisioning

**As a** developer,
**I want** AWS ElastiCache Redis integration with graceful fallback,
**So that** I can cache 100k+ Google Ads assets with TTL and persistence once ElastiCache is provisioned.

**Status:** ✅ Story doc created: `docs/stories/5.0.setup-redis-cache.md` (needs rename to 5.1)

**Prerequisites:**
- ✅ AWS ElastiCache Redis cluster provisioned
- ✅ Configuration available in `env.allServicesAWS.env.md` (not tracked in git)
- ✅ VPC, subnet, and security group configured
- ✅ Redis endpoint accessible from application

**Key Deliverables:**
- `redis` npm package installed
- `backend/src/services/cache.service.ts` with Redis client
- ElastiCache connection logic with graceful fallback to in-memory
- Environment variables: `REDIS_URL` (ElastiCache endpoint), `REDIS_TTL`
- Health check for Redis connection status

---

### Story 5.2: Migrate Assets Caching to Redis with Date Range Support

**Priority:** P0
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing

**As a** developer,
**I want** date-range-aware caching for raw and aggregated assets in Redis,
**So that** users can query different date ranges with 24-hour cache per range, and cache invalidates daily.

**Acceptance Criteria:**
- [ ] Cache keys include date range: `assets:{customerId}:{startDate}:{endDate}:raw` and `:aggregated`
- [ ] Update `assets.service.ts` to accept date range parameters (startDate, endDate)
- [ ] Update `/api/assets` endpoint to accept query params: `?start=YYYY-MM-DD&end=YYYY-MM-DD`
- [ ] Update `suggestions.service.ts` to use date-range-aware aggregated cache
- [ ] Set TTL to 24 hours per date range (matches Google Ads daily refresh)
- [ ] Different date ranges create separate cache entries
- [ ] Preserve fallback to in-memory if Redis unavailable
- [ ] Add cache metadata per date range (lastRefreshed, totalAssets, totalUniqueHeadlines)
- [ ] Remove old module-scoped variables (`let cachedAssets: Asset[] | null`)

**Files to Update:**
- `backend/src/services/assets.service.ts`
- `backend/src/services/suggestions.service.ts`
- `backend/src/config.ts` (add `redis: { ttl: 86400 }`)

**Testing:**
1. Load assets → verify stored in Redis
2. Restart server → verify assets still available (persistence)
3. Wait 24 hours → verify cache expires (TTL) OR manually test with shorter TTL
4. Stop Redis → verify graceful fallback to in-memory

---

### Story 5.3: Build Background Sync Worker with Incremental Embedding

**Priority:** P1 (Critical for Google Ads integration)
**Story Points:** 4
**Effort:** 3-4 hours dev + 1 hour testing

**As a** system,
**I want** a background worker to sync Google Ads assets daily with incremental embedding,
**So that** users see fresh data (matching Google's daily refresh) without waiting on page load and costs stay low.

**Acceptance Criteria:**
- [ ] Create `backend/src/workers/sync-google-ads.ts`
- [ ] Worker fetches ALL raw assets from Google Ads API via Dispatcher (using paginated `fetchAssetPerformance()` from Story 2.2)
- [ ] Cache raw assets (100k) in Redis with 24h TTL (for Balance Sheet table)
- [ ] Extract unique headlines from raw dataset (100k → 5k unique) AFTER fetching
- [ ] Check existing vectors in Pinecone namespace (`customer_{customerId}`)
- [ ] Embed ONLY new/changed headlines (incremental embedding strategy)
- [ ] Upsert new vectors to Pinecone namespace
- [ ] Update metadata for existing vectors without re-embedding
- [ ] Cache aggregated assets (5k unique) in Redis with 24h TTL (for RAG queries)
- [ ] Use per-account Pinecone namespaces (`customer_{customerId}`)
- [ ] Track sync progress in Redis (`assets:sync:status`)
- [ ] Use distributed lock to prevent concurrent syncs
- [ ] Run worker on cron schedule (configurable, default: daily at 2am)
- [ ] Optional: Run initial sync 30s after startup (non-blocking)
- [ ] Handle rate limits with exponential backoff
- [ ] Graceful error handling (don't crash server)
- [ ] Add optional manual sync trigger endpoint for testing/power users

**Note on Vector Storage:**
- Start with Pinecone namespaces for MVP (current infrastructure)
- Future migration to OpenSearch planned (separate story/epic - TBD)

**Key Functions:**
```typescript
// Schedule background sync
export function scheduleBackgroundSync()

// Sync all active accounts
async function syncAllAccounts()

// Sync single account with incremental embedding
async function syncAccountAssets(customerId: string) {
  // 1. Fetch ALL raw assets via Dispatcher (Story 2.2)
  const rawAssets = await dispatcherService.fetchAssetPerformance();

  // 2. Cache raw assets in Redis (for Balance Sheet)
  await cacheService.set(`assets:${customerId}:raw`, rawAssets);

  // 3. Extract unique headlines (aggregation)
  const uniqueHeadlines = aggregateByHeadline(rawAssets);

  // 4. Check existing Pinecone vectors
  const existingVectors = await getExistingVectors(namespace);

  // 5. Embed ONLY new headlines
  const newHeadlines = findNewHeadlines(uniqueHeadlines, existingVectors);
  const embeddings = await generateBatchEmbeddingsForHeadlines(newHeadlines);

  // 6. Upsert to Pinecone
  await upsertToPinecone(namespace, embeddings);

  // 7. Update metadata for existing vectors
  await updateVectorMetadata(namespace, uniqueHeadlines);

  // 8. Cache aggregated assets in Redis (for RAG)
  await cacheService.set(`assets:${customerId}:aggregated`, uniqueHeadlines);
}

// Aggregate raw assets by unique headline
function aggregateByHeadline(assets: Asset[]): AggregatedAsset[]

// Generate embeddings for new headlines only
async function generateBatchEmbeddingsForHeadlines(headlines: string[])

// Check which headlines already exist in Pinecone
async function getExistingVectors(namespace: string)

// Update metadata without re-embedding
async function updateVectorMetadata(namespace: string, assets: AggregatedAsset[])
```

**Environment Variables:**
```bash
SYNC_INTERVAL=0 2 * * *      # Cron syntax (default: daily at 2am)
SYNC_ON_STARTUP=false        # Run initial sync after 30s (default: false)
```

**Files to Create:**
- `backend/src/workers/sync-google-ads.ts`

**Files to Update:**
- `backend/src/server.ts` (schedule worker on startup)
- `backend/src/services/pinecone.service.ts` (add namespace support)
- `package.json` (add `node-cron` dependency)

**Architecture Reference:**
See `docs/architecture/rag-embedding-strategy.md` for full design details.

**Performance Targets:**
- Initial sync (100k assets): <120s
- Incremental sync (4% change rate): <20s
- Google Ads API query: <20s
- Embedding (200 new headlines): <10s
- Pinecone upsert: <5s

**Cost Targets:**
- Initial sync: $0.01 (5,000 embeddings)
- Incremental sync (daily): $0.0004 (200 embeddings, ~4% change rate)
- Daily cost: $0.0004/day = $0.012/month (first month includes initial $0.01)
- Monthly cost: ~$0.30/month (99% savings vs $30/month with 15-min full re-embedding)

**Testing:**
1. Start server → verify worker scheduled (cron job registered)
2. Trigger manual sync via endpoint or wait until scheduled time → verify sync runs
3. Check Redis → verify assets cached with 24-hour TTL
4. Check Pinecone → verify vectors upserted to correct namespace
5. Run second sync → verify only new headlines embedded (incremental)
6. Stop sync mid-way → verify distributed lock prevents duplicate sync
7. Check logs → verify sync progress tracking
8. Verify cache remains valid throughout day (no expiration between syncs)

---

### Story 5.4: Add Redis-Based Rate Limiting (Optional)

**Priority:** P2 (Nice to have)
**Story Points:** 1
**Effort:** 1 hour dev + 30 min testing

**As a** system,
**I want** Redis-based rate limiting for Google Ads API,
**So that** failed requests are queued and retried without hitting rate limits.

**Acceptance Criteria:**
- [ ] Create `backend/src/services/rate-limiter.service.ts`
- [ ] Implement token bucket algorithm using Redis
- [ ] Rate limit: 10 requests per second (configurable)
- [ ] Queue failed requests with exponential backoff
- [ ] Integrate with sync worker Google Ads API calls

**Files to Create:**
- `backend/src/services/rate-limiter.service.ts`

**Files to Update:**
- `backend/src/workers/sync-google-ads.ts` (add rate limiting)

**Testing:**
1. Make 20 requests in 1 second → verify only 10 succeed
2. Wait 1 second → verify tokens refilled
3. Verify failed requests queued and retried

---

## Dependencies

**Enhances (but doesn't block):**
- Epic 2: Google Ads Integration via Dispatcher (Epic 2 can work with in-memory cache, but Redis provides persistence, scale, and background sync)
- Production deployment (Epic 4 Lambda) - Redis needed for 100k+ assets at scale

**Blocked By:**
- Infrastructure team ElastiCache provisioning (CRITICAL - Epic 5 cannot start without Redis)
- Epic 1: Code Quality & Bug Fixes (should complete first)

**Execution Order (MVP Path - In-Memory Cache):**
1. **First**: Epic 1 (Code Quality) completes
2. **Then**: Epic 2 (Google Ads Integration) - Use in-memory cache ← Can start now
3. **Later**: Epic 5 (This epic) - Upgrade to Redis for production scale

**Execution Order (Production Path - Redis First):**
1. **First**: Epic 1 (Code Quality) completes
2. **Then**: Epic 5 (This epic) - Set up Redis infrastructure
3. **Then**: Epic 2 (Google Ads Integration) - Use Redis from day 1

**Recommendation:** If ElastiCache is NOT provisioned yet, proceed with Epic 2 using in-memory cache (MVP path). Upgrade to Epic 5 later when infrastructure is ready.

**External Dependencies:**
- **AWS ElastiCache Redis** (provisioned by infrastructure team - REQUIRED)
- Google Ads API access (for sync worker)
- Pinecone API access (for vector storage)
- OpenAI API access (for embeddings)

**Infrastructure Team Requirements:**
- ElastiCache Redis cluster (t4g.micro minimum, see sizing table below)
- VPC security group allowing application access
- `REDIS_URL` endpoint provided to development team
- TLS/SSL configuration (optional but recommended)

---

## Technical Notes

### Redis Configuration

**AWS ElastiCache (Production Configuration):**
```bash
# .env - Production configuration (see env.allServicesAWS.env.md for actual values)
REDIS_URL=redis://<redis_endpoint>:6379
REDIS_TTL=86400  # 24 hours (matches Google Ads daily refresh)
AWS_REGION=us-east-1
VPC_ID=<vpc_id>
SUBNET_ID=<subnet_id>
SECURITY_GROUP_ID=<app_security_group_id>
```

**Note:** Actual values are stored in `env.allServicesAWS.env.md` (NOT tracked in git). Reference that file for:
- `redis_endpoint`: ElastiCache cluster endpoint
- `vpc_id`: VPC ID for networking
- `private_subnets`: Subnet IDs for Lambda/service deployment
- `app_security_group_id`: Security group allowing Redis access

**Development/Testing (No Redis Available):**
```bash
# .env - Leave REDIS_URL unset for in-memory fallback
# REDIS_URL=  # Commented out or omitted
REDIS_TTL=86400
```

**Connection Strategy:**
- If `REDIS_URL` is set: Connect to ElastiCache
- If connection fails or `REDIS_URL` unset: Graceful fallback to in-memory cache
- Log warnings for fallback mode to alert developers

**Key Structure (Date-Range-Aware):**
```
assets:{customerId}:{startDate}:{endDate}:raw        → Raw assets for date range (100k assets, ~20MB)
assets:{customerId}:{startDate}:{endDate}:aggregated → Aggregated assets for date range (5k, ~2MB)
assets:sync:status                                    → Sync progress (embedding worker)
assets:sync:lock                                      → Distributed lock (embedding worker)

Examples:
assets:5533110357:2024-01-01:2024-01-31:raw          → January raw assets
assets:5533110357:2024-01-01:2024-01-31:aggregated  → January aggregated
assets:5533110357:2024-02-01:2024-02-29:raw          → February raw assets
```

**Purpose:**
- **Raw assets**: Balance Sheet table display (per date range, fetched on-demand)
- **Aggregated assets**: RAG filtering/sorting (per date range, aggregated from raw)
- **24-hour TTL per date range** (matches Google Ads daily refresh)
- **Date range change** = new cache key (old cache remains until TTL expires)

**Storage Requirements (Per Customer Per Date Range):**

| Dataset | Size per 100k Account | TTL | Notes |
|---------|----------------------|-----|-------|
| Raw assets | ~20MB | 24 hours | Fetched on-demand per date range |
| Aggregated assets | ~2MB | 24 hours | Aggregated from raw per date range |
| Metadata + locks | <1MB | N/A | Shared across all date ranges |
| **Total per date range** | **~22MB** | | |

**Multi-Range Scenario:**
- User queries 2-3 date ranges within 24h: ~66MB per customer (3 ranges × 22MB)
- After 24h TTL: Caches expire, memory freed

**ElastiCache Instance Sizing:**

| Instance Type | Memory | Capacity (1 range/customer) | Capacity (2 ranges/customer) | Cost/Month |
|--------------|--------|----------------------------|----------------------------|------------|
| cache.t4g.micro | 512 MB | ~23 customers | ~11 customers | ~$11 |
| cache.t4g.small | 1.37 GB | ~62 customers | ~31 customers | ~$23 |
| cache.t4g.medium | 3.09 GB | ~140 customers | ~70 customers | ~$46 |
| cache.t4g.large | 6.38 GB | **~290 customers** | **~145 customers** | **~$92** |

**Recommendation:** Start with `cache.t4g.large` ($92/month) for 100+ customers with 2-3 active date ranges each

---

### Background Sync Strategy (Embeddings Only)

**Daily Worker Focus: Embed Headline TEXT Only**

The background worker runs at 2am daily and focuses ONLY on embeddings:
- Fetch aggregated headlines from default date range (last 30 days)
- Extract headline TEXT only (ignore all metrics)
- Check Pinecone for existing vectors (incremental check)
- Embed ONLY new headlines (typically 4% change rate: 200 new of 5,000)
- Upsert new vectors to Pinecone namespace
- **NO caching of assets or metrics** (caching happens on-demand when users query)

**Why Embeddings Only:**
- Headline text is stable (rarely changes)
- Metrics are dynamic (change daily) → always fetched fresh
- Embedding is expensive ($0.0004 per incremental sync)
- Caching metrics long-term wastes memory and returns stale data

**Incremental Embedding Logic:**

For most accounts, 96% of headlines are unchanged between syncs:
- Existing headlines: Already vectorized in Pinecone (no action needed)
- New headlines: Embed and upsert to Pinecone
- Deleted headlines: Remain in Pinecone (future cleanup optimization)

**Cost Savings (Daily Incremental vs Full Re-embedding):**
- Full re-embedding (every 15 min): $0.01 per sync × 96 syncs/day = $28.80/month
- Daily incremental sync: $0.0004 per sync × 1 sync/day = $0.012/month (~$0.30/month including initial sync)
- **Savings: $28.50/month (99% reduction)**

**Why Daily Sync is Sufficient:**
- Google Ads updates asset data **once daily** (per Google Ads documentation)
- Headlines rarely change (stable text over time)
- Metrics change daily → fetched fresh on-demand, not pre-cached
- Massive cost savings with no UX trade-offs

---

### Pinecone Namespace Design (MVP)

**Namespace Per Customer:** `customer_{customerId}`

**Benefits:**
- Data isolation per customer
- Single index (shared infrastructure cost)
- Scalable (up to 100 namespaces per index)
- Fast to implement (already integrated)

**Vector Metadata:**
```typescript
{
  assetText: "Durable Dive Watches",
  assetTextId: "1000000123"
  // NO performance metrics - stored in Redis
}
```

**Query Example:**
```typescript
const namespace = `customer_${customerId}`;
const index = pinecone.index(indexName).namespace(namespace);

const results = await index.query({
  vector: targetEmbedding,    // [0.123, -0.456, ...] (1536 dims)
  topK: 50,
  includeMetadata: true
});
```

---

### Future Migration: MongoDB Atlas (Phase 4)

**Why migrate from Pinecone to MongoDB:**
- Inside AWS VPC (secure, low latency)
- No third-party vendor costs (~$70/month savings)
- Native vector search with MongoDB 6.0+
- Unified data platform (same as other data)

**MongoDB Collection Design:**
```typescript
// Collection: headlines_{customerId}
{
  _id: ObjectId("..."),
  assetText: "Durable Dive Watches",
  assetTextId: "1000000123",
  embedding: [0.123, -0.456, ...],  // 1536 dimensions
  customerId: "5533110357",
  createdAt: ISODate("2024-01-01"),
  updatedAt: ISODate("2024-01-15")
}

// Vector index: headline_vector_index (cosine similarity)
```

**Migration will be handled in Phase 4/Epic 4** (separate story)

---

## Out of Scope (Epic 5)

**NOT doing in this epic:**
- ❌ Replace Losers UI/API (moved to Epic 6)
- ❌ Optimization metric selection modal (Epic 6)
- ❌ Suggestion panels (Epic 6)
- ❌ ElastiCache infrastructure provisioning (handled by infrastructure team)
- ❌ **MongoDB Atlas migration** (Phase 4/Epic 4 - migrate from Pinecone to MongoDB)
- ❌ Multi-region replication
- ❌ Vector compression or dimensionality reduction
- ❌ Smart re-embedding based on metric deltas (future optimization)
- ❌ TLS/SSL configuration (infrastructure team responsibility)

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| ElastiCache not provisioned on time | MEDIUM | HIGH | Graceful fallback to in-memory cache for development |
| ElastiCache unavailable (downtime) | LOW | MEDIUM | Graceful fallback to in-memory cache, logging, alerts |
| Pinecone unavailable (downtime) | LOW | MEDIUM | Retry logic, fallback to degraded mode (no suggestions), alerts |
| Pinecone rate limits | LOW | MEDIUM | Batch operations, exponential backoff |
| Google Ads API rate limits | MEDIUM | HIGH | Token bucket rate limiter + backoff |
| OpenAI embedding quota | LOW | HIGH | Incremental embedding (only new headlines) |
| Background sync fails silently | MEDIUM | MEDIUM | Logging, monitoring, health checks |
| Concurrent syncs (race condition) | LOW | MEDIUM | Distributed lock (Redis) |
| Large accounts (500k+ assets) | LOW | MEDIUM | Pagination, batching, staggered sync |
| Development without ElastiCache | HIGH | LOW | In-memory cache fallback for local dev |

---

## Testing Strategy

### Manual Testing Checklist

**Story 5.1 (ElastiCache Setup):**
- [ ] Configure `REDIS_URL` with ElastiCache endpoint
- [ ] Start backend → verify ElastiCache connected
- [ ] Test with invalid `REDIS_URL` → verify graceful fallback to in-memory
- [ ] Omit `REDIS_URL` → verify in-memory mode works for development

**Story 5.2 (Migrate to ElastiCache):**
- [ ] Load assets → verify cached in ElastiCache
- [ ] Restart server → verify persistence
- [ ] Wait 24 hours → verify TTL expiration (or test with shorter TTL)
- [ ] Check ElastiCache via redis-cli: `GET assets:123456:aggregated`
- [ ] Verify TTL: `TTL assets:123456:aggregated` (should show ~86400 seconds)
- [ ] Test fallback mode (no `REDIS_URL`) → verify in-memory cache works

**Story 5.3 (Background Sync):**
- [ ] Start server → verify worker scheduled (non-blocking)
- [ ] Trigger manual sync or wait until scheduled time → verify sync runs
- [ ] Check logs → verify sync progress
- [ ] Check Pinecone → verify vectors upserted
- [ ] Run second sync → verify incremental (only new headlines)
- [ ] Check ElastiCache → verify assets cached with 24-hour TTL
- [ ] Test fallback mode → verify background sync works with in-memory cache

**Story 5.4 (Rate Limiting):**
- [ ] Make 20 requests → verify only 10 succeed
- [ ] Check logs → verify rate limit hit
- [ ] Wait 1 second → verify tokens refilled

---

## Success Criteria

**Epic 5 Complete When:**
- ✅ ElastiCache Redis integration working (provisioned by infra team)
- ✅ Assets cached in ElastiCache with TTL (24 hours, matches Google Ads daily refresh)
- ✅ Background sync worker runs daily (2am default)
- ✅ Incremental embedding working (only new headlines)
- ✅ Per-account Pinecone namespaces implemented
- ✅ Server starts in <1 second (non-blocking)
- ✅ Sync completes in <2 minutes for 100k assets
- ✅ Cost reduced to $0.30/month (99% savings vs $30/month)
- ✅ Graceful fallback to in-memory if ElastiCache unavailable
- ✅ Development mode works without ElastiCache (in-memory fallback)
- ✅ All manual tests pass
- ✅ Optional manual sync trigger endpoint for testing

---

## Next Steps (After Epic 5)

1. **Epic 2, Story 2.2:** Fetch Real Asset Data via Google Ads API
2. **Epic 6:** Build Replace Losers Logic (suggestion UI/API)
3. **Epic 4:** Production deployment (AWS ElastiCache, monitoring)

---

## Related Documentation

- **Architecture:** `docs/architecture/rag-embedding-strategy.md`
- **Story 1.9:** Optimize Pinecone with Unique Headline Vectors
- **Story 5.1:** Set Up Redis Cache Infrastructure (rename from 5.0)
- **Epic 2:** Google Ads API Integration

---

**END OF EPIC 5**

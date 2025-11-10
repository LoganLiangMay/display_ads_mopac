# Epic 5: Redis Caching & Background Sync Infrastructure

**Epic ID:** Epic-5
**Status:** Not Started
**Priority:** P0 - CRITICAL (Blocks Epic 2: Google Ads Integration)
**Created:** 2025-11-09
**Target Phase:** Phase 2 (Infrastructure)
**Story Points:** 9
**Estimated Effort:** 6-8 hours dev + 2-3 hours testing
**Target Completion:** TBD

---

## Epic Summary

Build Redis caching infrastructure with background sync worker to handle 100,000+ Google Ads assets without performance bottlenecks. Implements incremental embedding strategy for Pinecone RAG pipeline and provides persistent, TTL-based caching layer to replace in-memory storage.

**Key Deliverables:**
- Redis cache infrastructure (local Docker + AWS ElastiCache ready)
- Background sync worker with Google Ads API pagination
- Incremental embedding (only embed new/changed headlines)
- Per-account Pinecone namespace support
- Server startup <1 second (no blocking operations)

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
- ✅ Redis caching with TTL (24-hour auto-expiration, matches Google Ads daily updates)
- ✅ Background sync handles 100k assets in <2 minutes
- ✅ Incremental embedding reduces costs by 99% ($0.30/month vs $30/month)
- ✅ Per-account data isolation (Pinecone namespaces)
- ✅ Graceful fallback to in-memory if Redis unavailable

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
- Initialize Redis connection
- Initialize Google Ads client
- Schedule background worker (non-blocking)
- ✅ Server ready immediately

Background Worker (Daily at 2am):
- Fetch 100k assets from Google Ads API (paginated)
- Aggregate by unique headline (100k → 5k unique)
- Check existing Pinecone vectors (incremental)
- Embed ONLY new headlines (200 new vs 4,800 existing)
- Upsert to Pinecone namespace (customer_123456)
- Update metadata for unchanged vectors
- Cache BOTH in Redis with 24-hour TTL:
  - Raw assets (100k): For Balance Sheet table display
  - Aggregated assets (5k): For RAG filtering/sorting

Balance Sheet Table:
- Fetch raw assets (100k) from Redis cache
- Sort by user-selected metric (ROAS, CTR, etc.)
- Return paginated results (50 rows per page)
- Response time: <350ms (includes sort of 100k assets)

RAG Pipeline:
- Query Pinecone namespace for customer
- Filter/sort using Redis-cached aggregated data (5k unique)
- Return 50 unique headlines (no deduplication needed)
```

### **Related Architecture Docs:**
- `docs/architecture/rag-embedding-strategy.md` - Full design details
- `docs/stories/1.9.optimize-pinecone-unique-vectors.md` - Unique vector optimization

---

## User Stories

### Story 5.1: Set Up Redis Cache Infrastructure

**Priority:** P0 (Blocks all other stories)
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing

**As a** developer,
**I want** Redis caching infrastructure set up with local Docker Redis,
**So that** I can cache 100k+ Google Ads assets with TTL, persistence, and prepare for AWS ElastiCache migration.

**Status:** ✅ Story doc created: `docs/stories/5.0.setup-redis-cache.md` (needs rename to 5.1)

**Key Deliverables:**
- Redis running in Docker locally
- `redis` npm package installed
- `backend/src/services/cache.service.ts` with Redis client
- Graceful fallback to in-memory if Redis unavailable
- Environment variables: `REDIS_URL`, `REDIS_TTL`

---

### Story 5.2: Migrate Assets Caching to Redis

**Priority:** P0
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing

**As a** developer,
**I want** both raw and aggregated assets stored in Redis with TTL,
**So that** cache survives restarts, supports both granular display and RAG queries, and auto-invalidates daily.

**Acceptance Criteria:**
- [ ] Cache BOTH datasets in Redis:
  - **Raw assets** (100k): For display in Balance Sheet table (show each asset instance)
  - **Aggregated assets** (5k): For RAG filtering/sorting (unique headlines only)
- [ ] Update `assets.service.ts` to use Redis cache for both datasets
- [ ] Update `suggestions.service.ts` to use Redis aggregated cache for RAG queries
- [ ] Set TTL to 24 hours (configurable via `REDIS_TTL`)
- [ ] Migrate `cachedAssets` and `aggregatedAssetsCache` to Redis
- [ ] Preserve fallback to in-memory if Redis unavailable
- [ ] Add cache metadata (lastRefreshed, totalAssets, totalUniqueHeadlines, nextRefresh)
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
- [ ] Worker queries Google Ads API with pagination (10k per page)
- [ ] Aggregate assets by unique headline (100k → 5k unique)
- [ ] Check existing vectors in Pinecone namespace
- [ ] Embed ONLY new/changed headlines (incremental)
- [ ] Update metadata for existing vectors without re-embedding
- [ ] Use per-account Pinecone namespaces (`customer_{customerId}`)
- [ ] Track sync progress in Redis (`assets:sync:status`)
- [ ] Use distributed lock to prevent concurrent syncs
- [ ] Run worker on cron schedule (configurable, default: daily at 2am)
- [ ] Optional: Run initial sync 30s after startup (non-blocking)
- [ ] Handle rate limits with exponential backoff
- [ ] Graceful error handling (don't crash server)
- [ ] Add optional manual sync trigger endpoint for testing/power users

**Key Functions:**
```typescript
// Schedule background sync
export function scheduleBackgroundSync()

// Sync all active accounts
async function syncAllAccounts()

// Sync single account with incremental embedding
async function syncAccountAssets(customerId: string)

// Generate embeddings for new headlines only
async function generateBatchEmbeddingsForHeadlines(headlines: string[])

// Check which headlines already exist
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

**Blocks:**
- Epic 2, Story 2.2: Fetch Real Asset Data (needs background sync)
- Epic 6: Replace Losers Logic (needs Redis-cached aggregated assets)

**Blocked By:**
- None (foundational infrastructure)

**External Dependencies:**
- Docker (for local Redis development)
- Redis server (local or AWS ElastiCache)
- Google Ads API access (for sync worker)
- Pinecone API access (for vector storage)
- OpenAI API access (for embeddings)

---

## Technical Notes

### Redis Configuration

**Local Development:**
```bash
# Start Redis in Docker
docker run -d -p 6379:6379 --name redis redis:alpine

# .env
REDIS_URL=redis://localhost:6379
REDIS_TTL=86400  # 24 hours (matches Google Ads daily refresh)
```

**AWS ElastiCache (Future):**
```bash
# .env
REDIS_URL=redis://copy-refresh.abc123.0001.use1.cache.amazonaws.com:6379
```

**Key Structure:**
```
assets:{customerId}:raw              → Full raw dataset (100k assets, ~20MB)
assets:{customerId}:aggregated       → Aggregated unique headlines (5k assets, ~2MB)
assets:{customerId}:metadata         → Sync metadata
assets:sync:status                   → Sync progress
assets:sync:lock                     → Distributed lock
pinecone:{namespace}:vectors         → Vector ID list
```

**Purpose:**
- **Raw assets**: Used for Balance Sheet table display (show each asset instance per ad)
- **Aggregated assets**: Used for RAG filtering/sorting (unique headlines with cross-ad metrics)
- Both caches refreshed daily, 24-hour TTL

**Storage Requirements:**

| Dataset | Size per 100k Account | Notes |
|---------|----------------------|-------|
| Raw assets | ~20MB | All asset instances with per-ad metrics |
| Aggregated assets | ~2MB | Unique headlines with cross-ad metrics |
| Metadata + locks | <1MB | Sync status, timestamps |
| **Total per account** | **~23MB** | |

**Redis Instance Sizing:**

| Instance Type | Memory | Max Accounts | Cost/Month |
|--------------|--------|--------------|------------|
| Local Docker | Unlimited | Unlimited | **FREE** |
| cache.t4g.micro | 512 MB | ~22 accounts | ~$11 |
| cache.t4g.small | 1.37 GB | ~59 accounts | ~$23 |
| cache.t4g.medium | 3.09 GB | ~134 accounts | ~$46 |

---

### Background Sync Strategy

**Incremental Embedding Logic:**

For most accounts, 96% of headlines are unchanged between syncs:
- Existing headlines: Update metadata only (no re-embedding)
- New headlines: Embed and upsert to Pinecone
- Deleted headlines: Remove from Pinecone (future optimization)

**Cost Savings (Daily Sync vs Full Re-embedding):**
- Full re-embedding (every 15 min): $0.01 per sync × 96 syncs/day = $28.80/month
- Daily incremental sync: $0.0004 per sync × 1 sync/day = $0.012/month (~$0.30/month including initial sync)
- **Savings: $28.50/month (99% reduction)**

**Why Daily Sync is Sufficient:**
- Google Ads updates asset data **once daily** (per Google Ads documentation)
- Cache never expires during work hours (2am sync → 24hr TTL)
- No performance degradation from stale data
- Massive cost savings with no UX trade-offs

---

### Pinecone Namespace Design

**Format:** `customer_{customerId}`

**Benefits:**
- Data isolation per customer
- Single index (shared infrastructure cost)
- Scalable (up to 100 namespaces per index)

**Example:**
```typescript
const namespace = `customer_5533110357`;
const index = pinecone.index(indexName).namespace(namespace);
```

---

## Out of Scope (Epic 5)

**NOT doing in this epic:**
- ❌ Replace Losers UI/API (moved to Epic 6)
- ❌ Optimization metric selection modal (Epic 6)
- ❌ Suggestion panels (Epic 6)
- ❌ AWS ElastiCache deployment (local Docker for now)
- ❌ Multi-region Pinecone replication
- ❌ Vector compression
- ❌ Smart re-embedding based on metric deltas (future optimization)

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Redis unavailable | LOW | MEDIUM | Graceful fallback to in-memory cache |
| Google Ads API rate limits | MEDIUM | HIGH | Token bucket rate limiter + backoff |
| Pinecone embedding quota | LOW | HIGH | Incremental embedding (only new headlines) |
| Background sync fails silently | MEDIUM | MEDIUM | Logging, monitoring, health checks |
| Concurrent syncs (race condition) | LOW | MEDIUM | Distributed lock (Redis) |
| Large accounts (500k+ assets) | LOW | MEDIUM | Pagination, batching, staggered sync |

---

## Testing Strategy

### Manual Testing Checklist

**Story 5.1 (Redis Setup):**
- [ ] Start Redis via Docker
- [ ] Start backend → verify Redis connected
- [ ] Stop Redis → verify graceful fallback
- [ ] Restart backend → verify reconnection

**Story 5.2 (Migrate to Redis):**
- [ ] Load assets → verify cached in Redis
- [ ] Restart server → verify persistence
- [ ] Wait 24 hours → verify TTL expiration (or test with shorter TTL)
- [ ] Check redis-cli: `GET assets:123456:aggregated`
- [ ] Verify TTL: `TTL assets:123456:aggregated` (should show ~86400 seconds)

**Story 5.3 (Background Sync):**
- [ ] Start server → verify worker scheduled (non-blocking)
- [ ] Trigger manual sync or wait until scheduled time → verify sync runs
- [ ] Check logs → verify sync progress
- [ ] Check Pinecone → verify vectors upserted
- [ ] Run second sync → verify incremental (only new headlines)
- [ ] Check Redis → verify assets cached with 24-hour TTL

**Story 5.4 (Rate Limiting):**
- [ ] Make 20 requests → verify only 10 succeed
- [ ] Check logs → verify rate limit hit
- [ ] Wait 1 second → verify tokens refilled

---

## Success Criteria

**Epic 5 Complete When:**
- ✅ Redis cache infrastructure working (local Docker)
- ✅ Assets cached in Redis with TTL (24 hours, matches Google Ads daily refresh)
- ✅ Background sync worker runs daily (2am default)
- ✅ Incremental embedding working (only new headlines)
- ✅ Per-account Pinecone namespaces implemented
- ✅ Server starts in <1 second (non-blocking)
- ✅ Sync completes in <2 minutes for 100k assets
- ✅ Cost reduced to $0.30/month (99% savings vs $30/month)
- ✅ Graceful fallback to in-memory if Redis unavailable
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

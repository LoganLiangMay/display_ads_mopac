# RAG Embedding Strategy

**Last Updated:** 2025-11-09 (Updated with Daily Sync Strategy)
**Status:** Approved
**Owner:** Winston (System Architect)

---

## Table of Contents

1. [Overview](#overview)
2. [Problem Statement](#problem-statement)
3. [Design Decisions](#design-decisions)
4. [Architecture](#architecture)
5. [Implementation Details](#implementation-details)
6. [Cost Analysis](#cost-analysis)
7. [Performance Targets](#performance-targets)
8. [Future Optimizations](#future-optimizations)
9. [References](#references)

---

## Overview

This document describes the embedding strategy for the RAG (Retrieval-Augmented Generation) pipeline in Copy Refresh. The RAG pipeline uses Pinecone vector search with OpenAI embeddings to find semantically relevant asset replacements for Google Ads campaigns.

**Key Design Principles:**
- **Background processing** - Never block server startup or user requests
- **Incremental embedding** - Only embed new/changed headlines to minimize cost
- **Per-account isolation** - Use Pinecone namespaces to isolate customer data
- **Unique vectors only** - Store one vector per unique headline (not per asset instance)

**Related Stories:**
- Story 1.9: Optimize Pinecone with Unique Headline Vectors
- Story 5.1: Set Up Redis Cache Infrastructure
- Story 5.3: Build Background Sync Worker (includes embedding logic)

---

## Problem Statement

### The Challenge

Copy Refresh needs to find semantically relevant replacement headlines for underperforming Google Ads assets. With accounts containing **100,000+ assets**, we face these challenges:

1. **Scale**: 100k assets may aggregate to 5,000-25,000 unique headlines
2. **Freshness**: Assets change daily (new campaigns, paused ads, updated metrics)
3. **Cost**: Embedding 5,000 headlines costs ~$0.01, but frequent re-embedding adds up
4. **Performance**: Users expect suggestions in <5 seconds
5. **Accuracy**: RAG needs fresh embeddings to return relevant suggestions

### Requirements

**Functional:**
- Embed all unique headlines for each Google Ads account
- Support multi-account isolation (per-customer Pinecone namespaces)
- Handle incremental updates (new headlines appear daily)
- Update performance metadata without re-embedding

**Non-Functional:**
- Server startup: <1 second (no embedding at startup)
- Background sync: <2 minutes for 100k assets
- RAG query latency: <5 seconds total
- Embedding cost: <$5/month per 100k-asset account

---

## Design Decisions

### 1. Background Sync vs. Runtime Embedding

**Decision:** Use background sync worker (scheduled cron job)

**Alternatives Considered:**
- **Runtime embedding** (embed on first user request)
  - ❌ Bad UX: User waits 30-60s on first request
  - ❌ Race conditions: Multiple users requesting same asset
  - ✅ Lower upfront cost

- **Startup embedding** (embed during server initialization)
  - ❌ Slow startup: 60-120s server startup time
  - ❌ Blocks deployment
  - ✅ Fresh embeddings on restart

- **Background sync** ⭐ SELECTED
  - ✅ Fast startup: <1 second
  - ✅ Non-blocking: Server available immediately
  - ✅ Scheduled: Runs daily (matches Google Ads data refresh frequency)
  - ✅ Resilient: Failures don't crash server
  - ✅ Cost-effective: Daily sync reduces costs by 99% vs frequent updates
  - ❌ Initial delay: First sync runs 30s after startup (optional)

**Rationale:** User experience and deployment speed are critical. Background sync provides the best balance.

---

### 2. Incremental vs. Full Re-Embedding

**Decision:** Incremental embedding (only embed new/changed headlines)

**Alternatives Considered:**
- **Full re-embedding** (re-embed all headlines every sync)
  - ❌ High cost: $0.01 per sync × 96 syncs/day (15-min intervals) = $30/month
  - ❌ Wasteful: 96% of headlines unchanged between syncs
  - ❌ Unnecessary: Google Ads data only refreshes daily
  - ✅ Simple logic

- **Incremental embedding with daily sync** ⭐ SELECTED
  - ✅ Low cost: ~$0.0004 per sync × 1 sync/day = $0.30/month (99% savings!)
  - ✅ Fast sync: Only embed 200 new headlines vs 5,000
  - ✅ Metadata updates: Update metrics without re-embedding
  - ✅ Matches data freshness: Google Ads updates asset data once daily
  - ❌ Complex logic: Track existing vs new headlines

**Rationale:** Google Ads updates asset data **once daily**. Daily incremental sync matches data freshness requirements while reducing costs by 99% vs frequent full re-embedding.

**Implementation:**
1. Fetch existing vectors from Pinecone namespace
2. Compare with current aggregated headlines
3. Identify NEW headlines (need embedding)
4. Identify UNCHANGED headlines (metadata update only)
5. Embed only new headlines
6. Upsert new vectors + update existing metadata

---

### 3. Unique Vectors vs. Per-Asset Vectors

**Decision:** Store one vector per unique headline (Story 1.9 optimization)

**Alternatives Considered:**
- **Per-asset vectors** (one vector per asset instance)
  - ❌ Duplicates: "Durable Dive Watches" appears 12x = 12 identical vectors
  - ❌ Storage waste: 2,000 vectors when only 168 unique headlines exist
  - ❌ Query inefficiency: 50 Pinecone results → 5 unique after dedup
  - ✅ Simple ingestion

- **Unique vectors** ⭐ SELECTED
  - ✅ Efficient storage: 168 vectors vs 2,000 (12x reduction)
  - ✅ No deduplication: 50 Pinecone results = 50 unique headlines
  - ✅ Faster queries: Fewer vectors to search
  - ✅ Lower cost: 168 embeddings vs 2,000
  - ❌ Requires aggregation logic

**Rationale:** Most assets share headlines across multiple ads. Storing unique vectors eliminates deduplication bottlenecks and reduces storage/query costs.

**Impact on RAG Pipeline:**
- **Before (Story 1.9):** Pinecone returns 50 → dedupe to 5 unique → return 4 suggestions
- **After (Story 1.9):** Pinecone returns 50 unique → filter by metrics → return 10+ suggestions

---

### 4. Per-Account Isolation Strategy

**Decision:** Use Pinecone namespaces (one per Google Ads customer ID)

**Alternatives Considered:**
- **Single global index** (all customers in one index)
  - ❌ No data isolation
  - ❌ Cross-customer contamination
  - ❌ Privacy concerns

- **Separate index per customer**
  - ❌ High cost: N indexes × $0.096/hour = expensive
  - ❌ Management overhead: N index configs
  - ✅ Perfect isolation

- **Namespaces** ⭐ SELECTED
  - ✅ Data isolation: Queries scoped to namespace
  - ✅ Single index: Share infrastructure cost
  - ✅ Easy management: One index config
  - ✅ Scalable: Up to 100 namespaces per index
  - ❌ Shared quota: Rate limits affect all customers

**Rationale:** Namespaces provide excellent isolation at minimal cost. For 100+ customers, consider multiple indexes with namespace groups.

**Namespace Format:**
```
customer_5533110357
customer_9876543210
```

---

## Architecture

### High-Level Flow

```
┌────────────────────────────────────────────────────────────────┐
│ SERVER STARTUP (<1 second)                                     │
├────────────────────────────────────────────────────────────────┤
│  1. Initialize Redis connection                                │
│  2. Initialize Google Ads API client                           │
│  3. Initialize Pinecone client                                 │
│  4. Start Express server                                       │
│  5. Schedule background worker (non-blocking)                  │
│                                                                │
│  ✅ Server ready - NO embedding, NO sync                       │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│ BACKGROUND WORKER (Daily at 2am)                               │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  For each active Google Ads account:                          │
│                                                                │
│  1. Fetch assets from Google Ads API                          │
│     ↓ 100,000 raw assets (with duplicates)                    │
│                                                                │
│  2. Aggregate by unique headline                              │
│     ↓ 5,000 unique headlines (with aggregated metrics)        │
│                                                                │
│  3. Check existing vectors in Pinecone namespace              │
│     ↓ 4,800 existing, 200 new                                 │
│                                                                │
│  4. Embed ONLY new headlines (incremental)                    │
│     ↓ 200 vectors (OpenAI API)                                │
│     Cost: $0.0004                                             │
│                                                                │
│  5. Upsert new vectors to Pinecone                            │
│     ↓ Namespace: customer_5533110357                          │
│                                                                │
│  6. Update metadata for existing vectors                      │
│     ↓ 4,800 vectors (no re-embedding)                         │
│     Cost: $0.00                                               │
│                                                                │
│  7. Cache BOTH datasets in Redis                              │
│     ↓ Redis: assets:5533110357:raw (100k assets, ~20MB)       │
│     ↓ Redis: assets:5533110357:aggregated (5k unique, ~2MB)   │
│     TTL: 24 hours (matches Google Ads daily refresh)          │
│                                                                │
│  ✅ Sync complete in ~10-20 seconds                           │
│                                                                │
└────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│ RAG QUERY (User requests suggestions)                         │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  1. User selects target asset                                 │
│     ↓                                                          │
│  2. Embed target headline (OpenAI API)                        │
│     ↓ 1 vector (cache hit if repeated)                        │
│                                                                │
│  3. Query Pinecone namespace for customer                     │
│     ↓ namespace: customer_5533110357                          │
│     ↓ filter: clicks >= 100                                   │
│     ↓ topK: 50                                                │
│                                                                │
│  4. Pinecone returns 50 unique headlines                      │
│     ↓ (NO deduplication needed - Story 1.9)                   │
│                                                                │
│  5. Filter by aggregated metrics (from Redis)                 │
│     ↓ clicks >= 100 (already applied in Pinecone filter)      │
│                                                                │
│  6. Sort by optimization metric                               │
│     ↓ ROAS descending                                         │
│                                                                │
│  7. Return top 10 suggestions                                 │
│                                                                │
│  ✅ Total latency: <5 seconds                                 │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

---

## Implementation Details

### Background Sync Worker

**File:** `backend/src/workers/sync-google-ads.ts`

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

**Sync Flow:**
1. **Fetch assets** from Google Ads API (paginated, 10k per page)
2. **Aggregate** by unique headline text
3. **Check existing** vectors in Pinecone namespace
4. **Identify changes:**
   - NEW headlines (need embedding)
   - UNCHANGED headlines (metadata update only)
5. **Embed new** headlines (batched, 100 per OpenAI request)
6. **Upsert new** vectors to Pinecone (batched, 100 per request)
7. **Update metadata** for existing vectors (no re-embedding)
8. **Cache** aggregated assets in Redis

---

### Incremental Embedding Logic

**Algorithm:**

```typescript
// Step 1: Get existing vectors from Pinecone
const existingVectors = await getExistingVectors(namespace);
const existingTexts = new Map(
  existingVectors.map(v => [v.metadata.assetText, v])
);

// Step 2: Identify NEW headlines
const newHeadlines = aggregated.filter(
  a => !existingTexts.has(a.assetText)
);

// Step 3: Identify UNCHANGED headlines
const unchangedHeadlines = aggregated.filter(
  a => existingTexts.has(a.assetText)
);

// Step 4: Embed ONLY new headlines
if (newHeadlines.length > 0) {
  const embeddings = await generateBatchEmbeddingsForHeadlines(
    newHeadlines.map(a => a.assetText)
  );
  await upsertVectorsToPinecone(namespace, embeddings);
}

// Step 5: Update metadata for unchanged headlines
if (unchangedHeadlines.length > 0) {
  await updateVectorMetadata(namespace, unchangedHeadlines);
}
```

**Optimization:** For large accounts (500k+ assets), consider smart re-embedding based on metric deltas:

```typescript
// Re-embed if metrics changed significantly
const changedHeadlines = aggregated.filter(a => {
  const existing = existingTexts.get(a.assetText);
  if (!existing) return false;

  // Re-embed if clicks increased by 20%+
  const clicksDelta = Math.abs(a.clicks - existing.metadata.clicks) / existing.metadata.clicks;
  return clicksDelta > 0.20;
});
```

---

### Pinecone Namespace Design

**Format:** `customer_{customerId}`

**Example:**
```
customer_5533110357  →  Account with 100k assets, 5k unique headlines
customer_9876543210  →  Account with 50k assets, 2.5k unique headlines
```

**Metadata Schema:**

```typescript
interface VectorMetadata {
  assetText: string;          // "Durable Dive Watches Await"
  assetTextId: string;        // "1000000123"
  clicks: number;             // Aggregated clicks across all ads
  impressions: number;        // Aggregated impressions
  ctr: number;                // Aggregated CTR
  roas: number;               // Aggregated ROAS
  conversions: number;        // Aggregated conversions
  adsAffected: number;        // Number of ads using this headline
  lastUpdated: number;        // Unix timestamp (ms)
}
```

**Query Example:**

```typescript
const index = pinecone.index(indexName).namespace(`customer_${customerId}`);

const results = await index.query({
  vector: embedding,          // Query embedding (1536 dims)
  topK: 50,                   // Return top 50
  filter: {                   // Metadata filter
    clicks: { $gte: 100 }     // Minimum 100 clicks
  },
  includeMetadata: true,
});
```

---

### Redis Caching Strategy

**Cache Keys:**

```
assets:{customerId}:raw              → Full raw dataset (100k assets, ~20MB)
assets:{customerId}:aggregated       → Aggregated unique headlines (5k assets, ~2MB)
assets:{customerId}:metadata         → Sync metadata (lastRefreshed, totalAssets)
pinecone:{namespace}:vectors         → List of vector IDs (for incremental sync)
```

**TTL Strategy:**
- Raw assets: 24 hours (matches Google Ads daily data refresh)
- Aggregated assets: 24 hours
- Vector list: 24 hours
- Metadata: 24 hours

**Purpose:**
- **Raw assets:** Used for Balance Sheet table display (show each asset instance per ad)
- **Aggregated assets:** Used for filtering/sorting in RAG pipeline (unique headlines with cross-ad metrics)
- **Vector list:** Used for incremental embedding (track existing vectors)
- **Metadata:** Used for UI display ("Last refreshed: X hours ago")

**Rationale:** Google Ads updates asset performance data once daily. Daily TTL ensures cache never expires between syncs while matching actual data freshness.

**Performance:**
- Balance Sheet sort/filter: 100-350ms (sort 100k raw assets in-memory)
- RAG queries: <5 seconds (query 5k aggregated assets)

---

## Cost Analysis

### OpenAI Embedding Costs

**Model:** `text-embedding-3-small`
- **Cost:** $0.02 per 1M tokens
- **Typical headline:** ~100 tokens
- **Cost per headline:** $0.000002

### Scenario 1: 100k Assets, 5k Unique Headlines

**Initial Sync (First Time):**
- Embed 5,000 headlines
- Cost: 5,000 × $0.000002 = **$0.01**
- Time: ~60 seconds

**Daily Incremental Sync (4% change rate):**
- New headlines: 200 (4% of 5,000)
- Embed 200 headlines
- Cost: 200 × $0.000002 = **$0.0004** (less than 1 cent!)
- Time: ~10 seconds

**Monthly Cost (1 sync/day):**
- Initial sync: $0.01 (one-time, first month only)
- 30 incremental syncs: 30 × $0.0004 = $0.012
- **Total: ~$0.30/month** (99% savings vs 15-min full re-embedding at $30/month)

---

### Scenario 2: 500k Assets, 25k Unique Headlines

**Initial Sync:**
- Embed 25,000 headlines
- Cost: 25,000 × $0.000002 = **$0.05**
- Time: ~5 minutes

**Daily Incremental Sync (4% change rate):**
- New headlines: 1,000 (4% of 25,000)
- Embed 1,000 headlines
- Cost: 1,000 × $0.000002 = **$0.002**
- Time: ~30 seconds

**Monthly Cost (1 sync/day):**
- Initial sync: $0.05 (one-time, first month only)
- 30 incremental syncs: 30 × $0.002 = $0.06
- **Total: ~$1.10/month** (99% savings vs 15-min full re-embedding at $150/month)

---

### Scenario 3: Full Re-Embedding (No Incremental) - For Comparison

**100k Assets, 5k Unique Headlines:**

**Option A: Full re-embedding every 15 minutes (96 syncs/day)**
- Embed 5,000 headlines per sync
- Cost: $0.01 per sync
- Daily cost: 96 syncs × $0.01 = **$0.96/day = $28.80/month**

**Option B: Daily incremental sync ⭐ SELECTED**
- 1 sync/day with incremental embedding
- Monthly cost: **$0.30/month**
- **Savings: $28.50/month (99% reduction!)**

**Why Daily Sync is Sufficient:**
- Google Ads updates asset data **once daily**
- No UX degradation (data freshness matches Google's schedule)
- Massive cost savings with zero trade-offs

---

### Pinecone Storage Costs

**Pricing:** $0.096/hour for p1 pods (~$70/month)

**Storage Capacity:**
- 1 pod: ~1M vectors (1536 dims)
- 100k-asset account: ~5k vectors
- **Capacity:** 1 pod can handle 200 accounts (1M / 5k)

**Cost per Account:**
- $70/month ÷ 200 accounts = **$0.35/month per account**

---

### Total Cost per Account (Daily Sync Strategy)

| Account Size | Embedding/Month | Pinecone/Month | Total/Month |
|--------------|----------------|----------------|-------------|
| 100k assets  | $0.30          | $0.35          | **$0.65**   |
| 500k assets  | $1.10          | $1.75          | **$2.85**   |
| 1M assets    | $2.20          | $3.50          | **$5.70**   |

**Note:** Costs scale linearly with account size. Daily incremental embedding provides 99% cost savings vs. 15-min full re-embedding ($28.80/month for 100k assets).

---

## Performance Targets

### Background Sync Worker

| Metric | Target | Notes |
|--------|--------|-------|
| **Initial sync (100k assets)** | <120s | First-time embedding all headlines |
| **Incremental sync (4% change)** | <20s | Only embed new headlines |
| **Google Ads API query** | <20s | Paginated (10k per page) |
| **Aggregation** | <100ms | In-memory grouping |
| **Embedding (5k headlines)** | <60s | Batched (100 per request) |
| **Pinecone upsert (5k vectors)** | <20s | Batched (100 per request) |

### RAG Query Pipeline

| Metric | Target | Notes |
|--------|--------|-------|
| **Total query latency** | <5s | End-to-end user request |
| **Target embedding** | <500ms | Single headline (cached if repeated) |
| **Pinecone query** | <200ms | Vector search with filter |
| **Aggregated metrics lookup** | <50ms | Redis cache hit |
| **Filtering & sorting** | <100ms | In-memory operations |

---

## Ranking Algorithm

### Weighted Composite Scoring

**Implemented in Story 1.9** to solve the "same suggestion for different inputs" problem.

#### Problem

With a low similarity threshold (50%), different input headlines were receiving the same suggestions because:
1. Sorting only by ROAS ignored semantic relevance
2. Broad similarity matches caused all queries to see the same "highest ROAS" headline

#### Solution: Dual-Threshold Strategy

```typescript
// Step 1: Filter by similarity (ensures relevance)
const relevant = candidates.filter(c => c.similarity >= 70);

// Step 2: Calculate weighted composite score
const score = (normalizedROAS × 0.6) + (similarity × 0.4);

// Step 3: Sort by weighted score, return top N
return relevant.sort(by score).slice(0, limit);
```

#### Configuration

- **Similarity Threshold:** 70% minimum (configurable via `MIN_VECTOR_SIMILARITY`)
- **ROAS Weight:** 60% (configurable via `ROAS_WEIGHT`)
- **Similarity Weight:** 40% (configurable via `SIMILARITY_WEIGHT`)

#### Normalization

- **ROAS:** Min-max normalization to 0-1 scale within result set
- **Similarity:** Already 0-100, divided by 100 to get 0-1 scale

#### Example

Given two candidates:

**Candidate A:**
- ROAS: 2.50
- Similarity: 85%
- Normalized ROAS: 0.71
- Composite Score: (0.71 × 0.6) + (0.85 × 0.4) = **0.77**

**Candidate B:**
- ROAS: 2.80
- Similarity: 55% ← Filtered out (below 70% threshold)

**Result:** Candidate A selected despite lower ROAS due to strong semantic match.

#### Benefits

- ✅ Different inputs → different suggestions (70% similarity filter)
- ✅ Balances performance and relevance (weighted scoring)
- ✅ Prioritizes high ROAS while rewarding similarity
- ✅ Configurable weights for different business needs

#### Trade-offs

- **Stricter threshold (70%)** may return fewer results for some queries
- **Lower ROAS candidates** may win if significantly more relevant
- **Weights are global** - not per-account (future enhancement)

[Source: Story 1.9, backend/src/services/rag.service.ts]

---

## Future Optimizations

### 1. Smart Re-Embedding Based on Metric Deltas

**Problem:** Metadata changes (clicks, CTR) don't require re-embedding, but significant changes might affect relevance.

**Solution:** Re-embed headlines when metrics change significantly:

```typescript
const REMBEDDING_THRESHOLD = 0.50; // 50% change

const changedHeadlines = aggregated.filter(a => {
  const existing = existingTexts.get(a.assetText);
  if (!existing) return false;

  // Calculate metric delta
  const clicksDelta = Math.abs(a.clicks - existing.metadata.clicks) / existing.metadata.clicks;

  // Re-embed if clicks changed by 50%+
  return clicksDelta > REMBEDDING_THRESHOLD;
});
```

**Benefit:** Ensures embeddings reflect current performance while minimizing cost.

---

### 2. Embedding Cache with TTL

**Problem:** Target headline embedding is repeated for every RAG query (same headline).

**Solution:** Cache embeddings in Redis with TTL:

```typescript
// Check cache first
const cacheKey = `embedding:${assetText}`;
const cached = await cacheGet<number[]>(cacheKey);
if (cached) {
  return { embedding: cached, latency_ms: 0 };
}

// Generate and cache
const embedding = await generateEmbedding(assetText);
await cacheSet(cacheKey, embedding, 3600); // 1 hour TTL
```

**Benefit:** Reduces OpenAI API calls for repeated queries (e.g., testing same asset).

---

### 3. Multi-Region Pinecone Replication

**Problem:** Global users experience high latency querying single-region Pinecone.

**Solution:** Use Pinecone Global Datastore (multi-region replication):
- Primary region: us-east-1
- Replica regions: eu-west-1, ap-southeast-1
- Sub-second replication latency

**Benefit:** <100ms query latency worldwide.

**Cost:** 3x storage cost (3 regions)

---

### 4. Vector Compression

**Problem:** 1536-dimension vectors are large (6 KB each).

**Solution:** Use Pinecone's sparse-dense hybrid search or dimensionality reduction:
- Reduce to 512 dims with PCA
- Maintain 95%+ similarity accuracy
- 3x storage reduction

**Benefit:** Lower Pinecone costs, faster queries.

**Trade-off:** Slight accuracy loss (1-3% lower relevance scores).

---

### 5. Batch Sync Scheduling

**Problem:** All accounts sync at same time (every 15 minutes on the hour).

**Solution:** Stagger sync times per account:

```typescript
const accounts = [
  { customerId: '5533110357', syncOffset: 0 },   // :00, :15, :30, :45
  { customerId: '9876543210', syncOffset: 5 },   // :05, :20, :35, :50
  { customerId: '1112223333', syncOffset: 10 },  // :10, :25, :40, :55
];
```

**Benefit:** Smooth load distribution, avoid API rate limits.

---

### 6. Incremental Deletion Handling

**Problem:** Headlines removed from Google Ads remain in Pinecone.

**Solution:** Track and delete stale vectors:

```typescript
// Get all current headline texts
const currentTexts = new Set(aggregated.map(a => a.assetText));

// Find vectors that no longer exist
const staleVectors = existingVectors.filter(
  v => !currentTexts.has(v.metadata.assetText)
);

// Delete stale vectors
if (staleVectors.length > 0) {
  await deleteVectors(namespace, staleVectors.map(v => v.id));
}
```

**Benefit:** Accurate vector count, reduced storage costs.

---

## References

### Related Documentation

- **Story 1.9:** Optimize Pinecone with Unique Headline Vectors
- **Story 5.0:** Set Up Redis Cache Infrastructure
- **Story 5.0.2:** Build Background Sync Worker
- **Epic 5:** Build Replace Losers Logic + Redis Caching

### External Resources

- **Pinecone Documentation:** https://docs.pinecone.io/
- **OpenAI Embeddings API:** https://platform.openai.com/docs/guides/embeddings
- **Google Ads API:** https://developers.google.com/google-ads/api/docs/start
- **Node.js Cron:** https://www.npmjs.com/package/node-cron

### Code References

- `backend/src/services/rag.service.ts` - RAG query pipeline
- `backend/src/services/pinecone.service.ts` - Pinecone client wrapper
- `backend/src/services/embedding.service.ts` - OpenAI embedding generation
- `backend/src/workers/sync-google-ads.ts` - Background sync worker (to be created)
- `backend/src/utils/aggregate-assets.ts` - Asset aggregation by unique headline

---

**END OF DOCUMENT**

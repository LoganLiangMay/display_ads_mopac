# Copy Refresher - Complete System Architecture & Data Flow

## 1. SYSTEM OVERVIEW

**Copy Refresher** is an AI-powered headline optimization tool for Google Ads Account Managers. It identifies underperforming headlines and suggests replacements using:
- Performance analytics (impressions, clicks, CTR, ROAS, conversions, etc.)
- Semantic search via Pinecone vector database
- LLM-powered suggestions (OpenAI GPT-4o-mini)
- Advanced RAG (Retrieval-Augmented Generation) pipeline

---

## 2. ARCHITECTURE LAYERS

### 2.1 Frontend Layer (React/TypeScript/Vite)
**Location:** `/frontend/src`

**Key Components:**
- **Balance Sheet Table** - Display filtered, sorted assets with rich metrics
- **Asset Selection Page** - Multi-select headlines for bulk operations
- **Top Performers Panel** - Shows high-performing headlines
- **AI Variants Page** - Generate alternative headlines for selected assets
- **Date Range Picker** - Story 8.1 enhancement with presets (last 7/30 days, custom range)

**State Management:**
- AppContext with useReducer pattern
- Manages: assets, filters, suggestions, selected metrics, date ranges, variants

**API Client Layer:**
- `src/api/client.ts` - HTTP client with fetch wrapper
- Error handling with `handleFetchError` utility
- Support for timeouts on long-running requests (e.g., variant generation)

**Key Types:**
```typescript
Asset {
  id, assetText, assetTextId, assetType,
  impressions, clicks, ctr, conversions, cvr, cpc, cpa,
  costPerConversion, revenuePerConversion, revenue, cost, roas,
  pinPosition, campaign, adGroup, adId
}

AggregatedAsset {
  assetTextId, assetText, assetType,
  impressions, clicks, ctr, conversions, cvr, cpc, cpa,
  revenuePerConversion, cost, revenue, roas,
  adsAffected, adIds, campaign, adGroup
}
```

---

### 2.2 Backend Layer (Express.js/Node.js)
**Location:** `/backend/src`

#### 2.2.1 API Endpoints

**Assets Management:**
- `GET /api/assets` - Fetch assets with filtering, sorting, pagination (Story 2.2)
  - Query params: page, limit, sortBy, sortDirection
  - Date range support: start, end (Story 8.1)
  - Filters: assetText, campaign, adGroup, impressions, clicks, CTR, ROAS, etc.
  - Conditionally fetches from Google Ads via Dispatcher when `USE_REAL_GOOGLE_ADS_DATA=true`

- `DELETE /api/assets` - Delete selected headlines (MVP: mock deletion)
  - Body: `{ assetIds: number[] }`

**Suggestions (Story 9.1 - RAG Pipeline):**
- `POST /api/suggestions` - Generate replacement suggestions for multiple assets
  - Body: `{ assetIds: number[], optimizationMetric: OptimizationMetric }`
  - Calls RAG pipeline for each asset in parallel
  - Returns ranked candidates with relevance scores and aggregated metrics

**Variants (Story 6 - AI Generation):**
- `POST /api/variants` - Generate 5 alternative headlines
  - Legacy single-asset endpoint via OpenAI
- `POST /api/generate-variants` - Generate 3 variants per selected asset
  - Body: `{ assetIds: number[], count: 3 }`
  - Returns: `{ assetId: Variant[] }`

**Ad Context:**
- `GET /api/ads/:adId` - Get all assets in a specific ad (for de-duplication)
  - Returns: `{ adId, assetIds, campaign, adGroup }`

**Google Ads Integration (Story 2.2):**
- `GET /google-ads/assets` - Fetch real asset data from Google Ads account
  - Query params: startDate, endDate (optional)
  - Uses Google Ads API via Dispatcher service

**Embedding Sync (Story 5.3):**
- `POST /api/sync/embeddings` - Trigger manual embedding sync
  - Response: 202 Accepted (non-blocking)
- `GET /api/sync/status` - Get current sync status
  - Returns: status, lastSync, nextSync, progress, errors

**Health Check:**
- `GET /api/health` - Redis connection health + cache metadata
  - Returns: mode (redis|in-memory), status, cache metadata

---

#### 2.2.2 Core Services

**Assets Service** (`services/assets.service.ts`)
- **Inputs:** JSON file (assets.json) OR Dispatcher (Google Ads API)
- **Outputs:** Asset[], count, cache metadata
- **Responsibilities:**
  - Load assets from disk on startup
  - Cache assets in Redis (24h TTL default)
  - Support date-range-aware caching (Story 5.3)
  - Fallback between real data (Dispatcher) and mock data

**Suggestions Service** (`services/suggestions.service.ts`)
- **Inputs:** Assets, optimization metric, ad context
- **Outputs:** AggregatedAsset[] (deduplicated suggestions)
- **Responsibilities:**
  - Generate aggregated assets (group by assetTextId, sum metrics)
  - Filter by metric thresholds (minimum 100 clicks for sample size)
  - Sort by optimization metric (higher=better for CTR/ROAS/Conversions, lower=better for CPC/CPA/Cost)
  - De-duplicate against ad context (prevent suggesting assets already in the ad)
  - Support filter-first pattern (filter thresholds BEFORE sorting)

**RAG Service** (`services/rag.service.ts`) - Epic 11
- **Inputs:** Target ad ID, asset text, optimization metric
- **Outputs:** AggregatedAsset[] (ranked by relevance + performance)
- **Flow:**
  1. Build metadata filter (clicks >= 100 for baseline quality)
  2. Generate embedding for target asset text
  3. Query Pinecone with vector similarity search (top 50)
  4. Parallel LLM re-ranking of top candidates
  5. Combine scores: 40% vector similarity + 60% LLM relevance
  6. Return top-ranked results
- **Graceful Degradation:** Falls back to Phase 1 parallel scoring if Pinecone unavailable

**Embedding Service** (`services/embedding.service.ts`)
- **Inputs:** Text (headline/asset)
- **Outputs:** Embedding vector (1536 dimensions), latency
- **Responsibilities:**
  - Generate embeddings via OpenAI text-embedding-3-small
  - In-memory cache for embeddings
  - Retry logic with exponential backoff (3 attempts, 1s/2s delays)
  - Model: `openai/text-embedding-3-small` (OpenRouter)

**Pinecone Service** (`services/pinecone.service.ts`)
- **Inputs:** Vectors with metadata, queries with filters
- **Outputs:** Ranked search results with metadata
- **Responsibilities:**
  - Initialize Pinecone client (lazy loading from AWS Secrets Manager)
  - Upsert vectors with asset metadata
  - Query with metadata filtering (e.g., clicks >= 100)
  - Handle vector ID generation and management

**Dispatcher Service** (`services/dispatcher.service.ts`)
- **Inputs:** GAQL query, date range parameters
- **Outputs:** Asset[] with performance metrics
- **Responsibilities:**
  - Communicate with PubGateway Dispatcher API
  - Fetch asset performance from Google Ads (ad_group_ad_asset_view)
  - Transform Google Ads response to Asset format
  - Support pagination
  - **API Documentation:** http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com/api-docs/

**Cache Service** (`services/cache.service.ts`)
- **Inputs:** Keys, values, TTL
- **Outputs:** Cached data OR in-memory fallback
- **Modes:**
  - Redis (primary): REDIS_URL environment variable
  - In-Memory (fallback): Automatic fallback if Redis unavailable
- **TTL:** 24 hours default (86400 seconds, matches Google Ads daily refresh)
- **Keys:**
  - `assets:raw` - Raw assets from mock/Dispatcher
  - `assets:aggregated` - Computed aggregated assets
  - `assets:metadata` - Cache metadata
  - Date-range keys: `{customerId}:{startDate}:{endDate}:raw|aggregated`

**Google Ads Service** (`services/google-ads.service.ts`)
- **Inputs:** Customer ID, date range
- **Outputs:** Asset[] with performance metrics
- **Note:** Alternative to Dispatcher, uses Google Ads API directly

**OpenAI Service** (`services/openai.service.ts`)
- **Inputs:** Headline text, context, count
- **Outputs:** Suggested replacement, variants
- **Models:**
  - GPT-4o-mini for suggestions and variants
  - text-embedding-3-small for embeddings
- **Provider:** OpenRouter (supports retries, rate limiting)

**Variants Service** (`services/variants.service.ts`)
- **Inputs:** Asset IDs, variant count (fixed at 3)
- **Outputs:** Variant[] (with id, text, type, characterCount)
- **Variant Types:** same-length, emotional, benefit-focused (+ future: question, urgency)
- **Concurrency:** Configurable limit (default 10)

**Ads Service** (`services/ads.service.ts`)
- **Inputs:** Ad ID
- **Outputs:** AdContext (assetIds list, campaign, adGroup)
- **Responsibilities:** Load ad-contexts.json, provide ad assets for de-duplication

**Batch Scoring Service** (`services/batch-scoring.service.ts`)
- **Inputs:** Asset candidates, target asset text
- **Outputs:** Scored and ranked candidates
- **Responsibilities:** Parallel semantic relevance scoring fallback

---

#### 2.2.3 Data Files

**Mock Data:**
- `/backend/src/data/assets.json` - ~1000 sample assets with realistic metrics
- `/backend/src/data/ad-contexts.json` - Ad structure (which assets in which ads)
- `/backend/src/data/aggregated-assets.json` - Pre-computed aggregations (optional)
- `/backend/src/data/headlines.json` - Legacy (disabled)

**Data Schema:**
```json
{
  "id": 1000000000,
  "assetText": "Your Next Dive Watch Awaits",
  "assetTextId": 1000000,
  "assetType": "Headline",
  "impressions": 7274,
  "clicks": 120,
  "ctr": 1.65,
  "conversions": 2,
  "cvr": 1.67,
  "cpc": 4.09,
  "cpa": 245.4,
  "costPerConversion": 245.4,
  "revenuePerConversion": 134.97,
  "revenue": 269.94,
  "cost": 490.8,
  "roas": 0.55,
  "pinPosition": null,
  "campaign": "End of Season Watch Sale",
  "adGroup": "Category Keywords",
  "adId": 100000
}
```

---

#### 2.2.4 Workers & Utilities

**Embedding Sync Worker** (`workers/embedding-sync.ts`) - Story 5.3
- **Trigger:** Cron schedule (e.g., `0 2 * * *` = 2 AM daily)
- **Responsibility:** Periodically sync Pinecone index with latest assets
- **Non-blocking:** Runs async in background
- **Config:** `SYNC_INTERVAL`, `SYNC_ON_STARTUP`

**Utilities:**
- `filters.ts` - Apply metric range filters to assets
- `sorting.ts` - Sort by field with direction (asc/desc)
- `pagination.ts` - Paginate results
- `parsing.ts` - Safe numeric parsing
- `aggregate-assets.ts` - Group and sum metrics across ads
- `deduplicate.ts` - Remove assets already in target ad
- `generate-ad-contexts.ts` - Build ad structure from raw assets

**Configuration** (`config.ts`)
```typescript
openai: { apiKey, model, temperature, maxTokens }
suggestions: { minSampleSize: 100, candidateLimit: 100, filterFirstEnabled }
variants: { concurrencyLimit: 10, count: 3 }
dispatcher: { baseUrl, customerId, useRealData }
redis: { url, ttl: 86400 }
sync: { interval: "0 2 * * *", onStartup: boolean }
```

---

## 3. DATA FLOWS

### 3.1 Asset Loading & Caching Flow

```
Server Startup
  ↓
CacheService.initialize() → Redis or In-Memory
  ↓
loadAssets() → Read assets.json
  ↓
Store in Redis cache (24h TTL)
  ↓
clearAggregatedCache() → Ensure fresh suggestions
  ↓
Server Ready
```

### 3.2 Asset Retrieval Flow (GET /api/assets)

```
Frontend Request
  ↓
GET /api/assets?page=1&limit=50&sortBy=ctr&start=2025-11-04&end=2025-11-11
  ↓
Parse & Validate Params
  ↓
Check if USE_REAL_GOOGLE_ADS_DATA
  ├─ YES → Dispatcher.fetchAssetPerformance(startDate, endDate)
  │         ↓
  │         Cache result with date-range key
  │         ↓
  │         Return to frontend
  │
  └─ NO → getAssets() from Redis cache
          ↓
          Return from mock data

Apply Filters (campaign, impressions, CTR, etc.)
  ↓
Apply Sorting (ctr desc, impressions asc, etc.)
  ↓
Apply Pagination (page, limit)
  ↓
Return to Frontend
```

### 3.3 Suggestion Generation Flow (POST /api/suggestions) - Story 9.1

```
Frontend Request
  ↓
POST /api/suggestions
Body: { assetIds: [123, 456], optimizationMetric: "ROAS" }
  ↓
For Each Asset ID (in Parallel):
  ├─ getAssets() → Find asset by ID
  ├─ getRelevantCandidates() → RAG Pipeline
  │   ├─ Generate embedding for asset text
  │   ├─ Query Pinecone with vector similarity
  │   ├─ Filter by baseline quality (clicks >= 100)
  │   ├─ LLM re-rank candidates
  │   └─ Return top candidates
  ├─ getAdContext(adId) → Get assets already in this ad
  ├─ Filter candidates (remove duplicates)
  ├─ Look up aggregated metrics for suggestion
  └─ Return: { assetId, suggestion, metrics, relevanceScore }
  ↓
Return Array of Suggestions
  ↓
Frontend: Display suggestions with metrics table
```

### 3.4 RAG Pipeline Flow (getRelevantCandidates)

```
Input: targetAdId, targetAssetText, metric, limit
  ↓
Step 0: Compute aggregated assets
  (Group by assetTextId, sum metrics across all ads)
  ↓
Step 1: Build metadata filter
  (clicks >= 100 for baseline quality)
  ↓
Step 2: Generate embedding for target asset text
  (OpenAI text-embedding-3-small)
  ↓
Step 3: Query Pinecone
  Pinecone.query(embedding, { filter, topK: 50 })
  ↓
Step 4: Parallel LLM re-rank (Phase 2)
  Rank top 10-20 by relevance to target asset
  ↓
Step 5: Combine scores
  finalScore = 0.4 * vectorSimilarity + 0.6 * llmRelevance
  ↓
Step 6: Return top N results
  (Already filtered to not duplicate existing ad assets)
```

### 3.5 Variant Generation Flow (POST /api/generate-variants)

```
Frontend Request
  ↓
POST /api/generate-variants
Body: { assetIds: [123, 456], count: 3 }
  ↓
For Each Asset ID (with Concurrency Control):
  ├─ Get asset text from ID
  ├─ Call OpenAI API 3 times (one per variant type):
  │   ├─ "same-length" variant
  │   ├─ "emotional" variant
  │   └─ "benefit-focused" variant
  └─ Return Variant[] with metadata
  ↓
Aggregate all variants
  ↓
Return: { assetId: Variant[], assetId2: Variant[], ... }
  ↓
Frontend: Flatten and display in VariantTable
```

### 3.6 Embedding Sync Worker Flow (Story 5.3)

```
Server Startup (30s delay)
  ↓
Schedule Cron Job (e.g., "0 2 * * *" = 2 AM daily)
  ↓
At scheduled time:
  ├─ getAssets() → Load all assets
  ├─ For each asset:
  │   ├─ Generate embedding
  │   ├─ Prepare metadata
  │   └─ Upsert to Pinecone
  ├─ Update Redis sync status (lastSync, nextSync)
  └─ Log completion
  ↓
Next sync at 2 AM tomorrow
```

---

## 4. INPUT/OUTPUT SPECIFICATIONS

### 4.1 Inputs

**Frontend Inputs:**
1. **Assets API Call**
   - Query params: page, limit, sortBy, sortDirection
   - Filters: campaign, adGroup, assetText, impressions, clicks, CTR, ROAS, etc.
   - Date range: start, end (YYYY-MM-DD format)

2. **Suggestion Request**
   - assetIds: number[] (IDs of headlines to get suggestions for)
   - optimizationMetric: "CTR" | "ROAS" | "Conversions" | etc.

3. **Variant Generation**
   - assetIds: number[] (IDs of headlines to create variants for)
   - count: 3 (fixed)

4. **Ad Variation**
   - campaigns: string[] | "all"
   - findText, replaceWith: string
   - targetFields: "headlines"
   - matchCase, matchWholeWords: boolean
   - variationName, startDate, endDate: string
   - experimentSplit: number (10-90%)

5. **Asset Deletion**
   - assetIds: number[]

**External Inputs:**
1. **Google Ads API** (via Dispatcher)
   - GAQL query for ad_group_ad_asset_view
   - Date range filters (optional)
   - Returns: Ad group, ad, asset, performance metrics

2. **OpenAI API**
   - Text content for embedding
   - Headline for variant generation
   - Ad context for suggestion relevance scoring

3. **Pinecone Vector Database**
   - Indexed vectors with metadata
   - Query vectors for similarity search
   - Metadata filters for quality thresholds

---

### 4.2 Outputs

**Assets Response:**
```json
{
  "data": [
    {
      "id": 1000000000,
      "assetText": "Your Next Dive Watch Awaits",
      "assetTextId": 1000000,
      "assetType": "Headline",
      "impressions": 7274,
      "clicks": 120,
      "ctr": 1.65,
      ... // All metrics
    }
  ],
  "total": 500,
  "page": 1,
  "limit": 50,
  "pages": 10
}
```

**Suggestions Response:**
```json
[
  {
    "assetId": "123",
    "suggestion": "Limited Time Luxury Watch Deals",
    "metrics": {
      "impressions": 12400,
      "clicks": 520,
      "ctr": 4.19,
      "conversions": 11,
      "cvr": 2.12,
      "cost": 905.28,
      "revenue": 2058.43,
      "roas": 2.27,
      "adsAffected": 5
    },
    "relevanceScore": 87,
    "reasoning": "Selected via RAG pipeline (Pinecone vector similarity)"
  }
]
```

**Variants Response:**
```json
{
  "123": [
    {
      "id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
      "originalAssetId": 123,
      "variantText": "Affordable Swiss Luxury Timepieces",
      "variantType": "benefit-focused",
      "characterCount": 34,
      "createdAt": "2025-11-11T10:30:00Z"
    }
  ]
}
```

**Ad Context Response:**
```json
{
  "adId": "100404",
  "assetIds": [1000000, 1000001, 1000002],
  "campaign": "End of Season Watch Sale",
  "adGroup": "Category Keywords"
}
```

**Health/Status Response:**
```json
{
  "status": "ok",
  "mode": "redis",
  "cache": {
    "lastRefreshed": 1731307200000,
    "totalAssets": 1000,
    "totalUniqueHeadlines": 500,
    "nextRefresh": 1731393600000
  }
}
```

---

## 5. KEY INTEGRATION POINTS

### 5.1 Google Ads Integration

**Method:** Dispatcher API (PubGateway)
**Endpoint:** http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com/api/v2
**Query:** GAQL (Google Ads Query Language)
**Data:** ad_group_ad_asset_view with performance metrics
**Frequency:** On-demand via API call OR daily cron sync (Story 5.3)
**Fallback:** Mock data (assets.json) when real data unavailable

### 5.2 OpenAI Integration

**API Provider:** OpenRouter
**Models:**
- `openai/gpt-4o-mini` - Suggestions, variants, relevance scoring
- `openai/text-embedding-3-small` - Vector embeddings (1536 dims)
**Rate Limiting:** Handled by OpenRouter retry logic
**Cost Optimization:** 
  - Embedding cache (in-memory)
  - Batch processing with concurrency limits
  - Temperature: 0 (deterministic)

### 5.3 Pinecone Integration

**Service:** Vector similarity search + metadata filtering
**Index:** Stores asset embeddings with performance metadata
**Metadata Filter:** clicks >= 100 (baseline quality)
**Query:** Cosine similarity on 1536-dimensional vectors
**Sync:** Background cron job (Story 5.3) - daily at 2 AM
**Credentials:** AWS Secrets Manager (`/sam/dev/pinecone/api-key`)

### 5.4 Redis Integration

**Role:** Distributed cache for assets and aggregated metrics
**TTL:** 24 hours (86400 seconds)
**Keys:**
  - `assets:raw` - Raw assets
  - `assets:aggregated` - Computed aggregations
  - `assets:metadata` - Cache statistics
  - Date-range keys for multi-account support
**Fallback:** In-memory cache if Redis unavailable
**Connection:** Optional REDIS_URL env var

---

## 6. KEY WORKFLOWS

### Workflow 1: Identify & Replace Low Performer
```
1. User navigates to Balance Sheet
2. Frontend: GET /api/assets (with filters/date range)
3. Display assets sorted by selected metric
4. User selects low-performing headlines
5. User selects optimization metric (e.g., "ROAS")
6. User clicks "Get Suggestions"
7. Frontend: POST /api/suggestions
8. Backend:
   - For each selected asset:
     a. Query RAG pipeline (Pinecone + LLM)
     b. Filter for de-duplication
     c. Look up aggregated metrics
9. Display suggestions with metrics comparison
10. User approves suggestion
11. Frontend: [Future] Push to Google Ads (currently mock)
```

### Workflow 2: Generate Variants for High Performer
```
1. User identifies high-performing headline
2. User clicks "Generate Variants"
3. Frontend: POST /api/generate-variants
4. Backend:
   - Concurrently generate 3 variants:
     a. Same-length variant
     b. Emotional variant
     c. Benefit-focused variant
5. Display variants in VariantTable
6. User selects variants to test
7. User exports to CSV or approves for A/B test
```

### Workflow 3: Date Range Filtering (Story 8.1)
```
1. User selects date range (e.g., last 30 days)
2. DateRangePicker component formats: YYYY-MM-DD
3. Frontend: GET /api/assets?start=2025-10-12&end=2025-11-11
4. Backend:
   - Check Redis cache key: `{customerId}:2025-10-12:2025-11-11:raw`
   - Cache HIT → Return cached assets
   - Cache MISS → Fetch from Dispatcher, cache result
5. Frontend displays filtered assets for selected period
```

---

## 7. PERFORMANCE CHARACTERISTICS

| Metric | Target | Current | Notes |
|--------|--------|---------|-------|
| GET /api/assets latency | <2s | Depends on data source | With filtering/pagination |
| POST /api/suggestions latency | <5s | Variable | Per asset; parallel processing |
| POST /api/generate-variants latency | <10s | 2-3s per variant | With 10 concurrent limit |
| Asset loading (startup) | <100ms | ~50-100ms | Depends on mock data size |
| Embedding generation | <500ms | 200-800ms | Includes cache + API retry |
| Pinecone query | <1s | 200-500ms | Top 50 candidates |
| RAG pipeline (full) | <5s | 1-3s | All steps combined |

---

## 8. SYSTEM COMPONENTS SUMMARY

### Data Models (Shared)
- **Asset** - Single headline in single ad with full metrics
- **AggregatedAsset** - Unique headline text aggregated across all ads
- **AdContext** - Ads and their contained assets (for de-duplication)
- **Variant** - Generated alternative headline with metadata
- **OptimizationMetric** - 11 possible metrics for ranking

### Services (15 Core)
1. **Assets** - Load/cache/retrieve asset data
2. **Suggestions** - Generate aggregated suggestions
3. **RAG** - Retrieval-Augmented Generation pipeline
4. **Embedding** - OpenAI text embeddings
5. **Pinecone** - Vector similarity search
6. **Dispatcher** - Google Ads API integration
7. **Google Ads** - Alternative Google Ads integration
8. **OpenAI** - LLM and embedding models
9. **Variants** - Generate alternative headlines
10. **Ads** - Ad context and structure
11. **Batch Scoring** - Parallel semantic scoring
12. **Cache** - Redis/in-memory cache
13. **Semantic** - Relevance scoring
14. **Secrets** - AWS Secrets Manager integration
15. **Embedding Sync** - Background sync worker

### Frontend Components
- BalanceSheetTable - Main data display
- AssetSelectionPage - Multi-select interface
- DateRangePicker - Date filtering (Story 8.1)
- VariantTable - Display generated variants
- FilterChip - Filter UI components
- SuggestionRow - Individual suggestion display

---

## 9. CONFIGURATION & ENVIRONMENT VARIABLES

```bash
# OpenAI / OpenRouter
OPENAI_API_KEY=sk-...
OPENAI_MODEL=openai/gpt-4o-mini
OPENAI_TEMP=0
OPENAI_MAX_TOKENS=150

# Google Ads / Dispatcher
DISPATCHER_BASE_URL=http://pubgateway-dispatcher-alb-...
GOOGLE_ADS_CUSTOMER_ID=1234567890
USE_REAL_GOOGLE_ADS_DATA=false (default: use mock data)

# Suggestions
MIN_SAMPLE_SIZE=100
CANDIDATE_LIMIT=100
FILTER_FIRST_ENABLED=true

# Variants
VARIANT_CONCURRENCY=10

# Cache (Redis)
REDIS_URL=redis://localhost:6379 (optional, falls back to in-memory)
REDIS_TTL=86400 (24 hours)

# Embedding Sync Worker (Story 5.3)
SYNC_INTERVAL=0 2 * * * (cron: 2 AM daily)
SYNC_ON_STARTUP=false

# Pinecone
PINECONE_INDEX_NAME=assets
# API Key stored in AWS Secrets Manager (/sam/dev/pinecone/api-key)

# Server
PORT=3001
```

---

## 10. DEPLOYMENT NOTES

- **Frontend:** Vite React app (SPA) - compiles to static dist/
- **Backend:** Express.js Node.js - uses ES modules (import/export)
- **Database:** Redis (optional) + Pinecone (vector DB)
- **External APIs:** Google Ads (via Dispatcher), OpenAI (via OpenRouter)
- **Cloud:** Designed for AWS Lambda deployment (Story 5.3 sync worker)
- **Monorepo:** Shared `/types` for consistency between frontend/backend


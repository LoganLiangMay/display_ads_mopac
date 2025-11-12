# Copy Refresher - Inputs & Outputs Quick Reference

## System Architecture at a Glance

```
┌─────────────────────────────────────────────────────────────┐
│                     COPY REFRESHER SYSTEM                   │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         FRONTEND (React/TypeScript)                  │  │
│  │  • Balance Sheet Table                               │  │
│  │  • Asset Selection & Filtering                       │  │
│  │  • Date Range Picker (Story 8.1)                     │  │
│  │  • Variant Generation & Display                      │  │
│  │  • Suggestions View                                  │  │
│  └──────────────────┬───────────────────────────────────┘  │
│                     │                                        │
│                  HTTP/REST                                  │
│                     │                                        │
│  ┌──────────────────▼───────────────────────────────────┐  │
│  │         BACKEND API (Express.js/Node.js)             │  │
│  │                                                       │  │
│  │  ┌─────────────────────────────────────────────┐    │  │
│  │  │ ROUTES & CONTROLLERS                        │    │  │
│  │  │ • GET /api/assets                           │    │  │
│  │  │ • POST /api/suggestions                     │    │  │
│  │  │ • POST /api/generate-variants               │    │  │
│  │  │ • GET /api/ads/:adId                        │    │  │
│  │  │ • DELETE /api/assets                        │    │  │
│  │  │ • GET /api/health                           │    │  │
│  │  │ • POST/GET /api/sync/*                      │    │  │
│  │  └─────────────────────────────────────────────┘    │  │
│  │                     │                                 │  │
│  │  ┌──────────────────▼──────────────────────────┐    │  │
│  │  │ CORE SERVICES LAYER                         │    │  │
│  │  │ • Assets Service                            │    │  │
│  │  │ • Suggestions Service                       │    │  │
│  │  │ • RAG Service (Pinecone + LLM)             │    │  │
│  │  │ • Embedding Service (OpenAI)                │    │  │
│  │  │ • Variants Service                          │    │  │
│  │  │ • Dispatcher Service (Google Ads)           │    │  │
│  │  │ • Cache Service (Redis/Memory)              │    │  │
│  │  │ • Pinecone Service (Vector Search)          │    │  │
│  │  │ + 7 more supporting services               │    │  │
│  │  └─────────────────────────────────────────────┘    │  │
│  └───────┬──────────────┬──────────────┬────────────────┘  │
│          │              │              │                    │
└──────────┼──────────────┼──────────────┼────────────────────┘
           │              │              │
      ┌────▼──┐       ┌───▼────┐   ┌────▼─────┐
      │ Cache │       │ Pinecone│   │ Google   │
      │ Redis │       │ Vector  │   │ Ads API  │
      │       │       │ DB      │   │ Dispatcher
      └───────┘       └─────────┘   └──────────┘
```

---

## 1. EXTERNAL INPUTS TO THE SYSTEM

### A. User-Provided Inputs (Frontend)

| Input | Format | Example | Used By |
|-------|--------|---------|---------|
| **Asset Selection** | number[] | [1000000000, 1000000001] | Suggestions, Variants, Deletion |
| **Metric Selection** | enum | "ROAS", "CTR", "Conversions" | Suggestions ranking |
| **Date Range** | YYYY-MM-DD | start=2025-10-12, end=2025-11-11 | Assets filtering, Dispatcher queries |
| **Filters** | Query params | impressionsMin=100, ctrMax=5.0 | Assets Service |
| **Pagination** | Query params | page=1, limit=50 | Assets Service |
| **Sorting** | Query params | sortBy=ctr, sortDirection=desc | Assets Service |
| **Variant Count** | number | 3 (fixed) | Variants Service |
| **Ad Variation Config** | JSON object | campaigns, findText, replaceWith | Ad Variation endpoint |

### B. External API Inputs

| Source | Data | Format | Frequency |
|--------|------|--------|-----------|
| **Google Ads** | Asset performance metrics | GAQL query results | On-demand or daily sync |
| **OpenAI** | Text embeddings | 1536-dim vector | On-demand (cached) |
| **OpenAI** | Generated variants | JSON objects | On-demand |
| **Pinecone** | Vector search results | Ranked candidates | On-demand |
| **Redis** | Cached assets | Asset[] JSON | Startup & sync intervals |

### C. Data Files (Mock/Test)

| File | Purpose | Records | Content |
|------|---------|---------|---------|
| `/backend/src/data/assets.json` | Mock asset data | ~1000 | Asset[], full metrics |
| `/backend/src/data/ad-contexts.json` | Mock ad structure | ~100 ads | Ads and their assets |
| `/backend/src/data/aggregated-assets.json` | Pre-aggregated metrics | ~500 | Unique headlines |

---

## 2. SYSTEM OUTPUTS

### A. API Response Outputs

#### GET /api/assets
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
  ],
  "total": 1000,
  "page": 1,
  "limit": 50,
  "pages": 20
}
```

#### POST /api/suggestions
```json
[
  {
    "assetId": "1000000000",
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
    "reasoning": "Selected via RAG pipeline (Pinecone vector similarity)",
    "combinedScore": 87
  },
  {
    "assetId": "1000000001",
    "suggestion": "Exclusive Designer Watch Collection",
    "metrics": { /* ... */ },
    "relevanceScore": 82,
    "reasoning": "Selected via RAG pipeline (Pinecone vector similarity)"
  }
]
```

#### POST /api/generate-variants
```json
{
  "1000000000": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "originalAssetId": 1000000000,
      "variantText": "Affordable Swiss Luxury Timepieces",
      "variantType": "benefit-focused",
      "characterCount": 34,
      "createdAt": "2025-11-11T10:30:00Z"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440002",
      "originalAssetId": 1000000000,
      "variantText": "Don't Miss Out on Designer Watches",
      "variantType": "emotional",
      "characterCount": 34,
      "createdAt": "2025-11-11T10:30:05Z"
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440003",
      "originalAssetId": 1000000000,
      "variantText": "Your Next Dive Watch Awaits Today",
      "variantType": "same-length",
      "characterCount": 34,
      "createdAt": "2025-11-11T10:30:10Z"
    }
  ],
  "1000000001": [/* ... */]
}
```

#### GET /api/ads/:adId
```json
{
  "adId": "100404",
  "assetIds": [1000000, 1000001, 1000002],
  "campaign": "End of Season Watch Sale",
  "adGroup": "Category Keywords"
}
```

#### GET /api/health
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

#### POST /api/sync/embeddings
```json
{
  "message": "Embedding sync started",
  "status": "in-progress"
}
```

#### GET /api/sync/status
```json
{
  "status": "completed",
  "lastSync": 1731307200000,
  "nextSync": 1731393600000,
  "progress": 100,
  "errors": []
}
```

---

### B. Frontend State Outputs

**AppContext State Structure:**
```typescript
{
  // Assets Data
  assets: Asset[],
  aggregatedAssets: Record<number, AggregatedAsset>,

  // Suggestions
  suggestions: Record<number, SuggestionData>,
  loadingSuggestions: Record<number, boolean>,

  // Variants
  generatedVariants: Variant[],
  selectedVariants: string[],
  loadingVariants: boolean,

  // Filters & Selection
  activeFilters: Filter[],
  selectedAssetIds: number[],
  selectedMetric: OptimizationMetric | null,

  // Date Range
  dateRange: {
    preset: DateRangePreset,
    startDate: Date,
    endDate: Date
  },

  // UI State
  isLoading: boolean,
  isConfirmationModalOpen: boolean
}
```

---

## 3. DATA FLOW DIAGRAMS

### Flow 1: Asset Retrieval & Filtering

```
User: Click "Balance Sheet"
       │
       ▼
Frontend: GET /api/assets?page=1&limit=50&sortBy=ctr&start=2025-10-12&end=2025-11-11&campaign=End%20of%20Season
       │
       ▼
Backend Route: /api/assets
       │
       ├─► Cache Check: REDIS.get('1234567890:2025-10-12:2025-11-11:raw')
       │       │
       │       ├─ HIT: Return cached assets
       │       │
       │       └─ MISS: Check USE_REAL_GOOGLE_ADS_DATA
       │              │
       │              ├─ TRUE: Dispatcher.fetchAssetPerformance(start, end)
       │              │        └─► Cache result with 24h TTL
       │              │
       │              └─ FALSE: REDIS.get('assets:raw')
       │                        └─► Fallback to mock data
       │
       ├─► Filter: campaign == "End of Season"
       ├─► Sort: ctr DESC
       ├─► Paginate: offset=0, limit=50
       │
       ▼
Response: { data: Asset[], total, page, limit, pages }
       │
       ▼
Frontend: UPDATE AppContext.assets
       │
       ▼
Render: BalanceSheetTable with 50 rows
```

### Flow 2: Suggestion Generation (RAG Pipeline)

```
User: Select 3 assets, choose metric "ROAS", click "Get Suggestions"
       │
       ▼
Frontend: POST /api/suggestions
          { assetIds: [1000000000, 1000000001, 1000000002], 
            optimizationMetric: "ROAS" }
       │
       ▼
Backend: For each assetId (in parallel):
       │
       ├─► Step 1: getAssets() → Find asset by ID
       │           assetText = "Your Next Dive Watch Awaits"
       │
       ├─► Step 2: getRelevantCandidates(adId, assetText, metric)
       │           │
       │           ├─ 2a: generateEmbedding(assetText)
       │           │      → OpenAI API → 1536-dim vector
       │           │      → Cache hit/miss
       │           │
       │           ├─ 2b: Pinecone.query(embedding, {clicks >= 100}, topK=50)
       │           │      → Vector similarity search (cosine)
       │           │      → Return top 50 candidates
       │           │
       │           ├─ 2c: Parallel LLM re-rank (Phase 2)
       │           │      → OpenAI: Score relevance to target asset
       │           │      → For top 10-20 candidates
       │           │
       │           ├─ 2d: Combine scores
       │           │      finalScore = 0.4 * vectorSim + 0.6 * llmScore
       │           │
       │           └─ Return: Top candidates ranked by finalScore
       │
       ├─► Step 3: getAdContext(adId)
       │           → Check what assets already in this ad
       │
       ├─► Step 4: Filter duplicates
       │           → Remove candidates that exist in adContext
       │
       ├─► Step 5: Look up aggregated metrics
       │           generateAggregatedAssets()
       │           → Group by assetTextId, sum across all ads
       │           → Find matching aggregated asset for suggestion
       │
       └─► Return: {
             assetId: "1000000000",
             suggestion: "Limited Time Luxury Watch Deals",
             metrics: { impressions: 12400, clicks: 520, ... },
             relevanceScore: 87
           }
       │
       ▼
Response: [{assetId, suggestion, metrics, relevanceScore}, ...]
       │
       ▼
Frontend: UPDATE AppContext.suggestions
       │
       ▼
Render: SuggestionRow components with metrics comparison table
```

### Flow 3: Variant Generation

```
User: Select 2 high-performing assets, click "Generate Variants"
       │
       ▼
Frontend: POST /api/generate-variants
          { assetIds: [1000000001, 1000000002], count: 3 }
       │
       ▼
Backend: Variants Service
       │
       For each asset (with concurrency limit 10):
       │
       ├─► Get asset text: "Last Chance for Designer Deals"
       │
       ├─► Call OpenAI 3 times in sequence:
       │   ├─ Prompt 1: "Generate same-length variant"
       │   │   ▼ OpenAI → "Final Chance for Premium Watches"
       │   │
       │   ├─ Prompt 2: "Generate emotional variant with urgency"
       │   │   ▼ OpenAI → "Don't Miss Out on Designer Watches"
       │   │
       │   └─ Prompt 3: "Generate benefit-focused variant"
       │       ▼ OpenAI → "Premium Designer Watches Now Available"
       │
       ├─► Package variants with metadata:
       │   {
       │     id: UUID,
       │     originalAssetId: 1000000001,
       │     variantText: "...",
       │     variantType: "emotional|benefit-focused|same-length",
       │     characterCount: 30,
       │     createdAt: ISO timestamp
       │   }
       │
       └─► Repeat for asset 1000000002
       │
       ▼
Response: {
  "1000000001": [Variant, Variant, Variant],
  "1000000002": [Variant, Variant, Variant]
}
       │
       ▼
Frontend: 
  1. Flatten variants array
  2. UPDATE AppContext.generatedVariants
  3. Render: VariantTable with 6 rows
  4. User can: select, compare, export to CSV
```

### Flow 4: Embedding Sync (Background Worker - Story 5.3)

```
Server Startup (or Manual Trigger):
       │
       ▼
Schedule Cron Job (Config: SYNC_INTERVAL = "0 2 * * *")
       │
       At 2:00 AM UTC every day:
       │
       ├─► syncAllAccounts()
       │   │
       │   ├─ Step 1: Get all assets
       │   │          getAssets() → Load from cache
       │   │
       │   ├─ Step 2: For each asset (batched):
       │   │          │
       │   │          ├─ generateEmbedding(assetText)
       │   │          │  → OpenAI API (text-embedding-3-small)
       │   │          │  → 1536-dim vector
       │   │          │
       │   │          └─ Prepare metadata: {
       │   │               id, assetText, assetTextId, adId,
       │   │               impressions, clicks, ctr, roas, cpa, ...
       │   │             }
       │   │
       │   ├─ Step 3: Upsert to Pinecone
       │   │          Pinecone.upsert([
       │   │            { id, values: embedding, metadata }
       │   │          ])
       │   │
       │   ├─ Step 4: Update Redis sync status
       │   │          REDIS.set('sync:status', {
       │   │            status: 'completed',
       │   │            lastSync: now,
       │   │            nextSync: now + interval,
       │   │            progress: 100,
       │   │            errors: []
       │   │          })
       │   │
       │   └─ Step 5: Log completion
       │              console.log('✓ Embedded 1000 assets in 45s')
       │
       ▼
Next sync scheduled for tomorrow at 2:00 AM
```

---

## 4. INTEGRATION MATRIX

| System | Input Type | Method | Output Type | Frequency |
|--------|-----------|--------|-------------|-----------|
| **Google Ads (Dispatcher)** | GAQL query + date range | HTTP REST | Asset[] + metrics | On-demand |
| **OpenAI** | Text for embedding | HTTP REST | 1536-dim vector | On-demand (cached) |
| **OpenAI** | Headline + prompt | HTTP REST | Generated text | On-demand |
| **Pinecone** | Embedding vector + filter | gRPC/HTTP | Ranked candidates | On-demand |
| **Redis** | Key + value + TTL | Client library | Data or nil | Startup + on-demand |
| **AWS Secrets Manager** | Secret path | AWS SDK | Secret value | Startup (lazy) |

---

## 5. ERROR HANDLING & FALLBACKS

| Failure Scenario | Fallback Behavior |
|------------------|-------------------|
| Redis unavailable | Switch to in-memory cache |
| Dispatcher API down | Return mock data from assets.json |
| OpenAI rate limit | Retry with exponential backoff (3x) |
| Pinecone unavailable | Fall back to Phase 1 parallel scoring |
| Embedding cache miss | Generate new embedding, cache result |
| Google Ads auth error | Return helpful error message + fallback |
| Missing date range params | Use mock data, ignore date filters |

---

## 6. KEY CONFIGURATION PARAMETERS

```env
# Performance Thresholds
MIN_SAMPLE_SIZE=100              # Minimum clicks for statistical validity
CANDIDATE_LIMIT=100              # Max candidates before AI scoring

# Cache
REDIS_TTL=86400                  # 24 hours (Google Ads daily refresh)

# Processing
VARIANT_CONCURRENCY=10           # Max parallel variant generations
FILTER_FIRST_ENABLED=true        # Filter before sorting (performance)

# Sync
SYNC_INTERVAL="0 2 * * *"        # Cron: 2 AM daily
SYNC_ON_STARTUP=false            # Run initial sync after startup

# Data Source
USE_REAL_GOOGLE_ADS_DATA=false   # true = Dispatcher, false = mock assets.json

# Model Configuration
OPENAI_TEMP=0                    # Deterministic outputs
OPENAI_MAX_TOKENS=150            # Max length for suggestions
```


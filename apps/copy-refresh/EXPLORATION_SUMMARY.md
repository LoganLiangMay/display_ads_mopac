# Copy Refresher - Codebase Exploration Summary

**Exploration Date:** November 11, 2025
**Project:** Copy Refresher - AI-Powered Headline Optimization for Google Ads
**Status:** Branch 8.1 - Enhanced Date Range Picker

---

## Executive Summary

Copy Refresher is a sophisticated full-stack web application that helps Google Ads Account Managers optimize their ad copy by:

1. **Identifying underperforming headlines** using performance metrics (impressions, clicks, CTR, ROAS)
2. **Suggesting high-quality replacements** via a RAG (Retrieval-Augmented Generation) pipeline combining Pinecone vector search + LLM scoring
3. **Generating creative variants** of top-performing headlines using OpenAI
4. **Syncing embeddings daily** to keep semantic search index up-to-date

The system integrates with **Google Ads** (real data via Dispatcher), **OpenAI** (embeddings + variants), **Pinecone** (vector search), and **Redis** (distributed cache).

---

## Key Findings

### Architecture Style
- **Frontend:** Modern React/TypeScript/Vite SPA
- **Backend:** Express.js microservices with 15+ specialized services
- **Data:** Mock data (assets.json) + real Google Ads integration (Dispatcher API)
- **External Services:** OpenAI (embeddings, text generation), Pinecone (vector DB), Redis (cache)
- **Deployment:** AWS-ready (Lambda workers, Secrets Manager, RDS support)

### Core Workflows

**1. Asset Retrieval & Filtering**
- Frontend requests assets with filters (campaign, metric ranges, date range)
- Backend checks Redis cache (24h TTL)
- Cache miss: Fetches from Dispatcher (Google Ads API) or mock data
- Applies filtering, sorting, pagination
- Returns paginated Asset[] with all performance metrics

**2. Suggestion Generation (RAG Pipeline)**
- User selects 1+ underperforming headlines + optimization metric (CTR/ROAS/etc)
- Backend generates embedding for each headline using OpenAI
- Pinecone vector search finds semantically similar headlines (top 50)
- LLM re-ranks candidates by relevance to target asset
- Combines: 40% vector similarity + 60% LLM relevance score
- De-duplicates against assets already in the ad
- Returns ranked suggestions with aggregated metrics across all ads

**3. Variant Generation**
- User selects high-performing headlines
- Backend generates 3 variants per headline using OpenAI:
  - Same-length variant (matching character count)
  - Emotional variant (urgency, FOMO)
  - Benefit-focused variant (value proposition)
- Returns variants with metadata (type, character count, creation timestamp)
- Frontend displays in table, allows export to CSV

**4. Embedding Sync (Background Worker)**
- Cron job runs daily at 2 AM (configurable)
- Loads all assets from cache
- Generates embeddings for each asset
- Upserts vectors + metadata to Pinecone index
- Updates sync status in Redis

### Data Models

**Asset** (Single headline in single ad)
```
id, assetText, assetTextId, assetType,
impressions, clicks, ctr, conversions, cvr, cpc, cpa,
costPerConversion, revenuePerConversion, revenue, cost, roas,
pinPosition, campaign, adGroup, adId
```

**AggregatedAsset** (Unique headline across all ads)
```
assetTextId, assetText, assetType,
impressions, clicks, ctr, conversions, cvr, cpc, cpa,
revenuePerConversion, cost, revenue, roas,
adsAffected, adIds[], campaign, adGroup
```

Key difference: Aggregated metrics prevent "cherry-picking" by showing true cross-ad performance.

---

## System Inputs

| Source | Type | Example | Frequency |
|--------|------|---------|-----------|
| **User Selection** | UI input | Select 3 headlines, choose "ROAS" metric | On-demand |
| **Date Range** | Query params | start=2025-10-12, end=2025-11-11 | Per request |
| **Filters** | Query params | campaign="...", ctrMin=1.5, ctrMax=5.0 | Per request |
| **Google Ads API** | HTTP REST | GAQL query → Asset performance | On-demand or daily |
| **OpenAI** | HTTP REST | Text → embedding (1536-dim vector) | On-demand (cached) |
| **Pinecone** | Vector DB | Query vector + metadata filter | On-demand |
| **Mock Data** | JSON files | assets.json, ad-contexts.json | Startup |
| **Redis** | Cache | Cached assets, aggregated metrics | Startup + sync |

---

## System Outputs

| Endpoint | Response | Size | Latency |
|----------|----------|------|---------|
| `GET /api/assets` | Asset[], pagination | 50-2000 records | <2s |
| `POST /api/suggestions` | { assetId, suggestion, metrics, relevanceScore }[] | 1-N records | <5s |
| `POST /api/generate-variants` | { assetId: Variant[] } | 3 variants per asset | <10s |
| `GET /api/ads/:adId` | AdContext | 1 record | <2s |
| `POST /api/sync/embeddings` | 202 Accepted | Non-blocking | <1s |
| `GET /api/sync/status` | Sync status + progress | 1 record | <1s |

---

## Integration Points

### 1. Google Ads (Dispatcher API)
- **Endpoint:** http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com/api/v2
- **Query Language:** GAQL
- **Data Source:** ad_group_ad_asset_view
- **Usage:** Fetch asset performance when `USE_REAL_GOOGLE_ADS_DATA=true`
- **Fallback:** Mock assets.json when unavailable

### 2. OpenAI (via OpenRouter)
- **Models:** 
  - `openai/gpt-4o-mini` (suggestions, variants, re-ranking)
  - `openai/text-embedding-3-small` (embeddings)
- **Usage:** 
  - Generate embeddings for semantic search
  - Generate variant headlines
  - Re-rank RAG candidates by relevance
- **Caching:** In-memory embedding cache
- **Rate Limiting:** Exponential backoff (3 attempts, 1s/2s delays)

### 3. Pinecone Vector Database
- **Purpose:** Semantic similarity search for headlines
- **Vector Dimensions:** 1536 (from text-embedding-3-small)
- **Metadata Filter:** clicks >= 100 (baseline quality threshold)
- **Query:** Cosine similarity search (top 50 candidates)
- **Sync:** Background cron job daily at 2 AM
- **Credentials:** AWS Secrets Manager (`/sam/dev/pinecone/api-key`)

### 4. Redis Cache
- **Role:** Distributed cache for assets, aggregations, sync status
- **Keys:**
  - `assets:raw` - Raw assets
  - `assets:aggregated` - Computed aggregations
  - `{customerId}:{startDate}:{endDate}:raw` - Date-range cached assets
  - `sync:status` - Embedding sync status
- **TTL:** 24 hours (86400 seconds, matches Google Ads daily refresh)
- **Fallback:** In-memory cache if Redis unavailable

### 5. AWS Services
- **Secrets Manager:** Pinecone API key, Google Ads credentials
- **Lambda:** Future deployment for embedding sync worker
- **CloudWatch:** Logging for cron jobs

---

## Technical Highlights

### Performance Optimizations
1. **Filter-First Pattern** - Filter by thresholds before sorting (skip expensive sorts)
2. **Parallel Processing** - Suggestions/variants generate in parallel (Promise.all)
3. **Embedding Cache** - In-memory cache prevents re-computing same embeddings
4. **Redis Caching** - 24h TTL for assets + aggregations
5. **Date-Range Caching** - Separate cache keys per date range to avoid false cache hits
6. **Concurrency Limiting** - Variants generation limited to 10 concurrent requests

### RAG Pipeline (Epic 11)
- **Phase 1:** Metadata filtering (clicks >= 100)
- **Phase 2:** Vector similarity search (top 50 via Pinecone)
- **Phase 3:** LLM re-ranking (parallel scoring of top 10-20)
- **Phase 4:** Score combination (40% vector + 60% LLM)
- **Graceful Degradation:** Falls back to Phase 1 if Pinecone unavailable

### Anti-Cherry-Picking Strategy
- **Problem:** Ad managers could select headlines that perform well in ONE ad but poorly overall
- **Solution:** AggregatedAsset type groups headlines by text, aggregates metrics across ALL ads
- **Example:** "Free Shipping" appears in 12 ads → CTR = (total clicks / total impressions) across all 12

### Date Range Support (Story 8.1)
- DateRangePicker component with presets (last 7/30 days, custom range)
- Format: YYYY-MM-DD (ISO 8601)
- Backend caching: Separate cache key per date range
- Dispatcher integration: Passes date filters to Google Ads API

---

## Key Services & Responsibilities

| Service | Inputs | Outputs | Key Features |
|---------|--------|---------|--------------|
| **Assets** | JSON file / Dispatcher | Asset[] | Load, cache, date-range support |
| **Suggestions** | Assets, metric, ad context | AggregatedAsset[] | Aggregate, filter, deduplicate |
| **RAG** | Text, metric, ad ID | AggregatedAsset[] | Vector search + LLM re-rank |
| **Embedding** | Text | 1536-dim vector | OpenAI API, in-memory cache, retry logic |
| **Pinecone** | Vectors + metadata | Ranked candidates | Vector search, metadata filtering |
| **Dispatcher** | GAQL query, date range | Asset[] | Google Ads API integration |
| **Variants** | Asset IDs, count | Variant[] | 3 types, concurrent generation |
| **Cache** | Keys, values, TTL | Cached data / null | Redis + in-memory fallback |
| **Ads** | Ad ID | AdContext | Load from JSON, de-duplication |

---

## Configuration & Environment

```bash
# Core API Keys
OPENAI_API_KEY=sk-...                    # OpenRouter token
GOOGLE_ADS_CUSTOMER_ID=1234567890       # Google Ads account

# Data Source
USE_REAL_GOOGLE_ADS_DATA=false          # true=Dispatcher, false=mock assets.json
DISPATCHER_BASE_URL=http://...          # Dispatcher API endpoint

# Suggestions & Ranking
MIN_SAMPLE_SIZE=100                     # Min clicks for statistical validity
CANDIDATE_LIMIT=100                     # Max candidates before AI scoring
FILTER_FIRST_ENABLED=true               # Filter before sorting

# Cache & Sync
REDIS_URL=redis://localhost:6379        # Optional (falls back to in-memory)
REDIS_TTL=86400                         # 24 hours
SYNC_INTERVAL="0 2 * * *"               # Cron: 2 AM daily
SYNC_ON_STARTUP=false                   # Run initial sync after startup

# Processing
VARIANT_CONCURRENCY=10                  # Max parallel variant generations
OPENAI_TEMP=0                           # Deterministic outputs
OPENAI_MAX_TOKENS=150                   # Max suggestion length
```

---

## Frontend Technologies

- **Framework:** React 18+ with TypeScript
- **Styling:** Tailwind CSS
- **Build Tool:** Vite
- **UI Library:** shadcn/ui (Radix UI primitives)
- **State Management:** Context API + useReducer
- **Date Handling:** dateCalculations utility + Calendar component (Story 8.1)
- **Routing:** AppRouter component
- **API Client:** Fetch API with error handling

---

## Backend Technologies

- **Framework:** Express.js
- **Language:** TypeScript (ES modules)
- **API Style:** REST with JSON
- **Server Framework:** Node.js
- **External APIs:** OpenAI (OpenRouter), Pinecone, Google Ads (Dispatcher)
- **Cache:** Redis (optional) + in-memory fallback
- **Workers:** Node-cron for scheduled tasks
- **Error Handling:** Custom middleware with detailed logging

---

## Code Organization

```
/backend/src/
├── server.ts                 # Express app setup
├── config.ts                 # Centralized configuration
├── routes/
│   └── api.ts               # All 10+ API endpoints
├── services/                # 15 core services
│   ├── assets.service.ts
│   ├── suggestions.service.ts
│   ├── rag.service.ts
│   ├── embedding.service.ts
│   ├── pinecone.service.ts
│   ├── dispatcher.service.ts
│   ├── cache.service.ts
│   ├── variants.service.ts
│   └── ... (7 more)
├── utils/                   # Filtering, sorting, parsing
├── workers/
│   └── embedding-sync.ts   # Background cron job
└── data/                    # Mock data files

/frontend/src/
├── components/              # React components
│   ├── balance-sheet/       # Asset table & selection
│   ├── variants/            # Variant generation UI
│   ├── approval/            # Modals & confirmations
│   ├── shared/              # DateRangePicker, LoadingSpinner
│   └── ui/                  # shadcn/ui components
├── contexts/
│   └── AppContext.tsx       # Global state management
├── api/
│   └── client.ts            # HTTP client functions
├── types/
│   └── index.ts             # TypeScript interfaces
├── utils/                   # Formatting, filtering, date calculations
└── hooks/                   # Custom React hooks

/types/
└── models.ts                # Shared Asset, AggregatedAsset types
```

---

## Deployment Readiness

### Current State
- Fully functional for demo/MVP purposes
- Mock data included (no external Google Ads connection required)
- Optional Redis (falls back to in-memory)
- Optional Pinecone (falls back to parallel scoring)

### Production-Ready Features
- Configuration via environment variables
- Error handling with graceful fallbacks
- Caching strategy (24h TTL matching Google Ads refresh)
- Background sync worker (non-blocking)
- Logging for debugging
- Type safety (TypeScript everywhere)

### Areas for Future Enhancement
- Unit/integration tests (currently "YOLO mode" - manual testing only)
- Real Google Ads deployment (currently demo mode)
- Webhook support for Google Ads push-back
- Multi-account support
- Advanced audit logging
- API rate limiting
- Monitoring/alerting

---

## Three Generated Documents

This exploration generated three comprehensive reference documents:

1. **SYSTEM_ARCHITECTURE.md** (10 KB)
   - Complete system overview
   - All 15+ services documented
   - All 10+ API endpoints documented
   - Detailed data flows with diagrams
   - Configuration reference
   - Deployment notes

2. **INPUTS_OUTPUTS_SUMMARY.md** (12 KB)
   - System architecture diagram (ASCII)
   - External inputs table
   - API response examples (JSON)
   - Flow diagrams (ASCII, 4 key workflows)
   - Integration matrix
   - Error handling & fallbacks
   - Configuration parameters

3. **EXPLORATION_SUMMARY.md** (This file, 8 KB)
   - Executive summary
   - Key findings
   - Core workflows overview
   - Data models summary
   - Technical highlights
   - Service responsibilities
   - Technologies used

---

## Conclusion

Copy Refresher is a well-architected system combining:
- **Modern Frontend** - React with TypeScript, clean component architecture
- **Scalable Backend** - Microservices pattern with 15+ specialized services
- **Intelligent Suggestions** - RAG pipeline combining vector search + LLM scoring
- **Smart Caching** - Multi-layer (Redis, in-memory, date-range aware)
- **Production Integration** - Google Ads, OpenAI, Pinecone, AWS services

The codebase demonstrates professional engineering practices: clear separation of concerns, comprehensive configuration, graceful error handling, and extensive logging. The RAG pipeline is particularly sophisticated, combining three ranking strategies (vector similarity, LLM scoring, aggregated metrics) for high-quality suggestions.

**Ready for:** MVP demos, backend API consumption by other frontends, or integration with real Google Ads accounts.


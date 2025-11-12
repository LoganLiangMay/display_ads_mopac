# Phase Architecture

## Phase 1: Code Quality & Bug Fixes

**Epic 1** - Fix critical bugs, remove technical debt, clean up codebase

### Current Architecture (Phase 1 Start):
```
React Frontend → Express Backend
  (localhost)      (localhost)
                      ↓
                 Mock Data (assets.json)
                      ↓
                 OpenAI API (direct)
                 Pinecone API

Issues:
- Critical suggestion mapping bug (different suggestions per asset)
- Global mutable state (variant ID counter)
- Cache invalidation broken
- Hardcoded metric thresholds
- Unused components from v4 migration
```

### Target Architecture (Phase 1 End):
```
React Frontend → Express Backend
  (localhost)      (localhost)
                      ↓
                 Mock Data (cleaned)
                      ↓
                 OpenAI API (direct)
                 Pinecone API (unique vectors)

Improvements:
✅ Suggestion mapping fixed (same suggestions for all assets)
✅ UUID-based variant IDs (no global state)
✅ Cache invalidation working
✅ Centralized configuration (config.ts)
✅ Unused components removed
✅ Coding standards documented
```

**Key Changes:**
- Fix suggestion mapping bug (api.ts:296-356)
- Remove global state (variantIdCounter)
- Add cache invalidation logic
- Create centralized config.ts
- Optimize Pinecone (unique vectors only)
- Remove 7 unused components

**Success Criteria:**
- All 9 stories in Epic 1 complete
- Regression tests pass
- Zero critical bugs

---

## Phase 2: Google Ads Integration

**Flexible Execution:**
- **MVP Path**: Epic 2 (use in-memory cache) → Epic 5 later (optional upgrade)
- **Production Path**: Epic 5 (Redis first) → Epic 2 (use Redis from day 1)

### Target Architecture (Phase 2 End):
```
React Frontend → Express Backend → Dispatcher → Google Ads API
  (localhost)      (localhost)        (HTTPS)
                      ↓
               ElastiCache Redis
               (24-hour TTL)
                      ↓
          Background Sync Worker
          (daily at 2am, incremental embedding)
                      ↓
               Pinecone (per-account namespaces)
                      ↓
               OpenAI API (embeddings)
```

**Key Components:**

1. **ElastiCache Redis** (Epic 5):
   - Cache raw assets (100k, ~20MB per account)
   - Cache aggregated assets (5k unique headlines, ~2MB per account)
   - 24-hour TTL (matches Google Ads daily refresh)
   - Graceful fallback to in-memory if unavailable

2. **Background Sync Worker** (Epic 5):
   - Runs daily at 2am (configurable cron)
   - Fetches 100k assets from Google Ads API via Dispatcher
   - Aggregates by unique headline (100k → 5k unique)
   - Incremental embedding (only new headlines)
   - Updates Pinecone with per-account namespaces
   - Updates Redis cache with 24-hour TTL

3. **Dispatcher Service** (Epic 2):
   - Handles all Google Ads API operations
   - Read operations: Fetch assets with filters/sorting/pagination
   - Write operations: Apply changes (assets, labels, experiments)
   - Batch job management for write operations

**Data Flow:**
```
1. Background Worker (daily 2am):
   Dispatcher → Google Ads API → 100k assets
   ↓
   Aggregate → 5k unique headlines
   ↓
   Check Pinecone → Embed only new headlines (4% change rate)
   ↓
   Update Pinecone namespace (customer_123456)
   ↓
   Update Redis cache (raw + aggregated, 24-hour TTL)

2. User Request (Balance Sheet):
   Frontend → Backend → Redis cache
   ↓
   Return raw assets (100k)
   ↓
   Frontend displays paginated table (50 rows)

3. User Request (Suggestions):
   Frontend → Backend → Pinecone query (namespace)
   ↓
   Filter/sort using Redis aggregated cache
   ↓
   Return top 5 suggestions
```

**Success Criteria:**
- Epic 5 complete (Redis + background sync)
- Epic 2 complete (Dispatcher integration)
- Real Google Ads data displayed
- Background sync handles 100k assets in <2 minutes
- Server starts in <1 second (non-blocking)

---

## Phase 3: AI Quality & Production Readiness

**Epic 3** - Optimize AI, add testing, migrate to OpenRouter

### Target Architecture (Phase 3 End):
```
React Frontend (with tests) → Express Backend (with tests) → Dispatcher
  (localhost)                   (localhost)                     ↓
                                     ↓                    Google Ads API
                               OpenRouter Gateway
                                     ↓
                               OpenAI Models
                               - text-embedding-3-small
                               - gpt-4o-mini

Test Coverage:
- Frontend: Vitest + React Testing Library (>50% coverage)
- Backend: Jest + ts-jest (>50% coverage)
- Tests for critical paths: suggestions, variants, filters

AI Improvements:
✅ Consolidated through OpenRouter (unified gateway)
✅ Optimized prompts (30-50% shorter)
✅ Structured output (100% JSON success rate)
✅ Rate limiting (no API errors)
✅ Character limit pre-enforcement
```

**Key Changes:**

1. **Test Framework** (Story 3.5 - FIRST):
   - Vitest for frontend (React Testing Library)
   - Jest for backend (ts-jest)
   - >50% coverage target
   - Tests for Story 1.1 technical debt

2. **OpenRouter Migration** (Story 3.7 - SECOND):
   - Migrate from OpenAI direct to OpenRouter
   - Unified API gateway for all AI calls
   - Same models (gpt-4o-mini, text-embedding-3-small)
   - Centralized usage tracking

3. **AI Optimizations** (Stories 3.1-3.4):
   - Optimize prompts (30-50% cost reduction)
   - Character limit pre-enforcement
   - Structured JSON output
   - Rate limiting with Bottleneck

**Success Criteria:**
- All 7 stories in Epic 3 complete
- Test framework established (>50% coverage)
- All AI calls via OpenRouter
- Prompts reduced by 30-50%
- Cost reduced by 20-30%

---

## Phase 4: Lambda Deployment

**Epic 4** - Deploy as AWS Lambda functions for ASH Express integration

### Target Architecture (Phase 4 End):
```
ASH API Gateway (Auth/Routing)
  ↓
ASH Express Server (Orchestrator - external team)
  ↓ HTTPS POST (JWT token forwarded)
Lambda Function URLs (Our service boundary):
  ├─ copy-refresh-fetch-assets        (GET /assets)
  ├─ copy-refresh-suggestions         (POST /suggestions)
  ├─ copy-refresh-variants            (POST /variants)
  ├─ copy-refresh-apply-changes       (POST /apply-changes)
  ├─ copy-refresh-labels              (POST /labels)
  └─ copy-refresh-experiments         (POST /experiments)
  ↓
External Services:
  ├─ Dispatcher API (Google Ads read/write)
  ├─ Pinecone (RAG vector search)
  ├─ OpenRouter (AI embeddings/completions)
  └─ ElastiCache Redis (caching)
```

**Lambda Architecture:**
- **6 Lambda functions** (one per endpoint, no internal routing)
- **Function URLs** for direct HTTPS access (no API Gateway)
- **IAM-based authentication** OR public with JWT validation
- **CloudWatch** logging and monitoring
- **Secrets Manager** for API keys

**Key Benefits:**
- Independent scaling per function
- Fault isolation (one Lambda failure doesn't affect others)
- Cost-effective (~$0.51/month for 30k requests)
- ASH Express calls directly via HTTP POST
- Simplifies deployment (no API Gateway complexity)

**Success Criteria:**
- All 5 stories in Epic 4 complete
- All 6 Lambda functions deployed
- ASH Express integration working
- Performance targets met (<2s fetch, <5s suggestions)
- Costs within budget (<$50/month)

---

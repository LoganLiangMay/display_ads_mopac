# ASH Integration Summary

**Date:** 2025-11-10
**Author:** Winston (Architect)
**Audience:** Systems Engineering Team
**Status:** Draft

---

## Overview

This document describes the integration plan for Copy Refresh (our standalone application) into the ASH (Active Search Hub) ecosystem. Copy Refresh is a Google Ads asset optimization tool that uses RAG (Retrieval-Augmented Generation) to suggest high-performing headline replacements based on semantic similarity and performance data.

**Integration Scope:**
- Frontend components → ASH ReactVT framework
- Backend API endpoints → ASH Express server
- Google Ads data → via Dispatcher service
- Vector search (Pinecone) for RAG pipeline
- AI calls → migrate from OpenAI to OpenRouter

---

## System Architecture Diagram Reference

See `docs/architecture/ash-architecture-wireframe.png` for the complete ASH ecosystem architecture showing all integration points.

---

## 1. Frontend Integration: React Vite → ASH ReactVT

### What We're Porting
**Source:** Copy Refresh standalone React 19 + Vite 7 application
**Target:** ASH ReactVT framework (React Vite-based)
**Approach:** Port existing components as closely as possible to original designs

### Tech Stack (Current Copy Refresh Frontend)
- React 19.1.1
- TypeScript 5.9.3
- Vite 7.1.7
- Tailwind CSS v4.1.16
- shadcn/ui component library
- React Context API for state management

### Components to Port
**Core Features:**
1. **Balance Sheet** - Filterable/sortable data table displaying Google Ads assets with performance metrics
2. **Replacement Panel** - RAG-powered suggestion engine for finding semantic replacements
3. **Variants Generator** - AI-powered headline variant creation (marginal-tweak, emotional, benefit-focused)

**Shared Components:**
- DataTable (shadcn/ui with sorting/filtering/pagination)
- Filter system (campaign, ad group, metric range filters)
- Modal dialogs (confirmation, configuration)
- Metric cards (impressions, clicks, CTR, ROAS, etc.)

### State Management
**Current:** React Context API
**ASH Integration:** TBD - can adapt to ASH's state management pattern (Redux, Zustand, or keep Context)

### Styling
**Current:** Tailwind v4 with `@utility` directives
**ASH Integration:** Should align with ASH's Tailwind configuration (confirm version compatibility)

---

## 2. Backend Integration: Lambda Service Behind ASH Express Server

### What We're Deploying
**Source:** Copy Refresh Express 5.1.0 backend with 10 API endpoints
**Target:** AWS Lambda functions called by ASH Express server
**Approach:** Lambda deployment - ASH Express makes HTTP calls to Lambda Function URLs (no API Gateway needed)

### Lambda Architecture

**Design Decision:** Multiple Lambda functions (no internal routing)

```
ASH API Gateway
  ↓
ASH Express Server
  ↓ HTTP POST (Lambda Function URLs)
Lambda Functions:
  ├─ copy-refresh-fetch-assets        (GET /assets)
  ├─ copy-refresh-suggestions         (POST /suggestions)
  ├─ copy-refresh-variants            (POST /variants, /generate-variants)
  ├─ copy-refresh-apply-changes       (POST /apply-changes) 🆕
  ├─ copy-refresh-labels              (POST /labels) 🆕
  └─ copy-refresh-experiments         (POST /experiments) 🆕
  ↓
External Services (Dispatcher, Pinecone, OpenRouter)
```

**Why Lambda Function URLs (not API Gateway):**
- Simpler setup - built-in HTTPS endpoints
- Lower cost - no API Gateway charges
- Perfect for service-to-service calls
- ASH Express can call directly via HTTP POST

**Why Multiple Lambdas (not one with routing):**
- ASH Express calls endpoints directly (no need for internal routing)
- Independent scaling per function
- Clearer separation of concerns
- Easier debugging and monitoring

### API Endpoints to Deploy as Lambdas

#### READ Operations
| Lambda Function | Endpoint | Purpose | Dependencies |
|-----------------|----------|---------|--------------|
| `copy-refresh-fetch-assets` | `GET /assets` | Fetch Google Ads assets with filtering/sorting/pagination | Dispatcher (Google Ads API) |
| `copy-refresh-ads` | `GET /ads/:adId` | Get ad context (all assets in an ad) for deduplication | Dispatcher |

#### AI/RAG Operations
| Lambda Function | Endpoint | Purpose | Dependencies |
|-----------------|----------|---------|--------------|
| `copy-refresh-suggestions` | `POST /suggestions` | Generate RAG-powered replacement suggestions | Pinecone, OpenRouter |
| `copy-refresh-variants` | `POST /variants`<br>`POST /generate-variants` | Generate AI variants (marginal-tweak, emotional, benefit) | OpenRouter |

#### WRITE Operations (via Dispatcher Batch Jobs) 🆕
| Lambda Function | Endpoint | Purpose | Dependencies |
|-----------------|----------|---------|--------------|
| `copy-refresh-apply-changes` | `POST /apply-changes` | Apply suggestions to assets via Dispatcher batch jobs | Dispatcher |
| `copy-refresh-labels` | `POST /labels` | Label assets via Dispatcher | Dispatcher |
| `copy-refresh-experiments` | `POST /experiments` | Create A/B test experiments via Dispatcher | Dispatcher |

**Legacy/Deprecated (NOT deploying as Lambda):**
- `POST /categorize-ai` - Mock endpoint, not implemented
- `GET /headlines` - Legacy endpoint, deprecated
- `POST /variations` - Mock endpoint, future feature

### Critical Dependencies
**Services to migrate:**
- `dispatcher.service.ts` - Dispatcher API client for Google Ads data
- `rag.service.ts` - Pinecone RAG pipeline (vector search + semantic ranking)
- `pinecone.service.ts` - Pinecone client wrapper
- `embedding.service.ts` - OpenAI embedding generation (→ migrate to OpenRouter)
- `openai.service.ts` - OpenAI completions (→ migrate to OpenRouter)
- `variants.service.ts` - Multi-asset variant generation orchestrator
- `semantic.service.ts` - Semantic similarity scoring (fallback if Pinecone unavailable)
- `batch-scoring.service.ts` - Batch semantic scoring with parallel processing

**Utilities:**
- `filters.ts`, `sorting.ts`, `pagination.ts` - Data processing utilities
- `aggregate-assets.ts` - Aggregates assets by unique headline text (critical for RAG)

### Environment Variables Required
```bash
# OpenAI API (to be migrated to OpenRouter)
OPENAI_API_KEY=sk-...

# Pinecone Vector Database
PINECONE_API_KEY=...
PINECONE_INDEX_NAME=copy-refresh

# Dispatcher Integration
DISPATCHER_BASE_URL=https://dispatcher.ash.example.com
DISPATCHER_CUSTOMER_ID=5533110357  # Hardcoded for MVP (see Auth section)
USE_REAL_DATA=false  # Toggle between mock data and Dispatcher

# RAG Pipeline
USE_RAG_PIPELINE=true
MIN_VECTOR_SIMILARITY=70  # Minimum semantic similarity (0-100)
ROAS_WEIGHT=0.6  # Weight for ROAS in composite scoring (0.0-1.0)
SIMILARITY_WEIGHT=0.4  # Weight for similarity in composite scoring
```

---

## 3. Dispatcher Integration: Google Ads Data (Read + Write)

### Architecture Flow
```
Copy Refresh Lambda → Dispatcher API → Google Ads API
                           ↓
                  Asset Data + Batch Operations
```

### Integration Details
**Service:** `dispatcher.service.ts`
**Methods:**
- `fetchAssetPerformance()` - READ: Fetch asset performance data
- `createBatchJob()` - WRITE: Create batch job for mutations
- `addBatchOperations()` - WRITE: Add operations to batch job
- `runBatchJob()` - WRITE: Execute batch job
- `getBatchJobStatus()` - WRITE: Poll batch job status
- `getBatchJobResults()` - WRITE: Get batch job results

**Call Type:** Direct HTTP POST to Dispatcher endpoints
**Data Operations:**
- **READ:** Asset performance metrics (impressions, clicks, CTR, conversions, ROAS, etc.)
- **WRITE:** Asset mutations (update text, labels), experiment creation (A/B tests)

### Dispatcher API Contract (Example)
**Endpoint:** `POST /api/google-ads/asset-performance`
**Request Body:**
```json
{
  "customerId": "5533110357",
  "dateRange": {
    "startDate": "2025-10-01",
    "endDate": "2025-11-10"
  },
  "fields": [
    "asset_text",
    "asset_text_id",
    "impressions",
    "clicks",
    "conversions",
    "cost",
    "revenue"
  ]
}
```

**Response:**
```json
{
  "assets": [
    {
      "id": 1000000123,
      "assetText": "Durable Dive Watches Await",
      "assetTextId": "1000000123",
      "assetType": "Headline",
      "impressions": 45000,
      "clicks": 1200,
      "ctr": 2.67,
      "conversions": 45,
      "cvr": 3.75,
      "cost": 2400.00,
      "revenue": 6750.00,
      "roas": 2.81,
      "campaign": "Q4 2024 Dive Watches",
      "adGroup": "Luxury Dive Watches",
      "adId": 555001,
      "pinPosition": "Position 1"
    }
  ],
  "count": 100000
}
```

### Error Handling
- **Network failures:** Retry with exponential backoff (3 attempts)
- **Authentication errors:** Log error, return 503 to frontend
- **Rate limits:** Respect Dispatcher rate limits (TBD from systems engineer)

---

## 4. Pinecone Integration: RAG Pipeline for Asset Text

### Purpose
RAG (Retrieval-Augmented Generation) pipeline finds semantically similar high-performing assets as replacement suggestions.

**Example Use Case:**
User selects underperforming headline "Affordable Watches" → RAG finds similar high-ROAS headlines like "Budget-Friendly Timepieces" or "Quality Watches Under $500"

### Architecture Flow
```
1. User selects asset → Backend embeds headline text (OpenAI)
2. Query Pinecone with embedding → Get top 50 semantically similar assets
3. Filter by performance thresholds (clicks >= 100)
4. Rank by composite score: (ROAS × 0.6) + (Similarity × 0.4)
5. Return top 10 suggestions
```

### Pinecone Configuration
**Index:** `copy-refresh` (shared across all customers)
**Namespace:** `customer_{customerId}` (per-account isolation)
**Vector Dimensions:** 1536 (OpenAI `text-embedding-3-small`)
**Storage:** Unique vectors per headline (not per asset instance - Story 1.9 optimization)

**Example Namespace:**
- `customer_5533110357` → 5,000 unique headlines (from 100k assets)
- `customer_9876543210` → 2,500 unique headlines (from 50k assets)

### Vector Metadata Schema
```typescript
{
  assetText: "Durable Dive Watches Await",
  assetTextId: "1000000123",
  clicks: 1200,        // Aggregated across all ads using this headline
  impressions: 45000,
  ctr: 2.67,
  roas: 2.81,
  conversions: 45,
  adsAffected: 12,     // Number of ads using this headline
  lastUpdated: 1699564800000
}
```

### Background Sync Worker
**When:** Daily at 2am (via cron job)
**What:**
1. Fetch assets from Dispatcher
2. Aggregate by unique headline text
3. Check existing vectors in Pinecone namespace
4. Embed ONLY new headlines (incremental sync)
5. Upsert new vectors + update metadata for existing vectors

**Cost:** ~$0.30/month per 100k-asset account (99% savings vs full re-embedding)

### Pinecone Account Strategy
**MVP:** Can start on personal Pinecone account (free tier: 100k vectors)
**Production:** Dedicated ASH Pinecone account recommended (isolate billing/quotas)

**Storage Estimate:**
- 100k-asset account → ~5k unique headlines → ~5k vectors
- Free tier capacity: 100k vectors = ~20 accounts

---

## 5. OpenRouter Migration: Consolidate AI Calls

### Current State
**API:** OpenAI API directly
**Endpoints Used:**
- `text-embedding-3-small` - Generate embeddings for RAG pipeline
- `gpt-4o-mini` - Generate headline suggestions and variants

**Current Service Files:**
- `embedding.service.ts` - OpenAI embeddings
- `openai.service.ts` - GPT completions

### Target State
**API:** OpenRouter (unified API gateway)
**Why:** Centralize all AI calls, reduce vendor lock-in, potentially lower costs

### Migration Tasks
1. **Update API base URL:**
   ```typescript
   // Before
   const openai = new OpenAI({
     apiKey: process.env.OPENAI_API_KEY
   });

   // After
   const openai = new OpenAI({
     apiKey: process.env.OPENROUTER_API_KEY,
     baseURL: 'https://openrouter.ai/api/v1'
   });
   ```

2. **Update model names:**
   - `text-embedding-3-small` → `openai/text-embedding-3-small`
   - `gpt-4o-mini` → `openai/gpt-4o-mini`

3. **Add OpenRouter headers:**
   ```typescript
   headers: {
     'HTTP-Referer': 'https://ash.example.com',
     'X-Title': 'Copy Refresh'
   }
   ```

4. **Update environment variables:**
   ```bash
   # Remove
   OPENAI_API_KEY=sk-...

   # Add
   OPENROUTER_API_KEY=sk-or-v1-...
   ```

### Testing Strategy
- Test embeddings API with sample headlines (verify 1536-dim vectors)
- Test completions API with variants generation (verify structured output)
- Compare costs: OpenAI direct vs OpenRouter (track usage for 1 week)

---

## 6. Authentication Flow

### Current Approach
**MVP:** No authentication - hardcoded customer ID
**Customer ID:** Hardcoded via environment variable `DISPATCHER_CUSTOMER_ID=5533110357`

### ASH Integration Approach
**Flow:**
1. User authenticates via ASH API Gateway (OAuth/JWT)
2. Gateway provides access token with customer ID claim
3. Frontend passes token to Copy Refresh backend endpoints
4. Backend extracts customer ID from token, uses it for:
   - Dispatcher API calls (fetch assets for THIS customer)
   - Pinecone namespace selection (`customer_{customerId}`)

### Implementation
**Headers:**
```http
Authorization: Bearer {jwt_token}
X-Customer-ID: 5533110357  # Extracted from token claims
```

**Backend Middleware:**
```typescript
// Extract customer ID from JWT token (ASH pattern)
const extractCustomerId = (req: Request): string => {
  const token = req.headers.authorization?.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  return decoded.customerId || process.env.DISPATCHER_CUSTOMER_ID; // Fallback to env
};
```

### MVP Bypass
For MVP demo, hardcode customer ID:
```typescript
const customerId = process.env.DISPATCHER_CUSTOMER_ID || '5533110357';
```

---

## 7. Data Flow Summary

### Complete Request Flow (Suggestions Endpoint)
```
1. Frontend: User selects 10 underperforming assets → POST /api/suggestions
   ↓
2. Backend: Extract customer ID from token (or use hardcoded)
   ↓
3. Dispatcher: Fetch ALL assets for customer (100k assets)
   ↓
4. Aggregation: Group by unique headline (100k → 5k unique)
   ↓
5. Pinecone RAG: For EACH selected asset:
   a. Embed target headline (OpenRouter)
   b. Query Pinecone namespace (customer_{customerId})
   c. Filter by similarity >= 70% and clicks >= 100
   d. Rank by composite score: (ROAS × 0.6) + (Similarity × 0.4)
   e. Exclude assets already in THIS ad
   ↓
6. Response: Return top suggestion per asset with metrics
   ↓
7. Frontend: Display suggestions in Replacement Panel
```

**Latency Targets:**
- `/api/assets` (fetch + filter + sort): <2s
- `/api/suggestions` (10 assets): <5s
- `/api/generate-variants` (10 assets, 3 variants each): <10s

---

## 8. Integration Checklist

### Pre-Integration (Systems Engineer)
- [ ] Provide Dispatcher API documentation (endpoint URLs, auth headers, rate limits)
- [ ] Confirm customer ID format (string vs number, length)
- [ ] Provide ASH ReactVT framework guidelines (state management, routing, styling)
- [ ] Confirm ASH Express server namespace for Copy Refresh routes (e.g., `/copy-refresh/*`)
- [ ] Provide JWT token structure (claims, expiry, refresh logic)
- [ ] Confirm Tailwind CSS version compatibility with ASH
- [ ] Decide on Pinecone account strategy (personal vs dedicated ASH account)

### Backend Integration
- [ ] Migrate Express routes to ASH server under `/copy-refresh/*` namespace
- [ ] Add Dispatcher service integration (replace mock data flag)
- [ ] Update auth middleware to extract customer ID from ASH tokens
- [ ] Migrate OpenAI calls to OpenRouter (embeddings + completions)
- [ ] Test Pinecone connectivity from ASH environment
- [ ] Configure CORS for ASH ReactVT origin
- [ ] Add environment variables to ASH deployment config

### Frontend Integration
- [ ] Port React components to ASH ReactVT structure
- [ ] Align with ASH Tailwind configuration (confirm v4 support)
- [ ] Adapt state management to ASH patterns (if different from Context API)
- [ ] Update API client base URL to ASH backend
- [ ] Test frontend with ASH auth token flow
- [ ] Verify shadcn/ui components render correctly in ASH

### Testing
- [ ] End-to-end test: Login → Fetch assets → Generate suggestions → Display results
- [ ] Test with multiple customer IDs (verify namespace isolation)
- [ ] Load test: 100k assets with filtering/sorting (<2s target)
- [ ] RAG pipeline test: 10 assets × 10 suggestions (<5s target)
- [ ] Error handling: Dispatcher down, Pinecone timeout, OpenRouter rate limit

---

## 9. Open Questions for Systems Engineer

### Lambda Deployment Questions 🆕
1. **Lambda Deployment Approach:** Should we use:
   - Lambda Function URLs (recommended - simpler, no API Gateway)
   - API Gateway REST API
   - Direct AWS SDK invoke from ASH Express?

2. **Lambda Function Structure:** Confirm multiple Lambda approach:
   - 6-7 separate Lambda functions (one per major endpoint group)
   - ASH Express calls each Lambda directly via HTTPS

3. **Lambda Environment:** What AWS account/region should Lambdas deploy to?

4. **Lambda IAM Permissions:** What IAM role should Lambdas use to access:
   - Dispatcher API (if auth required)
   - Pinecone
   - OpenRouter
   - CloudWatch logs

5. **Lambda Cold Start:** Expected traffic patterns? (helps size Lambda memory/concurrency)

### Integration Questions
6. **Dispatcher Rate Limits:** What are the rate limits for the asset performance endpoint? (requests/minute, max page size)

7. **Dispatcher Write Operations:** Confirm Dispatcher supports:
   - Asset mutations via batch jobs ✅
   - Label creation/assignment (via batch jobs or separate endpoint?)
   - Experiment creation (A/B tests - available in Dispatcher?)

8. **ASH ReactVT State Management:** Does ASH use Redux, Zustand, or Context API? Should we migrate?

9. **Tailwind v4 Compatibility:** ASH currently uses Tailwind v3 or v4? Any custom config we need to align with?

10. **Pinecone Account:** Should we use dedicated ASH Pinecone account or can we start on personal account?

11. **OpenRouter Billing:** Does ASH have existing OpenRouter account, or should we create new one?

12. **Customer ID Format:** Confirm customer ID format from Google Ads (string like "5533110357" or number?)

13. **Error Monitoring:** Does ASH use Sentry/DataDog? Should we integrate error tracking?

---

## 10. Next Steps

### Phase 1: Epic 2 - Google Ads Integration (In Progress)
- ✅ Story 2.1: Set up Dispatcher Service (DONE)
- [ ] Story 2.2: Fetch Real Asset Data via Dispatcher
- [ ] Story 2.3: Implement Asset Labeling (write operations)
- [ ] Story 2.4: Apply Changes via Dispatcher Batch Jobs
- [ ] Story 2.5: Performance Tracking (Before/After)

**Priority:** Reading/writing to Google Ads directly via Dispatcher

### Phase 2: Epic 3 - AI Quality & Production Readiness
- [ ] Story 3.5: Implement Unit Test Framework (FIRST - safety net)
- [ ] Story 3.1: Optimize Prompt Templates (cost reduction)
- [ ] Story 3.2: Add Character Limit Pre-Enforcement
- [ ] Story 3.3: Implement Structured Output
- [ ] Story 3.4: Add Rate Limiting for External APIs
- [ ] Story 3.6: Add Integration Documentation

**Outcome:** Production-ready service with tests, optimized AI, and rate limiting

### Phase 3: Epic 4 - Lambda Deployment (LAST)
1. **Systems Engineer Review:** Review Lambda architecture and answer open questions
2. **Kickoff Meeting:** Align on Lambda deployment timeline and ownership
3. **Environment Setup:** Provision AWS Lambda environment, IAM roles, environment variables
4. **Lambda Conversion:** Convert Express routes to Lambda handlers
5. **Lambda Deployment:** Deploy 6-7 Lambda functions with Function URLs
6. **ASH Express Integration:** Update ASH Express to call Lambda Function URLs
7. **Integration Testing:** End-to-end testing with ASH → Lambda → Dispatcher → Google Ads
8. **Production Deployment:** Deploy to ASH production environment

**Outcome:** Lambda service fully integrated with ASH Express

---

**Document Owner:** Winston (Architect)
**Last Updated:** 2025-11-10
**Next Review:** After systems engineer feedback

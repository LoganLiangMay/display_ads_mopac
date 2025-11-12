# Marin Integration — Input/Output Overview

## Team / Module: Copy Refresher (AI-Powered Ad Copy Optimization)

**Owner(s):** Matt

---

## What it does:
Copy Refresher is an AI-powered tool that helps marketers refresh underperforming ad copy. It retrieves Google Ads assets (headlines/descriptions), uses RAG (vector search + LLM re-ranking) to suggest high-performing alternatives from historical data, and generates new variants using GPT-4o-mini. The system provides filtering, sorting, bulk operations, and CSV export capabilities.

---

## Inputs:

| What comes in | Who sends it | Example values or events | Dependencies or assumptions |
|---------------|--------------|--------------------------|----------------------------|
| **Google Ads Asset Data** | Google Ads (via Dispatcher API) | GAQL queries for headlines/descriptions, performance metrics (clicks, impressions, CTR), asset metadata (ad group, campaign, customer ID) | Requires valid OAuth credentials, AWS Secrets Manager for API keys, assumes Dispatcher API is accessible at configured endpoint |
| **User Filters & Search** | Frontend UI | Date ranges (7d, 30d, custom), performance filters (CTR min/max, clicks min/max), text search queries, sort preferences (CTR, clicks, impressions) | Assumes valid date formats, numeric ranges for performance metrics |
| **Bulk Action Requests** | Frontend UI | Arrays of asset IDs for export/archive operations | Assumes asset IDs exist in system, frontend validates selection limits |
| **Embedding Generation Requests** | Scheduled jobs (daily sync) | Text content to embed, customer account IDs | Requires OpenAI API key, assumes text-embedding-3-small model (1536 dimensions) |
| **Variant Generation Prompts** | User-triggered actions | Original text, variant type (capitalize, punctuation, abbreviation), brand context | Requires OpenAI API key, assumes GPT-4o-mini model availability |
| **Configuration Data** | Environment variables / AWS Secrets Manager | API keys (OpenAI, Google Ads, Pinecone), database credentials, service endpoints | Assumes AWS credentials for Secrets Manager, .env file for local dev |

---

## Outputs:

| What you send out | Who receives it | Example values or actions triggered | When/how it's sent |
|-------------------|-----------------|-------------------------------------|-------------------|
| **Filtered Asset Lists** | Frontend UI | Paginated arrays of AggregatedAsset objects with performance data (text, CTR, clicks, impressions, customer info, metadata) | Immediate (REST API), includes pagination metadata (total count, page info) |
| **AI-Generated Suggestions** | Frontend UI | Ranked arrays of similar historical assets with semantic scores, LLM relevance explanations, performance comparisons | Async (~1-3s), uses RAG pipeline (Pinecone vector search + GPT-4o-mini re-ranking) |
| **Generated Variants** | Frontend UI | 3 variant types per asset: capitalized version, punctuation-modified, abbreviated | Async (~2-5s), batch generated via OpenAI API |
| **Performance Analytics** | Frontend UI (charts/filters) | Time-series performance data, distribution histograms (CTR, clicks), aggregated metrics by date range | Immediate (REST API), calculated from cached Google Ads data |
| **CSV Export Files** | User download | Formatted CSV with selected assets (text, performance metrics, metadata), timestamp-named files | Immediate on request, server-side generation with UTF-8 BOM |
| **Vector Embeddings** | Pinecone vector database | 1536-dimensional embeddings with metadata (customer_id, text, clicks, impressions, CTR, type), namespaced by customer ID | Async (daily sync job), batch upserted to Pinecone index |
| **Error/Status Events** | Frontend UI | API errors (with user-friendly messages), loading states, validation errors | Immediate (REST API), structured error responses with HTTP status codes |
| **Cache Invalidation** | Redis (distributed cache) | Date-aware cache keys, 24-hour TTL, automatic fallback to in-memory cache | On data refresh, cache hits/misses logged |

---

## Integration notes:

### Key connections with other teams:
- **Google Ads Platform**: Primary data source via Dispatcher API (GAQL queries)
- **OpenAI**: Embedding generation (text-embedding-3-small) and variant generation (GPT-4o-mini)
- **Pinecone**: Vector similarity search for RAG pipeline, namespaced by customer ID
- **AWS Secrets Manager**: Centralized credential storage for production deployments
- **Redis**: Distributed caching layer (24-hour TTL, graceful degradation to in-memory)

### API endpoints:
```
GET  /api/assets              - Retrieve filtered/sorted assets (paginated)
GET  /api/suggestions         - Get AI-powered suggestions for asset (RAG pipeline)
POST /api/suggestions/batch   - Batch suggestion generation
POST /api/variants            - Generate 3 variants for given text
POST /api/export/csv          - Generate CSV export of selected assets
POST /api/sync/embeddings     - Trigger embedding sync to Pinecone
GET  /api/health              - Health check endpoint
GET  /api/config/features     - Feature flag configuration
```

### Timing, latency, or sequencing notes:
- **Asset retrieval**: ~200-500ms (cached), ~1-2s (fresh from Google Ads)
- **Suggestion generation**: ~1-3s (Pinecone query + LLM re-ranking)
- **Variant generation**: ~2-5s (3 OpenAI API calls, can be parallelized)
- **Daily embedding sync**: Runs off-hours, ~10-30min depending on data volume
- **Cache strategy**: 24-hour TTL on Google Ads data, date-aware invalidation, graceful fallback

### Edge cases or blockers to flag:
1. **Anti-cherry-picking**: System uses `AggregatedAsset` pattern to prevent showing same text from different ads separately (groups by text + customer)
2. **Rate limiting**: Google Ads Dispatcher API has rate limits; system uses retry logic with exponential backoff
3. **Credential rotation**: Depends on AWS Secrets Manager; local dev uses `.env` file fallback
4. **Pinecone namespace isolation**: Each customer has separate namespace to prevent data leakage
5. **Cache consistency**: Redis cache can become stale if external jobs modify Google Ads data; 24-hour TTL balances freshness vs. API costs
6. **Embedding model lock-in**: Currently hardcoded to OpenAI text-embedding-3-small (1536-dim); changing models requires re-indexing entire Pinecone database

---

## Next steps:

### What you still need from other teams:
1. **Unified auth schema**: Currently uses custom OAuth flow; waiting on standardized auth service/tokens
2. **Shared customer ID format**: Need to align customer ID representation across modules (currently uses Google Ads customer ID format)
3. **Event bus integration**: Ready to emit events (e.g., `asset_refreshed`, `suggestion_accepted`) but need event schema definitions
4. **Shared Redis instance**: Currently configured for standalone Redis; can integrate with shared infrastructure
5. **Monitoring/observability**: Ready to integrate with shared APM (Application Performance Monitoring) solution for distributed tracing

### Any unknowns or pending specs:
1. **Multi-account dashboard**: Architecture supports multiple customers, but need UX spec for account switching/management
2. **Real-time updates**: Current polling-based refresh; could integrate websockets if other modules need live updates
3. **Audit trail**: System logs all actions, but need spec for centralized audit log format/storage
4. **Export formats**: Currently CSV only; ready to add JSON/XLSX if needed by reporting module
5. **Suggestion feedback loop**: System generates suggestions but doesn't track which ones users accept/reject (could feed back into ranking algorithm)
6. **Cross-campaign insights**: Currently isolated per asset; could aggregate patterns across campaigns if needed by analytics module

---

## Technical Architecture Highlights:

### Data Flow Overview:
```
User Request (Frontend)
    ↓
Express API Server (Backend)
    ↓
Service Layer (15+ microservices)
    ↓
External Integrations
    ├─ Google Ads (Dispatcher API) → Asset data
    ├─ OpenAI → Embeddings + Variants
    ├─ Pinecone → Vector search
    └─ Redis → Caching layer
    ↓
Response (JSON) → Frontend UI
```

### Core Services:
- **AssetsService**: Google Ads data retrieval, filtering, aggregation
- **SuggestionsService**: RAG pipeline orchestration (Pinecone + LLM)
- **VariantsService**: AI-powered text variant generation
- **PineconeService**: Vector database operations, embedding sync
- **CacheService**: Multi-layer caching (Redis + in-memory)
- **ExportService**: CSV generation with UTF-8 encoding

### Graceful Degradation:
All external service calls have fallback behavior:
- **Redis unavailable** → Falls back to in-memory cache
- **Pinecone unavailable** → Returns error but system remains functional for asset browsing
- **OpenAI rate limited** → Queues requests with exponential backoff
- **Google Ads API timeout** → Returns cached data if available

---

## Reference Documentation:
See `/docs` directory for detailed technical documentation:
- `EXPLORATION_SUMMARY.md` - Executive overview and key workflows
- `SYSTEM_ARCHITECTURE.md` - Complete technical architecture and API reference
- `INPUTS_OUTPUTS_SUMMARY.md` - Detailed I/O specifications with diagrams
- `FILE_STRUCTURE.md` - Codebase navigation guide
- `DOCUMENTATION_INDEX.md` - Master index with cross-references

---

**Last Updated:** 2025-11-11
**Status:** ✅ Ready for integration
**API Stability:** Stable (v1)
**Dependencies:** Google Ads API, OpenAI API, Pinecone, Redis (optional)

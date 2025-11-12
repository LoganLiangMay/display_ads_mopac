# Service Layer Pattern

The backend follows a **Service Layer Pattern** for clean separation of concerns:

## Layer Structure

```
┌─────────────────────────────────────┐
│  Express Routes (or Lambda Handler) │  ← HTTP interface
├─────────────────────────────────────┤
│  Service Layer                      │  ← Business logic
│  - suggestions.service.ts           │
│  - variants.service.ts              │
│  - dispatcher.service.ts            │
│  - rag.service.ts                   │
│  - cache.service.ts                 │
├─────────────────────────────────────┤
│  External APIs                      │  ← Integration layer
│  - OpenRouter (AI)                  │
│  - Pinecone (vectors)               │
│  - Dispatcher (Google Ads)          │
│  - Redis (caching)                  │
└─────────────────────────────────────┘
```

## Service Responsibilities

**suggestions.service.ts**:
- Aggregate assets by unique headline
- Filter by metric thresholds
- Sort by optimization metric
- Return top N suggestions

**variants.service.ts**:
- Generate AI-powered variants
- Apply variant strategies (marginal, emotional, benefit)
- Validate character limits
- Return 3 variants per asset

**dispatcher.service.ts**:
- Fetch assets from Google Ads API
- Submit batch write operations
- Manage labels and experiments
- Handle pagination and retries

**rag.service.ts**:
- Generate embeddings via OpenRouter
- Query Pinecone for semantic matches
- Filter and rank candidates
- Return top suggestions

**cache.service.ts**:
- Redis connection management
- Graceful fallback to in-memory
- TTL management (24 hours)
- Cache invalidation

---

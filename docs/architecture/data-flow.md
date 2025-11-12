# Data Flow

## Suggestion Generation Flow (End State after Phase 4)

```
1. User selects underperforming assets in Balance Sheet
   ↓
2. Frontend sends POST request to ASH Express
   ↓
3. ASH Express forwards to Lambda (copy-refresh-suggestions)
   ↓
4. Lambda validates JWT and extracts customer ID
   ↓
5. Lambda queries Pinecone namespace (customer_123456) for semantic matches
   ↓
6. Lambda filters/sorts using Redis aggregated cache
   ↓
7. Lambda returns top 5 suggestions with aggregated metrics
   ↓
8. Frontend displays suggestions in Replacement Action Panel
   ↓
9. User clicks "Apply All"
   ↓
10. Frontend sends POST to Lambda (copy-refresh-apply-changes)
    ↓
11. Lambda calls Dispatcher API to create batch job
    ↓
12. Dispatcher submits batch job to Google Ads API
    ↓
13. Lambda returns success response with job ID
    ↓
14. Frontend shows success message
```

## Background Sync Flow (Phase 2+)

```
Daily at 2am (configurable):
1. Background worker triggers
   ↓
2. Distributed lock (Redis) prevents concurrent syncs
   ↓
3. Worker fetches 100k assets from Dispatcher API (paginated)
   ↓
4. Worker aggregates by unique headline (100k → 5k)
   ↓
5. Worker checks existing vectors in Pinecone namespace
   ↓
6. Worker embeds ONLY new headlines (200 new vs 4,800 existing)
   ↓
7. Worker upserts vectors to Pinecone namespace
   ↓
8. Worker updates metadata for unchanged vectors
   ↓
9. Worker caches raw + aggregated assets in Redis (24-hour TTL)
   ↓
10. Worker logs sync completion
```

---

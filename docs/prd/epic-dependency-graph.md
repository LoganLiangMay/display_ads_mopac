# Epic Dependency Graph

**Updated:** 2025-11-11 (Epic 8 vector migration moved to Epic 4, Story 4.0)

```
Epic 1 (Code Quality) ← REQUIRED FIRST
    ↓
    ├──→ Epic 2 (Google Ads Integration) ← Can start with in-memory cache
    │       ↓
    │       ├──→ Epic 3 (AI Quality & Testing)
    │       │       ↓
    │       │       Epic 5 (Redis Caching) ← MUST complete before Epic 4
    │       │       ↓
    │       └──→ Epic 4 (Lambda Deployment)
    │               ├─ Story 4.0: OpenSearch Migration (moved from Epic 8)
    │               └─ Stories 4.1-4.6: Lambda deployment
    │
    ├──→ Epic 5 (Redis Caching) ← OPTIONAL enhancement for Epic 2
    │       ↓ (upgrade path)
    │    Epic 2 (with Redis)
    │       ↓
    │    Epic 6 (AI Optimization - Replace Losers)
    │       ↓
    │    Epic 7 (Suggestion Quality & Trust)
    │
    └──→ Epic 8 (Cleanup & Modernization) ← SIMPLIFIED (CSV export only)
            - CSV export functionality
            - (Vector migration moved to Epic 4)
```

**Execution Order (MVP Path - Fast)**:
1. Phase 1: Epic 1 (Code Quality) ← Complete first
2. Phase 2: Epic 2 (Google Ads) - use in-memory cache ← Start now
3. Phase 3: Epic 3 (AI Quality & Testing)
4. Phase 4: Epic 4 (Lambda Deployment)
5. **Later**: Epic 5 (Redis) - upgrade to production scale
6. **Later**: Epic 6 (AI Optimization) + Epic 7 (Trust Features)
7. **Anytime**: Epic 8 (Cleanup & Modernization)

**Execution Order (Production Path - Redis First)**:
1. Phase 1: Epic 1 (Code Quality) ✅
2. Phase 2: Epic 5 (Redis) → Epic 2 (Google Ads with Redis)
3. Phase 3: Epic 3 (AWS Secrets Migration) ✅
4. Phase 4: Epic 4 (Lambda Deployment)
   - Story 4.0: OpenSearch Migration (from Epic 8) ← Do FIRST
   - Stories 4.1-4.6: Lambda deployment
5. Phase 5: Epic 8 (CSV Export) + Epic 6 (AI Optimization) → Epic 7 (Trust Features)

**Epic 8 Notes**:
- **Independent**: No blockers, can be executed at any time
- **Recommended timing**: During Phase 3 (infrastructure cleanup phase)
- **Minimal risk**: Additive changes only, easy rollback via environment variables
- **Cost benefit**: ~$5-10/month savings through Bedrock migration

---

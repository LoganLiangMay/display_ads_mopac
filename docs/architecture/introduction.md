# Introduction

This document outlines the architectural approach for **Marin Software's Ad Copy Optimization Tool** evolution from v6.0 refactor to v7.0 production system. The project has expanded from the original 5-epic plan to **10 epics** covering infrastructure, UX enhancements, and export capabilities.

**Current Development Status (as of 2025-11-11):**
- **Epic 1** (Code Quality): Partially complete (stories 1.5, 1.7 done)
- **Epic 3** (AWS Secrets): ✅ Complete (OpenRouter + Pinecone migration)
- **Epic 5** (Redis Caching): Partially complete (story 5.3 background worker done)
- **Epic 8** (Date Range Picker): ✅ Complete (Story 8.1 done)
- **Epic 9** (CSV Export): In progress (Story 9.2 in draft)

**Key Architectural Decisions:**
- **Phase 1**: Code quality, bug fixes, clean foundation (Epic 1)
- **Phase 2**: Google Ads API + Redis caching (Epics 2, 5)
- **Phase 3**: AWS Secrets, OpenRouter migration (Epic 3) ✅
- **Phase 4**: Lambda deployment (Epic 4)
- **UX Phase**: Date range picker, CSV exports (Epics 8, 9, 10)
- **Quality Phase**: AI optimization, suggestion improvements (Epics 6, 7)

**Architecture Evolution:**
```
v6.0 → v7.0 Evolution:
✅ AWS Secrets Manager (Epic 3)
✅ OpenRouter consolidation (Epic 3)
✅ Background embedding worker with date-range caching (Epic 5.3)
✅ Google Ads-style date range picker (Epic 8)
🔄 Redis caching infrastructure (Epic 5 - partial)
🔄 Code quality improvements (Epic 1 - partial)
📋 CSV export capabilities (Epics 9, 10)
📋 AI optimization (Epics 6, 7)
📋 Lambda deployment (Epic 4)
```

---

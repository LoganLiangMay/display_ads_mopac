# Epic Details

## Epic 1: Code Quality & Bug Fixes

**Full Documentation**: [Epic 1: Code Quality & Bug Fixes](./prd/epic-1-code-quality.md)

**Epic Summary**:
Fix critical bugs in the replacement suggestion engine, remove technical debt, and clean up unused code from v4 migration. This epic must be completed before Phase 2 (Google Ads API Integration) to ensure a stable foundation.

**Key Stories** (9 total):
1. Fix Suggestion Mapping Bug (P0 - CRITICAL)
2. Audit and Remove Unused Components
3. Create Centralized Configuration
4. Replace Variant ID Counter with UUID
5. Add Cache Invalidation
6. Remove Hardcoded Metric Thresholds
7. Code Refactor Audit and Cleanup
8. Clarify and Standardize Naming Conventions
9. Optimize Pinecone with Unique Headline Vectors

**Success Metrics**:
- ✅ Suggestion mapping returns SAME top suggestions for all selected assets
- ✅ Zero unused components in codebase
- ✅ All configuration centralized in `config.ts`
- ✅ Zero global mutable state in services
- ✅ All functions follow single responsibility principle

---

## Epic 2: Google Ads Integration via Dispatcher

**Full Documentation**: [Epic 2: Google Ads Integration](./prd/epic-2-google-ads-integration.md)

**Epic Summary**:
Integrate Copy Refresh with Google Ads API via Dispatcher for real asset data, bi-directional sync, and production-ready write operations. Replace mock data with real Google Ads assets.

**Key Stories** (8 total):
1. Set Up Dispatcher Service Integration
2. Fetch Real Asset Data from Google Ads
3. Build Asset Approval Write Operations
4. Build Label Management Operations
5. Build Experiment Creation Operations
6. Add Error Handling and Retry Logic
7. Integration Testing with Google Ads Sandbox
8. Performance Monitoring and Logging

**Prerequisites**:
- Epic 1 (Code Quality) must be complete

**Recommended (but optional)**:
- Epic 5 (Redis Caching) - provides persistence, scale, background sync (can use in-memory cache without it)

**Success Metrics**:
- ✅ Real asset data fetched from Google Ads API
- ✅ Batch write operations working (assets, labels, experiments)
- ✅ Error handling with exponential backoff
- ✅ End-to-end integration tested

---

## Epic 3: AI Quality & Production Readiness

**Full Documentation**: [Epic 3: AI Quality & Production Readiness](./prd/epic-3-ai-quality-production-readiness.md)

**Epic Summary**:
Optimize AI prompt engineering for better quality, lower cost, and faster response times, migrate to OpenRouter unified API gateway, AND establish automated testing framework for production readiness.

**Key Stories** (7 total):
1. Optimize Prompt Templates (30-50% cost reduction)
2. Add Character Limit Pre-Enforcement
3. Implement Structured Output (JSON reliability)
4. Add Rate Limiting for External APIs
5. Implement Unit Test Framework (Vitest + Jest) - P0 CRITICAL
6. Add Integration Documentation
7. Migrate to OpenRouter (unified API gateway) - P0 CRITICAL

**Execution Order**:
1. **First**: Story 3.5 (Test Framework) - establish testing before changes
2. **Second**: Story 3.7 (OpenRouter Migration) - switch to final platform
3. **Then**: Stories 3.1-3.4 (AI optimizations) - with test safety net
4. **Finally**: Story 3.6 (Documentation)

**Success Metrics**:
- ✅ All AI calls migrated to OpenRouter
- ✅ Prompts reduced by 30-50% in length
- ✅ Test framework established (>50% coverage)
- ✅ Zero JSON parsing failures
- ✅ Cost reduced by 20-30%

---

## Epic 4: Lambda Deployment for ASH Integration

**Full Documentation**: [Epic 4: Lambda Deployment](./prd/epic-4-lambda-deployment.md)

**Epic Summary**:
Deploy Copy Refresh service as multiple AWS Lambda functions with Function URLs to enable ASH Express server integration. Converts existing Express.js backend into independently deployable Lambda functions.

**Key Stories** (5 total):
1. Set Up Lambda Infrastructure
2. Convert Express Routes to Lambda Handlers
3. Deploy and Configure Lambda Functions
4. ASH Express Integration Testing
5. Production Deployment and Monitoring

**Architecture**:
```
ASH Express Server → Lambda Function URLs:
  ├─ copy-refresh-fetch-assets
  ├─ copy-refresh-suggestions
  ├─ copy-refresh-variants
  ├─ copy-refresh-apply-changes
  ├─ copy-refresh-labels
  └─ copy-refresh-experiments
```

**Prerequisites**:
- Epic 2 (Google Ads Integration) must be complete
- Epic 3 (AI Quality & Testing) must be complete

**Success Metrics**:
- ✅ All 6 Lambda functions deployed
- ✅ ASH Express successfully calls Lambda endpoints
- ✅ Latency <2s fetch, <5s suggestions, <10s variants
- ✅ Costs within budget (<$50/month)

---

## Epic 5: ElastiCache Redis Caching & Background Sync

**Full Documentation**: [Epic 5: Redis Caching Infrastructure](./prd/epic-5-redis-caching-infrastructure.md)

**Epic Summary**:
Build AWS ElastiCache Redis caching infrastructure with background sync worker to handle 100,000+ Google Ads assets without performance bottlenecks. Implements incremental embedding strategy for Pinecone RAG pipeline.

**Key Stories** (3 total):
1. Set Up ElastiCache Redis Integration (P0 - blocks all others)
2. Migrate Assets Caching to Redis with Date Range Support
3. Build Background Sync Worker with Incremental Embedding

**Prerequisites**:
- AWS ElastiCache provisioned by infrastructure team
- `REDIS_URL` environment variable configured

**Success Metrics**:
- ✅ Server starts in <1 second (non-blocking)
- ✅ ElastiCache Redis caching with 24-hour TTL
- ✅ Background sync handles 100k assets in <2 minutes
- ✅ Incremental embedding reduces costs by 99%
- ✅ Per-account data isolation (Pinecone namespaces)

**Note**: Epic 5 is recommended but OPTIONAL for Epic 2. Epic 2 can use in-memory cache if ElastiCache is not ready. Upgrade to Redis later for production scale.

---

## Epic 6: AI Optimization - Replace "Losers" with Better Alternatives

**Full Documentation**: [Epic 6: AI Optimization](./prd/epic-6-ai-optimization-replace-losers.md)

**Epic Summary**:
Enhance the AI replacement suggestion system to intelligently identify and replace underperforming assets with higher-performing alternatives from the same account, using semantic search and performance-based filtering.

**Key Stories** (4 total):
1. Implement Semantic Search with Performance Filters
2. Add Hybrid Ranking Algorithm (Relevance + Performance)
3. Build Deduplication and Variant Prevention
4. Add Explain Feature for Transparency

**Prerequisites**:
- Epic 5 (Redis Caching) must be complete - provides cached asset performance data

**Success Metrics**:
- ✅ Replacement suggestions use real performance data (CTR, ROAS)
- ✅ No duplicate or near-duplicate suggestions
- ✅ Users understand why suggestions were made
- ✅ Semantic similarity + performance ranking working

---

## Epic 7: Suggestion Quality & Trust Features

**Full Documentation**: [Epic 7: Suggestion Quality & Trust](./prd/epic-7-suggestion-quality-trust.md)

**Epic Summary**:
Build user trust through transparency, validation, and quality controls in the AI suggestion system. Add features that help users understand, validate, and control AI-generated recommendations.

**Key Stories** (5 total):
1. Add Confidence Scores and Transparency
2. Implement Character Limit Validation
3. Add User Feedback Loop
4. Build Suggestion Comparison View
5. Add Performance Prediction Indicators

**Prerequisites**:
- Epic 6 (AI Optimization) must be complete

**Success Metrics**:
- ✅ All suggestions display confidence scores
- ✅ Character limit violations prevented
- ✅ User feedback collected and stored
- ✅ Side-by-side comparison view functional
- ✅ Performance predictions visible

---

## Epic 8: Date Range Picker Enhancement

**Full Documentation**: [Epic 8: Date Range Picker Enhancement](./prd/epic-8-date-range-picker.md)

**Epic Summary**:
Rebuild the date range picker with Google Ads-style dual-panel UI (presets + calendar) to provide flexible date selection, enforce June 5, 2025 minimum date constraint, and improve user experience for date-based filtering.

**Key Stories** (1 story):
1. Enhanced Date Range Picker with Google Ads-Style UI (Story 8.1) - **P0: Build during waiting period**

**Prerequisites**:
- None (can run independently)

**Priority**: P0 (waiting period task)

**Effort**: 6-8 hours

**Related Epics**:
- Epic 9: Raw Data CSV Export (complements date filtering - better dates → better exports)
- Epic 4: Lambda Deployment (vector DB migration moved there)

**Success Metrics**:
- ✅ Google Ads-style dual-panel UI (presets + calendar)
- ✅ June 5, 2025 minimum date constraint enforced
- ✅ Date range selection filters backend data correctly
- ✅ All preset options functional (Today, Yesterday, Last 7/14/30 days, This/Last month, All available)
- ✅ Custom calendar date selection with visual range highlighting
- ✅ Improved UX for date range selection

---

## Epic 9: Raw Data CSV Export

**Full Documentation**: [Epic 9: Raw Data CSV Export](./prd/epic-9-raw-csv-export.md)

**Epic Summary**:
Enable users to export headline analysis data to CSV format for offline analysis, reporting, and data sharing. Provides immediate value regardless of API write functionality and serves as critical backup capability.

**Key Stories** (4 total):
1. Basic CSV Export (P0)
2. Export with Performance Metrics (P0)
3. Export Status Feedback (P1)
4. Export Column Selection (P2 - Optional)

**Prerequisites**:
- None (can run independently)

**Priority**: P0 - High Priority (Build Now)

**Success Metrics**:
- ✅ Export completes in <2 seconds for 1,000+ rows
- ✅ CSV compatible with Excel, Google Sheets
- ✅ All table columns included
- ✅ Respects filters and search
- ✅ >80% of users successfully export on first attempt

---

## Epic 10: Google Ads Editor Upload Export

**Full Documentation**: [Epic 10: Google Ads Editor Upload Export](./prd/epic-10-google-ads-editor-export.md)

**Epic Summary**:
Enable users to export headline replacements and removals in Google Ads Editor-compatible CSV format for manual upload when API write functionality is unavailable. Serves as insurance policy and complete fallback workflow.

**Key Stories** (5 total):
1. Replace Headlines - Export for Upload (P0)
2. Remove Headlines - Export for Upload (P1)
3. API Response to CSV Column Mapping (P0 - prerequisite)
4. Export Validation & Error Handling (P1)
5. Export with Instructions Document (P1)

**Prerequisites**:
- Epic 2 (Google Ads Integration) - for API read access

**Priority**: P2 - Contingency (Build Only If Write Endpoints Blocked >2 weeks)

**Trigger Conditions**:
- Write endpoints remain blocked >2 weeks, OR
- API access permanently read-only, OR
- Compliance requires manual approval workflow

**Success Metrics**:
- ✅ CSV successfully imports into Google Ads Editor
- ✅ Headlines update correctly after upload
- ✅ Labels append (do not overwrite existing)
- ✅ >90% of exports upload successfully first try
- ✅ Complete replacement workflow via export/upload

---

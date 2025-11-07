# RAG Pipeline with Pinecone - Brownfield Enhancement Epic

**Epic ID**: GAUNTLET-RAG-011
**Created**: 2025-11-07
**Status**: Planning

---

## Epic Goal

Implement a high-performance RAG (Retrieval-Augmented Generation) pipeline using Pinecone vector database and OpenAI embeddings to replace sequential semantic scoring with parallel vector search, achieving 20-60x performance improvement (from 100-300s → 2-5s for 100 assets) while improving relevance accuracy.

---

## Existing System Context

**Current Functionality:**
- Semantic relevance scoring system using OpenAI GPT-4o-mini
- Sequential API calls for each asset (100 assets = 100 sequential calls = 100-300s)
- Filtering happens AFTER scoring (inefficient)
- Located in: `backend/src/services/semantic.service.ts`

**Current Technology Stack:**
- **Backend**: Node.js, Express, TypeScript
- **AI**: OpenAI API (GPT-4o-mini for scoring)
- **Database**: Existing asset database (structured data)
- **Frontend**: React (OptimizationMetricModal for metric selection)

**Integration Points:**
- `/api/suggestions` endpoint (POST)
- `semantic.service.ts` - Semantic scoring
- `suggestions.service.ts` - Suggestion aggregation and generation
- `openai.service.ts` - OpenAI API integration

**Critical Architectural Issue:**
```
Current Flow:
1. Get all assets
2. Sort by metric (CTR, ROAS, etc.)
3. Get top 20 candidates
4. Score semantically (SEQUENTIAL - 100-300s)
5. Filter by relevance >= 50
6. Return results

Problem: Filter AFTER score = wasted API calls + terrible performance
```

---

## Enhancement Details

**What's Being Added:**

1. **Vector Database Layer** - Pinecone integration for semantic search
2. **Embedding Service** - Generate and cache OpenAI embeddings (text-embedding-3-small)
3. **RAG Service** - Orchestrate filter-first → vector search → parallel LLM re-ranking
4. **Parallelization** - Batch and parallelize OpenAI API calls
5. **Migration Infrastructure** - Populate Pinecone from existing asset database

**How It Integrates:**

- **Phase 1**: Refactor existing flow to filter-first + parallelize (no new infrastructure)
- **Phase 2**: Add Pinecone layer, gradually migrate traffic with feature flags
- **Phase 3**: Optimize and tune performance

**Success Criteria:**

- Query latency: 100-300s → 2-5s (20-60x improvement)
- Cost: 90% reduction in unnecessary LLM calls
- Scale: Support millions of assets without performance degradation
- Quality: Maintain or improve relevance accuracy
- Zero breaking changes to existing APIs

---

## Compatibility Requirements

**CR1: API Compatibility**
- Existing `/api/suggestions` endpoint maintains same request/response schema
- Feature flag controls old vs new pipeline (easy rollback)
- Zero breaking changes for frontend consumers

**CR2: Database Schema Compatibility**
- Pinecone is additive only (no changes to existing DB schema)
- Asset data remains source of truth
- Pinecone is a cache/index layer, not primary storage

**CR3: Performance Compatibility**
- No regression in existing functionality
- New pipeline must be faster in all scenarios
- Fallback to old pipeline if new pipeline fails

**CR4: Integration Compatibility**
- Existing semantic scoring service remains available
- OpenAI service maintains current retry/error handling patterns
- Monitoring and logging follow existing patterns

---

## Risk Assessment and Mitigation

**Technical Risks:**
- Pinecone outage → **Mitigation**: Feature flag fallback to Phase 1 (parallel LLM only)
- Embedding costs → **Mitigation**: Cache embeddings, deduplicate, monitor spend
- Data sync issues (DB ↔ Pinecone) → **Mitigation**: Reconciliation jobs, monitoring alerts

**Integration Risks:**
- Breaking changes to existing API → **Mitigation**: Comprehensive integration tests, gradual rollout
- Quality degradation → **Mitigation**: A/B testing, quality metrics, rollback capability

**Deployment Risks:**
- Migration failures → **Mitigation**: Dry-run scripts, incremental migration, backups
- Rate limiting (OpenAI) → **Mitigation**: Exponential backoff, queue system, batch processing

**Rollback Plan:**
- Phase 1: Set `ENABLE_PARALLEL_SCORING=false` (instant rollback)
- Phase 2: Set `USE_RAG_PIPELINE=false` (instant rollback to Phase 1)
- Emergency: Revert deployment, Pinecone index remains but is unused

---

## Epic Structure

**Epic Approach**: Single comprehensive epic with 3 phases (20 stories total) delivered incrementally.

**Rationale**: This is a tightly integrated enhancement with sequential dependencies. Phase 1 provides immediate value while building foundation for Phase 2. Each phase is independently valuable and deployable.

---

## Phase 1: Parallelization & Filter-First (Stories 11.1-11.6)
**Goal**: 10-20x speedup with zero new infrastructure

### Story 11.1: Refactor Filtering Logic (Filter-First Architecture)

**As a** backend developer,
**I want** to filter candidates by metric thresholds BEFORE semantic scoring,
**so that** we only score relevant candidates (not all candidates).

**Acceptance Criteria:**
1. Move metric filtering from post-scoring to pre-scoring in `suggestions.service.ts`
2. Add configurable thresholds for each optimization metric (CTR, ROAS, impressions, etc.)
3. Filter candidates to top 100 (configurable) before any AI calls
4. Existing API contract remains unchanged

**Integration Verification:**
- IV1: Existing `/api/suggestions` endpoint returns same response format
- IV2: All existing tests pass without modification
- IV3: No performance regression for small datasets (<10 assets)

**Technical Notes:**
- Files: `backend/src/services/suggestions.service.ts`
- Pattern: Follow existing filter logic from `backend/src/utils/filters.ts`
- Feature flag: `ENABLE_FILTER_FIRST=true`

---

### Story 11.2: Implement Parallel Semantic Scoring

**As a** backend developer,
**I want** to score multiple candidates concurrently using Promise.all(),
**so that** we reduce total scoring time from sequential to parallel.

**Acceptance Criteria:**
1. Wrap semantic scoring calls in `Promise.all()` with configurable batch size
2. Implement rate-limit-aware batching (5-10 concurrent default)
3. Add retry logic with exponential backoff for 429 errors
4. Add circuit breaker pattern for API failures

**Integration Verification:**
- IV1: Existing `scoreSemanticRelevance()` function behavior unchanged
- IV2: Error handling maintains existing patterns
- IV3: Timeout behavior matches existing 10s timeout

**Technical Notes:**
- Files: `backend/src/services/semantic.service.ts`
- Dependencies: Lodash for chunking/batching
- Environment: `LLM_BATCH_SIZE=5` (configurable)

---

### Story 11.3: Create Batch Scoring Service

**As a** backend developer,
**I want** to score multiple candidates in a single LLM call,
**so that** we reduce API costs and improve throughput.

**Acceptance Criteria:**
1. Create `scoreBatchSemanticRelevance()` in new `batch-scoring.service.ts`
2. Group multiple candidates into single OpenAI prompt
3. Parse structured JSON output (array of scores)
4. Handle partial failures gracefully (fallback to individual scoring)

**Integration Verification:**
- IV1: Batch scoring produces same quality results as individual scoring
- IV2: Falls back to individual scoring on batch failure
- IV3: Maintains existing `SemanticScore` type contract

**Technical Notes:**
- Files: `backend/src/services/batch-scoring.service.ts` (NEW)
- Pattern: Similar to existing `generateVariants()` batch logic
- Prompt: Modified `SEMANTIC_RELEVANCE_PROMPT` for batch processing

---

### Story 11.4: Update /api/suggestions Endpoint

**As a** backend developer,
**I want** to integrate filter-first and parallel scoring into the suggestions endpoint,
**so that** users experience the performance improvements.

**Acceptance Criteria:**
1. Modify `/api/suggestions` to use new filter-first flow
2. Add feature flag `ENABLE_PARALLEL_SCORING` for gradual rollout
3. Add timing metrics/logging for performance monitoring
4. Maintain backward compatibility (old flow still available)

**Integration Verification:**
- IV1: Response schema unchanged
- IV2: Frontend OptimizationMetricModal continues to work
- IV3: All existing API tests pass

**Technical Notes:**
- Files: `backend/src/routes/api.ts` (line 232-454)
- Testing: Integration tests with feature flag on/off
- Monitoring: Log `filter_time`, `scoring_time`, `total_time`

---

### Story 11.5: Add Performance Monitoring

**As a** product manager,
**I want** detailed performance metrics for the new pipeline,
**so that** I can measure improvements and identify bottlenecks.

**Acceptance Criteria:**
1. Log timing for each pipeline stage (filter, score, combine, rank)
2. Add `/api/health/scoring` endpoint with performance stats
3. Track success rate, error rate, average latency (p50, p95, p99)
4. Add performance dashboard or logging integration

**Integration Verification:**
- IV1: Monitoring does not impact performance
- IV2: Existing logging patterns maintained
- IV3: No PII logged in metrics

**Technical Notes:**
- Pattern: Follow existing error handling patterns
- Tools: Console logging + optional structured logging (future: Datadog/New Relic)

---

### Story 11.6: Phase 1 Testing & Validation

**As a** QA engineer,
**I want** comprehensive tests for parallelization changes,
**so that** we validate 10-20x speedup and maintain quality.

**Acceptance Criteria:**
1. Load test with 100 assets: measure latency improvement
2. A/B test quality: compare relevance scores (old vs new)
3. Verify no regressions in existing functionality
4. Document performance improvements

**Integration Verification:**
- IV1: All existing tests pass
- IV2: Performance benchmarks show 10-20x improvement
- IV3: Quality metrics match or exceed baseline

**Technical Notes:**
- Tools: Jest for unit tests, custom load testing script
- Success: 100 assets: 100-300s → 5-10s

---

## Phase 2: Pinecone RAG Implementation (Stories 11.7-11.17)
**Goal**: 20-60x speedup with production-grade RAG pipeline

### Story 11.7: Setup Pinecone Infrastructure

**As a** backend developer,
**I want** to set up Pinecone vector database,
**so that** we can store and query asset embeddings.

**Acceptance Criteria:**
1. Install `@pinecone-database/pinecone` npm package
2. Create Pinecone index: `gauntlet-assets`, 1536 dimensions, serverless (us-east-1)
3. Configure metadata filtering capability
4. Add environment variables: `PINECONE_API_KEY`, `PINECONE_INDEX_NAME`

**Integration Verification:**
- IV1: Backend builds successfully with new dependency
- IV2: Pinecone connection successful (health check)
- IV3: No impact on existing functionality

**Technical Notes:**
- Pinecone plan: Free tier (5 indexes, 2GB storage)
- Index config: Cosine similarity, serverless
- Region: AWS us-east-1 (free tier requirement)

---

### Story 11.8: Build Embedding Service

**As a** backend developer,
**I want** a service to generate OpenAI embeddings for assets,
**so that** we can create vector representations of asset text.

**Acceptance Criteria:**
1. Create `backend/src/services/embedding.service.ts`
2. Implement `generateEmbedding(text: string)` using OpenAI `text-embedding-3-small`
3. Implement `generateBatchEmbeddings(texts: string[])` for bulk operations (up to 100)
4. Add error handling, retry logic, rate limiting
5. Implement in-memory embedding cache

**Integration Verification:**
- IV1: Uses existing OpenAI service patterns
- IV2: Error handling matches existing OpenAI error patterns
- IV3: No breaking changes to existing services

**Technical Notes:**
- Model: `text-embedding-3-small` (1536 dimensions, $0.13 per 1M tokens)
- Batch size: Up to 100 texts per API call
- Cache: Simple Map-based cache (future: Redis)

**Dependencies:**
- Requires OpenAI API key (existing)

---

### Story 11.9: Build Pinecone Service

**As a** backend developer,
**I want** a service to manage Pinecone vector operations,
**so that** we can upsert, query, and delete asset vectors.

**Acceptance Criteria:**
1. Create `backend/src/services/pinecone.service.ts`
2. Implement `upsertAsset(assetId, embedding, metadata)`
3. Implement `batchUpsertAssets(assets[])` for bulk upserts
4. Implement `queryRelevantAssets(embedding, filters, topK)`
5. Implement `deleteAsset(assetId)`

**Metadata Schema:**
```typescript
{
  assetId: string,
  assetTextId: string,
  text: string,
  adId: string,
  impressions: number,
  clicks: number,
  CTR: number,
  conversions: number,
  CVR: number,
  CPC: number,
  CPA: number,
  revenue: number,
  ROAS: number,
  spend: number,
  assetType: 'headline' | 'description' | 'image',
  createdAt: number
}
```

**Integration Verification:**
- IV1: Service follows existing service patterns (singleton, error handling)
- IV2: Metadata schema matches existing `Asset` type
- IV3: Query performance: <100ms for 10K vectors

**Technical Notes:**
- File: `backend/src/services/pinecone.service.ts` (NEW)
- Pattern: Similar to `openai.service.ts` structure
- Batch size: 100 vectors per upsert operation

---

### Story 11.10: Build RAG Service

**As a** backend developer,
**I want** a RAG service to orchestrate the filter-first → vector search → LLM re-rank flow,
**so that** we have a unified interface for intelligent asset retrieval.

**Acceptance Criteria:**
1. Create `backend/src/services/rag.service.ts`
2. Implement `getRelevantCandidates(adContext, metric, filters, limit)`:
   - Build metadata filter from metric thresholds
   - Generate embedding for target ad context
   - Query Pinecone with filter + vector search
   - Get top 50 candidates
   - Parallel LLM re-rank top 10-20
   - Combine scores (vector similarity 40% + LLM relevance 60%)
   - Return ranked results
3. Add comprehensive error handling and fallbacks

**Integration Verification:**
- IV1: Returns same `AggregatedAsset[]` type as existing flow
- IV2: Gracefully falls back to Phase 1 on Pinecone errors
- IV3: Maintains existing scoring quality or better

**Technical Notes:**
- File: `backend/src/services/rag.service.ts` (NEW)
- Scoring formula: `(vectorSimilarity * 0.4) + (llmRelevance * 0.6)`
- TopK tuning: Retrieve 50, re-rank top 10-20

---

### Story 11.11: Create Data Migration Script

**As a** backend developer,
**I want** a script to migrate existing assets to Pinecone,
**so that** we can populate the vector index with historical data.

**Acceptance Criteria:**
1. Create `backend/src/scripts/migrate-to-pinecone.ts`
2. Fetch all assets from database
3. Generate embeddings in batches (100 at a time)
4. Upsert to Pinecone with full metadata
5. Add progress tracking, error handling, resume capability
6. Dry-run mode for testing

**Integration Verification:**
- IV1: Does not modify existing database
- IV2: Handles partial failures gracefully
- IV3: Can be re-run safely (idempotent)

**Technical Notes:**
- Estimated time: 1-2 hours for 10K assets
- Batch size: 100 embeddings per API call
- Progress: Log every 100 assets processed
- Run command: `npx tsx backend/src/scripts/migrate-to-pinecone.ts`

**Cost Estimate:**
- 10K assets × 50 tokens/asset = 500K tokens
- Embedding cost: ~$0.065 one-time

---

### Story 11.12: Implement Incremental Sync

**As a** backend developer,
**I want** automatic embedding generation for new/updated assets,
**so that** Pinecone index stays in sync with the database.

**Acceptance Criteria:**
1. Hook into asset creation/update events (or create webhook endpoint)
2. Auto-generate embedding for new/modified assets
3. Upsert to Pinecone with latest metadata
4. Handle errors with retry queue
5. Add sync status tracking

**Integration Verification:**
- IV1: Does not slow down asset creation flow
- IV2: Handles high-volume creates gracefully
- IV3: Eventual consistency acceptable (async processing)

**Technical Notes:**
- Approach: Event-driven or periodic sync job
- Async: Use background job queue (future: BullMQ/Agenda)
- Initial: Simple periodic sync every 5 minutes

---

### Story 11.13: Update API Endpoints (RAG Integration)

**As a** backend developer,
**I want** to integrate RAG service into `/api/suggestions`,
**so that** users benefit from vector search performance.

**Acceptance Criteria:**
1. Modify `/api/suggestions` to use `rag.service.getRelevantCandidates()`
2. Add feature flag: `USE_RAG_PIPELINE=true/false`
3. Graceful fallback to Phase 1 if RAG fails
4. A/B testing capability (randomly route 50% to RAG)

**Integration Verification:**
- IV1: Response schema unchanged
- IV2: Frontend continues to work without changes
- IV3: Can toggle between old/new pipeline via env variable

**Technical Notes:**
- Files: `backend/src/routes/api.ts`
- Feature flags: `USE_RAG_PIPELINE`, `RAG_ROLLOUT_PERCENTAGE`
- Monitoring: Log which pipeline served each request

---

### Story 11.14: Add Health & Monitoring Endpoints

**As a** backend developer,
**I want** health check and monitoring endpoints for RAG pipeline,
**so that** we can monitor system health and performance.

**Acceptance Criteria:**
1. Add `/api/health/rag` endpoint:
   - Pinecone connection status
   - OpenAI embeddings API status
   - Index statistics (vector count, namespace)
   - Average query latency (p50, p95, p99)
2. Add `/api/admin/embeddings/refresh` endpoint for manual sync
3. Add `/api/admin/rag/stats` for performance metrics

**Integration Verification:**
- IV1: Health endpoint does not impact performance
- IV2: Follows existing health check patterns
- IV3: Returns JSON with standardized format

**Technical Notes:**
- Authentication: Admin endpoints require auth (if applicable)
- Caching: Cache health checks for 30s to avoid overhead

---

### Story 11.15: Run Migration & Validate

**As a** data engineer,
**I want** to execute the migration script and validate data integrity,
**so that** Pinecone index contains correct, complete data.

**Acceptance Criteria:**
1. Run migration script on production dataset
2. Validate vector count matches asset count
3. Spot-check metadata accuracy (sample 100 random vectors)
4. Test query performance (< 100ms for typical queries)
5. Document migration results

**Integration Verification:**
- IV1: Database unchanged after migration
- IV2: All assets have corresponding vectors in Pinecone
- IV3: Query results match expected semantic relevance

**Technical Notes:**
- Validation script: Compare DB count vs Pinecone count
- Spot checks: Query known assets, verify metadata
- Rollback: Delete index and recreate if issues found

---

### Story 11.16: End-to-End RAG Testing

**As a** QA engineer,
**I want** comprehensive end-to-end tests for RAG pipeline,
**so that** we validate 20-60x speedup and quality improvements.

**Acceptance Criteria:**
1. Integration tests covering full RAG flow
2. Load test: 100 assets query latency < 5s
3. Quality test: Relevance scores equal or better than baseline
4. Error scenario testing (Pinecone down, OpenAI errors, etc.)
5. A/B test results analysis

**Integration Verification:**
- IV1: All existing tests still pass
- IV2: No regressions in API behavior
- IV3: Performance benchmarks met

**Technical Notes:**
- Success metrics:
  - Latency: 100 assets < 5s (vs 100-300s baseline)
  - Cost: 90% reduction in LLM calls
  - Quality: Relevance scores ± 5% of baseline

---

### Story 11.17: Documentation & Rollout

**As a** technical writer,
**I want** comprehensive documentation for RAG pipeline,
**so that** team members can operate and troubleshoot the system.

**Acceptance Criteria:**
1. Update README with RAG architecture overview
2. Document environment variables and configuration
3. Create troubleshooting guide for common issues
4. Document migration process and rollback procedures
5. Create runbook for production deployment

**Integration Verification:**
- IV1: Documentation reflects actual implementation
- IV2: Setup instructions verified by another developer
- IV3: Troubleshooting guide covers observed issues

**Technical Notes:**
- Deliverables:
  - `docs/rag-architecture.md`
  - `docs/rag-troubleshooting.md`
  - `docs/rag-deployment.md`

---

## Phase 3: Optimization & Tuning (Stories 11.18-11.20)
**Goal**: Fine-tune for cost, performance, and quality

### Story 11.18: A/B Test Embedding Models

**As a** ML engineer,
**I want** to compare embedding models (text-embedding-3-small vs large),
**so that** we optimize for the best quality/cost trade-off.

**Acceptance Criteria:**
1. Test `text-embedding-3-small` (1536 dim) vs `text-embedding-3-large` (3072 dim)
2. Compare relevance accuracy on test dataset
3. Measure cost difference
4. Measure query latency difference
5. Document recommendation

**Technical Notes:**
- Approach: Create parallel index with large model
- Metrics: Precision@10, recall@10, MRR
- Decision: Choose based on quality improvement vs cost

---

### Story 11.19: Implement Embedding Caching

**As a** backend developer,
**I want** persistent embedding caching,
**so that** we reduce redundant embedding API calls.

**Acceptance Criteria:**
1. Implement Redis-based embedding cache (or in-memory with persistence)
2. Cache key: hash of asset text
3. TTL: 30 days (or no expiry)
4. Add cache hit/miss metrics
5. Measure cost savings

**Technical Notes:**
- Future enhancement: Redis integration
- Initial: Extend in-memory cache with file persistence
- Target: 80%+ cache hit rate

---

### Story 11.20: Cost Optimization & Quality Validation

**As a** product manager,
**I want** final cost optimization and quality validation,
**so that** we ensure long-term sustainability of RAG pipeline.

**Acceptance Criteria:**
1. Implement embedding deduplication (same text → same embedding)
2. Tune Pinecone topK and LLM re-rank count
3. Optimize batch sizes for API calls
4. Conduct user acceptance testing
5. Monitor and optimize costs over 2 weeks

**Technical Notes:**
- Target: 90% cost reduction vs baseline
- Quality: Maintain or improve relevance scores
- Performance: Maintain < 5s latency

---

## Success Metrics

| Metric | Baseline | Phase 1 Target | Phase 2 Target | Phase 3 Target |
|--------|----------|----------------|----------------|----------------|
| Query latency (100 assets) | 100-300s | 5-10s | 2-5s | 2-3s |
| Throughput (queries/min) | 0.2 | 10 | 30 | 50 |
| API cost per query | $0.10-0.30 | $0.05-0.10 | $0.01-0.03 | $0.005-0.01 |
| Relevance accuracy | Baseline | ±0% | +5-10% | +10-15% |

---

## Timeline

**Phase 1**: Days 1-3 (Stories 1.1-1.6)
**Phase 2**: Days 4-10 (Stories 2.1-2.11)
**Phase 3**: Days 11-15 (Stories 3.1-3.3)

**Total Duration**: 2-3 weeks

---

## Definition of Done

**Phase 1 Complete:**
- [ ] Filter-first architecture implemented
- [ ] Parallel scoring working (10-20x speedup)
- [ ] Feature flags in place
- [ ] Performance monitoring active
- [ ] All existing tests pass

**Phase 2 Complete:**
- [ ] Pinecone index populated
- [ ] RAG service operational
- [ ] Incremental sync working
- [ ] 20-60x speedup validated
- [ ] A/B testing shows equal or better quality

**Phase 3 Complete:**
- [ ] Cost optimized (90% reduction)
- [ ] Embedding caching implemented
- [ ] User acceptance complete
- [ ] Documentation finalized

**Epic Complete:**
- [ ] All 20 stories completed
- [ ] Performance targets met (2-5s for 100 assets)
- [ ] Cost targets met (90% reduction)
- [ ] Quality maintained or improved
- [ ] Zero regressions in existing functionality
- [ ] Production rollout successful
- [ ] Rollback plan tested

---

## Dependencies & Prerequisites

**External Services:**
- Pinecone account (Free tier - 5 indexes available ✓)
- OpenAI API access (Existing ✓)

**Technical Dependencies:**
- Node.js, TypeScript, Express (Existing ✓)
- `@pinecone-database/pinecone` npm package (New)
- Sufficient OpenAI rate limits for parallelization

**Knowledge Dependencies:**
- Understanding of vector embeddings and similarity search
- Pinecone API familiarity
- OpenAI embeddings API experience

---

## Notes

- **Architecture Decision**: Filter-first approach critical for efficiency
- **Rollback Strategy**: Each phase independently valuable and rollback-safe
- **Cost Consideration**: One-time migration cost ~$0.065, ongoing savings 90%
- **Quality Focus**: A/B testing mandatory to ensure no quality regression
- **Scalability**: Designed to handle millions of assets without redesign

---

**Document Status**: ✅ Ready for Development
**Next Steps**: Begin Story 11.1 implementation

# Story 11.10: Update API Endpoints (RAG Integration) - Brownfield Addition

**Story ID**: 11.10
**Epic**: GAUNTLET-RAG-011 (RAG Pipeline with Pinecone)
**Created**: 2025-11-07
**Status**: Draft

---

## User Story

**As a** backend developer,
**I want** to integrate the RAG service into `/api/suggestions`,
**So that** users benefit from vector search performance improvements (2-5s vs 100-300s).

---

## Story Context

### Existing System Integration

- **Integrates with**: `/api/suggestions` endpoint (POST) in `backend/src/routes/api.ts` (lines 232-454)
- **Technology**: Node.js, Express, TypeScript, existing OpenAI services
- **Follows pattern**: Feature flag pattern from Story 11.4 (`ENABLE_PARALLEL_SCORING`)
- **Touch points**:
  - `rag.service.getRelevantCandidates()` (new - from Story 11.8)
  - Existing suggestions.service.ts flow (fallback)
  - Frontend OptimizationMetricModal (consumer - unchanged)

### Dependencies

This story **REQUIRES** the following to be completed first:
- Story 11.5: Pinecone infrastructure setup ✓
- Story 11.6: Embedding service built ✓
- Story 11.7: Pinecone service built ✓
- Story 11.8: RAG service built ✓
- Story 11.9: Data migration completed ✓

---

## Acceptance Criteria

### Functional Requirements

1. Modify `/api/suggestions` endpoint to conditionally use `rag.service.getRelevantCandidates()` when `USE_RAG_PIPELINE=true`
2. Add feature flag `USE_RAG_PIPELINE` (environment variable) with default `false`
3. Implement graceful fallback to Phase 1 (parallel scoring) if RAG service throws errors
4. Add A/B testing capability via `RAG_ROLLOUT_PERCENTAGE` (0-100, randomly route X% of traffic to RAG)

### Integration Requirements

5. Existing `/api/suggestions` endpoint returns identical response schema for both pipelines
6. Frontend OptimizationMetricModal continues to work without any code changes
7. Can toggle between old/new/Phase 1 pipelines via environment variables without deployment
8. Response times logged for both pipelines (for comparison metrics)

### Quality Requirements

9. Error handling maintains existing patterns (same error response format)
10. Timeout behavior matches existing patterns (request-level timeout)
11. Logging includes: which pipeline served request, latency, candidate count, fallback events
12. All existing `/api/suggestions` integration tests pass with feature flag OFF
13. New integration tests verify RAG pipeline behavior with feature flag ON

---

## Technical Implementation Details

### Files to Modify

- **`backend/src/routes/api.ts`** (lines 232-454) - Main endpoint integration

### Implementation Approach

```typescript
// Pseudocode structure:

if (process.env.USE_RAG_PIPELINE === 'true') {
  // A/B testing logic
  const rolloutPercentage = parseInt(process.env.RAG_ROLLOUT_PERCENTAGE || '100');
  const useRAG = Math.random() * 100 < rolloutPercentage;

  if (useRAG) {
    try {
      const startTime = Date.now();
      const candidates = await ragService.getRelevantCandidates(
        adContext,
        metric,
        filters,
        limit
      );
      logger.info(`RAG pipeline served in ${Date.now() - startTime}ms`);
      return candidates;
    } catch (error) {
      logger.error('RAG pipeline failed, falling back to Phase 1', error);
      // Fall through to Phase 1 below
    }
  }
}

// Phase 1 (parallel scoring) or original flow
// (existing code path remains unchanged)
```

### Environment Variables

Add to `.env` and document in README:

```bash
# RAG Pipeline Feature Flags
USE_RAG_PIPELINE=false           # Enable RAG vector search (default: false)
RAG_ROLLOUT_PERCENTAGE=100       # Percentage of traffic to route to RAG (0-100, default: 100)
```

### Logging Requirements

Log the following for each request:

```typescript
{
  pipeline: 'rag' | 'phase1' | 'original',
  latency_ms: number,
  candidate_count: number,
  metric: string,
  fallback_occurred: boolean,
  fallback_reason?: string
}
```

### Integration Pattern Reference

Follow the same feature flag pattern from Story 11.4:
- Environment variable controls behavior
- Graceful fallback on errors
- No breaking changes to API contract
- Comprehensive logging for monitoring

---

## Definition of Done

- [ ] `/api/suggestions` endpoint modified to integrate RAG service
- [ ] Feature flags `USE_RAG_PIPELINE` and `RAG_ROLLOUT_PERCENTAGE` implemented
- [ ] Graceful fallback to Phase 1 on RAG errors (with error logging)
- [ ] A/B testing capability functional (can route X% to RAG)
- [ ] Response schema unchanged (existing tests pass)
- [ ] Timing metrics logged for both pipelines
- [ ] Integration tests added for RAG pipeline path
- [ ] Documentation updated (README environment variables section)
- [ ] Can demonstrate 20-60x speedup with feature flag ON
- [ ] Can toggle pipelines via environment variables without redeployment

---

## Risk Assessment and Mitigation

### Primary Risk

**Breaking existing API contract** (response schema changes)

**Mitigation:**
- Keep exact same response type (`AggregatedAsset[]`)
- Run all existing integration tests with flag OFF
- Add new integration tests for flag ON
- Use TypeScript type system to enforce contract

### Secondary Risks

| Risk | Mitigation |
|------|-----------|
| RAG service crashes requests | Try-catch with fallback to Phase 1, comprehensive error logging |
| Performance regression | Logging reveals issues, instant rollback via `USE_RAG_PIPELINE=false` |
| A/B testing logic bugs | Unit tests for percentage routing, bounds checking (0-100) |
| Inconsistent results (RAG vs old) | Log both pipelines during rollout, compare results, adjust tuning |

### Rollback Plan

**Instant rollback**: Set `USE_RAG_PIPELINE=false` (no deployment needed)
**Partial rollback**: Set `RAG_ROLLOUT_PERCENTAGE=10` (test with 10% of traffic)
**Emergency**: Fallback logic automatically handles RAG failures

---

## Compatibility Verification

- [x] **No breaking changes** to `/api/suggestions` request/response schema
- [x] **Database changes**: None (Pinecone is additive, handled in Story 11.9)
- [x] **UI changes**: None (frontend unchanged)
- [x] **Performance impact**: Positive (2-5s vs 100-300s) with instant rollback capability

---

## Success Criteria

This story is complete when:

1. ✅ RAG service integrated into `/api/suggestions` endpoint
2. ✅ Feature flags working (can toggle RAG on/off without deployment)
3. ✅ A/B testing capability functional (can route X% to RAG)
4. ✅ Graceful fallback working (automatically uses Phase 1 if RAG fails)
5. ✅ All existing tests pass (API contract unchanged)
6. ✅ Performance improvement demonstrated (2-5s for 100 assets)
7. ✅ Comprehensive logging enables monitoring of both pipelines
8. ✅ Documentation updated (environment variables, rollback procedure)

---

## Technical Notes

### Key Constraints

- **Zero breaking changes**: Frontend must continue working without modification
- **Backward compatibility**: All three flows (original, Phase 1, RAG) must coexist
- **Safe rollout**: Must be able to rollback instantly via environment variable
- **Performance monitoring**: Must log timing for both pipelines to validate improvements

### Testing Strategy

1. **Unit tests**: A/B testing logic, percentage routing bounds
2. **Integration tests**:
   - Flag OFF → existing behavior
   - Flag ON → RAG pipeline behavior
   - RAG error → fallback to Phase 1
3. **Manual testing**: Toggle flags, verify response schema, check logs
4. **Performance testing**: Measure latency with 100 assets (target: 2-5s)

---

**Estimated Development Time**: 2-3 hours
**Complexity**: Low-Medium (integration follows existing patterns)
**Risk Level**: Low (feature flags + fallback + no breaking changes)

---

## Next Steps After Story Completion

1. Set `USE_RAG_PIPELINE=true` and `RAG_ROLLOUT_PERCENTAGE=10` (test with 10% traffic)
2. Monitor logs for errors, performance, result quality
3. Gradually increase `RAG_ROLLOUT_PERCENTAGE` (10% → 25% → 50% → 100%)
4. Compare Phase 1 vs RAG metrics (latency, cost, relevance quality)
5. Once stable at 100%, consider removing Phase 1 code (post-MVP)

---

**Story Status**: ✅ Ready for Development
**Prerequisites**: Stories 11.5-11.9 must be completed first
**Blocks**: None (this is the final story in Epic 11)

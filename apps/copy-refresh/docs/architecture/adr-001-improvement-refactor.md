# ADR-001: Improvement-Focused Refactor

**Status:** In Progress
**Date:** 2025-11-09
**Authors:** Winston (Architect), Multi-Agent Review Team
**Decision Type:** Architecture Evolution

---

## Context

CopyCleanup v5 has been successfully implemented with core features (balance sheet, replacement suggestions, variant generation). The system is functional but has identified quality issues, technical debt, and mocked integrations that need addressing before production deployment.

This ADR documents the decision to execute an **improvement-focused refactor** rather than continuing with new feature development. The goal is to solidify existing functionality, improve AI recommendation quality, and integrate with real Google Ads API.

### Current State Assessment

**What's Working:**
- Clean service layer architecture with strong separation of concerns
- Modern tech stack (React 19, Express 5, TypeScript, OpenAI SDK v6)
- Well-structured REST API with proper HTTP/business logic separation
- Comprehensive documentation (architecture docs, PRD, UX specs)
- Feature-complete MVP (balance sheet, replacements, variants, approval flow)

**What Needs Improvement:**
- AI recommendation quality (prompt engineering, validation)
- Critical bugs (suggestion mapping, duplicate detection)
- Technical debt (global state, cache invalidation, unused code)
- Mocked integrations (Google Ads API endpoints)
- Terminology inconsistencies (replacement vs. variant engines)

---

## Decision

Execute a **4-phase incremental refactor** focused on code quality, API integration, and AI improvements - in that order.

### Refactor Phases

**Phase 1: Code Quality & Cleanup** 🧹
**Priority:** HIGHEST (must be stable before API integration)

Objectives:
- Fix critical bugs
- Remove technical debt
- Clean up unused components
- Eliminate redundant code

Key Issues to Address:
- **Critical Bug:** Suggestion service returns different suggestions per asset instead of same top performers
- **Tech Debt:** Global variant ID counter (replace with UUID generator)
- **Tech Debt:** `aggregatedAssetsCache` never invalidates (add TTL or manual invalidation)
- **Code Cleanup:** Remove unused components from v4 migration
- **Code Cleanup:** DRY up duplicated logic (especially prompt functions)
- **Code Cleanup:** Extract magic numbers to configuration constants

**Phase 2: Google Ads API Integration** 🔌
**Priority:** HIGH (blocks production deployment)

Objectives:
- Replace mocked data with real Google Ads API data
- Integrate with existing dispatcher pattern
- Implement real approval/apply-changes flow

Key Work:
- Connect to Google Ads API through dispatcher
- Replace mocked `/api/apply-changes` endpoint
- Add real data fetching for assets, campaigns, ad groups
- Implement error handling for API failures

**Phase 3: AI Quality Improvements** 🎯
**Priority:** MEDIUM (quality enhancement)

Objectives:
- Improve variant generation quality
- Improve replacement suggestion relevance
- Optimize prompt engineering
- Add semantic scoring

Key Improvements:
- **Variant Generation:**
  - More precise, concise prompts with structured output
  - Pre-generation character limit enforcement (validate in prompt, not after)
  - Better temperature tuning for quality vs. variety
  - Near-duplicate detection to avoid similar variants
- **Replacement Suggestions:**
  - Remove hardcoded thresholds (CTR 3%, ROAS 2x) - use baseline volume + sort
  - Add semantic relevance scoring (Epic 8 stretch goal)
  - Fix suggestion mapping bug (return same top suggestions for all assets)
  - Improve de-duplication (catch near-duplicates, not just exact matches)

**Phase 4: Documentation Updates** 📚
**Priority:** MEDIUM (knowledge preservation)

Objectives:
- Document architectural decisions
- Update architecture docs to reflect changes
- Standardize terminology across codebase

Key Deliverables:
- This ADR (updated with actual implementation details post-refactor)
- `prompt-engineering-strategy.md` - Document AI prompt design patterns
- `recommendation-algorithm.md` - Document suggestion ranking logic
- Terminology audit - Standardize "Replacement Suggestion Engine" vs. "Variant Suggestion Engine"

---

## Terminology Standardization

Going forward, use this consistent naming:

| Engine | Data Source | Purpose | API Endpoint |
|--------|-------------|---------|--------------|
| **Replacement Suggestion Engine** | Existing copy (data-driven) | Find top performers from other ads | `POST /api/suggestions` |
| **Variant Suggestion Engine** | AI extrapolation (not data-grounded) | Generate new copy variations | `POST /api/generate-variants` |

**Rationale:** Clear distinction between data-driven recommendations and AI-generated content.

---

## Critical Issues Identified

### Issue 1: Suggestion Mapping Bug 🐛

**Current Behavior:**
```javascript
// WRONG: Each asset gets different suggestions
Input: [asset1, asset2, asset3, asset4, asset5]
Output: {
  asset1: [suggestion1, suggestion2, suggestion3],
  asset2: [suggestion4, suggestion5, suggestion6], // Different!
  asset3: [suggestion7, suggestion8, suggestion9],
}
```

**Expected Behavior:**
```javascript
// CORRECT: All assets get SAME top suggestions (unless de-duplicated)
Input: [asset1, asset2, asset3, asset4, asset5]
Output: {
  asset1: [topSuggestion1, topSuggestion2, topSuggestion3],
  asset2: [topSuggestion1, topSuggestion2, topSuggestion3], // SAME
  asset3: [topSuggestion1, topSuggestion2, topSuggestion3],
}
```

**Impact:** Critical - replacement suggestions are not returning the actual top performers.

**Location:** `backend/src/services/suggestions.service.ts` (likely in suggestion mapping logic)

---

### Issue 2: Hardcoded Thresholds ⚙️

**Current Implementation:**
```typescript
// backend/src/services/suggestions.service.ts:43
const metricThresholds: Record<OptimizationMetric, MetricThresholds> = {
  'CTR': { ctr: 3.0 },           // >= 3% CTR (too restrictive?)
  'ROAS': { roas: 2.0 },         // >= 2x ROAS (too restrictive?)
  'CVR': { cvr: 1.0 },           // >= 1% CVR
  // ...
};
```

**Problem:** Hardcoded thresholds are too restrictive and not tuned to real data.

**Proposed Solution:**
- Remove most thresholds
- Keep only baseline volume check (minimum impressions/clicks for statistical validity)
- Sort all qualifying assets by optimization metric
- Let data quality drive rankings, not arbitrary cutoffs

---

### Issue 3: Variant Generation Prompt Quality 📝

**Current Issues:**
- Prompts too verbose (more tokens = slower + more expensive)
- No structured output enforcement (parsing can fail)
- Character limit validated AFTER generation (wasteful if it fails)
- Temperature tuning needs optimization

**Proposed Improvements:**
- Concise prompts with clear structure
- Enforce 30-char limit IN THE PROMPT (e.g., "Output must be ≤30 chars")
- Use structured output (JSON mode or function calling)
- Test temperature values (currently 0.7, may need tuning)

**Location:** `backend/src/services/prompts.service.ts`

---

## Architecture Consistency Issue

**Documentation vs. Implementation Mismatch:**

**Architecture Docs Say:**
```
Variant Types: same-length, emotional, benefit-focused (3 types)
```

**Actual Implementation:**
```typescript
// backend/src/services/variants.service.ts:103
variantType: 'marginal-tweak'  // Only 1 type!
```

**Decision:** Keep `marginal-tweak` only for MVP. Document this as intentional scope reduction.

**Rationale:** Initial sprint focuses on refining existing functionality. Additional variant strategies can be added post-MVP if needed.

---

## Trade-offs

### Speed vs. Completeness
**Choice:** Prioritize code quality and API integration over AI perfection
**Rationale:** Stable, production-ready code is more valuable than perfect AI (which can be iterated on)

### Documentation Timing
**Choice:** 2-phase documentation (light now, comprehensive after code changes)
**Rationale:** Preserves current state while avoiding premature documentation of uncertain implementation details

### Semantic Scoring
**Choice:** Defer semantic relevance scoring to Phase 3 (not Phase 1)
**Rationale:** Requires LLM calls (adds cost/latency). Fix critical bugs and integrate API first.

---

## Consequences

**Positive:**
- ✅ Stable, production-ready codebase
- ✅ Real Google Ads API integration (no more mocks)
- ✅ Improved AI recommendation quality
- ✅ Reduced technical debt
- ✅ Better documentation and terminology consistency

**Negative:**
- ⚠️ Delays new feature development (acceptable - quality over quantity)
- ⚠️ Semantic scoring adds LLM overhead (mitigated by filter-first pattern)
- ⚠️ API integration complexity (mitigated by existing dispatcher pattern)

**Risks:**
- 🔴 API integration may reveal data model mismatches (mitigation: thorough testing)
- 🟡 Prompt changes may initially decrease quality (mitigation: A/B test prompts)
- 🟡 Removing thresholds may return too many suggestions (mitigation: tune limits)

---

## Implementation Plan

### Phase 1 Execution Order
1. Fix suggestion mapping bug (highest priority)
2. Remove unused components (quick win)
3. Replace global variant ID counter with UUID
4. Fix cache invalidation
5. Extract magic numbers to config
6. DRY up duplicated code

### Phase 2 Execution Order
1. Set up Google Ads API connection via dispatcher
2. Replace mock data loading with API calls
3. Implement `/api/apply-changes` with real API
4. Add error handling and retry logic
5. Test with real account data

### Phase 3 Execution Order
1. Optimize variant generation prompts
2. Remove hardcoded suggestion thresholds
3. Fix suggestion mapping logic
4. Add semantic scoring (optional - Epic 8)
5. Improve de-duplication logic

### Phase 4 Execution Order
1. Update this ADR with actual implementation details
2. Create `prompt-engineering-strategy.md`
3. Create `recommendation-algorithm.md`
4. Run terminology audit and update codebase
5. Update architecture shards to reflect changes

---

## Success Metrics

**Phase 1 (Code Quality):**
- Zero critical bugs remaining
- No unused components in codebase
- All magic numbers in config files
- Cache invalidation working correctly

**Phase 2 (API Integration):**
- `/api/apply-changes` successfully modifies real Google Ads assets
- Real data fetching working for assets, campaigns, ad groups
- Error handling gracefully manages API failures
- End-to-end flow works with live account

**Phase 3 (AI Quality):**
- Variant generation success rate >95%
- Variants meet quality standards (no duplicates, valid length)
- Suggestion relevance improved (qualitative assessment)
- Performance maintained (<10s for variant generation)

**Phase 4 (Documentation):**
- All architectural decisions documented in ADRs
- Terminology consistent across codebase, docs, and UI
- Architecture docs reflect actual implementation

---

## References

- **Archive:** `docs/archive/2025-11-09-pre-refactor/` - Snapshot of pre-refactor state
- **PRD:** `docs/prd/` - Living product requirements
- **Tech Stack:** `docs/architecture/tech-stack.md`
- **Coding Standards:** `docs/architecture/coding-standards.md`

---

## Revision History

| Date | Version | Changes | Author |
|------|---------|---------|--------|
| 2025-11-09 | 0.1 | Initial ADR - Refactor scope and intent documented | Winston (Architect) |
| TBD | 1.0 | Post-implementation update - Actual decisions and outcomes | TBD |

---

## Status Updates

**Current Phase:** Multi-Agent Review (identifying issues)
**Next Phase:** Phase 1 - Code Quality & Cleanup
**Estimated Completion:** TBD

**Phase 1 Status:** Not started
**Phase 2 Status:** Not started
**Phase 3 Status:** Not started
**Phase 4 Status:** In progress (this ADR created)

---

**NOTE:** This ADR is a **living document** that will be updated with actual implementation details, lessons learned, and final outcomes after code changes are complete.

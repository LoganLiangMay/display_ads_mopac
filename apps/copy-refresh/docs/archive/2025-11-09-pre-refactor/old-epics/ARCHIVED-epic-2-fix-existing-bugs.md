# Epic 2: Fix Existing Bugs (DEFERRED)

**Status**: DEFERRED - Stories moved to Epic 8 (Stretch Goals)
**Reason**: UI not yet visible, bugs unknown. Will address during post-MVP bug triage (Epic 8.6-8.8).

**Epic Goal**: ~~Stabilize codebase by fixing known bugs after cleanup, especially filtering issues.~~

**Integration Requirements**:
- Ensure filtering works correctly with existing schema (before new schema migration)
- Address performance issues if any
- Manual testing to catch regression issues from Epic 1

**Stories**:

## Story 2.1: Fix Filtering Bugs
As a user,
I want filtering to work correctly without bugs,
so that I can reliably filter assets by any column.

**Acceptance Criteria**:
1. Identify and document existing filter bugs
2. Fix filter logic (backend or frontend)
3. Test filtering on all existing columns
4. Filters execute in <500ms (NFR2)

**Integration Verification**:
- IV1: Filters work on Asset Text, Asset Type, all metrics
- IV2: No console errors during filtering
- IV3: Filter results are accurate

---

## Story 2.2: Address Performance Issues
As a user,
I want the balance sheet to load quickly,
so that I can work efficiently with existing data.

**Acceptance Criteria**:
1. Balance sheet loads existing assets in <2 seconds (NFR1)
2. Implement pagination or virtualization if needed
3. Optimize rendering performance

**Integration Verification**:
- IV1: Initial load meets NFR1
- IV2: Scrolling is smooth (virtualization working)
- IV3: No memory leaks

---

## Story 2.3: Manual Testing & Bug Triage
As a developer,
I want to manually test all existing features and fix critical bugs,
so that the base is stable before adding new features.

**Acceptance Criteria**:
1. Create manual testing checklist
2. Test all existing user flows
3. Fix critical bugs found during testing
4. Document known issues for post-MVP

**Integration Verification**:
- IV1: Existing user flows complete without errors
- IV2: Edge cases handled gracefully (no data, API errors, etc.)
- IV3: Known issues documented

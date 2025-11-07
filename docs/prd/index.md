# Marin Software - Ad Copy Optimization Tool (v5.0)

**Brownfield Enhancement PRD**

**Version**: 5.0
**Date**: 2025-11-05
**Status**: Active Planning
**Previous Version**: v4 (archived at `docs/archive/2025-11-05/`)

---

## Navigation

### Project Analysis
- [Intro Project Analysis and Context](./intro-project-analysis-and-context.md)

### Requirements
- [Requirements](./requirements.md)
  - Functional Requirements
  - Non-Functional Requirements
  - Compatibility Requirements

### Design & Architecture
- [UI Enhancement Goals](./ui-enhancement-goals.md)
- [Technical Constraints and Integration Requirements](./technical-constraints-and-integration-requirements.md)

### Epics & Stories
- [Epic and Story Structure](./epic-and-story-structure.md)

#### Individual Epics
1. [Epic 1: Remove Categorization & Brainstorming Logic](./epic-1-remove-categorization-brainstorming-logic.md) (FIRST - CLEANUP)
2. [Epic 2: Fix Existing Bugs](./epic-2-fix-existing-bugs.md) (SECOND - STABILIZE)
3. [Epic 3: Re-Mock Data with New Schema](./epic-3-re-mock-data-with-new-schema.md)
4. [Epic 4: Clean Up Balance Sheet UI](./epic-4-clean-up-balance-sheet-ui.md)
5. [Epic 5: Build Replace Losers Logic](./epic-5-build-replace-losers-logic.md) (MOST DIFFICULT)
6. [Epic 6: Build Generate Variants Logic](./epic-6-build-generate-variants-logic.md)
7. [Epic 7: Build Approval Actions](./epic-7-build-approval-actions.md) (MOCKED)
8. [Epic 8: Stretch Goals](./epic-8-stretch-goals.md) (POST-24HR MVP)

### Future Planning
- [Future Additions](./future-additions.md)

---

## Quick Summary

**Enhancement Type**: Major Feature Modification + UI/UX Overhaul

**What's Changing**:
- Remove entire AI categorization flow
- Replace with unified balance sheet approach
- 2 actions (Replace Losers, Generate Variants) vs old 4 paths
- Headlines ONLY for MVP (descriptions deferred)

**Impact**: Major (architectural changes required)

**Epic Structure**: 7 Sequential Epics + 1 Stretch Goal Epic (Epic 8 post-24hr MVP)

**Total Stories**: ~25 stories (21 MVP + 4 stretch)

---

## Key Documents

- **For Product Managers**: Start with [Intro Project Analysis](./intro-project-analysis-and-context.md) and [Requirements](./requirements.md)
- **For UX Designers**: Review [UI Enhancement Goals](./ui-enhancement-goals.md)
- **For Engineers**: Read [Technical Constraints](./technical-constraints-and-integration-requirements.md) and individual epic files
- **For Future Planning**: See [Future Additions](./future-additions.md)

---

## Parallelization Strategy

1. **Epic 1** (FIRST): Remove categorization & brainstorming - **must complete first**
2. **Epic 2** (SECOND): Fix existing bugs - **stabilize after cleanup**
3. **Epic 3-7**: Can be parallelized after Epic 1-2 complete

---

**Next Steps**: Begin Epic 1 (Remove Categorization) to enable parallel development.

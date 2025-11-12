# Archive: Pre-Refactor State (2025-11-09)

## Purpose

This archive captures the state of CopyCleanup architecture and analysis documentation immediately before a major improvement-focused refactor.

## What Was Archived

This snapshot preserves documentation describing the **current implementation** that is about to undergo significant changes:

**Architecture Docs:**
1. **backend-architecture.md** - Service layer architecture for suggestions and variants
2. **api-design-and-integration.md** - Current API endpoint specifications
3. **analysis-suggested-winners-logic.md** - Analysis of current suggestion algorithm
4. **EXECUTIVE-SUMMARY-suggested-winners.md** - Point-in-time executive summary

**Epic/Story Structure:**
5. **old-epics/** - Complete v5 epic structure (14 epic/story files)
   - See `old-epics/README.md` for details on archived epics

**Architecture Documentation:**
6. **old-architecture/** - Pre-refactor architecture docs (18 files)
   - See `old-architecture/README.md` for details on archived architecture docs

## Why This Archive Was Created

**Refactor Type:** Incremental improvement refactor (NOT a major rewrite)

**Goals:**
- Improve AI recommendation quality (variant generation, replacement suggestions)
- Fix critical bugs (suggestion mapping, duplicate detection)
- Clean up technical debt (unused components, global state, cache invalidation)
- Integrate Google Ads API (replace mocked endpoints)
- Improve documentation (terminology audit, ADRs)

**What's NOT Changing:**
- Core architecture patterns (client-server, service layer, REST APIs)
- Tech stack (React 19, Express 5, OpenAI SDK v6, TypeScript)
- Product vision (PRD remains living document - not archived)
- UX specifications (UI not being redesigned)

## Key Issues Identified

**Critical Bugs:**
- Suggestion service returns different suggestions per asset instead of same top performers
- No near-duplicate detection for variants
- Hardcoded thresholds too restrictive (CTR 3%, ROAS 2x)

**Technical Debt:**
- Global mutable state (variant ID counter)
- Cache never invalidates (aggregatedAssetsCache)
- Unused components and redundant code
- Magic numbers throughout codebase

**AI Quality Issues:**
- Prompts too verbose, lack structured output enforcement
- Character limit validation happens after generation (wasteful)
- Temperature tuning needed for better variant quality
- No semantic scoring for replacement suggestions

## Refactor Phases

**Phase 1: Code Quality & Cleanup**
- Remove unused components
- Fix critical bugs
- Refactor technical debt
- Clean up redundant code

**Phase 2: Google Ads API Integration**
- Connect to dispatcher
- Replace mocked endpoints with real API calls
- Add real data fetching

**Phase 3: AI Quality Improvements**
- Precise prompting with structured output
- Pre-generation validation (character limits)
- Remove hardcoded thresholds
- Terminology standardization (Replacement vs. Variant engines)

**Phase 4: Documentation Updates**
- Create comprehensive ADRs
- Update architecture docs
- Terminology audit across codebase

## Related Documentation

- **ADR:** See `docs/architecture/adr-001-improvement-refactor.md` for detailed decision rationale
- **Previous Archive:** `docs/archive/2025-11-05/` - Major v4→v5 pivot (categorization removal)
- **Current PRD:** `docs/prd/` - Living product requirements (not archived)

## Restoration

If you need to reference the pre-refactor implementation:
1. Review files in this archive folder
2. Compare with current versions to see what changed
3. Check ADR-001 for decision context

---

**Archive Date:** 2025-11-09
**Archived By:** Winston (BMad Architect)
**Refactor Status:** Pending - Multi-agent review in progress

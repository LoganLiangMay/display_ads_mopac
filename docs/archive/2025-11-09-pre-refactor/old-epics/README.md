# Old Epic/Story Structure (v5 Implementation)

**Archived:** 2025-11-09
**Reason:** Replaced with new refactor epic structure

---

## What Was Archived

This folder contains the original epic and story structure used to implement CopyCleanup v5. These epics guided the development from the v4→v5 pivot (removing categorization/brainstorming) through the current feature-complete MVP.

### **Archived Epics (14 files):**

**Core Implementation Epics:**
1. **Epic 1:** Remove Categorization & Brainstorming Logic
2. **Epic 2:** Fix Existing Bugs
3. **Epic 3:** Re-Mock Data with New Schema
4. **Epic 4:** Clean Up Balance Sheet UI
5. **Epic 5:** Build Replace Losers Logic
   - **Epic 5.1:** Redesign Replacement Panels
6. **Epic 6:** Build Generate Variants Logic
7. **Epic 7:** Build Approval Actions

**Advanced Features:**
8. **Epic 8:** Stretch Goals
9. **Epic 9:** Cleanup
10. **Epic 10:** Semantic Relevance Layer
11. **Epic 11:** RAG Pipeline
    - **Story 11.10:** (Individual story file)

**Planning Doc:**
- `epic-and-story-structure.md` - Original epic organization plan

---

## Why This Structure Was Archived

**Context:**
- These epics were **successfully completed** - v5 is feature-complete
- Current system works but has accumulated technical debt
- Moving to improvement-focused refactor (not new features)

**New Epic Structure:**
The project has transitioned to a new refactor-focused epic structure:
- **Epic Refactor-1:** Code Quality & Bug Fixes
- **Epic Refactor-2:** Google Ads API Integration
- **Epic Refactor-3:** AI Quality Improvements

**See:** `docs/prd/refactor-epic-overview.md` for the new structure

---

## Key Accomplishments from Original Epics

**What Was Built (v4 → v5):**
- ✅ Removed categorization and brainstorming features
- ✅ Built balance sheet UI for asset performance analysis
- ✅ Implemented "Replace Losers" flow (replacement suggestions)
- ✅ Implemented "Generate Variants" flow (AI-powered variants)
- ✅ Built approval/apply-changes modals
- ✅ Added semantic relevance scoring via RAG pipeline
- ✅ Integrated Pinecone vector search
- ✅ Created comprehensive UX specifications

**Technical Foundation:**
- React 19 frontend with shadcn/ui components
- Express 5 backend with OpenAI SDK v6
- TypeScript throughout (strict type checking)
- Mock data architecture (ready for real Google Ads API)
- Service layer pattern (clean separation of concerns)

---

## Migration Notes

**If you need to reference the old epic structure:**
1. Original epics lived in `docs/prd/epic-*.md`
2. These documented the v5 feature implementation
3. Most features are **complete and working**
4. New refactor epics focus on **improving** what exists

**What Changed:**
- Old epics: Feature development (build new functionality)
- New epics: Improvement-focused (refine existing functionality)

---

## Related Documentation

**Archive Root:** `docs/archive/2025-11-09-pre-refactor/`
- Architecture docs (pre-refactor state)
- Analysis docs (suggested-winners logic)
- Executive summary (point-in-time snapshot)

**Current PRD:** `docs/prd/`
- New refactor epics (Refactor-1, Refactor-2, Refactor-3)
- Refactor overview and technical findings
- General PRD docs (intro, requirements, constraints)

**ADR:** `docs/architecture/adr-001-improvement-refactor.md`
- Documents the decision to refactor vs. continue new features

---

## Restoration

If you need to revert to the old epic structure:
1. Copy files from this archive back to `docs/prd/`
2. Remove new refactor epics
3. Reference this README for context

**Note:** The **code** for v5 is still in place - only the epic planning docs were archived. The new refactor epics will improve the existing implementation.

---

**Archived By:** BMad Orchestrator
**Archive Date:** 2025-11-09
**Epic Status:** All epics completed successfully (v5 feature-complete)

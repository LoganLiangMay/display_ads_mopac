# Old Architecture Documentation (v5 Pre-Refactor)

**Archived:** 2025-11-09
**Reason:** Replaced with streamlined, refactor-focused architecture docs

---

## What Was Archived

This folder contains 18 architecture documents that described the v5 implementation before the improvement-focused refactor. These docs have been archived to prevent confusion and documentation drift.

### **Archived Architecture Docs (18 files):**

**Core Architecture:**
1. **backend-architecture.md** - Service layer architecture (v5 pre-refactor)
2. **frontend-architecture.md** - React component architecture (v5 pre-refactor)
3. **high-level-architecture.md** - System overview (v5 pre-refactor)
4. **api-design-and-integration.md** - API endpoints (v5 pre-refactor)
5. **api-specification.md** - Detailed API specs (v5 pre-refactor)

**Component & Data:**
6. **component-architecture.md** - UI component structure
7. **components.md** - Component details (redundant with #6)
8. **data-models.md** - Data models and interfaces
9. **data-models-and-schema-changes.md** - Schema evolution (redundant with #8)

**Process & Planning:**
10. **development-workflow.md** - Development processes (outdated)
11. **enhancement-scope-and-integration-strategy.md** - v4→v5 pivot strategy
12. **key-architecture-decisions.md** - Decision log (superseded by ADR-001)
13. **unified-project-structure.md** - Project organization

**Meta Docs:**
14. **introduction.md** - Architecture overview (redundant with index.md)
15. **table-of-contents.md** - TOC (redundant with index.md)
16. **next-steps.md** - Outdated future planning

**Future/Unimplemented:**
17. **monitoring.md** - Monitoring strategy (not implemented)
18. **security-and-performance.md** - Security/perf considerations (not detailed)

---

## Why These Were Archived

**Reasons for archiving:**
1. **Pre-refactor state** - Docs describe v5 before improvement refactor
2. **Redundancy** - Multiple docs covering same topics (data-models x2, components x2, etc.)
3. **Outdated** - Reference v4→v5 pivot that's complete
4. **Superseded** - ADR-001 replaces key-architecture-decisions.md
5. **Documentation drift** - Keeping 18+ architecture docs in sync is impractical

**New approach:**
- Small set of essential, timeless docs
- ADRs for architectural decisions
- Docs created in Phase 4 as needed

---

## What Replaced This Structure

**Streamlined Architecture Docs (6 files kept):**
1. **adr-001-improvement-refactor.md** - Decision rationale for refactor
2. **tech-stack.md** - Technology selection (timeless reference)
3. **coding-standards.md** - Code style and patterns (timeless reference)
4. **source-tree.md** - File organization (updated for refactor)
5. **testing-strategy.md** - Test approach (updated for refactor)
6. **index.md** - Navigation hub

**Future Docs (Phase 4):**
- `prompt-engineering-strategy.md` - AI prompt design patterns
- `recommendation-algorithm.md` - Suggestion ranking logic
- New ADRs as needed for major decisions

---

## Migration Notes

**If you need to reference old architecture:**
1. These docs describe the **v5 pre-refactor state**
2. For current architecture, see `docs/architecture/`
3. For refactor scope, see `docs/architecture/adr-001-improvement-refactor.md`

**What didn't change:**
- The **code** is still the same (v5 implementation works)
- Only the **documentation** was archived
- Refactor will improve existing code, not rewrite it

---

## Key Accomplishments from v5 Architecture

**What Was Built:**
- ✅ Clean service layer pattern (suggestions, variants, assets)
- ✅ React 19 frontend with shadcn/ui components
- ✅ Express 5 backend with OpenAI SDK v6
- ✅ TypeScript throughout with strict type checking
- ✅ REST API with proper error handling
- ✅ Mock data architecture (ready for real API)
- ✅ RAG pipeline with Pinecone vector search
- ✅ Semantic relevance scoring

**Technical Foundation:**
- Modern tech stack (React 19, Express 5, TypeScript 5.9)
- Feature-based component organization
- Service layer architecture
- Comprehensive UX specifications

---

## Restoration

If you need to revert to the old documentation structure:
1. Copy files from this archive back to `docs/architecture/`
2. Remove new streamlined docs
3. Reference this README for context

**Note:** The **implementation code** for v5 remains intact - only documentation was archived.

---

## Related Archives

**Epic/Story Structure:** `docs/archive/2025-11-09-pre-refactor/old-epics/`
- 14 epic/story files from v5 implementation

**Architecture Docs:** `docs/archive/2025-11-09-pre-refactor/`
- backend-architecture.md (duplicate of #1 above)
- api-design-and-integration.md (duplicate of #4 above)
- high-level-architecture.md (duplicate of #3 above)
- analysis-suggested-winners-logic.md
- EXECUTIVE-SUMMARY-suggested-winners.md

---

**Archived By:** Winston (Architect)
**Archive Date:** 2025-11-09
**Architecture Status:** v5 feature-complete, entering improvement refactor phase

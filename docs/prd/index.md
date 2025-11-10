# Copy Refresh - Improvement-Focused Refactor

**PRD Index**

**Version**: v5.1 (Refactor)
**Date**: 2025-11-09
**Status**: Planning Complete - Ready for Development
**Previous Version**: v5.0 epics archived at `docs/archive/2025-11-09-pre-refactor/old-epics/`

---

## 🎯 Current Phase: Improvement-Focused Refactor

CopyCleanup v5 is **feature-complete** with all core functionality working (balance sheet, replacement suggestions, variant generation, approval flow). This refactor improves code quality, integrates with Google Ads API, and optimizes AI performance.

**See:** [ADR-001: Improvement-Focused Refactor](../architecture/adr-001-improvement-refactor.md) for decision context

---

## 📚 Navigation

### **Planning & Overview**
- **[Refactor Epic Overview](./refactor-epic-overview.md)** ← Start here for execution roadmap
- [Technical Findings](./technical-findings-refactor.md) - Issues identified during multi-agent review

### **Refactor Epics (New Structure)**
1. **[Epic Refactor-1: Code Quality & Bug Fixes](./epic-refactor-1-code-quality.md)**
   - Priority: P0 - CRITICAL
   - Stories: 6 | Points: 12 | Effort: 6-8 hours dev + 3 hours testing
   - Fix critical suggestion mapping bug, remove tech debt, clean up code

2. **[Epic Refactor-2: Google Ads API Integration (Direct)](./epic-refactor-2-google-ads-integration.md)**
   - Priority: P0 - CRITICAL
   - Stories: 6 | Points: 15 | Effort: 8-12 hours dev + 3-4 hours testing
   - Target: Wednesday 2025-11-12
   - Connect directly to Google Ads API, fetch real data, apply changes

3. **[Epic Refactor-3: AI Quality Improvements](./epic-refactor-3-ai-quality.md)**
   - Priority: P1 - HIGH
   - Stories: 4 | Points: 12 | Effort: 6.5-9 hours dev + 2.5-3.5 hours testing
   - Optimize prompts, add structured output, improve cost/performance, add rate limiting

4. **[Epic Refactor-4: Production Readiness & Infrastructure](./epic-refactor-4-production-readiness.md)**
   - Priority: P2 - MEDIUM
   - Stories: 5 | Points: 13-16 | Effort: 10-16 hours dev + 4-6 hours testing
   - Unit testing framework, Dispatcher migration (when fixed), deploy to cloud (AWS/Vercel/Render)

### **Project Context (v5 Foundation)**
- [Intro Project Analysis and Context](./intro-project-analysis-and-context.md)
- [Requirements](./requirements.md) - Functional, non-functional, compatibility
- [UI Enhancement Goals](./ui-enhancement-goals.md)
- [Technical Constraints and Integration](./technical-constraints-and-integration-requirements.md)

### **Future Planning**
- [Future Additions](./future-additions.md) - Post-refactor feature ideas

---

## 📋 Refactor Execution Plan

### **Phase 1: Code Quality & Cleanup** 🧹
**Status:** Ready to Start
**Duration:** ~1-2 days

**Stories:**
1. Fix suggestion mapping bug (CRITICAL) - `epic-refactor-1-code-quality.md#story-11`
2. Audit and remove unused components
3. Create centralized configuration
4. Replace variant ID counter with UUID
5. Add cache invalidation
6. Remove hardcoded metric thresholds

### **Phase 2: Google Ads API Integration (Direct)** 🔌
**Status:** Ready to Start
**Duration:** ~2-3 days (Target: Wednesday)

**Stories:**
1. Set up Google Ads API client (direct) - `epic-refactor-2-google-ads-integration.md#story-21`
2. Fetch real asset data via GAQL
3. Implement asset labeling (local storage for MVP)
4. Apply changes to real assets
5. Performance tracking (before/after)
6. Toggle real vs mock data

**Note:** Connects **directly** to Google Ads API (not Dispatcher). Dispatcher integration moved to Phase 4.

### **Phase 3: AI Quality Improvements** 🎯
**Status:** Ready (Execute AFTER Phase 2)
**Duration:** ~1-2 days

**Stories:**
1. Optimize prompt templates (30-50% reduction) - `epic-refactor-3-ai-quality.md#story-31`
2. Add character limit pre-enforcement
3. Implement structured output

### **Phase 4: Production Readiness & Infrastructure** 🚀
**Status:** Ready (Optional - Execute as needed)
**Duration:** ~3-5 days

**Stories:**
1. Implement unit test framework (Vitest + Jest) - `epic-refactor-4-production-readiness.md#story-45`
2. Migrate to Dispatcher integration (when fixed) - `epic-refactor-4-production-readiness.md#story-41`
3. Deploy backend to cloud (Render/AWS/Railway)
4. Deploy frontend to cloud (Vercel/Netlify)
5. Add deployment documentation

**Note:** Story 4.1 (Dispatcher) can be skipped if Dispatcher still broken. Story 4.5 (Testing) is critical for production readiness. Stories 4.2-4.4 (Deployment) can proceed independently.

### **Phase 5: Documentation Updates** 📚
**Status:** Not Planned Yet
**Duration:** TBD

**Tasks:**
- Update ADR-001 with actual implementation details
- Create `prompt-engineering-strategy.md`
- Create `recommendation-algorithm.md`
- Update architecture docs to reflect changes

---

## 🔑 Key Resources

### **For Product Managers:**
- [Refactor Epic Overview](./refactor-epic-overview.md) - Roadmap and priorities
- [Technical Findings](./technical-findings-refactor.md) - Issues to address

### **For Developers:**
- [Epic Refactor-1](./epic-refactor-1-code-quality.md) - Start here
- [Epic Refactor-2](./epic-refactor-2-google-ads-integration.md) - Google Ads integration
- [Technical Findings](./technical-findings-refactor.md) - Detailed technical issues

### **For Architects:**
- [ADR-001](../architecture/adr-001-improvement-refactor.md) - Refactor decision rationale
- [Archive](../archive/2025-11-09-pre-refactor/) - Pre-refactor state snapshot

### **For QA/Testing:**
- Epic acceptance criteria in each epic file
- Testing requirements in [Technical Findings](./technical-findings-refactor.md)

---

## 📊 Success Metrics

### **Phase 1 Success:**
- ✅ Suggestion mapping returns SAME top suggestions for all assets
- ✅ Zero unused components in codebase
- ✅ All config values centralized
- ✅ Zero global mutable state
- ✅ Cache invalidates correctly

### **Phase 2 Success:**
- ✅ Backend connects to Dispatcher
- ✅ Real Google Ads data displays in UI
- ✅ Changes can be applied to real assets
- ✅ Performance tracking shows before/after metrics
- ✅ Demo-ready with real customer data

### **Phase 3 Success:**
- ✅ Prompts reduced by 30-50% (cost savings)
- ✅ Character limit enforced in prompt (0% failures)
- ✅ JSON parsing never fails (100% structured output)
- ✅ Variant generation success rate >95%

---

## 🗂️ Archive Information

### **v5.0 Epic Structure (Archived)**
The original v5 implementation epics (Epic 1-11) have been **successfully completed** and archived.

**Location:** `docs/archive/2025-11-09-pre-refactor/old-epics/`

**What was archived:**
- 14 epic/story files (Epic 1-11 + supporting docs)
- All v5 feature development planning
- Original epic-and-story-structure.md

**Why archived:**
- v5 is feature-complete and working
- New refactor epics focus on improvement, not new features
- Prevents confusion between old and new epic structures

**See:** `docs/archive/2025-11-09-pre-refactor/old-epics/README.md` for details

---

## 🚀 Quick Start

**Ready to start development?**

1. **Review the plan:** Read [Refactor Epic Overview](./refactor-epic-overview.md)
2. **Understand issues:** Review [Technical Findings](./technical-findings-refactor.md)
3. **Choose phase:** Start with Phase 1 or jump to Phase 2 (Wednesday target)
4. **Execute:** Follow epic stories sequentially

**Recommended:** Start with Epic Refactor-1 (Code Quality) to establish stable foundation

---

**Last Updated:** 2025-11-09 by BMad Orchestrator
**Status:** Planning complete, ready for development

# Refactor Epic Overview

**Document Type:** Epic Planning Overview
**Date:** 2025-11-09
**Author:** John (PM)
**Status:** Ready for Development

---

## Purpose

This document provides a high-level overview of the improvement-focused refactor epic structure, priorities, and execution plan. Use this as the roadmap for implementing Phase 1 (Code Quality) and Phase 3 (AI Quality) improvements.

---

## Refactor Phases

| Phase | Focus | Priority | Status | Epics |
|-------|-------|----------|--------|-------|
| **Phase 1** | Code Quality & Cleanup | P0 - CRITICAL | Ready | Epic Refactor-1 |
| **Phase 2** | Google Ads API Integration (Direct) | P0 - CRITICAL | ✅ Ready | Epic Refactor-2 |
| **Phase 3** | AI Quality + Rate Limiting | P1 - HIGH | Ready | Epic Refactor-3 |
| **Phase 4** | Testing + Deployment | P2 - MEDIUM | ✅ Ready | Epic Refactor-4 |
| **Phase 5** | Documentation Updates | P3 - LOW | Not Planned Yet | TBD |

---

## Epic Summary

### Epic Refactor-1: Code Quality & Bug Fixes ✅ READY

**File:** `docs/prd/epic-refactor-1-code-quality.md`
**Priority:** P0 - CRITICAL
**Story Points:** 12
**Estimated Effort:** 6-8 hours dev + 3 hours testing
**Status:** Ready to Start

**Stories:**
1. **Story 1.1:** Fix suggestion mapping bug (P0, 3 pts) 🔴 CRITICAL
2. **Story 1.2:** Audit and remove unused components (P1, 2 pts)
3. **Story 1.3:** Create centralized configuration (P1, 2 pts)
4. **Story 1.4:** Replace variant ID counter with UUID (P2, 1 pt)
5. **Story 1.5:** Add cache invalidation (P2, 2 pts)
6. **Story 1.6:** Remove hardcoded metric thresholds (P2, 2 pts)

**Key Deliverables:**
- ✅ Suggestion mapping returns SAME top suggestions for all assets
- ✅ Zero unused components in codebase
- ✅ All configuration centralized in `config.ts`
- ✅ Zero global mutable state
- ✅ Cache invalidates correctly
- ✅ Suggestions filtered by volume only

**Dependencies:**
- Blocks: Phase 2 (Google Ads API Integration)
- Blocked By: None (can start immediately)

---

### Epic Refactor-2: Google Ads API Integration (Direct) ✅ READY

**File:** `docs/prd/epic-refactor-2-google-ads-integration.md`
**Priority:** P0 - CRITICAL
**Story Points:** 15
**Estimated Effort:** 8-12 hours dev + 3-4 hours testing
**Status:** Ready to Start
**Target:** Wednesday 2025-11-12

**Stories:**
1. **Story 2.1:** Set up Google Ads API client (P0, 3 pts)
2. **Story 2.2:** Fetch real asset data via GAQL (P0, 4 pts)
3. **Story 2.3:** Implement asset labeling (P1, 2 pts)
4. **Story 2.4:** Apply changes to real assets (P1, 3 pts)
5. **Story 2.5:** Performance tracking (before/after) (P2, 2 pts)
6. **Story 2.6:** Toggle real vs mock data (P2, 1 pt)

**Key Deliverables:**
- ✅ Connect Express backend **directly** to Google Ads API
- ✅ Fetch real Google Ads asset performance data
- ✅ Apply changes to real assets via API
- ✅ Track performance before and after changes
- ✅ Demo-ready with real customer data (on localhost)

**Technical Stack:**
- `google-ads-api` npm package (already installed)
- OAuth 2.0 authentication (refresh token in `.env`)
- GAQL queries for data fetching
- Customer ID: Hardcoded in `.env` file

**Note:** Dispatcher integration moved to **Phase 4** (Dispatcher currently broken)

**Dependencies:**
- Blocks: Phase 3 (AI Quality - need real data first)
- Blocked By: Phase 1 (Code Quality - should complete first)
- External: Google Ads OAuth credentials (setup required)

---

### Epic Refactor-3: AI Quality Improvements ✅ READY

**File:** `docs/prd/epic-refactor-3-ai-quality.md`
**Priority:** P1 - HIGH
**Story Points:** 12
**Estimated Effort:** 6.5-9 hours dev + 2.5-3.5 hours testing
**Status:** Ready (execute AFTER Phase 2)

**Stories:**
1. **Story 3.1:** Optimize prompt templates (P1, 5 pts)
2. **Story 3.2:** Add character limit pre-enforcement (P2, 2 pts)
3. **Story 3.3:** Implement structured output (P2, 3 pts)
4. **Story 3.4:** Add rate limiting for external APIs (P1, 2 pts)

**Key Deliverables:**
- ✅ Prompts reduced by 30-50% in length
- ✅ Character limit enforced in prompt (0% post-validation failures)
- ✅ JSON parsing never fails (100% structured output)
- ✅ Variant generation success rate >95%
- ✅ Cost reduced by 20-30%
- ✅ No rate limit errors from external APIs (OpenAI, Google Ads)

**Dependencies:**
- Blocks: None
- Blocked By: Phase 2 (Google Ads API Integration)

---

### Epic Refactor-4: Production Readiness & Infrastructure ✅ READY

**File:** `docs/prd/epic-refactor-4-production-readiness.md`
**Priority:** P2 - MEDIUM
**Story Points:** 13-16
**Estimated Effort:** 10-16 hours dev + 4-6 hours testing
**Status:** Ready (execute AFTER Phase 3)

**Stories:**
1. **Story 4.5:** Implement unit test framework (P0, 5-6 pts) 🔴 CRITICAL
2. **Story 4.1:** Migrate to Dispatcher integration (P1, 4 pts) - *when Dispatcher is fixed*
3. **Story 4.2:** Deploy backend to cloud (P1, 3-4 pts)
4. **Story 4.3:** Deploy frontend to cloud (P1, 2 pts)
5. **Story 4.4:** Add deployment documentation (P2, 1 pt)

**Key Deliverables:**
- ✅ Unit test framework established (Vitest frontend, Jest backend)
- ✅ Critical paths covered by tests (>50% coverage)
- ✅ Tests run successfully with `npm test`
- ✅ Backend migrated to Dispatcher (or feature-flagged for later)
- ✅ Backend deployed to cloud (Render, AWS ECS, Railway, or Fly.io)
- ✅ Frontend deployed to cloud (Vercel or Netlify)
- ✅ Full end-to-end flow works in production
- ✅ Demo URL accessible from anywhere
- ✅ Deployment documentation complete
- ✅ Testing documentation updated (YOLO → Automated)

**Testing Stack:**
- **Frontend:** Vitest + React Testing Library + jsdom
- **Backend:** Jest + ts-jest
- **Coverage:** >50% for critical paths (suggestions, variants, filters)

**Deployment Options:**
- **Backend:** Render.com (recommended for MVP), AWS ECS, Railway, Fly.io
- **Frontend:** Vercel (recommended), Netlify, AWS S3+CloudFront
- **Cost:** $0/month on free tiers 🎉

**Dependencies:**
- Blocks: None
- Blocked By: Phase 2 (Google Ads API Integration)
- External: Dispatcher fix (for Story 4.1), cloud platform accounts

---

## Execution Plan

### Immediate Actions (Week 1)

**Phase 1: Code Quality & Bug Fixes**

1. **Day 1: Critical Bug Fix**
   - Story 1.1: Fix suggestion mapping bug
   - Test thoroughly
   - Deploy to dev/staging

2. **Day 2-3: Technical Debt**
   - Story 1.2: Audit and remove unused components
   - Story 1.3: Create centralized configuration
   - Story 1.4: Replace variant ID counter with UUID

3. **Day 4: Cache & Thresholds**
   - Story 1.5: Add cache invalidation
   - Story 1.6: Remove hardcoded metric thresholds

4. **Day 5: Testing & Deployment**
   - Full regression testing
   - Code review
   - Deploy Phase 1 to production

---

### Future Actions (After Phase 2)

**Phase 3: AI Quality Improvements**

1. **Week N: Prompt Optimization**
   - Story 3.1: Optimize all prompt templates
   - A/B test old vs new prompts
   - Measure quality, cost, performance

2. **Week N+1: Validation, Output & Rate Limiting**
   - Story 3.2: Add character limit pre-enforcement
   - Story 3.3: Implement structured output
   - Story 3.4: Add rate limiting for external APIs
   - Deploy to staging, monitor for 1 week

3. **Week N+2: Production Deployment**
   - Deploy to production
   - Monitor metrics (cost, performance, reliability)
   - Iterate based on data

---

## Success Metrics

### Phase 1 Success Criteria

| Metric | Target | Measurement |
|--------|--------|-------------|
| Critical bugs fixed | 1/1 | Suggestion mapping works correctly |
| Unused components removed | 7 files | Codebase cleanup |
| Configuration centralized | 100% | All magic numbers in config.ts |
| Global state removed | 0 instances | UUID replaces counter |
| Cache invalidates | Yes | Fresh data on reload |
| Threshold filtering | Volume only | No CTR/ROAS cutoffs |

### Phase 3 Success Criteria

| Metric | Baseline | Target | Improvement |
|--------|----------|--------|-------------|
| Avg tokens/request | 150 | 75-105 | 30-50% ↓ |
| Avg response time | 2-3s | 1.5-2.5s | 10-20% ↓ |
| Success rate | 92% | ≥95% | 3%+ ↑ |
| Char limit failures | 5-8% | <1% | 85%+ ↓ |
| JSON parse failures | ~2% | 0% | 100% ↓ |
| Cost per 100 variants | $X | $0.7-0.8X | 20-30% ↓ |

---

## Risk Assessment

### Phase 1 Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Suggestion mapping fix introduces new bug | LOW | HIGH | Thorough testing, code review |
| Unused components actually used | MEDIUM | LOW | Audit carefully before deleting |
| Config changes break existing code | LOW | MEDIUM | Test with default + custom env vars |
| UUID format breaks frontend | LOW | MEDIUM | Update frontend Variant interface |

### Phase 3 Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Concise prompts reduce quality | MEDIUM | HIGH | A/B test, revert if quality drops |
| Structured output not supported | LOW | HIGH | Verify GPT-4o-mini supports it |
| Cost savings don't materialize | LOW | LOW | Track metrics, adjust if needed |

---

## Rollback Plan

**Phase 1 Rollback:**
1. Git revert to pre-refactor commit
2. Restore from archive: `docs/archive/2025-11-09-pre-refactor/`
3. Redeploy previous version
4. Investigate root cause

**Phase 3 Rollback:**
1. Revert prompts to old version in `prompts.service.ts`
2. Remove `response_format` parameter
3. Deploy within 5 minutes
4. Monitor metrics to verify rollback successful

---

## Communication Plan

**Stakeholders:**
- Dev Team: Daily standup updates
- QA Team: Test plan review before each phase
- Product Owner: Weekly progress report
- End Users: No communication needed (internal refactor)

**Status Updates:**
- Daily: Slack updates on story completion
- Weekly: Epic progress report
- Phase Complete: Full summary with metrics

---

## Budget & Resources

**Phase 1:**
- Dev Time: 6-8 hours
- Testing Time: 3 hours
- Total: ~9-11 hours (~1.5 dev days)

**Phase 3:**
- Dev Time: 6.5-9 hours
- Testing Time: 2.5-3.5 hours
- Total: ~9-12.5 hours (~1.5-2 dev days)

**Phase 4 (Optional):**
- Dev Time: 10-16 hours
- Testing Time: 4-6 hours
- Total: ~14-22 hours (~2-3 dev days)

**Grand Total (Phases 1-4):** ~42-56.5 hours (~6-8 dev days)

**Cost Savings (Phase 3):**
- Annual: ~$54/year in OpenAI costs
- ROI: 540% (1-year payback period: ~1.5 months)

---

## Documentation Updates Required

**Phase 1 Completion:**
- Update ADR-001 with actual implementation details
- Update `backend-architecture.md` to reflect config.ts

**Phase 3 Completion:**
- Create `prompt-engineering-strategy.md`
- Update ADR-001 with AI quality improvements

**Phase 4 (Future):**
- Full documentation audit
- Terminology standardization
- Architecture docs refresh

---

## Next Steps

**Immediate (Today):**
1. Review and approve Epic Refactor-1
2. Transform to Dev agent
3. Start Story 1.1 (critical bug fix)

**This Week:**
1. Complete Phase 1 (all 6 stories)
2. Deploy to dev/staging
3. Full regression testing

**After Phase 2:**
1. Review and approve Epic Refactor-3
2. Execute AI quality improvements
3. Measure and report on success metrics

**After Phase 3 (Optional/As Needed):**
1. Execute Epic Refactor-4 if ready to deploy
2. Skip Story 4.1 (Dispatcher) if Dispatcher still broken
3. Deploy to cloud (Stories 4.2-4.4) for demos/testing
4. Revisit Dispatcher migration when it's fixed

---

## Related Documentation

- **Epics:**
  - `docs/prd/epic-refactor-1-code-quality.md`
  - `docs/prd/epic-refactor-2-google-ads-integration.md`
  - `docs/prd/epic-refactor-3-ai-quality.md`
  - `docs/prd/epic-refactor-4-production-readiness.md`

- **Technical:**
  - `docs/prd/technical-findings-refactor.md`
  - `docs/architecture/adr-001-improvement-refactor.md`

- **Archive:**
  - `docs/archive/2025-11-09-pre-refactor/`

- **Standards:**
  - `docs/architecture/coding-standards.md`
  - `docs/architecture/tech-stack.md`

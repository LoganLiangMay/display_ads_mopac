# Epic 1: Code Quality & Bug Fixes

**Epic ID:** Epic 1
**Status:** Not Started
**Priority:** P0 - CRITICAL
**Created:** 2025-11-09
**Updated:** 2025-11-10 (Standardized naming to Epic 1)
**Target Phase:** Phase 1 (Code Quality & Cleanup)
**Story Points:** 20
**Estimated Effort:** 11-16 hours dev + 5.5 hours testing

---

## Epic Summary

Fix critical bugs in the replacement suggestion engine, remove technical debt, and clean up unused code from v4 migration. This epic must be completed before Phase 2 (Google Ads API Integration) to ensure a stable foundation.

---

## Business Value

**Problem Statement:**
The replacement suggestion engine has a critical bug that returns different suggestions for each selected asset instead of returning the same top-performing headlines to all underperformers. Additionally, the codebase has accumulated technical debt (global mutable state, cache invalidation issues, hardcoded values) and unused components from the v4→v5 migration that increase maintenance burden.

**Impact:**
- **Bug Impact:** Users cannot effectively replace multiple underperforming assets with the same top performer (core product value broken)
- **Tech Debt Impact:** Production deployment blocked by non-scalable patterns (global state, cache staleness)
- **Code Bloat Impact:** Unused components slow down development and increase bundle size

**Success Metrics:**
- ✅ Suggestion mapping returns SAME top suggestions for all selected assets
- ✅ Zero unused components in codebase (7 candidates removed)
- ✅ All configuration centralized in `config.ts`
- ✅ Zero global mutable state in services
- ✅ Cache invalidates correctly when data reloads
- ✅ Suggestions filtered by volume only (no restrictive metric thresholds)
- ✅ No duplicate code patterns (DRY principle enforced)
- ✅ All functions follow single responsibility principle
- ✅ Service layer pattern consistently applied

---

## User Stories

### Story 1.1: Fix Suggestion Mapping Bug 🔴 CRITICAL

**Priority:** P0
**Story Points:** 3
**Effort:** 2-3 hours dev + 1 hour testing

**As a** Google Ads manager
**I want** all selected underperforming assets to receive the SAME top-performing replacement suggestions
**So that** I can efficiently replace multiple losers with proven winners in a single action

**Acceptance Criteria:**
- [ ] When I select 5 underperforming assets and request suggestions
- [ ] Then all 5 assets receive the SAME top suggestion text (not different suggestions per asset)
- [ ] And suggestions are de-duplicated only against assets already in each asset's ad (via ad context)
- [ ] And aggregated metrics are correctly displayed for each suggestion
- [ ] And the RAG pipeline returns candidates ONCE (not per asset)

**Technical Details:**

**Current Bug:**
```typescript
// backend/src/routes/api.ts:272-401
const usedSuggestions = new Set<string>(); // WRONG - prevents reuse

for (let i = 0; i < assetIds.length; i++) {
  const unusedCandidates = ragCandidates.filter(
    c => !usedSuggestions.has(c.assetText)
  ); // Each asset gets different suggestion
  usedSuggestions.add(bestCandidate.assetText);
}
```

**Fix Required:**
1. Remove global `usedSuggestions` Set
2. Get top N candidates ONCE before asset loop
3. Return same suggestions for all assets
4. De-duplicate only against each asset's specific ad context

**Files to Modify:**
- `backend/src/routes/api.ts:272-401`

**Testing:**
1. Select 5 underperforming assets with different `assetTextId` values
2. Request suggestions with ROAS optimization metric
3. Verify response:
   ```json
   {
     "asset1": { "suggestion": "Top Performer 1", "metrics": {...} },
     "asset2": { "suggestion": "Top Performer 1", "metrics": {...} }, // SAME
     "asset3": { "suggestion": "Top Performer 1", "metrics": {...} },
     "asset4": { "suggestion": "Top Performer 1", "metrics": {...} },
     "asset5": { "suggestion": "Top Performer 1", "metrics": {...} }
   }
   ```
4. Verify de-duplication works (suggestion not returned if already in ad)

---

### Story 1.2: Audit and Remove Unused Components

**Priority:** P1
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing

**As a** developer
**I want** unused components from v4 removed
**So that** the codebase is cleaner, easier to maintain, and has a smaller bundle size

**Acceptance Criteria:**
- [ ] When I search for imports of each candidate component
- [ ] Then I can identify which components are unused
- [ ] And I delete all unused components
- [ ] And the application builds successfully
- [ ] And no import errors occur

**Components to Audit:**

| Component | File | Audit Command |
|-----------|------|---------------|
| ConfigureThresholds | `frontend/src/components/ConfigureThresholds.tsx` | `grep -r "ConfigureThresholds" frontend/src/` |
| BulkActionsBar | `frontend/src/components/BulkActionsBar.tsx` | `grep -r "BulkActionsBar" frontend/src/` |
| EmptyFilterState | `frontend/src/components/EmptyFilterState.tsx` | `grep -r "EmptyFilterState" frontend/src/` |
| ExpandIcon | `frontend/src/components/ExpandIcon.tsx` | `grep -r "ExpandIcon" frontend/src/` |
| ResultCount | `frontend/src/components/ResultCount.tsx` | `grep -r "ResultCount" frontend/src/` |
| FilterChip | `frontend/src/components/FilterChip.tsx` | `grep -r "FilterChip" frontend/src/` |
| FilterConfigModal | `frontend/src/components/FilterConfigModal.tsx` | `grep -r "FilterConfigModal" frontend/src/` |

**Process:**
1. Run audit command for each component
2. If no imports found (except in component itself), mark for deletion
3. Delete component file
4. Run `npm run build` to verify no errors
5. Commit with message: "Remove unused component: {ComponentName}"

**Testing:**
- Frontend builds without errors
- All existing features work (balance sheet, suggestions, variants)
- No console errors related to missing imports

---

### Story 1.3: Create Centralized Configuration

**Priority:** P1
**Story Points:** 2
**Effort:** 1 hour dev + 30 min testing

**As a** developer
**I want** all configuration values centralized in `config.ts`
**So that** I can easily tune settings via environment variables without code changes

**Acceptance Criteria:**
- [ ] When I review the codebase
- [ ] Then all magic numbers and hardcoded values are in `backend/src/config.ts`
- [ ] And all config values support env var overrides
- [ ] And services import from `config` instead of hardcoding values
- [ ] And I can override any config value via `.env` file

**Config Structure:**
```typescript
// backend/src/config.ts (NEW FILE)
export const config = {
  openai: {
    apiKey: process.env.OPENAI_API_KEY!,
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    temperature: parseFloat(process.env.OPENAI_TEMP || '0'),
    maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '150'),
  },
  suggestions: {
    minSampleSize: parseInt(process.env.MIN_SAMPLE_SIZE || '100'),
    candidateLimit: parseInt(process.env.CANDIDATE_LIMIT || '100'),
    filterFirstEnabled: process.env.FILTER_FIRST_ENABLED === 'true',
  },
  variants: {
    concurrencyLimit: parseInt(process.env.VARIANT_CONCURRENCY || '10'),
    count: 3, // Fixed for MVP
  },
};
```

**Files to Create:**
- `backend/src/config.ts`

**Files to Update:**
- `backend/src/services/suggestions.service.ts` (import config.suggestions)
- `backend/src/services/variants.service.ts` (import config.variants)
- `backend/src/routes/api.ts` (import config.suggestions for candidate limit)
- `backend/src/services/openai.service.ts` (import config.openai)

**Testing:**
1. Set custom env vars in `.env`:
   ```
   MIN_SAMPLE_SIZE=200
   VARIANT_CONCURRENCY=5
   OPENAI_TEMP=0.5
   ```
2. Start backend
3. Verify config values are loaded correctly (add console.log)
4. Test with default values (no env vars)
5. Verify defaults work

---

### Story 1.4: Replace Variant ID Counter with UUID

**Priority:** P2
**Story Points:** 1
**Effort:** 30 min dev + 15 min testing

**As a** developer
**I want** variant IDs generated using UUIDs instead of a global counter
**So that** the system works correctly in distributed/serverless environments

**Acceptance Criteria:**
- [ ] When variants are generated
- [ ] Then each variant has a unique UUID (not incremental number)
- [ ] And concurrent requests don't generate duplicate IDs
- [ ] And the `Variant` interface supports string IDs

**Technical Changes:**

**Before:**
```typescript
// backend/src/services/variants.service.ts:12
let variantIdCounter = 1000000000; // Global mutable state
```

**After:**
```typescript
import { randomUUID } from 'crypto';

// Generate UUID for each variant
const variantId = randomUUID(); // e.g., "550e8400-e29b-41d4-a716-446655440000"
```

**Files to Update:**
- `backend/src/services/variants.service.ts:12`
- `types/models.ts` (update `Variant.id` to `string` if currently `number`)

**Testing:**
1. Generate variants for 10 assets concurrently
2. Verify all variant IDs are unique (no duplicates)
3. Verify IDs match UUID format (36 chars with hyphens)
4. Verify frontend displays variant IDs correctly

---

### Story 1.5: Add Cache Invalidation

**Priority:** P2
**Story Points:** 2
**Effort:** 1 hour dev + 30 min testing

**As a** developer
**I want** the aggregated assets cache to invalidate when data changes
**So that** suggestions always use fresh data and never return stale results

**Acceptance Criteria:**
- [ ] When assets data is reloaded
- [ ] Then the aggregated assets cache is cleared
- [ ] And subsequent suggestion requests use the new data
- [ ] And cache performance is maintained (don't invalidate too frequently)

**Technical Changes:**

**Add cache clearing:**
```typescript
// backend/src/services/suggestions.service.ts
let aggregatedAssetsCache: AggregatedAsset[] | null = null;

export function clearAggregatedCache() {
  aggregatedAssetsCache = null;
  console.log('[CACHE] Aggregated assets cache cleared');
}

// Call this when assets reload
```

**Update assets service:**
```typescript
// backend/src/services/assets.service.ts
import { clearAggregatedCache } from './suggestions.service';

export function loadAssets() {
  // ... load assets logic
  clearAggregatedCache(); // Clear cache when new data loads
}
```

**Files to Update:**
- `backend/src/services/suggestions.service.ts:19` (add clearAggregatedCache function)
- `backend/src/services/assets.service.ts` (call clearAggregatedCache on reload)

**Testing:**
1. Load assets data
2. Request suggestions (cache populated)
3. Modify assets data and reload
4. Request suggestions again
5. Verify new data is reflected (not cached stale data)
6. Check console logs for cache clear messages

---

### Story 1.6: Remove Hardcoded Metric Thresholds

**Priority:** P2
**Story Points:** 2
**Effort:** 1 hour dev + 30 min testing

**As a** Google Ads manager
**I want** suggestions filtered only by minimum volume (clicks), not restrictive metric thresholds
**So that** I see all statistically valid suggestions sorted by performance (not arbitrarily filtered out)

**Acceptance Criteria:**
- [ ] When I request suggestions with any optimization metric
- [ ] Then candidates are filtered only by minimum clicks (100 for statistical validity)
- [ ] And all qualifying candidates are sorted by the optimization metric
- [ ] And no candidates are filtered out due to CTR <3% or ROAS <2x thresholds
- [ ] And I see more suggestion candidates than before

**Technical Changes:**

**Before:**
```typescript
const metricThresholds: Record<OptimizationMetric, MetricThresholds> = {
  'CTR': { ctr: 3.0 },   // TOO RESTRICTIVE
  'ROAS': { roas: 2.0 }, // TOO RESTRICTIVE
  'CVR': { cvr: 1.0 },
  // ...
};
```

**After:**
```typescript
const metricThresholds: Record<OptimizationMetric, MetricThresholds> = {
  'CTR': { clicks: 100 },   // Only volume check
  'ROAS': { clicks: 100 },  // Only volume check
  'CVR': { clicks: 100 },
  'CPC': { clicks: 100 },
  'CPA': { clicks: 100 },
  'Impressions': { impressions: 1000 },
  'Clicks': { clicks: 100 },
  'Conversions': { conversions: 10 },
  'Revenue': { revenue: 100.0 },
  'Spend': {},
};
```

**Files to Update:**
- `backend/src/services/suggestions.service.ts:53-62`

**Testing:**
1. Request suggestions with ROAS optimization
2. Count number of candidates returned
3. Verify candidates with ROAS <2x are included (if clicks ≥100)
4. Verify candidates are sorted by ROAS descending
5. Compare with old behavior (should return MORE candidates)

---

### Story 1.7: Code Refactor Audit and Cleanup

**Priority:** P1
**Story Points:** 3
**Effort:** 2-3 hours dev + 1 hour testing

**As a** developer
**I want** to identify and fix redundant files, refactorable logic, and duplicate code patterns in the codebase
**So that** the codebase is cleaner, more maintainable, and follows DRY principles

**Acceptance Criteria:**
- [ ] When I audit the codebase for redundant files
- [ ] Then I identify all duplicate or unused files
- [ ] And I remove or consolidate them appropriately
- [ ] And the application builds successfully
- [ ] When I search for refactorable logic and functions
- [ ] Then I identify duplicate code patterns, oversized functions, and violations of single responsibility principle
- [ ] And I extract common logic into reusable functions/services
- [ ] And I ensure extracted code follows coding standards from `docs/architecture/coding-standards.md`
- [ ] When I review service files for redundancy
- [ ] Then I identify duplicate business logic across services
- [ ] And I consolidate duplicate logic into shared utilities
- [ ] And all services follow the service layer pattern
- [ ] When the refactoring is complete
- [ ] Then the application builds without errors
- [ ] And all existing features work correctly (balance sheet, suggestions, variants)
- [ ] And no console errors occur during runtime

**Audit Areas:**

**Backend:**
- API routes (`backend/src/routes/api.ts:272-401`) - likely has repeated try-catch patterns
- Services - `suggestions.service.ts` and `variants.service.ts` may share OpenAI call patterns
- Duplicate validation logic across route handlers
- Functions >100 lines violating single responsibility

**Frontend:**
- Duplicate component patterns in `frontend/src/components/`
- Repeated hooks or custom hook logic
- Duplicate JSX patterns (table components, modals, action buttons)

**Search Commands:**
```bash
# Find duplicate patterns
rg "try \{" backend/src/routes/
rg "catch \(error\)" backend/src/services/

# Find long functions (>100 lines)
fd -e ts -e tsx -x wc -l {} \; | awk '$1 > 100'

# Search for duplicate imports
rg "^import.*from.*openai" backend/src/
```

**Process:**
1. Run audit commands to identify refactoring candidates
2. Document candidates with file paths and line numbers
3. Extract common logic into utility functions following coding standards
4. Update original code to use new utilities
5. Ensure all services follow service layer pattern
6. Run builds to verify no errors
7. Manual test all features (balance sheet, suggestions, variants)

**Files to Create (if needed):**
- `backend/src/utils/{shared-util}.ts` (for extracted backend logic)
- `frontend/src/lib/{shared-util}.ts` (for extracted frontend logic)
- `frontend/src/components/ui/{SharedComponent}.tsx` (for extracted UI patterns)

**Testing:**
- Build verification: `npm run build` in both frontend and backend
- TypeScript compilation: `npx tsc --noEmit` in backend
- Manual testing checklist (balance sheet, suggestions, variants, approval)
- No console errors during runtime
- All existing features work correctly

---

### Story 1.8: Clarify and Standardize Naming Conventions

**Priority:** P1
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing

**As a** developer
**I want** clear naming conventions documented and applied consistently across components, flows, pages, and API calls
**So that** the codebase is easier to navigate, maintain, and onboard new developers

**Acceptance Criteria:**
- [ ] When I review the codebase
- [ ] Then all component names follow consistent conventions (e.g., PascalCase for components, camelCase for functions)
- [ ] And all flow names are descriptive and follow a standard pattern (e.g., `{Entity}{Action}Flow`)
- [ ] And all page components are clearly distinguished from UI components (e.g., `{Name}Page` vs `{Name}Panel`)
- [ ] And all API endpoint names follow REST conventions (e.g., `/api/{resource}/{action}`)
- [ ] And naming conventions are documented in `docs/architecture/coding-standards.md`
- [ ] When I update files to match conventions
- [ ] Then all components, flows, pages, and API calls use the standardized naming
- [ ] And the application builds successfully
- [ ] And all imports are updated to reflect new names

**Naming Convention Standards:**

**Components:**
- **Pages:** `{Name}Page.tsx` (e.g., `BalanceSheetPage.tsx`)
- **Panels:** `{Name}Panel.tsx` (e.g., `SuggestionsPanel.tsx`, `ReplacementPanel.tsx`)
- **UI Components:** `{name}.tsx` (e.g., `dialog.tsx`, `input.tsx`, `button.tsx`)
- **Business Components:** `{Name}{Type}.tsx` (e.g., `BalanceSheetTable.tsx`, `AssetCard.tsx`)

**Flows:**
- **Pattern:** `{entity}{action}Flow` (e.g., `suggestionRequestFlow`, `assetReplacementFlow`)
- **File Location:** `frontend/src/flows/` or inline in relevant service

**API Endpoints:**
- **Pattern:** `/api/{resource}/{action?}` (e.g., `/api/suggestions`, `/api/variants/generate`)
- **Methods:** GET (read), POST (create/action), PUT (update), DELETE (remove)

**Services:**
- **Backend:** `{domain}.service.ts` (e.g., `suggestions.service.ts`, `variants.service.ts`)
- **Frontend:** `{domain}Service.ts` or `{domain}.ts` in `frontend/src/services/`

**Types:**
- **Shared:** `types/models.ts` (cross-cutting types)
- **Domain-specific:** `{domain}.types.ts` (e.g., `suggestions.types.ts`)

**Files to Update:**

**Documentation:**
- `docs/architecture/coding-standards.md` - Add naming conventions section

**Potential Renames (after audit):**
- Any components not following conventions
- Any flows with ambiguous names
- Any API endpoints not following REST patterns

**Process:**
1. Document naming conventions in `docs/architecture/coding-standards.md`
2. Audit existing files for naming inconsistencies:
   ```bash
   # Find all components
   fd -e tsx -e ts . frontend/src/components/

   # Find all services
   fd -e ts . backend/src/services/

   # Find API routes
   rg "app\.(get|post|put|delete)" backend/src/routes/
   ```
3. Create list of files to rename
4. Rename files and update all imports
5. Update documentation references
6. Run builds to verify no broken imports
7. Manual test all features

**Testing:**
- Frontend builds without errors
- Backend builds without errors
- All imports resolve correctly
- No runtime errors related to renamed files
- All existing features work (balance sheet, suggestions, variants)

---

### Story 1.9: Optimize Pinecone with Unique Headline Vectors

**Priority:** P2
**Story Points:** 3
**Effort:** 2-3 hours dev + 1 hour testing

**As a** Google Ads manager
**I want** the RAG pipeline to query only unique headline vectors in Pinecone
**So that** I get 5+ semantically relevant suggestions without deduplication bottlenecks

**Acceptance Criteria:**
- [ ] When I request suggestions for any asset
- [ ] Then Pinecone stores only unique headline texts as vectors (~168 unique headlines, not ~2000 duplicates)
- [ ] And Pinecone returns 50 semantically similar unique headlines (no deduplication needed)
- [ ] And the backend filters those 50 by aggregated metrics (clicks ≥100)
- [ ] And I receive 5+ ranked suggestions sorted by the optimization metric
- [ ] And the pipeline is faster (fewer vectors = faster queries)

**Technical Details:**

**Current Problem:**
```
Deduplication Bottleneck:
1. Pinecone stores ~2000 vectors (many duplicates across ads)
2. Query returns 50 results → Dedup reduces to 5 unique headlines
3. Filter original asset → Only 4 final suggestions
4. User sees limited choices (not ideal)
```

**Solution:**
```
Unique Vector Architecture:
1. Pinecone stores ~168 unique headline vectors (no duplicates)
2. Query returns 50 unique headlines (no dedup needed)
3. Filter by aggregated metrics (clicks ≥100)
4. Return 5+ suggestions (consistent count)
5. Faster queries (fewer vectors in index)
```

**Files to Modify:**
- Pinecone ingestion scripts (location TBD - find and update)
- `backend/src/services/rag.service.ts:128-164` (remove deduplication logic)

**Migration Required:**
1. Update ingestion to deduplicate headlines before vectorization
2. Re-ingest data to Pinecone with ~168 unique vectors
3. Delete old duplicate vectors
4. Update RAG pipeline to remove deduplication step

**Testing:**
1. Verify Pinecone index has ~168 vectors (not ~2000)
2. Request suggestions and verify 5+ results returned
3. Verify no deduplication log: "Deduplicated X → Y unique headlines"
4. Verify filtering/sorting still works correctly
5. Measure query latency improvement (expected: faster)

**Benefits:**
- 5+ consistent suggestion count (no bottleneck)
- Faster Pinecone queries (fewer vectors)
- Lower storage costs (168 vs 2000 vectors)
- Simpler pipeline (no deduplication step)

---

## Dependencies

**Blocks:**
- Epic 5: Redis Caching Infrastructure (Phase 2)
- Epic 2: Google Ads Integration (Phase 2)
- All subsequent epics depend on Epic 1 completion

**Blocked By:**
- None (can start immediately)

**Related:**
- ADR-001: Improvement-Focused Refactor
- Technical Findings: `docs/prd/technical-findings-refactor.md`

---

## Technical Notes

**Architecture Impact:**
- No major architecture changes
- Removes anti-patterns (global state, hardcoded values)
- Improves code quality and maintainability

**Performance Impact:**
- Positive: Removing thresholds may return more candidates (faster sorting than filtering)
- Neutral: Cache invalidation adds minimal overhead
- Positive: UUID generation is fast (no performance concern)

**Breaking Changes:**
- Variant IDs change from numbers to UUIDs (frontend may need update)

---

## Testing Strategy

**Unit Tests:**
- Suggestion mapping returns same suggestions for all assets
- Cache invalidates correctly on data reload
- Config values load from env vars correctly
- UUID generation produces unique IDs

**Integration Tests:**
- Full suggestion flow with multiple assets
- Variant generation with UUID IDs
- Config override via env vars

**Manual Testing:**
- Test all 9 stories individually
- Full regression test after all stories complete
- Verify no functionality broken

---

## Rollout Plan

**Phase 1.1:** Critical bug fix (Story 1.1) - Deploy ASAP
**Phase 1.2:** Technical debt (Stories 1.2-1.6) - Deploy together after testing

**Rollback Plan:**
- Git revert to pre-refactor commit
- Archive is available: `docs/archive/2025-11-09-pre-refactor/`

---

## Success Criteria

**Epic Complete When:**
- ✅ All 9 stories marked "Done"
- ✅ All acceptance criteria met
- ✅ Regression tests pass
- ✅ Code reviewed and merged
- ✅ Deployed to dev/staging environment
- ✅ Zero critical bugs in production

---

## Related Documentation

- **ADR:** `docs/architecture/adr-001-improvement-refactor.md`
- **Technical Findings:** `docs/prd/technical-findings-refactor.md`
- **Archive:** `docs/archive/2025-11-09-pre-refactor/`
- **Coding Standards:** `docs/architecture/coding-standards.md`

# Epic 7: Suggestion Quality & Trust Indicators

**Epic ID:** Epic-7
**Status:** Not Started
**Priority:** P2
**Created:** 2025-11-10
**Target Phase:** Phase 3 (Post-MVP Enhancement)
**Story Points:** 8
**Estimated Effort:** 6-8 hours dev + 2 hours testing
**Target Completion:** TBD

---

## Epic Summary

Improve suggestion quality and user trust by implementing adaptive similarity thresholds, performance degradation warnings, and transparency indicators that help users understand why suggestions were selected and when lower-performing options are being shown.

**Key Deliverables:**
- Adaptive similarity threshold logic (fallback from 70% → 50% if needed)
- Performance degradation warnings in UI
- Similarity score display alongside metrics
- User-configurable threshold settings (future)

---

## Business Value

**Problem Statement:**

Currently, the RAG pipeline uses a fixed 50% similarity threshold, which can lead to:
- **Irrelevant suggestions** when similarity is too low (e.g., "Style Meets Technology" for "Dive Watches")
- **Zero suggestions** when similarity is too strict (e.g., 70% threshold yields no results)
- **Lower-ROAS suggestions** being shown without warning (e.g., ROAS 101% → 247% suggestion for "Buy Luxury, Feel Extraordinary")
- **User confusion** about why certain suggestions were selected

**Impact:**
- Users don't trust suggestions when relevance is unclear
- Users apply low-performing suggestions without realizing performance trade-offs
- No transparency into similarity vs. performance balance
- Fixed thresholds don't adapt to data quality

**Success Metrics:**
- ✅ Adaptive thresholds provide suggestions in 95%+ of cases
- ✅ Users see clear warnings when suggestions have lower performance
- ✅ Similarity scores visible alongside ROAS/CTR metrics
- ✅ User trust increases (qualitative feedback)

---

## User Stories

### Story 7.1: Adaptive Similarity Thresholds

**Priority:** P1
**Story Points:** 3
**Effort:** 2-3 hours dev + 1 hour testing

**As a** system,
**I want** to adaptively lower similarity thresholds when no results are found,
**So that** users always get suggestions (even if less semantically similar).

**Acceptance Criteria:**
- [ ] Try 70% similarity threshold first
- [ ] If < 5 results, retry at 60% similarity
- [ ] If < 5 results, retry at 50% similarity
- [ ] If < 5 results at 50%, show message: "No highly relevant suggestions found"
- [ ] Log threshold fallback: "Fell back to 50% similarity (0 results at 70%)"
- [ ] Attach metadata to results indicating which threshold was used
- [ ] Exclude near-duplicates (>98% similarity) at all thresholds

**Implementation:**
```typescript
// backend/src/services/rag.service.ts
const thresholds = [0.70, 0.60, 0.50];

for (const threshold of thresholds) {
  const candidates = filterBySimilarity(results, threshold);
  if (candidates.length >= 5) {
    console.log(`✓ Found ${candidates.length} results at ${threshold * 100}% similarity`);
    return { suggestions: candidates, thresholdUsed: threshold };
  }
  console.warn(`⚠️  Only ${candidates.length} results at ${threshold * 100}% - trying lower threshold`);
}

// No results at any threshold
return { suggestions: [], thresholdUsed: 0.50, message: "No highly relevant suggestions found" };
```

**Files to Update:**
- `backend/src/services/rag.service.ts` (adaptive threshold logic)

**Testing:**
1. Asset with many similar headlines → verify uses 70% threshold
2. Asset with few similar headlines → verify falls back to 60%
3. Asset with very few similar headlines → verify falls back to 50%
4. Asset with zero similar headlines → verify returns empty with message
5. Verify logs show threshold fallback progression

---

### Story 7.2: Performance Degradation Warnings

**Priority:** P1
**Story Points:** 2
**Effort:** 1-2 hours dev + 30 min testing

**As a** user,
**I want** to see a warning when suggested headlines have lower performance than the original,
**So that** I understand the performance trade-off before applying.

**Acceptance Criteria:**
- [ ] Compare suggestion metric value to original asset metric value
- [ ] If suggestion metric < original metric, add `performanceDegradation: true` flag
- [ ] Return `originalMetricValue` and `suggestionMetricValue` in API response
- [ ] UI displays warning badge: "⚠️ Lower Performance" for degraded suggestions
- [ ] Tooltip explains: "This suggestion has lower {METRIC} than your current headline"
- [ ] Warning appears for ROAS, CTR, CVR (descending metrics)
- [ ] Warning inverted for cost metrics (CPC, CPA - ascending is better)

**API Response Update:**
```typescript
{
  "assetId": "1000000123",
  "suggestion": "Last Chance: Luxury Watches",
  "metrics": { "roas": 2.47, ... },
  "originalMetrics": { "roas": 1.01, ... },
  "performanceDegradation": false,  // 2.47 > 1.01 (better)
  "vectorScore": 54.6
}
```

**UI Example:**
```
Suggestion: "Last Chance: Luxury Watches" ⚠️ Lower Performance
ROAS: 2.47 | CTR: 5.2% | Similarity: 54.6%
(i) This suggestion has lower ROAS than your current headline (1.01)
```

**Files to Update:**
- `backend/src/routes/api.ts` (add degradation flag logic)
- `frontend/src/components/ReplacementSuggestionsPanel.tsx` (show warning badge)

**Testing:**
1. Suggestion with higher ROAS → verify no warning
2. Suggestion with lower ROAS → verify warning shown
3. Suggestion with lower CTR → verify warning shown
4. Cost metric (CPC): suggestion lower → verify NO warning (lower is better)
5. Tooltip hover → verify explanation text

---

### Story 7.3: Display Similarity Score in UI

**Priority:** P2
**Story Points:** 1
**Effort:** 1 hour dev + 30 min testing

**As a** user,
**I want** to see the similarity score alongside performance metrics,
**So that** I understand why each suggestion was selected.

**Acceptance Criteria:**
- [ ] Add "Similarity" column to suggestions table
- [ ] Display similarity as percentage (e.g., "77.6%")
- [ ] Sort suggestions by composite score (60% ROAS + 40% similarity)
- [ ] Tooltip explains: "Semantic similarity to your original headline"
- [ ] Use color coding:
  - Green: 70%+ (high relevance)
  - Yellow: 50-70% (moderate relevance)
  - Red: <50% (low relevance - shouldn't happen with threshold)

**UI Example:**
```
Asset Text                      | ROAS  | CTR   | Similarity | # Ads
--------------------------------|-------|-------|------------|-------
Durable Dive Watches Await      | 2.62  | 6.2%  | 77.6% 🟢   | 12
Find Your Perfect Dive Watch    | 2.62  | 7.1%  | 72.5% 🟢   | 10
Last Chance: Luxury Watches     | 2.47  | 5.2%  | 54.6% 🟡   | 9
```

**Files to Update:**
- `frontend/src/components/ReplacementSuggestionsPanel.tsx` (add Similarity column)
- `types/models.ts` (ensure vectorScore in SuggestionResponse)

**Testing:**
1. Load suggestions → verify Similarity column appears
2. Verify scores display as percentages
3. Verify color coding matches thresholds
4. Hover tooltip → verify explanation text
5. Verify sorting by composite score (not just similarity)

---

### Story 7.4: User-Configurable Similarity Thresholds (FUTURE)

**Priority:** P3
**Story Points:** 2
**Effort:** 2 hours dev + 1 hour testing

**As a** user,
**I want** to adjust the similarity vs. performance balance,
**So that** I can prioritize relevance or performance based on my needs.

**Acceptance Criteria:**
- [ ] Add settings panel with slider: "Similarity: Strict [70%] ←→ Loose [40%]"
- [ ] Save preference to localStorage or user profile
- [ ] Pass custom threshold to `/api/suggestions` endpoint
- [ ] Update tooltip to explain trade-off: "Stricter = more relevant but fewer results"
- [ ] Default: 50% (balanced)

**Implementation:**
```typescript
// frontend/src/components/SimilarityThresholdSlider.tsx
<Slider
  min={40}
  max={70}
  step={5}
  value={similarityThreshold}
  onChange={(value) => setSimilarityThreshold(value)}
/>
```

**Files to Create:**
- `frontend/src/components/SimilarityThresholdSlider.tsx`

**Files to Update:**
- `frontend/src/contexts/AppContext.tsx` (add similarityThreshold state)
- `backend/src/routes/api.ts` (accept custom threshold in request)

**Testing:**
1. Adjust slider to 70% → verify fewer, more relevant results
2. Adjust slider to 40% → verify more, less relevant results
3. Verify preference persists across sessions
4. Verify API receives custom threshold

---

## Technical Notes

### Current Weighted Scoring Algorithm

**Implemented in Story 1.9:**
```typescript
const ROAS_WEIGHT = 0.6;  // 60% weight
const SIMILARITY_WEIGHT = 0.4;  // 40% weight

const compositeScore = (normalizedROAS * 0.6) + (normalizedSimilarity * 0.4);
```

**Issue:** For high-ROAS originals, this can suggest lower-ROAS headlines if similarity is high enough.

**Example:**
- Original: "Buy Luxury, Feel Extraordinary" (ROAS 101%, Similarity N/A)
- Suggestion: "Last Chance: Luxury Watches" (ROAS 247%, Similarity 54.6%)
- Composite Score = (0.95 * 0.6) + (0.55 * 0.4) = 0.79 (high score)
- But user might expect HIGHER ROAS, not just similar

**Potential Fix (Story 7.5 - FUTURE):**
- Add minimum performance threshold: suggestions must have ROAS >= original * 1.0 (no degradation)
- OR: Increase ROAS weight to 0.7 (70%) and reduce similarity to 0.3 (30%)
- OR: Add UI setting: "Only show suggestions with higher {METRIC}"

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Adaptive thresholds too lenient (40% = irrelevant) | MEDIUM | MEDIUM | Set floor at 50%, show warning for low similarity |
| Users ignore degradation warnings | MEDIUM | HIGH | Make warnings visually prominent, require confirmation |
| Too many warnings overwhelm users | LOW | MEDIUM | Only warn for significant degradation (>20% drop) |
| Configurable thresholds confuse users | MEDIUM | LOW | Default to 50%, hide advanced settings initially |

---

## Out of Scope (Epic 7)

**NOT doing in this epic:**
- ❌ A/B testing different threshold strategies
- ❌ Machine learning to optimize thresholds per-user
- ❌ Category-specific thresholds (dive watches vs. style)
- ❌ Minimum performance thresholds (e.g., ROAS >= original)

---

## Success Criteria

**Epic 7 Complete When:**
- ✅ Adaptive thresholds provide suggestions in 95%+ of cases
- ✅ Performance degradation warnings visible in UI
- ✅ Similarity scores displayed alongside metrics
- ✅ All manual tests pass
- ✅ User trust improves (qualitative feedback)

---

## Related Documentation

- **Epic 6:** Replace Losers Logic
- **Story 1.9:** Optimize Pinecone with Unique Vectors (weighted scoring)
- **Architecture:** `docs/architecture/rag-embedding-strategy.md`
- **Future Additions:** `docs/future-additions.md` (similarity score display)

---

**END OF EPIC 7**

# Suggested Winners Logic - Executive Summary

## Quick Answer

**Current Implementation**: The "suggested winners" feature uses a **global ranking of assets by optimization metric** and returns **the top N unique headlines** (preventing text duplicates). It does NOT intentionally repeat the same headline.

**Why Same Headline Might Repeat**: 
- If there are fewer unique top-ranked assets than selected assets
- If de-duplication removes too many top performers
- The algorithm shows "No suggestions available" when unique options are exhausted

---

## Current Algorithm (Simplified)

```
1. User selects 5 underperforming assets
2. User picks metric (ROAS, CTR, etc.)
3. API fetches global suggestions sorted by metric
4. De-duplicates: removes assets already in the ad
5. Maps each asset to next unique headline text
   - Asset 1 → "Free Shipping Today" (rank #1)
   - Asset 2 → "Shop Now" (rank #2)
   - Asset 3 → "Limited Offer" (rank #3)
   - Asset 4 → "Buy Today" (rank #4)
   - Asset 5 → "Exclusive Deal" (rank #5)
6. Returns mapped suggestions
```

---

## User Expectation vs. Implementation

### User Says
"Show me the same headline for the majority of replacement headlines until a semantic layer is added."

### Current Code Does
"Show me the top N unique headlines (by exact text match)."

### The Mismatch
The implementation **prevents repeating the same headline** by design, using this code:

```typescript
const usedSuggestions = new Set<string>();  // Tracks used TEXT

for (let i = 0; i < assetIds.length; i++) {
  const suggestion = suggestionsResponse.suggestions.find(
    s => !usedSuggestions.has(s.assetText)  // ← Prevent same text
  );
  // ...
}
```

---

## Data Flow Overview

```
Balance Sheet View
    ↓
User selects 5 assets + metric
    ↓
BalanceSheetView.handleModalContinue()
    ↓
POST /api/suggestions
    {
      assetIds: ["1", "2", "3", "4", "5"],
      optimizationMetric: "ROAS"
    }
    ↓
Backend Processing (api.ts:242-318)
    ├─ Load aggregated assets (1026 unique)
    ├─ Sort by ROAS descending
    ├─ Get ad context (prevent duplicates)
    ├─ Deduplicate
    └─ Map each asset to unique suggestion text
    ↓
Response: [
  { assetId: "1", suggestion: "Free Shipping Today" },
  { assetId: "2", suggestion: "Shop Now" },
  { assetId: "3", suggestion: "Limited Offer" },
  { assetId: "4", suggestion: "Buy Today" },
  { assetId: "5", suggestion: "Exclusive Deal" }
]
    ↓
Store in AppContext
    ↓
Navigate to ReplacementPanel
    ↓
Display in SuggestionsPanel
```

---

## Key Code Locations

| Component | File | Lines | Purpose |
|-----------|------|-------|---------|
| Suggestions Service | `backend/src/services/suggestions.service.ts` | 100-147 | Generates global ranked list |
| API Endpoint | `backend/src/routes/api.ts` | 234-318 | Maps suggestions to selected assets |
| De-duplication | `backend/src/utils/deduplicate.ts` | 40-50 | Removes assets already in ad |
| Frontend Request | `frontend/src/components/balance-sheet/BalanceSheetView.tsx` | 49-96 | Initiates API call |
| State Management | `frontend/src/contexts/AppContext.tsx` | 296-303 | Stores suggestions |
| Display | `frontend/src/components/SuggestionsPanel.tsx` | 148-226 | Shows suggestions to user |

---

## To Show Same Headline for Majority

**Option 1: Modify the API Response** (lines 272-307 in api.ts)
```typescript
// Remove the deduplication check, allow same text:
for (let i = 0; i < assetIds.length; i++) {
  const suggestion = suggestionsResponse.suggestions[0];  // Always use top
  // ... or apply weighted distribution
}
```

**Option 2: Add "Allow Duplicates" Flag** (Future)
```typescript
const response = await fetch("/api/suggestions", {
  method: "POST",
  body: JSON.stringify({
    assetIds: selectedAssetIds,
    optimizationMetric: metric,
    allowSemanticDuplicates: true  // NEW FLAG
  }),
});
```

**Option 3: Implement Semantic Similarity** (Story 9.3+)
```typescript
// When semantic layer is added:
const semanticallyDistinct = deduplicateBySemanticSimilarity(
  suggestions, 
  threshold: 0.8
);
// Show top asset repeated if all others are semantically similar
```

---

## Current Limitations

| Issue | Impact | Solution Timeline |
|-------|--------|------------------|
| Text-based dedup only | Prevents repeating same headline | Story 9.3: Add semantic layer |
| Single ad context | Same suggestions for all assets | Story 9.4: Per-asset context |
| Global ranking | No personalization | Story 9.5: Context-aware ranking |
| No confidence scores | User doesn't know why suggested | Story 9.6: Add scoring |

---

## Important Finding

**The current implementation is working as designed.** It intentionally prevents the same headline from appearing multiple times. To show the same headline repeatedly (as the user expects), the code at `backend/src/routes/api.ts` lines 272-307 needs to be modified.

---

## References

- Full Analysis: `/Users/matt/code/copycleanup/docs/analysis-suggested-winners-logic.md`
- Type Definitions: `/Users/matt/code/copycleanup/types/models.ts`
- Story 9.1: `/Users/matt/code/copycleanup/docs/stories/9.1.story.md`
- Story 9.3: `/Users/matt/code/copycleanup/docs/stories/9.3.story.md`

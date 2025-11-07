# Suggested Winners Logic - Comprehensive Analysis

## Executive Summary

The "suggested winners" feature currently works by selecting the **top-ranked aggregated assets** from a global pool, sorted by a user-selected optimization metric. The current implementation shows the **same headline repeatedly** for most replacement slots because:

1. The suggestions come from a **single global ranking** (not per-ad)
2. No **semantic similarity/uniqueness filtering** is applied
3. **De-duplication only checks if the asset is already in the specific ad**, not if similar assets have been suggested
4. Results are limited to **"best performers by metric"** - so the top asset dominates all suggestion slots

This analysis explains the current flow, identifies the limitation, and clarifies what needs to be added.

---

## Current Data Architecture

### 1. Asset Hierarchy

```
Assets (2000 rows in assets.json)
├── One row = One unique headline text in ONE specific ad
├── Example: "Free Shipping Today" appears in Ad #100404
├── Example: "Free Shipping Today" appears in Ad #100405
│   (These are 2 separate Asset rows, same text, different ads)
└── Each Asset has: assetText, adId, metrics (impressions, clicks, ctr, etc.)

Aggregated Assets (1026 unique in aggregated-assets.json)
├── One row = One unique headline text aggregated across ALL ads
├── Example: "Free Shipping Today" aggregates data from all 12 ads it appears in
├── Metrics are totals: impressions = sum(all 12 ads), clicks = sum(all 12 ads)
├── Rates are recalculated: CTR = total clicks / total impressions
└── Fields: assetTextId, assetText, metrics, adsAffected, adIds
```

### 2. Key Type Definitions

**File:** `/Users/matt/code/copycleanup/types/models.ts`

```typescript
// Asset = One headline in one specific ad
export interface Asset {
  id: number;                    // 10-digit unique ID
  assetText: string;             // Headline text
  assetTextId: number;           // Groups same text across ads
  adId: number;                  // 6-digit ad ID
  // ... metrics (impressions, clicks, ctr, etc.)
}

// AggregatedAsset = One unique headline aggregated across all ads
export interface AggregatedAsset {
  assetTextId: number;           // Unique identifier for asset text
  assetText: string;             // Headline text
  // ... metrics (aggregated totals)
  adsAffected: number;           // How many ads contain this asset
  adIds: number[];               // List of all ad IDs where it appears
}

// AdContext = All assets in a specific ad (for de-duplication)
export interface AdContext {
  adId: string;
  assetIds: number[];            // List of assetTextIds already in this ad
  campaign: string;
  adGroup: string;
}
```

---

## Frontend Data Flow

### Step 1: User Selects Assets (Balance Sheet)

**File:** `/Users/matt/code/copycleanup/frontend/src/components/balance-sheet/BalanceSheetView.tsx`

```
User clicks "Mark as Under Performers" 
  → Selects multiple underperforming assets from balance sheet
  → BalanceSheetView.handleSelectionChange(assetIds)
  → setSelectedAssetIds(assetIds) [local state]
```

### Step 2: Modal Opens & Metric Selected

**File:** `/Users/matt/code/copycleanup/frontend/src/components/approval/OptimizationMetricModal.tsx`

```
User clicks "Mark as Under Performers" 
  → OptimizationMetricModal opens
  → User selects metric (CTR, CVR, ROAS, Conversions, Revenue)
  → User clicks "Continue"
  → handleModalContinue(metric) called
```

### Step 3: API Call - Fetch Suggestions

**File:** `/Users/matt/code/copycleanup/frontend/src/components/balance-sheet/BalanceSheetView.tsx:49-96`

```javascript
const handleModalContinue = async (metric: OptimizationMetric) => {
  const response = await fetch("/api/suggestions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      assetIds: selectedAssetIds.map(id => id.toString()),
      optimizationMetric: metric,
    }),
  });

  const suggestions = await response.json();
  // suggestions = [
  //   { assetId: "1", suggestion: "Free Shipping Today", metrics: {...} },
  //   { assetId: "2", suggestion: "Free Shipping Today", metrics: {...} },  ← SAME!
  //   { assetId: "3", suggestion: "Free Shipping Today", metrics: {...} }   ← SAME!
  // ]

  // Store in AppContext
  actions.setBulkSuggestions(suggestionsMap);
  actions.nextStep(); // Navigate to ReplacementPanel
};
```

### Step 4: Display Suggestions

**File:** `/Users/matt/code/copycleanup/frontend/src/components/ReplacementPanel.tsx`

```
ReplacementPanel receives:
  - selectedHeadlines: HeadlineData[] (left panel - current assets to replace)
  - suggestions: Record<number, string> (from AppContext state)

SuggestionsPanel displays these suggestions in a table format
```

---

## Backend Suggestion Logic (The Core Issue)

### API Endpoint: POST /api/suggestions

**File:** `/Users/matt/code/copycleanup/backend/src/routes/api.ts:234-318`

#### Request Format
```javascript
{
  assetIds: ["1", "2", "3", "4", "5"],           // Multiple assets to replace
  optimizationMetric: "ROAS"                     // Metric to optimize for
}
```

#### Processing Flow
```
1. Extract first asset's adId (for de-duplication context)
   → Used to prevent suggesting assets already in this ad

2. Load aggregated assets JSON (1026 unique assets)

3. Sort aggregated assets by selected metric
   → If metric="ROAS", sort by ROAS descending
   → If metric="CTR", sort by CTR descending
   → etc.

4. Fetch ad context (what assets are already in this ad)

5. DEDUPLICATE: Filter out assets already in the ad
   → Uses deduplicateSuggestions() utility

6. Map each asset ID to a unique suggestion
   → For each selected asset, find the next unused suggestion
   
   for (let i = 0; i < assetIds.length; i++) {
     const suggestion = suggestionsResponse.suggestions.find(
       s => !usedSuggestions.has(s.assetText)
     );
     if (suggestion) {
       usedSuggestions.add(suggestion.assetText);
       results.push({
         assetId: assetIds[i],
         suggestion: suggestion.assetText
       });
     }
   }

7. Return results
```

### The Problem: Why Same Headline Repeats

**Code Location:** `/Users/matt/code/copycleanup/backend/src/routes/api.ts:272-307`

The issue is in step 6 above. The algorithm tries to prevent **text duplicates** by using `usedSuggestions` set:

```javascript
const usedSuggestions = new Set<string>();  // Tracks used TEXT

for (let i = 0; i < assetIds.length; i++) {
  const suggestion = suggestionsResponse.suggestions.find(
    s => !usedSuggestions.has(s.assetText)  // ← Check if TEXT already used
  );

  if (suggestion) {
    usedSuggestions.add(suggestion.assetText);  // ← Add TEXT to set
    results.push({
      assetId: assetIds[i],
      suggestion: suggestion.assetText
    });
  } else {
    // No more unique suggestions available
    results.push({
      assetId: assetId,
      suggestion: 'No suggestions available',
      metrics: null
    });
  }
}
```

**Expected Behavior (Current):**
```
Global top-ranked assets by ROAS:
1. "Free Shipping Today" (ROAS=3.5)
2. "Shop Now" (ROAS=3.2)
3. "Limited Offer" (ROAS=3.0)
4. "Buy Today" (ROAS=2.9)
5. "Exclusive Deal" (ROAS=2.8)

Selected 5 assets for replacement:
Asset #1 → "Free Shipping Today" (ranked #1)
Asset #2 → "Shop Now" (ranked #2, since "Free Shipping Today" used)
Asset #3 → "Limited Offer" (ranked #3)
Asset #4 → "Buy Today" (ranked #4)
Asset #5 → "Exclusive Deal" (ranked #5)
```

This works as designed **IF** the data has enough unique, ranked assets.

**But the user expects:**
```
Asset #1 → "Free Shipping Today" (best overall)
Asset #2 → "Free Shipping Today" (same best, repeated)
Asset #3 → "Free Shipping Today" (same best, repeated)
Asset #4 → "Free Shipping Today" (same best, repeated)
Asset #5 → "Free Shipping Today" (same best, repeated)
```

---

## Suggestion Service Architecture

### Service: getSuggestions()

**File:** `/Users/matt/code/copycleanup/backend/src/services/suggestions.service.ts:100-147`

This is the **core service** that generates the global ranked list.

```typescript
export async function getSuggestions(
  adId: string,
  optimizationMetric: OptimizationMetric,
  limit: number = 10
): Promise<SuggestionsResponse> {
  // 1. Load aggregated assets
  const aggregatedAssets = loadAggregatedAssets();
  
  // 2. Sort by metric (e.g., by ROAS for ROAS metric)
  const sortedAssets = sortByMetric(aggregatedAssets, optimizationMetric);
  
  // 3. Fetch ad context (what's already in this ad)
  const adContext = await getAdContext(adId);
  
  // 4. De-duplicate (filter out what's already in the ad)
  const deduplicated = deduplicateSuggestions(sortedAssets, adContext);
  
  // 5. Limit and return
  const suggestions = deduplicated.slice(0, limit);
  
  return { suggestions };
}
```

### De-duplication Function

**File:** `/Users/matt/code/copycleanup/backend/src/utils/deduplicate.ts:40-50`

```typescript
export function deduplicateSuggestions(
  suggestions: AggregatedAsset[],
  adContext: AdContext
): AggregatedAsset[] {
  // Filter out suggestions whose assetTextId is already in the ad
  const deduplicated = suggestions.filter(
    suggestion => !adContext.assetIds.includes(suggestion.assetTextId)
  );
  return deduplicated;
}
```

**What it does:**
- Takes the sorted list of global top performers
- Removes any assets that are **already in the target ad** (by assetTextId)
- Returns the filtered list

**What it does NOT do:**
- It does NOT ensure suggestions are unique across the result set
- It does NOT apply semantic similarity checking
- It does NOT filter based on performance context of the selected assets

---

## The Complete Data Flow

```
User Selection Phase
├── BalanceSheetView: User selects 5 underperforming assets
├── Stores in: selectedAssetIds (local state)
└── Modal: User selects metric (e.g., "ROAS")

API Call Phase (BalanceSheetView.handleModalContinue)
├── POST /api/suggestions with:
│   ├── assetIds: ["1", "2", "3", "4", "5"]
│   └── optimizationMetric: "ROAS"
└── Backend processes in api.ts:242-318

Backend Processing
├── Extract first asset's adId → "100404"
├── Call getSuggestions(adId="100404", metric="ROAS", limit=15)
│   ├── Load aggregated-assets.json (1026 assets)
│   ├── Sort by ROAS descending → [Asset1, Asset2, ..., Asset1026]
│   ├── Get AdContext for ad "100404" → {assetIds: [1001, 1003, ...]}
│   ├── Deduplicate → Filter out [1001, 1003, ...]
│   └── Return first 15: [Asset_Top1, Asset_Top2, ..., Asset_Top15]
├── Results: [Asset_Top1, Asset_Top2, ..., Asset_Top15]
└── Map to selected assets (avoiding text duplicates):
    ├── Asset #1 → Asset_Top1.assetText ("Free Shipping Today")
    ├── Asset #2 → Asset_Top2.assetText ("Shop Now") [next unused text]
    ├── Asset #3 → Asset_Top3.assetText ("Limited Offer") [next unused text]
    ├── Asset #4 → Asset_Top4.assetText ("Buy Today") [next unused text]
    └── Asset #5 → Asset_Top5.assetText ("Exclusive Deal") [next unused text]

State Update Phase (AppContext)
├── setBulkSuggestions({
│   1: "Free Shipping Today",
│   2: "Shop Now",
│   3: "Limited Offer",
│   4: "Buy Today",
│   5: "Exclusive Deal"
│ })
└── Navigate to ReplacementPanel (step 2)

Display Phase (ReplacementPanel → SuggestionsPanel)
├── Left panel: Shows 5 selected assets (SelectedHeadlinesPanel)
├── Right panel: Shows 5 suggestions (SuggestionsPanel)
│   ├── Asset #1 → "Free Shipping Today"
│   ├── Asset #2 → "Shop Now"
│   ├── Asset #3 → "Limited Offer"
│   ├── Asset #4 → "Buy Today"
│   └── Asset #5 → "Exclusive Deal"
└── Each row is matched by position (Asset #N → Suggestion #N)
```

---

## Why Same Headline Repeats (If It Does)

The feature will show **the same headline repeated** ONLY if:

1. **There are fewer unique top-ranked assets than selected assets**
   - If only "Free Shipping Today" is in top 5 (rest are duplicates), all show it
   
2. **The de-duplication removes too many top assets**
   - If ad "100404" already has assets #1, #2, #3, #4
   - Then suggestions would start from asset #5 onward
   - If assets #5 onward are all the same text, it repeats
   
3. **Edge case: API returns fewer suggestions than needed**
   - Limit might be too low
   - Or all matching aggregated assets are already in the ad

**Code handling the repeat case:**
```javascript
else {
  // No more unique suggestions available
  results.push({
    assetId: assetId,
    suggestion: 'No suggestions available',  // ← Shows this instead of repeating
    metrics: null
  });
}
```

So the current implementation **prevents infinite repeats** by showing "No suggestions available" once the unique list is exhausted.

---

## Current Algorithm Summary

| Aspect | Current Behavior | Limitation |
|--------|------------------|-----------|
| **Selection Method** | Global ranking by optimization metric | No context-aware selection |
| **Uniqueness** | Prevents exact text duplicates across result set | Only checks text, not semantics |
| **Deduplication** | Filters assets already in target ad | Doesn't prevent similar suggestions |
| **Fallback** | Shows "No suggestions available" | No quality/semantic ranking |
| **Metric Use** | Sorts all 1026 aggregated assets by metric | Single metric ranking for all assets |
| **Semantic Analysis** | None | Uses keyword matching only |
| **Personalization** | Uses first asset's ad context only | Ignores performance of selected assets |

---

## Expected vs. Current Implementation

### What User Expects
```
"Show me the same best-performing headline for all replacements
 until a semantic layer is added to differentiate suggestions."
```

### What Current Implementation Does
```
"Show me the top N unique headlines (by text), ranked by the selected metric.
 If there are fewer unique headlines than selected assets, show 'No suggestions available'."
```

### Resolution

To meet user expectations, the algorithm needs to:

1. **Allow semantic duplicates** (same headline, different presentation or context)
2. **Implement semantic similarity checking**
3. **Apply context-aware ranking** (per-asset rather than global)
4. **Use confidence scoring** to validate suggestions

**When to implement:** After Story 9.3 is complete (when the semantic layer is added)

---

## File References

### Backend Files
- Suggestions Service: `/Users/matt/code/copycleanup/backend/src/services/suggestions.service.ts`
- API Routes: `/Users/matt/code/copycleanup/backend/src/routes/api.ts` (lines 234-318)
- De-duplication: `/Users/matt/code/copycleanup/backend/src/utils/deduplicate.ts`
- Ad Service: `/Users/matt/code/copycleanup/backend/src/services/ads.service.ts`
- Data: `/Users/matt/code/copycleanup/backend/src/data/aggregated-assets.json`

### Frontend Files
- BalanceSheetView: `/Users/matt/code/copycleanup/frontend/src/components/balance-sheet/BalanceSheetView.tsx`
- ReplacementPanel: `/Users/matt/code/copycleanup/frontend/src/components/ReplacementPanel.tsx`
- SuggestionsPanel: `/Users/matt/code/copycleanup/frontend/src/components/SuggestionsPanel.tsx`
- AppContext: `/Users/matt/code/copycleanup/frontend/src/contexts/AppContext.tsx`
- AppRouter: `/Users/matt/code/copycleanup/frontend/src/components/AppRouter.tsx`

### Type Definitions
- Shared Types: `/Users/matt/code/copycleanup/types/models.ts`
- Frontend Types: `/Users/matt/code/copycleanup/frontend/src/types/index.ts`

### Documentation
- Story 9.1: `/Users/matt/code/copycleanup/docs/stories/9.1.story.md`
- Story 9.3: `/Users/matt/code/copycleanup/docs/stories/9.3.story.md`

---

## Key Insights

1. **Single-Ad Context**: The feature uses only the first selected asset's ad context for de-duplication
2. **Global Ranking**: All suggestions come from a single global ranked list (aggregated assets)
3. **Text-Based Uniqueness**: Prevents duplicate text, but doesn't handle semantic similarity
4. **No Personalization**: Same suggestions regardless of the context of assets being replaced
5. **Stateless**: Each API call is independent; no learning from previous replacements

---

## Recommendations

1. **Document Current Behavior**: This analysis explains the current working as designed
2. **Prepare for Semantic Layer**: Design the API to accept semantic similarity parameters
3. **Consider Per-Asset Suggestions**: Future: Generate suggestions tailored to each asset's context
4. **Add Confidence Scoring**: Help users understand why each suggestion was chosen
5. **Track Suggestion Performance**: Log which suggestions are accepted vs. rejected

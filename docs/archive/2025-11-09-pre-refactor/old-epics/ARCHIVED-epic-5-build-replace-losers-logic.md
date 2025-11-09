# Epic 5: Build Replace Losers Logic (MOST DIFFICULT)

**Epic Goal**: Build the replacement suggestion system with LLM relevance matching and de-duplication. Find high-performing RELEVANT copy from other similar ad groups.

**Integration Requirements**:

- Integrates with OpenAI API for relevance matching
- Fetches full ad context for de-duping
- Displays suggestions with metrics in dropdown
- Suggests multiple options from other ad groups

**Stories**:

## Story 5.1: Build Optimization Metric Selection Modal

As a user,
I want to choose which metric to optimize for when replacing underperformers,
so that suggestions align with my campaign goals.

**Acceptance Criteria**:

1. Modal appears when user clicks "Mark as Under Performers"
2. Modal displays title "Finding Replacements" and subtitle "What metric do you want us to optimize for?"
3. Dropdown contains all 12 numerical metrics:
   - **Volume Metrics**: Impressions, Clicks, Conversions
   - **Rate Metrics**: Click Through Rate (CTR), Conversion Rate (CVR)
   - **Cost Metrics**: Total Cost, Cost Per Click (CPC), Cost Per Acquisition (CPA), Cost Per Conversion
   - **Revenue Metrics**: Total Revenue, Revenue Per Conversion, Return on Ad Spend (ROAS)
4. Default selection: ROAS
5. "Continue" button triggers navigation to Screen 2A
6. Pass selected metric to suggestion API
7. Use shadcn/ui Dialog and Select components

**Integration Verification**:

- IV1: Modal appears on button click
- IV2: Dropdown selection updates state
- IV3: Selected metric passed to suggestion API (Story 5.2)
- IV4: ESC key or overlay click closes modal

---

## Story 5.2: Build Replacement Suggestions API Endpoint (Data-Driven)

As a developer,
I want to create `/api/suggestions` endpoint that returns 10 replacement suggestions from other ad groups,
so that users can select the best replacement for underperformers.

**Acceptance Criteria**:

1. Accept input: selected underperforming asset + ad context (Ad ID) + **optimizationMetric** (from modal)
2. Fetch top performers from mock data (across all ad groups)
3. **Filter by minimum sample size**: Only include assets with ≥100 clicks (ensures statistical validity)
4. **DATA-DRIVEN ONLY**: Sort by selected optimization metric (any of the 12 available metrics) descending
5. Calculate `adsAffected` count for each suggestion (from `adIds` array)
6. De-duplicate (exclude assets already in target ad - FR5)
7. Return up to 10 suggestions with metrics (from FR2) + `adsAffected` count
8. Complete in <3 seconds (NFR3)
9. **NOTE**: LLM semantic relevance layer deferred to Epic 8 (Stretch Goals)

**CRITICAL - Aggregate Data Strategy (Anti-Cherry-Picking)**:

- **Problem**: We don't want users cherry-picking assets that perform well in ONE ad but poorly across others
- **Solution**: All metrics (CTR, CVR, ROAS, Conversions, Revenue) shown are **aggregated across ALL ads** where the asset appears
- **Example**: If "Free Shipping Today" appears in 12 ads:
  - Aggregate CTR = Total Clicks across all 12 ads / Total Impressions across all 12 ads
  - Aggregate CVR = Total Conversions across all 12 ads / Total Clicks across all 12 ads
  - Aggregate ROAS = Total Revenue across all 12 ads / Total Cost across all 12 ads
- **MVP Implementation**: Use a **mock aggregation function** that simulates calculating aggregate metrics
  - Function signature: `mockAggregateMetrics(assetId: string, adIds: string[]): AggregatedMetrics`
  - Returns pre-calculated aggregate values from mock data (no real cross-ad calculation)
  - Defers actual aggregation logic to post-MVP when real data pipeline is available

**Integration Verification**:

- IV1: Endpoint returns 200 OK with up to 10 suggestions
- IV2: Suggestions include all relevant metrics (from FR2) + `adsAffected`
- IV3: All suggestions have ≥100 clicks (minimum sample size filter)
- IV4: Suggestions sorted by selected optimization metric (descending)
- IV5: No duplicates from target ad present

---

## Story 5.3: Build Replacement Panel UI (DONE)

As a user,
I want to see replacement suggestions for my underperformers,
so that I can choose the best replacements.

**NOTE**: This story is being implemented separately by a teammate and is not part of the current epic scope.

**Acceptance Criteria**:

1. **Split-panel layout**:
   - Left panel: Selected underperformers (read-only table with checkboxes)
   - Right panel: Suggested replacements (paired with left rows)
2. Left panel columns: Asset Text, Campaign, Ad Group, Impressions, Clicks, CTR, Conversions, CVR, Cost, Revenue, ROAS
3. Right panel columns: Asset Text, Campaign, Ad Group, Impressions, Clicks, CTR, Conversions, CVR, Cost, Revenue, ROAS, **# Ads**
4. **# Ads column** displays `adsAffected` count (e.g., "12", "8", "15")
5. **Three action buttons** (bottom bar):
   - "Delete Headlines" (red, left-aligned, destructive)
   - "Apply Replacements" (blue, right-aligned, primary)
   - "Start A/B Test" (white, right-aligned, secondary)
6. Buttons enable/disable based on row selection
7. User can select rows via checkboxes

**IMPORTANT - Aggregate Metrics Display**:

- **All metrics in right panel are AGGREGATED** across all ads where the asset appears
- The system queries against **pre-aggregated data**, not individual ad performance
- **Example**: If a suggestion shows:
  - Asset: "Free Shipping Today"
  - # Ads: 12
  - CTR: 3.5%
  - This means the 3.5% CTR is calculated across ALL 12 ads (total clicks / total impressions across all 12)
- **User Benefit**: Prevents cherry-picking - users see true cross-ad performance, not single ad outliers
- **Data Source**: Mock data contains pre-calculated aggregate metrics per asset (from Story 5.2)

**Integration Verification**:

- IV1: Split-panel layout renders correctly
- IV2: # Ads column displays aggregation count
- IV3: Three buttons render with correct styling and placement
- IV4: Buttons enable/disable based on selection

---

## Story 5.4: Implement De-dupe Logic (Fetch Ad Context)

As a system,
I want to fetch the full ad's asset list before suggesting replacements,
so that I don't suggest duplicates within the same ad.

**Acceptance Criteria**:

1. Mock API endpoint to fetch ad context (all assets in target ad by Ad ID)
2. De-dupe logic excludes assets already in ad
3. Handle edge case: no valid suggestions available (show user-friendly message)
4. Similar ad copy across different ads is acceptable

**Integration Verification**:

- IV1: Ad context fetched successfully (mock data)
- IV2: De-dupe logic prevents duplicates within same ad
- IV3: Edge case handled gracefully (message to user)

---

## Story 5.5: Implement Delete Headlines Functionality

As a user,
I want to delete underperforming headlines without replacing them,
so that I can quickly clean up my ads.

**Acceptance Criteria**:

1. "Delete Headlines" button enabled when rows selected in left panel
2. Click opens confirmation modal
3. Modal displays:
   - Title: "Delete Headlines?"
   - Message: "Are you sure you want to delete X headlines? This action cannot be undone."
   - List of headlines to be deleted
   - Buttons: "Cancel" (secondary), "Delete" (red, destructive)
4. Clicking "Delete" calls `DELETE /api/assets` endpoint (mock)
5. Success: Show toast "X headlines deleted", return to Screen 1
6. Error: Show error toast, stay on modal

**Integration Verification**:

- IV1: Confirmation modal displays correctly
- IV2: Mock DELETE endpoint succeeds
- IV3: Success toast appears and user navigated back to Screen 1
- IV4: Error handling works correctly

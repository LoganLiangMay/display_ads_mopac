# User Flows (Updated for Rich Metrics)

**Version:** 3.0
**Updated:** 2025-11-05
**Changes:** Simplified flow, removed redundant step, added rich metrics support

---

## Flow 1: Optimize Underperforming Assets (Complete Flow)

**User Goal:** Define flexible performance criteria, review data with rich metrics, and replace underperforming assets with AI suggestions

**Entry Point:** User clicks "Optimize my ads" button in agentic framework

**Success Criteria:** Assets optimized successfully; user sees confirmation

**Flow Diagram:**

```
[Entry: "Optimize my ads" button]
    ↓
[Step 0: Filter Builder]
    → User views default filter: "Efficiency < 60%"
    → User optionally adds more filters:
      - Click "+ Add Filter" to add new row
      - Select metric (Imp, Opp, Efficiency, Click, Conv, CTR, CVR, CPC, CPA, Revenue, Spend, ROAS)
      - Select operator (<, >, ≤, ≥, =, ≠)
      - Enter value
      - Toggle AND/OR logic between filters
    → User reviews filter preview: "Efficiency < 60% AND Clicks > 100"
    → User clicks "Generate Report"
    ↓
[Step 1: Performance Report - Category View]
    → System generates report based on filter criteria
    → User views Category View (default)
      - Table shows aggregated metrics by category
      - Columns: Category | # Assets | Imp | Opp | Efficiency | Click | Conv | CTR | CVR | CPC | CPA | Revenue | Spend | ROAS
      - Horizontal scroll for rich metrics columns
      - Click column headers to sort (asc/desc)
    → User can:
      Option A: Click category row to filter Asset View to that category
      Option B: Click "Asset View" tab to see all individual assets
    ↓
[Step 1: Performance Report - Asset View]
    → User views individual assets with checkboxes
      - Table shows same columns as Category View (per-asset)
      - Rich metrics columns visible when data available
      - Assets without rich metrics show "--" or "N/A"
    → User selects 1+ assets via checkboxes
      - Bulk actions bar appears: "3 assets selected"
      - Shift+click for multi-select
    → User clicks "Next"
    ↓
[Step 2: Bulk Replacement Panel]
    → System auto-generates suggestions for all selected assets
      - Loading spinners per card while generating
    → User reviews suggestion cards
      - Each card shows: Original | AI Suggestion | Metrics (if hasRichMetrics)
      - AI Rationale shown (e.g., "Low CTR - suggestion adds urgency")
    → User chooses action:
      **Option 1: Bulk Apply**
        → Click "Apply All" button at top
        → All suggestions applied at once
        → Confirmation modal shows count
      **Option 2: Individual Actions**
        → Per card: Apply | Create Test | Variants | Brainstorm
        → "Variants" expands inline to show 5 alternatives
        → "Brainstorm" opens chat modal (Path D)
    ↓
[Step 3: Confirmation Modal]
    → Success message displayed
      - Single: "Your headline has been applied successfully"
      - Bulk: "5 headlines have been applied successfully"
    → User clicks "Done"
    ↓
[Returns to Step 2 to handle remaining assets OR exits flow if complete]
```

**Edge Cases & Error Handling:**
- **No filters defined:** System allows (shows all assets)
- **Invalid filter combination:** Preview shows warning (e.g., "Efficiency > 100% is not valid")
- **Report generation fails:** Display error message with "Retry" button
- **No assets match filters:** Show empty state: "No assets match your criteria. Try adjusting filters."
- **No assets selected in Asset View:** "Next" button disabled
- **API error during suggestion generation:** Display error per card with "Retry" button
- **Suggestion fails for specific asset:** Show error in card, allow user to skip or retry
- **Network timeout:** Show timeout message with manual refresh option

---

## Flow 2: Explore Rich Metrics by Category

**User Goal:** Understand category-level performance using aggregated rich metrics

**Entry Point:** Step 1 - Category View (after generating report)

**Flow:**
```
[Step 1: Category View]
    → User reviews category aggregations
    → User sorts by different metrics
      - Click "CTR" column header → sort by CTR descending
      - Click "Revenue" column header → sort by Revenue descending
    → User identifies underperforming category (e.g., "Discount" has low ROAS)
    → User clicks category row
    ↓
[Step 1: Asset View - Filtered]
    → Asset View loads with filter chip: "Category: Discount"
    → User sees only assets in that category
    → User selects underperforming assets
    → User clicks "Next" → proceeds to Step 2
```

**Benefits:**
- Category-level insights guide asset-level optimization
- Rich metrics help identify root causes (e.g., low CTR vs low CVR)
- User can focus on specific problem areas

---

## Flow 3: Create A/B Test (Path B)

**User Goal:** Set up A/B test for suggested headline (single or bulk)

**Flow:**
```
[Step 2: Replacement Panel]
    → User reviews suggestion(s)
    → User clicks "Create Test" (individual card) OR "Create All Tests" (bulk)
    ↓
[Step 3: Confirmation Modal]
    → "Test created for [headline]" OR "5 tests have been created"
    → User clicks "Done"
```

**Notes:**
- Simulated for MVP (no actual Google Ads API integration)
- Bulk test creation available via top-level button

---

## Flow 4: Generate Variants (Path C)

**User Goal:** Explore 5 alternative headline options

**Flow:**
```
[Step 2: Replacement Panel]
    → User clicks "Variants" on suggestion card
    ↓
[Step 2: Variants Expanded View]
    → Card expands inline
    → System generates 5 alternatives (loading spinner)
    → User reviews 5 options with different strategic focuses:
      - Variant 1: Improve CTR (attention-grabbing)
      - Variant 2: Improve CVR (value prop, urgency)
      - Variant 3: Reduce CPA (efficiency-focused)
      - Variant 4: Increase ROAS (premium positioning)
      - Variant 5: Balanced approach
    → User clicks "Apply" or "Create Test" on selected variant
    ↓
[Step 3: Confirmation Modal]
```

**Notes:**
- Variants leverage rich metrics to target different optimization goals
- User can collapse variants and return to original suggestion

---

## Flow 5: Brainstorm Custom Headlines (Path D - Conversational)

**User Goal:** Describe desired headline characteristics and get custom suggestions with performance context

**Entry Point:** User clicks "Brainstorm" button (with sparkle icon)

**Flow:**
```
[Step 2: Replacement Panel]
    → User clicks "Brainstorm"
    ↓
[Path D: Brainstorm Chat Modal]
    → Modal overlay appears
    → AI sends greeting (with performance context if hasRichMetrics):
      "I see this asset has low CTR (2.4%). What kind of message are you trying to convey?"
    → User types response (e.g., "I want urgency and scarcity")
    → AI streams response with 3-5 suggestions
      - Suggestions informed by performance metrics
      - Example: "Given your low CTR, here are urgency-focused headlines..."
    → User can refine ("Make it shorter", "Add call to action")
    → AI generates new suggestions based on refinement
    → User selects suggestion from list
    → User clicks "Apply" or "Create Test"
    ↓
[Step 3: Confirmation Modal]
```

**Interaction Notes:**
- **Streaming Responses:** Text appears incrementally (not all at once)
- **Performance-Aware:** AI references metrics when available (e.g., "Your conversions are strong but CPA is high")
- **Multi-Turn Support:** Conversation history maintained within session
- **Loading State:** "AI is thinking..." indicator while awaiting response
- **Exit:** Close button (X) or "Done" button returns to Step 2

**Edge Cases:**
- User closes modal mid-conversation: Conversation lost (no persistence for MVP)
- API timeout during streaming: Show error and allow retry
- User sends empty message: Send button disabled until input provided
- No rich metrics available: AI provides general brainstorming (no performance context)

---

## Key Flow Improvements from v2.0

### ✅ **Eliminated Redundancy**
- **Removed:** Separate "Step 2: Low Performers Table"
- **Why:** Asset View within Step 1 already provides this functionality
- **Benefit:** Simpler flow, less navigation, clearer purpose per step

### ✅ **Added Flexibility**
- **Filter Builder:** Modular AND/OR logic for any metric combination
- **Sorting:** All columns sortable in both Category and Asset views
- **Bulk Actions:** "Apply All" and "Create All Tests" for efficiency

### ✅ **Rich Metrics Integration**
- Adaptive column display based on data availability
- Performance-aware AI suggestions and rationales
- Category aggregations with full metrics support
- Horizontal scroll for expanded data without clutter

### ✅ **Improved Navigation**
- Category View → Asset View drill-down
- Filter chips show active category filters
- "Edit Filters" link to return to Step 0
- "Back to Report" from Step 2 preserves selections

---

## User Journey Summary

**Complete Journey (Best Case):**
```
Define Filters (30s) → Review Categories (1-2 min) → Select Assets (30s) →
Review Suggestions (1 min) → Apply All (5s) → Done (3-4 min total)
```

**Exploratory Journey:**
```
Define Filters → Explore Category Metrics → Sort by ROAS → Identify Problem Category →
Filter Asset View → Review Rich Metrics → Select Worst Performers → Generate Variants →
Compare Options → Apply Selected → Done (5-8 min total)
```

**Custom Journey (with Brainstorm):**
```
Define Filters → Select Assets → Brainstorm for First Asset → Refine with AI →
Apply Custom Suggestion → Use Variants for Remaining → Done (6-10 min total)
```

---

**Document Status:** ✅ **Ready for Development**

**Next Phase:** Frontend implementation with adaptive UX for rich metrics

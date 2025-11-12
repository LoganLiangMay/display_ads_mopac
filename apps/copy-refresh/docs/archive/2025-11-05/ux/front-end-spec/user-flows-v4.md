# User Flows v4.0 (Simplified - Category-First Approach)

**Version:** 4.0
**Updated:** 2025-11-05
**Changes:**
- Removed Filter Builder (Step 0 now = Category Definition)
- Added 3-path category selection (AI, Default, Custom)
- Moved filtering logic to in-table filters at Step 1
- Simplified flow: Define Categories → View All → Filter In-Table → Select → Replace

---

## Flow 1: Optimize Underperforming Assets (Complete Flow - AI Categories Path)

**User Goal:** Let AI categorize assets, use table filters to find underperformers, and replace with AI suggestions

**Entry Point:** User clicks "Optimize my ads" button in agentic framework

**Success Criteria:** Assets optimized successfully; user sees confirmation

**Flow Diagram:**

```
[Entry: "Optimize my ads" button]
    ↓
[Step 0: Category Definition]
    → User sees 3 options: AI | Default | Custom
    → User clicks "Use AI Categories" (recommended)
    → Loading state: "Analyzing 1,250 assets..."
    → AI categorizes all assets (3-5 seconds)
    ↓
[Step 1: Performance Report - Category View]
    → System shows ALL assets across 8 AI-generated categories
    → User sees Category View by default
      - Table shows: Category | # Assets | Imp | Opp | Efficiency | Rich Metrics
      - No pre-filtering applied (all assets visible)
    → User applies in-table filters:
      - Filter 1: Efficiency < 60%
      - Filter 2: Clicks ≥ 100
      - Result count updates: "Showing 65 of 1,250 assets"
    → User reviews filtered Category View
    → User clicks category row to expand
      - Nested table shows individual assets within category
    → User selects assets via checkboxes in nested table
    → OR User switches to Asset View tab
    ↓
[Step 1: Performance Report - Asset View]
    → User sees filtered individual assets (65 assets)
    → Table shows same filters applied
    → User selects assets via checkboxes (multi-select)
    → Bulk actions bar appears: "3 assets selected"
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
        → Per card: Apply | Create Test | Alternatives | Brainstorm
        → "Alternatives" expands inline to show 5 alternatives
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
- **AI categorization fails:** Show error, suggest "Use Default Categories" fallback
- **No assets match filters:** Show empty state: "No assets match your criteria. Try adjusting filters."
- **No assets selected in Asset View:** "Next" button disabled
- **API error during suggestion generation:** Display error per card with "Retry" button
- **Suggestion fails for specific asset:** Show error in card, allow user to skip or retry
- **Network timeout:** Show timeout message with manual refresh option

---

## Flow 2: Optimize with Default Categories (Quick Start Path)

**User Goal:** Use proven category system without customization

**Flow:**
```
[Step 0: Category Definition]
    → User sees 3 options: AI | Default | Custom
    → User clicks "Use Default Categories" (green button)
    → No API call required (instant)
    → System applies 10 default categories to all assets
    ↓
[Step 1: Performance Report - Category View]
    → User sees ALL 1,250 assets across 10 default categories
    → Follows same path as Flow 1 (filter → select → replace)
```

**Benefits:**
- Instant categorization (no API call delay)
- Proven category structure (Discount, CTA, Availability, etc.)
- Can edit categories later via "Edit Categories" link

---

## Flow 3: Optimize with Custom Categories (Full Control Path)

**User Goal:** Define business-specific categories tailored to their needs

**Flow:**
```
[Step 0: Category Definition]
    → User sees 3 options: AI | Default | Custom
    → User clicks "Define Custom Categories" card
    → User enters category names (3-15 categories allowed):
      - Category 1: "Seasonal Offers"
      - Category 2: "Location-Based"
      - Category 3: "Premium Tier"
      - ...
    → User clicks "Generate Report"
    → Loading state: "Categorizing assets..."
    → LLM categorizes all assets based on user-defined categories
    ↓
[Step 1: Performance Report - Category View]
    → User sees ALL assets across their 3 custom categories
    → Follows same path as Flow 1 (filter → select → replace)
```

**Validation:**
- Minimum 1 category required
- Maximum 15 categories allowed
- Category names must be unique (case-insensitive)
- Max 50 characters per category name

---

## Flow 4: Explore Rich Metrics by Category

**User Goal:** Understand category-level performance using aggregated rich metrics, then drill down

**Entry Point:** Step 1 - Category View (after generating report)

**Flow:**
```
[Step 1: Category View]
    → User reviews category aggregations
    → User applies filters:
      - ROAS < 2.5
      - Revenue > $10,000
    → Result count: "Showing 3 of 8 categories"
    → User sorts by different metrics:
      - Click "CTR" column header → sort by CTR descending
      - Click "Revenue" column header → sort by Revenue descending
    → User identifies underperforming category (e.g., "Discount" has low ROAS)
    → User clicks "Discount" category row to expand
    ↓
[Step 1: Expanded Category View]
    → Nested table shows individual assets in "Discount" category
    → User sees 45 assets with full metrics
    → User selects underperforming assets via checkboxes
    → User clicks "Next" → proceeds to Step 2
```

**Benefits:**
- Category-level insights guide asset-level optimization
- Rich metrics help identify root causes (e.g., low CTR vs low CVR)
- User can focus on specific problem areas
- Expandable drill-down keeps context visible

---

## Flow 5: Create A/B Test (Path B)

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

## Flow 6: Generate Alternatives (Path C)

**User Goal:** Explore 5 alternative headline options with different strategic focuses

**Flow:**
```
[Step 2: Replacement Panel]
    → User clicks "Alternatives" on suggestion card
    ↓
[Step 2: Alternatives Expanded View]
    → Card expands inline
    → System generates 5 alternatives (loading spinner)
    → User reviews 5 options with different strategic focuses:
      - Alternative 1: Improve CTR (attention-grabbing)
      - Alternative 2: Improve CVR (value prop, urgency)
      - Alternative 3: Reduce CPA (efficiency-focused)
      - Alternative 4: Increase ROAS (premium positioning)
      - Alternative 5: Balanced approach
    → User clicks "Apply" or "Create Test" on selected alternative
    ↓
[Step 3: Confirmation Modal]
```

**Notes:**
- Alternatives leverage rich metrics to target different optimization goals
- User can collapse alternatives and return to original suggestion

---

## Flow 7: Brainstorm Custom Headlines (Path D - Conversational)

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
      "I see this asset has low CTR (2.4%) but strong conversion rate (16.67%). What kind of message are you trying to convey?"
    → User types response (e.g., "I want urgency and scarcity without sounding desperate")
    → AI streams response with 3-5 suggestions
      - Suggestions informed by performance metrics
      - Example: "Given your low CTR but strong CVR, here are urgency-focused headlines that will attract more clicks while maintaining your conversion quality..."
    → User can refine ("Make it shorter", "Add call to action", "Remove discount mention")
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

## Key Flow Improvements from v3.0

### ✅ **Eliminated Pre-Filtering Complexity**
- **Removed:** Filter Builder with complex AND/OR logic at Step 0
- **Why:** Too much cognitive load before seeing any data
- **Benefit:** Faster time-to-value, exploration-friendly

### ✅ **Category Definition Moved to Step 0**
- **Added:** 3-path category selection (AI, Default, Custom)
- **Why:** Categories are foundational to the tool's value proposition
- **Benefit:** Clear starting point, flexibility for different user needs

### ✅ **In-Table Filtering**
- **Added:** Filter bar directly in Step 1 table interface
- **Why:** Standard UX pattern, familiar to users
- **Benefit:** Real-time feedback, easy to adjust, no commitment before seeing data

### ✅ **AI-Powered Categorization**
- **Added:** "Let AI Decide" option with automatic categorization
- **Why:** Reduces user effort, leverages LLM strengths
- **Benefit:** Fastest path to value, smart pattern recognition

### ✅ **Expandable Category Drill-Down**
- **Enhanced:** Click category row to see individual assets inline
- **Why:** Keeps context visible while exploring details
- **Benefit:** Better understanding of category composition, easier asset selection

---

## User Journey Summary

**Complete Journey (Best Case - AI Categories):**
```
Choose AI Categories (5s) → Review Categories (1 min) → Apply Filters (30s) →
Select Assets (30s) → Review Suggestions (1 min) → Apply All (5s) → Done (3-4 min total)
```

**Exploratory Journey (Default Categories):**
```
Choose Default Categories (instant) → Explore Category Metrics (2 min) → Sort by ROAS →
Apply Filters (30s) → Expand Problem Category → Review Rich Metrics → Select Worst Performers →
Generate Alternatives → Compare Options → Apply Selected → Done (5-8 min total)
```

**Custom Journey (with Brainstorm):**
```
Define Custom Categories (2 min) → Apply Filters (30s) → Select Assets (30s) →
Brainstorm for First Asset (2 min) → Refine with AI (1 min) → Apply Custom Suggestion →
Use Alternatives for Remaining (2 min) → Done (7-10 min total)
```

---

## Comparison: v3.0 vs v4.0

| Aspect | v3.0 (Old) | v4.0 (New) |
|--------|------------|------------|
| **Step 0** | Filter Builder (define losing metrics) | Category Definition (AI/Default/Custom) |
| **Pre-Filtering** | Required before seeing data | None - show all assets |
| **Filtering** | Upfront with AND/OR logic | In-table with simple dropdowns |
| **Categorization** | Implied/automatic | Explicit user choice (3 options) |
| **Time to First Data** | ~30-60s (define filters first) | 3-5s (AI) or instant (default) |
| **Flexibility** | Low (filters locked before viewing) | High (adjust filters anytime) |
| **Cognitive Load** | High (understand filters first) | Low (see data, then filter) |

---

**Document Status:** ✅ **Ready for Development**

**Next Phase:**
1. Update Epic 3.5 stories to include AI categorization and in-table filtering
2. Create Frame0 wireframes for new Step 0 and updated Step 1
3. Update any remaining frontend spec documents

---

**Related Documents:**
- Step 0: Category Definition (NEW)
- Step 1: Performance Report v4.0 (NEW - with in-table filtering)
- Step 2: Bulk Replacement Panel (unchanged)
- Epic 3.5: Adaptive Metrics & Multi-View UX

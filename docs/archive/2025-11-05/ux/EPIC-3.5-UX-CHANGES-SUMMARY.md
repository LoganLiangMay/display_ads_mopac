# Epic 3.5 UX Changes - Summary

**Date:** 2025-11-05
**Epic:** Epic 3.5 - Category Definition & Adaptive Metrics UX (v3)
**Status:** Ready for Development
**Latest Updates:** Removed Default Categories, Changed to Google Ads dropdown pattern

---

## Overview

This document summarizes all UX changes for Epic 3.5, including the major scope pivot from Filter Builder to Category Definition with simplified Google-style filtering.

---

## Major Changes

### 1. Step 0: Filter Builder → Category Definition

**OLD Approach:**
- User defined "losing metrics" with AND/OR filter logic
- Complex filter builder UI before seeing any data
- Pre-filtering applied before viewing results

**NEW Approach:**
- User chooses categorization method: **AI or Custom** (2 options)
- **Note:** Default Categories removed (varies by industry)
- No pre-filtering - show ALL assets first
- Filtering happens in-table at Step 1 (simpler, more flexible)

**Benefits:**
- ✅ Faster time-to-value (AI: 3-5s)
- ✅ Less cognitive load upfront
- ✅ Exploration-friendly (see data first, filter later)
- ✅ Industry-agnostic (no "one-size-fits-all" defaults)

---

### 2. Step 1: In-Table Filtering with Google-Style Filter Chips

**OLD Approach:**
- Inline filter inputs always visible in filter bar
- Fixed "Min Clicks" / "Min CTR" labels (no operator choice)
- ~56px height filter bar always present

**NEW Approach:**
- **Filter chip buttons** ("+Efficiency", "+Clicks", etc.)
- Click chip → Modal opens with **operator dropdown** (>, <, ≥, ≤, =)
- Active filters show as **blue chips** with labels ("Clicks > 100 ✕")
- Collapsible - clean UI when no filters active

**Benefits:**
- ✅ Matches Google Ads / Gmail filter patterns (familiar)
- ✅ Operator flexibility ("Clicks > 100" or "Clicks < 50")
- ✅ Cleaner initial state
- ✅ Scalable (easy to add more filter options)

---

### 3. Step 2: Simplified Bulk Replacement Panel

**CHANGE:**
- **Removed "Key Metrics" column** from replacement table
- Too many metrics with rich data (CTR, CVR, CPC, CPA, ROAS, etc.)
- Cluttered the UI and made cards harder to scan

**NEW Layout:**
- Columns: # | Original | Suggestion | Actions
- Metrics shown **within Original/Suggestion cards** if needed (not as separate column)
- Focus on comparing text, not metrics (metrics already reviewed in Step 1)

**Benefits:**
- ✅ Cleaner, more scannable table
- ✅ Focus on headline comparison
- ✅ Reduces cognitive overload

---

## Detailed Changes by Screen

### Step 0: Category Definition (NEW)

**Page Elements:**
1. **Page Header**
   - Title: "Define Your Categories"
   - Subtitle: "Organize your assets into meaningful groups for better insights"

2. **Option A: AI Categories (Recommended)**
   - Badge: "RECOMMENDED" (blue)
   - Blue border (2px, #1a73e8)
   - Icon: ✨
   - Button: "Use AI Categories" (blue primary button)
   - Loading state: "Analyzing 1,250 assets..."
   - API call: POST /api/categorize-ai

3. **Option B: Default Categories**
   - Icon: 📋
   - Gray border (1px, #e0e0e0)
   - Category preview chips: "Discount  CTA  Availability  Amenities..." (blue text)
   - Button: "Use Default Categories" (green button)
   - No API call (instant)

4. **Option C: Custom Categories**
   - Icon: ✏️
   - Gray border (1px, #e0e0e0)
   - 3 input rows by default (expandable to 15)
   - "+ Add Category" button
   - Validation: unique names, 50 char limit, alphanumeric
   - Button: "Generate Report" (blue, disabled until valid)
   - API call: POST /api/categorize-custom

5. **Info Box**
   - Light blue background (#e8f0fe)
   - Blue border (1px, #1a73e8)
   - Text: "Don't worry - you can always edit, add, or remove categories later..."

**Frame0 Wireframe:** Page "Step 0: Category Definition (NEW)"

---

### Step 1: Performance Report (UPDATED)

**Page Elements:**

1. **Page Header**
   - Title: "Asset Performance Report"
   - Subtitle: Dynamic based on category source
     - AI: "Your assets have been organized by AI into 8 categories"
     - Default: "Showing 1,250 assets across 10 default categories"
     - Custom: "Showing 1,250 assets across your 6 custom categories"
   - Link: "Edit Categories" (blue, top right)

2. **View Tabs**
   - "Category View" (active by default, blue underline)
   - "Asset View" (inactive, gray text)

3. **Filter Bar (NEW - Google Style)**
   - **Filter Chip Buttons (before filtering):**
     - "+ Efficiency"
     - "+ Clicks"
     - "+ Conversions"
     - "+ CTR"
     - "+ CPC"
     - "+ ROAS"
     - "+ Category"
     - Style: White background, gray border, pill shape (16px radius)

   - **Active Filter Chips (after filtering):**
     - Light blue background (#e8f0fe)
     - Blue text (#1a73e8)
     - X icon to remove
     - Example: "Efficiency < 60% ✕" "Clicks > 100 ✕"

   - **"Clear all" Link:** Right-aligned, only visible when filters active

   - **Result Count:** "Showing 65 of 1,250 assets" (below chips)

4. **Filter Modal (Numeric Metrics)**
   - Overlay modal (400px width, centered)
   - Title: "Filter by [Metric]"
   - **Operator Dropdown:**
     - "Less than (<)"
     - "Less than or equal to (≤)"
     - "Greater than (>)"
     - "Greater than or equal to (≥)"
     - "Equal to (=)"
   - **Value Input:** Numeric field with unit suffix (%, $)
   - Buttons: "Cancel" | "Apply Filter"

5. **Filter Modal (Category)**
   - Multi-select checkbox list
   - Shows all categories from Step 0
   - OR logic between selected categories
   - Active chip: "Category: Discount, CTA ✕" (or "5 selected" if >3)

6. **Category Table** (unchanged from previous design)
   - Expandable rows (▶ / ▼)
   - Columns: Category | # Assets | Imp | Opp | Efficiency | Rich Metrics
   - Aggregated metrics per category
   - Click to expand → Shows nested asset table

7. **Asset Table** (unchanged from previous design)
   - Checkboxes for multi-select
   - Columns: Checkbox | Category | Asset Text | Imp | Opp | Efficiency | Rich Metrics
   - Bulk actions bar appears when selections > 0

**Frame0 Wireframe:** Page "Step 1: Category View + Filters (NEW)"

---

### Step 2: Bulk Replacement Panel (UPDATED)

**CHANGES:**
- **Removed "Key Metrics" column** (was showing CTR, ROAS, etc.)
- Simplified to 4 columns: # | Original | Suggestion | Actions

**NEW Table Structure:**

| # | Original | Suggestion | Actions |
|---|----------|-----------|---------|
| #1<br>Discount | ORIGINAL<br>Book Oceanfront Suite - Save 30% | AI SUGGESTION<br>Last 2 Oceanfront Suites - Book Now & Save 30%<br>💡 Adds urgency | Apply<br>Experiment<br>Alternatives<br>Brainstorm |

**Rationale:**
- Metrics already reviewed in Step 1 (where filtering happened)
- Focus Step 2 on headline comparison, not metrics
- Reduces cognitive overload with rich metrics data
- Cleaner, more scannable table

**Frame0 Wireframe:** No changes needed (remove Key Metrics column from existing design)

---

## Technical Implementation Notes

### API Contracts

**POST /api/categorize-ai**
```json
Request: { "assetIds": [1, 2, 3, ...] }
Response: {
  "categories": ["Discount", "CTA", "Urgency", ...],
  "assignments": { "1": "Discount", "2": "CTA", ... }
}
```

**POST /api/categorize-custom**
```json
Request: {
  "categories": ["Seasonal Offers", "Location-Based", ...],
  "assetIds": [1, 2, 3, ...]
}
Response: {
  "assignments": { "1": "Seasonal Offers", "2": "Location-Based", ... }
}
```

### Frontend State Management

**Step 0:**
- Track selected option (AI | Default | Custom)
- Store custom category input values
- Handle loading states for API calls

**Step 1:**
- Store active filters: `{ metric: "efficiency", operator: "<", value: 60 }`
- Filter logic client-side (no API calls for filtering)
- Track expanded category rows
- Track selected assets for Step 2

---

## Epic Stories Affected

### NEW Stories:
- **Story 3.5.1:** Step 0 - Category Selection UI
- **Story 3.5.2:** AI-Powered Categorization
- **Story 3.5.3:** Default Categories System
- **Story 3.5.4:** Custom Category Input
- **Story 3.5.5:** In-Table Filtering UI (Google-style chips)

### UPDATED Stories:
- **Story 3.5.6:** Adaptive Table Column Rendering (unchanged)
- **Story 3.5.7:** Category Aggregation View (unchanged)
- **Story 3.5.8:** Expandable Category Drill-Down (unchanged)
- **Story 3.5.9:** Asset View with Multi-Select (unchanged)

### NEW Story Needed:
- **Story 3.5.10:** Filter Modal with Operator Selection
  - Numeric filter modal UI
  - Operator dropdown (>, <, ≥, ≤, =)
  - Value input with unit suffix
  - Apply/Cancel logic

---

## Documents Updated

1. ✅ **docs/ux/front-end-spec/step-0-category-definition.md** (NEW)
   - Complete screen spec for Step 0 with 3-path selection

2. ✅ **docs/ux/front-end-spec/step-1-performance-report-v4.md** (NEW)
   - Updated with in-table filtering (old inline inputs)

3. ✅ **docs/ux/front-end-spec/step-1-filter-design-v5.md** (NEW)
   - Google-style filter chip pattern with modals

4. ✅ **docs/ux/front-end-spec/user-flows-v4.md** (NEW)
   - Updated flows with category-first approach

5. ✅ **docs/prd/epic-3.5-adaptive-metrics-ux-v2.md** (NEW)
   - Updated epic with new stories and scope

6. ⚠️ **docs/ux/front-end-spec/screen-specifications-updated.md** (NEEDS UPDATE)
   - Should incorporate Step 0 and Step 1 v5 changes

7. ⚠️ **docs/ux/front-end-spec/screen-specifications.md** (NEEDS UPDATE OR ARCHIVE)
   - Old spec, may need to be replaced by v4/v5 docs

---

## Frame0 Wireframes

**Completed:**
1. ✅ Step 0: Category Definition (NEW)
   - 3-path selection cards (AI, Default, Custom)
   - Info box

2. 🚧 Step 1: Category View + Filters (NEW) - IN PROGRESS
   - Filter chip buttons (not completed yet)
   - Need to show filter modal design

**To Be Updated:**
3. ⚠️ Step 2: Bulk Replacement Panel
   - Remove "Key Metrics" column
   - Simplify to 4 columns

**Outdated (Deleted):**
- ❌ Step 0: Filter Builder (deleted)
- ❌ Step 1: Category View (old) (deleted)
- ❌ Step 1: Asset View (old) (deleted)

---

## Next Actions

### For UX Designer (Sally):
1. ✅ Complete Step 1 Frame0 wireframe with filter chip buttons
2. ✅ Create filter modal wireframe (numeric + category)
3. ⚠️ Update Step 2 wireframe (remove metrics column)
4. ⚠️ Export all wireframes for developer handoff

### For Frontend Engineer:
1. Implement Step 0: Category Definition UI
2. Integrate AI categorization API (POST /api/categorize-ai)
3. Implement Google-style filter chips with modals
4. Update Step 2 table to remove metrics column
5. Test full flow: Step 0 → Step 1 (filter) → Step 2

### For Backend Engineer:
1. Implement /api/categorize-ai endpoint (LLM integration)
2. Implement /api/categorize-custom endpoint
3. Ensure mock data includes `hasRichMetrics` flag and rich metric fields
4. Provide realistic category suggestions for AI mode

---

## Success Metrics

- **AI Adoption:** >70% of users choose "Let AI Decide"
- **Time on Step 0:** Average <30 seconds
- **Filter Usage:** >80% of users apply at least one filter
- **Category Drill-Down:** >50% of users expand at least one category
- **Table Performance:** <500ms render with 2000 rows + rich metrics
- **Error Rate:** <5% of API requests fail

---

**Document Owner:** Sally (UX Expert)
**Last Updated:** 2025-11-05
**Status:** ✅ Ready for Development

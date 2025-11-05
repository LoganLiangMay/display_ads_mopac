# Epic 3.5: Category Definition & Adaptive Metrics UX

**Status:** Ready for Development
**Created:** 2025-11-05
**Updated:** 2025-11-05 (v2 - Added AI categorization, in-table filtering)
**Priority:** High
**Type:** Frontend/UX Enhancement
**Sprint Duration:** 12-16 hours
**Dependencies:** Epic 2 (Mock Data with Rich Metrics)

---

## Design Reference

This epic implements the updated UI flows shown in:
- `docs/ux/designs/Step 0 category definition.png` - Category definition with AI/Custom options
- `docs/ux/designs/Step 1 Category View + Filters.png` - In-table filtering with filter chips
- `docs/ux/designs/Step 1 Category View - Expanded.png` - Expandable category drill-down
- `docs/ux/designs/Step 1 Asset View.png` - Asset selection with multi-select
- `docs/ux/designs/Step 2 Bulk Replacement Panel.png` - Bulk replacement view
- `docs/ux/front-end-spec/step-0-category-definition.md` - Detailed Step 0 spec
- `docs/ux/front-end-spec/step-1-performance-report-v4.md` - Detailed Step 1 spec
- `docs/ux/front-end-spec/step-1-filter-design-v5.md` - Filter design spec
- `docs/ux/front-end-spec/user-flows-v4.md` - Updated user flows

**Key UI Changes:**
- NEW Step 0: 2-path category selection (AI, Custom) - Default categories removed
- Removed Filter Builder (filtering now in-table at Step 1)
- Google Ads-style filter chips with dropdown modals
- In-table column filtering with real-time feedback
- Expanded table columns for rich metrics (CTR, CPC, CPA, ROAS, etc.)
- Category aggregation view with expandable drill-down rows
- Adaptive column rendering based on metric availability

---

## Context

### Scope Changes from Original Epic 3.5

**REMOVED:**
- Filter Builder at Step 0 (complexity before value)
- Pre-filtering logic (AND/OR filter combinations)

**ADDED:**
- Category Definition as Step 0 (foundational to tool)
- AI-powered categorization option
- Custom category input (user-defined)
- In-table filtering at Step 1 with Google Ads-style filter chips
- Filter dropdown modals with operator selection (>, <, ≥, ≤, =)

### Rich Metrics Context

Google Ads is rolling out enhanced asset-level reporting for some users. Instead of only impression data, some accounts now have access to full metrics (clicks, conversions, CTR, CPA, ROAS, etc.).

**Reference:** https://support.google.com/google-ads/answer/9564897?hl=en

This requires our UI to adapt to two different data scenarios:
1. **Rich Metrics Mode** - Full click/conversion data available
2. **Efficiency Mode** - Impression-only data (original approach)

---

## Scope Overview

### Primary Changes

**Step 0: Category Definition**
- 2-path category selection system (AI or Custom)
- AI-powered categorization with LLM
- Custom category input (3-15 categories)
- Note: Default categories removed (too industry-specific)

**Step 1: Performance Report**
- Show ALL assets by default (no pre-filtering)
- In-table filtering with real-time feedback
- Dual-view presentation (Category View / Asset View)
- Expanded results table with ~10 additional metric columns
- Expandable category drill-down to individual assets
- Category table enhancements (number of ads/slots occupied)

### Results Table Column Structure

**First 3 columns (always shown):**
1. Imp (Impressions)
2. Imp Opp (Impression Opportunities)
3. Efficiency

**Additional metrics (when `hasRichMetrics: true`):**
4. Click (Clicks)
5. Conv (Conversions)
6. CTR (Click-Through Rate)
7. CVR (Conversion Rate)
8. CPC (Cost Per Click)
9. CPA (Cost Per Acquisition)
10. Revenue
11. Spend
12. ROAS (Return on Ad Spend)

### Category View Additions
- Number of ads / slots occupied per category
- **Expandable category rows** - Click to expand and see individual assets within each category
  - Category row shows aggregated/averaged metrics (e.g., "Call to Action" category with average CTR)
  - Expanded view reveals individual text assets with their specific metrics
  - Drill-down from aggregate → individual asset level

---

## Key Considerations

- Backend is primarily mock data, so focus is on frontend presentation
- LLM integration required for AI categorization (POST /api/categorize-ai)
- Two different mock data scenarios needed (rich metrics vs efficiency-only)
- In-table filtering is client-side (no API calls for filtering)
- Category aggregation logic for averaged metrics
- Performance: Virtualize tables if >500 assets

---

## Stories

### Story 3.5.1: Step 0 - Category Selection UI

**As a** user,
**I want** to choose how my assets are categorized (AI or Custom),
**so that** I can organize my data in a way that makes sense for my business.

**Acceptance Criteria:**

1. Page displays 2 distinct option cards:
   - Option A: "Let AI Decide" (recommended badge, blue border, top position)
   - Option B: "Define Custom Categories" (input fields, gray border)
2. Each card has clear title, description, and action button
3. Cards follow visual hierarchy: AI (recommended) > Custom
4. Info box below cards explains categories can be edited later
5. Only one option can be selected at a time
6. Mobile responsive (cards stack vertically on small screens)
7. Action buttons aligned on right side of cards

**Design Reference:**
- `docs/ux/designs/Step 0 category definition.png`
- `docs/ux/front-end-spec/step-0-category-definition.md`

**Note:** Default Categories option removed (varies by industry)

**Estimated Effort:** 2-3 hours

---

### Story 3.5.2: AI-Powered Categorization

**As a** user,
**I want** the system to automatically categorize my assets using AI,
**so that** I can get started quickly without manual work.

**Acceptance Criteria:**

1. "Use AI Categories" button triggers POST /api/categorize-ai
2. Loading state displays with spinner and "Analyzing X assets..." message
3. API response includes:
   - Array of discovered categories (e.g., ["Discount", "CTA", "Urgency", ...])
   - Asset-to-category assignments { assetId: categoryName }
4. On success: Navigate to Step 1 with `categorySource=ai` param
5. On error: Display error message with "Retry" button
6. API timeout handled gracefully (show timeout message after 10s)
7. Loading state dismisses on success or error

**Technical Notes:**
- LLM analyzes asset text to identify themes/patterns
- Expected response time: 3-5 seconds for 1,000 assets
- Mock API should return realistic categories for demo

**Design Reference:** `docs/ux/front-end-spec/step-0-category-definition.md` (Option A section)

**Estimated Effort:** 3-4 hours

---

### Story 3.5.3: Default Categories System ❌ REMOVED

**Status:** ❌ REMOVED - NOT TO BE IMPLEMENTED

**Reason for Removal:** Categories are highly industry-specific (e.g., hotel vs e-commerce vs SaaS). A "default" set would not apply universally. Users should either use AI categorization (Story 3.5.2) or define custom categories (Story 3.5.4).

**This story should be skipped. Proceed to Story 3.5.4.**

---

### Story 3.5.4: Custom Category Input

**As a** user,
**I want** to define my own business-specific categories,
**so that** I can organize assets exactly how I need them.

**Acceptance Criteria:**

1. Form displays 3 empty category input rows by default
2. Each row has:
   - Label "Category 1:", "Category 2:", etc.
   - Text input (320px width, 40px height)
   - Remove button (✕ icon, disabled if only 1 row remains)
3. "+ Add Category" button adds new input row (max 15 categories)
4. Real-time validation per field:
   - No duplicate category names (case-insensitive)
   - No empty strings
   - Max 50 characters per category
   - Only alphanumeric + spaces + hyphens allowed
5. "Generate Report" button enabled only when:
   - At least 1 category defined
   - No validation errors
   - All defined categories have non-empty names
6. Inline error messages shown below invalid fields (red text, warning icon)
7. On submit: POST /api/categorize-custom with user-defined categories
8. Loading state: "Categorizing assets..." with spinner
9. On success: Navigate to Step 1 with `categorySource=custom` param
10. On error: Display error message with "Retry" button

**Design Reference:** `docs/ux/front-end-spec/step-0-category-definition.md` (Option C section)

**Estimated Effort:** 4-5 hours

---

### Story 3.5.5: In-Table Filtering UI (Google Ads-Style Dropdown)

**As a** user,
**I want** to apply filters using a Google Ads-style dropdown interface,
**so that** I can quickly narrow down assets using a familiar, scalable pattern.

**Acceptance Criteria:**

1. Filter bar displays below view tabs (Category/Asset) and above table
2. Filter bar contains a single **"+ Add filter" button** (pill-shaped, white background, gray border)
3. Clicking "+ Add filter" opens a dropdown menu showing all available metrics:
   - Efficiency, Clicks, Conversions, CTR, CVR, CPC, CPA, ROAS, Revenue, Spend, Category
4. Selecting a metric from dropdown opens operator/value configuration:
   - Operator dropdown: <, ≤, >, ≥, = (for numeric metrics)
   - Value input field with unit suffix (%, $)
   - "Apply" and "Cancel" buttons
5. After applying, filter appears as a **blue chip** below "+ Add filter" button:
   - Format: "Efficiency < 60% ✕", "Clicks > 100 ✕"
   - Light blue background (#e8f0fe), blue text (#1a73e8)
   - X icon to remove
6. Result count updates: "Showing X of Y assets"
7. "Clear all" link (right-aligned) removes all active filters
8. Filters persist when switching between Category View and Asset View
9. Multiple filters use AND logic (all criteria must match)
10. Empty state shown if no assets match filters

**Design Reference:**
- `docs/ux/designs/Step 1 Category View + Filters.png`
- `docs/ux/front-end-spec/step-1-filter-design-v5.md`

**Estimated Effort:** 5-6 hours

---

### Story 3.5.6: Adaptive Table Column Rendering

**As a** user,
**I want** the results table to show additional performance metrics when available,
**so that** I can make better-informed decisions about which assets are truly underperforming.

**Acceptance Criteria:**

1. Table component detects `hasRichMetrics` flag on each asset row
2. When ALL assets in view have `hasRichMetrics: false`, show only: Asset Text, Imp, Opp, Efficiency
3. When ANY assets in view have `hasRichMetrics: true`, show expanded columns: Asset Text, Imp, Opp, Efficiency, Click, Conv, CTR, CVR, CPC, CPA, Revenue, Spend, ROAS
4. For assets with `hasRichMetrics: false` in expanded view, show "--" or "N/A" in rich metric columns
5. Column headers use abbreviated names with tooltips explaining full metric names
6. Table remains sortable by any visible column
7. Table performance remains < 500ms render time with expanded columns
8. Horizontal scroll enabled when rich metrics present

**Technical Notes:**
- Use conditional column configuration based on data availability
- Consider virtualization if table performance degrades with expanded columns
- Ensure responsive design handles additional columns gracefully

**Design Reference:**
- `docs/ux/designs/Step 1 Category View + Filters.png`
- `docs/ux/designs/Step 1 Asset View.png`
- `docs/ux/front-end-spec/step-1-performance-report-v4.md`

**Estimated Effort:** 3-4 hours

---

### Story 3.5.7: Category Aggregation View

**As a** user,
**I want** to view performance metrics aggregated by category,
**so that** I can identify which types of ad copy are performing best/worst overall.

**Acceptance Criteria:**

1. "Category View" tab is active by default
2. Category table shows one row per category (from Step 0)
3. Each category row displays:
   - Category name
   - Number of assets in category
   - Average efficiency
   - When rich metrics available: Avg Click, Avg Conv, Avg CTR, Avg CVR, Avg CPC, Avg CPA, Total Revenue, Total Spend, Avg ROAS
4. Aggregation logic handles mixed `hasRichMetrics` scenarios (averages only include assets with rich metrics)
5. Category rows are sortable by any metric (click column header)
6. Show indicator of how many assets contributed to each aggregate (e.g., "45/200 with full metrics")
7. Category view respects active filters from filter bar
8. Empty categories (0 assets after filtering) show "0" in # Assets column

**Technical Notes:**
- Implement aggregation logic on frontend (data already loaded)
- Handle null/undefined rich metrics gracefully in calculations
- Consider showing weighted averages based on impressions

**Design Reference:**
- `docs/ux/designs/Step 1 Category View + Filters.png`
- `docs/ux/front-end-spec/step-1-performance-report-v4.md`

**Estimated Effort:** 3-4 hours

---

### Story 3.5.8: Expandable Category Drill-Down

**As a** user,
**I want** to expand category rows to see individual assets within that category,
**so that** I can drill down from aggregate insights to specific ad copy.

**Acceptance Criteria:**

1. Each category row has an expand/collapse icon (▶ / ▼) left of category name
2. Clicking expand icon or category row reveals nested table showing individual assets
3. Nested table columns: Asset Text | Imp | Opp | Efficiency | Click | Conv | CTR | CVR | CPC | CPA | Revenue | Spend | ROAS
4. Nested table styling: smaller font (13px), light gray background (#f9fafb), 20px left indent
5. Nested table shows first 10 assets; "Show X more assets" link if >10 in category
6. Nested assets include checkboxes for selection (can select from nested view)
7. Nested assets are sortable independently from category-level sorting
8. Multiple categories can be expanded simultaneously
9. Expand/collapse state persists during session (doesn't reset on re-render)
10. Visual hierarchy clearly distinguishes category rows from nested asset rows
11. Performance remains acceptable with multiple expanded categories (< 500ms interaction)

**Technical Notes:**
- Use nested table or expandable row pattern from component library
- Maintain expand state in component state or context
- Consider lazy-loading nested assets if performance is an issue

**Design Reference:**
- `docs/ux/designs/Step 1 Category View - Expanded.png`
- `docs/ux/front-end-spec/step-1-performance-report-v4.md`

**Estimated Effort:** 3-4 hours

---

### Story 3.5.9: Asset View with Multi-Select

**As a** user,
**I want** to view and select individual asset instances by ad and ad group for optimization,
**so that** I can surgically remove underperforming instances while keeping high-performing ones.

**Strategic Context:**
Asset View provides a granular ledger that Google Ads does not offer. Each row represents a specific asset instance within a specific ad (within a specific ad group), enabling surgical optimization instead of blunt instrument removal.

**Acceptance Criteria:**

1. "Asset View" tab shows individual asset instances (not aggregates)
2. Each row represents one asset in one ad (same asset text may appear multiple times across different ads/ad groups)
3. Table columns: Checkbox | Ad ID | Ad Group | Category | Asset Text | Imp | Opp | Efficiency | Rich Metrics (if available)
4. Checkbox column allows multi-select:
   - Header checkbox: Select/deselect all visible rows
   - Individual checkboxes: Select individual assets
   - Shift+click: Select range of rows
4. Selected rows highlight with light blue background (#e8f0fe) and blue left border (3px)
5. Asset Text column truncates long text with "..." (tooltip shows full text on hover)
6. Table sortable by any column (default sort: Efficiency ascending)
7. Table respects active filters from filter bar
8. Bulk actions bar appears when selections > 0:
   - Selection count: "X assets selected"
   - "Clear" link to deselect all
   - "Next" button (enabled when selections > 0)
9. "Next" button navigates to Step 2 with selected asset IDs

**Design Reference:**
- `docs/ux/designs/Step 1 Asset View.png`
- `docs/ux/front-end-spec/step-1-performance-report-v4.md`

**Estimated Effort:** 3-4 hours

---

## Dependencies

**Blocks:**
- Epic 4 (Flow Logic & State Management) - state management depends on these UI patterns

**Blocked By:**
- Epic 2 (Mock Data Infrastructure) - requires expanded schema with `hasRichMetrics` flag and rich metric fields

---

## Success Metrics

- **AI Categorization:** >70% of users choose "Let AI Decide" option
- **Time on Step 0:** Average <30 seconds
- **Filtering Adoption:** >80% of users apply at least one filter
- **Category Drill-Down:** >50% of users expand at least one category
- **Table Performance:** < 500ms render time with full rich metrics dataset (2000 rows)
- **Error Rate:** <5% of categorization requests fail

---

## Definition of Done

- [ ] Step 0: Category Definition page implemented with 2 options (AI, Custom)
- [ ] AI categorization API integration functional
- [ ] Custom category input with validation implemented
- [ ] In-table filtering UI functional with real-time updates
- [ ] Adaptive table columns render based on `hasRichMetrics` flag
- [ ] Category aggregation view implemented with accurate metric averaging
- [ ] Expandable category drill-down functional
- [ ] Asset view with multi-select and bulk actions bar implemented
- [ ] All metrics display correctly (efficiency, CTR, CPC, CPA, ROAS, etc.)
- [ ] Sorting works on all visible columns in both views
- [ ] Mixed data scenarios handled (some assets with rich metrics, some without)
- [ ] Performance benchmarks met (< 500ms render, < 3 click drill-down)
- [ ] Manual testing confirms UX flows work end-to-end
- [ ] No console errors or warnings
- [ ] Implementation matches designs in Frame0 wireframes

---

## Notes

- This is a UX-first epic - backend work is minimal (mock data + LLM API for categorization)
- Builds on existing Epic 1 work (base table component)
- Major simplification from original Filter Builder approach
- Category definition is now foundational to the user experience
- In-table filtering provides flexibility without upfront commitment
- Expandable rows add significant UX value for understanding category composition
- AI categorization is the recommended path (fastest time-to-value)

---

**Epic Owner:** Frontend Engineer + UX Designer (Frame0 wireframes)
**Created:** 2025-11-05
**Last Updated:** 2025-11-05 (v2)

---

## Frame0 Wireframes ✅ COMPLETED

All wireframes have been created and are available in `docs/ux/designs/`:

1. ✅ Step 0 category definition.png - 2-path selection (AI, Custom)
2. ✅ Step 1 Category View + Filters.png - Category view with filter chips
3. ✅ Step 1 Category View - Expanded.png - Expandable category drill-down
4. ✅ Step 1 Asset View.png - Asset view with multi-select
5. ✅ Step 2 Bulk Replacement Panel.png - Bulk replacement view
6. ✅ Step 3.png - Confirmation/next steps
7. ✅ AI chat sidebar.png - AI chat integration

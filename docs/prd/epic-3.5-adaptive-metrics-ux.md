# Epic 3.5: Adaptive Metrics & Multi-View UX

**Status:** Ready for Development
**Created:** 2025-11-05
**Priority:** High
**Type:** Frontend/UX Enhancement
**Sprint Duration:** 8-12 hours
**Dependencies:** Epic 2 (Mock Data with Rich Metrics)

---

## Design Reference

This epic implements the updated UI flows shown in:
- `docs/ux/designs/Step 0 Filter Builder.png` - Filter configuration UI
- `docs/ux/designs/Step 1 Asset View.png` - Individual asset table with rich metrics
- `docs/ux/designs/Step 1 Category View.png` - Category aggregation view with expandable drill-down
- `docs/ux/designs/Step 2 Bulk Replacement Panel.png` - Related bulk actions UI
- `docs/ux/designs/Step 4.png` - Final confirmation/export flow

**Key UI Changes:**
- Expanded table columns for rich metrics (CTR, CPC, CPA, ROAS, etc.)
- Category aggregation view with expandable rows
- Adaptive column rendering based on metric availability

---

## Context

Google Ads is rolling out enhanced asset-level reporting for some users. Instead of only impression data, some accounts now have access to full metrics (clicks, conversions, CTR, CPA, ROAS, etc.).

**Reference:** https://support.google.com/google-ads/answer/9564897?hl=en

This requires our UI to adapt to two different data scenarios:
1. **Rich Metrics Mode** - Full click/conversion data available
2. **Efficiency Mode** - Impression-only data (original approach)

---

## Scope Overview

### Primary Changes
- Dual-view presentation system based on available metrics
- Expanded results table with ~10 additional metric columns
- User-configurable winner/loser criteria (multi-metric)
- Category table enhancements (add "number of ads/slots occupied" metric)
- Expandable category drill-down to individual assets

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
- Two different mock data scenarios needed
- Winner/loser definition becomes multi-field (not just efficiency threshold)
- User-defined categories become more important
- Category aggregation logic for averaged metrics

---

## Stories

### Story 3.5.1: Adaptive Table Column Rendering

**As a** user,
**I want** the results table to show additional performance metrics when available,
**so that** I can make better-informed decisions about which assets are truly underperforming.

**Acceptance Criteria:**

1. Table component detects `hasRichMetrics` flag on each asset row
2. When ALL assets in view have `hasRichMetrics: false`, show only: Asset Text, Imp, Imp Opp, Efficiency
3. When ANY assets in view have `hasRichMetrics: true`, show expanded columns: Asset Text, Imp, Imp Opp, Efficiency, Click, Conv, CTR, CVR, CPC, CPA, Revenue, Spend, ROAS
4. For assets with `hasRichMetrics: false` in expanded view, show "--" or "N/A" in rich metric columns
5. Column headers use abbreviated names with tooltips explaining full metric names
6. Table remains sortable by any visible column
7. Table performance remains < 500ms render time with expanded columns

**Technical Notes:**
- Use conditional column configuration based on data availability
- Consider virtualization if table performance degrades with expanded columns
- Ensure responsive design handles additional columns gracefully

**Design Reference:** `docs/ux/designs/Step 1 Asset View.png`

**Estimated Effort:** 3-4 hours

---

### Story 3.5.2: Category Aggregation View

**As a** user,
**I want** to view performance metrics aggregated by category,
**so that** I can identify which types of ad copy are performing best/worst overall.

**Acceptance Criteria:**

1. Add "Category View" tab/toggle to switch from individual asset view to category aggregate view
2. Category table shows one row per category (10 categories total)
3. Each category row displays:
   - Category name
   - Number of assets in category
   - Average efficiency
   - When rich metrics available: Avg Click, Avg Conv, Avg CTR, Avg CVR, Avg CPC, Avg CPA, Total Revenue, Total Spend, Avg ROAS
4. Aggregation logic handles mixed `hasRichMetrics` scenarios (averages only include assets with rich metrics)
5. Category rows are sortable by any metric
6. Show indicator of how many assets contributed to each aggregate (e.g., "45/200 with full metrics")
7. Category view respects existing filters (e.g., show only low performers by category)

**Technical Notes:**
- Implement aggregation logic on frontend (data already loaded)
- Handle null/undefined rich metrics gracefully in calculations
- Consider showing weighted averages based on impressions

**Design Reference:** `docs/ux/designs/Step 1 Category View.png`

**Estimated Effort:** 3-4 hours

---

### Story 3.5.3: Expandable Category Drill-Down

**As a** user,
**I want** to expand category rows to see individual assets within that category,
**so that** I can drill down from aggregate insights to specific ad copy.

**Acceptance Criteria:**

1. Each category row has an expand/collapse icon/button
2. Clicking expand icon reveals nested table showing individual assets in that category
3. Nested asset rows show same columns as main individual asset view (adaptive based on `hasRichMetrics`)
4. Nested assets are sortable independently from category-level sorting
5. Multiple categories can be expanded simultaneously
6. Expand/collapse state persists during session (doesn't reset on re-render)
7. Visual hierarchy clearly distinguishes category rows from nested asset rows (indentation, styling)
8. Performance remains acceptable with multiple expanded categories (< 500ms interaction)

**Technical Notes:**
- Use nested table or expandable row pattern from component library
- Maintain expand state in component state or context
- Consider lazy-loading nested assets if performance is an issue

**Design Reference:** `docs/ux/designs/Step 1 Category View.png`

**Estimated Effort:** 2-3 hours

---

### Story 3.5.4: User-Defined Category Management (Future Enhancement)

**As a** user,
**I want** to create, edit, and assign custom categories to assets,
**so that** I can organize ad copy based on my specific business needs.

**Acceptance Criteria:**

1. "Manage Categories" button opens category management modal
2. Modal displays list of existing categories (10 default categories)
3. User can add new custom categories (name + optional description)
4. User can edit or delete custom categories (cannot delete default categories)
5. In asset table, user can reassign asset category via dropdown or inline edit
6. Category changes persist in backend (or local state for demo)
7. Category aggregation view immediately reflects custom category changes
8. Export functionality includes custom category assignments

**Technical Notes:**
- For MVP demo, this may be simulated (pre-tagged categories only)
- If implemented, store category mappings in backend or local storage
- Consider category color-coding for visual distinction

**Estimated Effort:** 4-5 hours (OPTIONAL - may defer to post-MVP)

---

---

## Dependencies

**Blocks:**
- Epic 4 (Flow Logic & State Management) - state management depends on these UI patterns

**Blocked By:**
- Epic 2 (Mock Data Infrastructure) - requires expanded schema with `hasRichMetrics` flag and rich metric fields
- Epic 1 (Frontend Components) - requires base table component to be implemented

---

## Success Metrics

- Adaptive column rendering works seamlessly for mixed data scenarios
- Category aggregation calculations are accurate and performant
- Users can drill down from category → individual assets in < 3 clicks
- Table performance remains < 500ms with full rich metrics dataset (2000 rows)
- No JavaScript errors when switching between views or expanding categories

---

## Definition of Done

- [ ] Adaptive table columns render based on `hasRichMetrics` flag
- [ ] Category aggregation view implemented with accurate metric averaging
- [ ] Expandable category drill-down functional
- [ ] All metrics display correctly (efficiency, CTR, CPC, CPA, ROAS, etc.)
- [ ] Sorting works on all visible columns in both views
- [ ] Mixed data scenarios handled (some assets with rich metrics, some without)
- [ ] Performance benchmarks met (< 500ms render, < 3 click drill-down)
- [ ] Manual testing confirms UX flows work end-to-end
- [ ] No console errors or warnings
- [ ] Implementation matches designs in `docs/ux/designs/`

---

## Notes

- This is a UX-first epic - backend work is minimal (data already provided by Epic 2)
- Builds on existing Epic 1 work (base table component)
- Does not fundamentally change the product, just enhances presentation layer
- Category aggregation is the core value proposition of the tool
- Expandable rows add significant UX value for understanding category composition
- Story 3.5.4 (Category Management) is optional and may be deferred to post-MVP
- **IMPORTANT:** All UI implementation must match the designs referenced above

---

**Epic Owner:** Frontend Engineer
**Created:** 2025-11-05
**Last Updated:** 2025-11-05

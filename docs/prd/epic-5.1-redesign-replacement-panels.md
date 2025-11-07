# Epic 5.1: Build Replacement Panel UI (Design Implementation)

**Parent Epic**: Epic 5 - Build Replace Losers Logic

**Epic Goal**: Build the ReplacementPanel UI to match design specifications with split-panel table layout, incorporating deferred **Story 5.3** from Epic 5.

**Status**: Draft

**Story 5.3 Integration**: Original Story 5.3 ("Build Replacement Panel UI") from Epic 5 has been deferred and consolidated here with full design implementation.

---

## Problem Statement

**From Story 5.3** (Epic 5 - deferred): Build replacement panel UI with split-panel layout showing underperformers and suggestions.

**Current State**:
- Basic card-based panels (ReplacementPanel.tsx, SelectedHeadlinesPanel.tsx, SuggestionsPanel.tsx)
- Simple grid layout with minimal styling
- Missing split-panel table design from specifications

**Target State** (from designs):
- Split-panel **table** layout with dark vertical divider
- Left panel: Underperformers table with checkboxes and metrics
- Right panel: Replacement suggestions table with aggregated metrics + # Ads column
- Bottom action bar: Delete (red), Apply Direct (white), Create A/B Tests (blue)

**Source of Truth Hierarchy**:
1. **Visual Design** (primary): `docs/ux/designs/2a.png`, `2b.png`
2. **Table Component** (reuse): `frontend/src/components/balance-sheet/BalanceSheetTable.tsx`
3. **Detailed Specs**: `docs/ux/frontend-specification.md` lines 402-628

---

## Design Context

**Current Designs**: `docs/ux/designs/`
- **Screen 1**: `1.png` - Asset Balance Sheet with filter UI
- **Screen 2A**: `2a.png` - Review & Confirm Replacements (split panel design)
- **Screen 2B**: `2b.png` - Generate & Test Variations (split panel with variant grid)

**Specification**: `docs/ux/frontend-specification.md`
- Detailed component specs for all screens
- Layout specifications, styling guidelines, component hierarchy
- Lines 402-628 cover Screen 2A (ReplacementActionPanel)
- Lines 630-849 cover Screen 2B (VariantGenerationPanel)

**Key Design Features** (from 2a.png and 2b.png):
- Split panel layout: Current assets (left) | Replacements/Variants (right)
- Dark vertical divider between panels
- Table-based layout with checkboxes for selection
- Metrics columns: CTR, CVR, ROAS with color-coded values
- Bottom action buttons: Delete (red), Apply/Create A/B Tests (blue/white)
- Clean, minimal styling with subtle borders and backgrounds

---

## Scope

### In Scope (from Story 5.3 + Design Specs)
1. **Split-panel table layout** (primary requirement from Story 5.3)
   - Left panel: Selected underperformers table
   - Right panel: Suggested replacements table
   - Dark vertical divider (`w-0.5 bg-gray-600`)
2. **Table components** (reuse BalanceSheetTable patterns)
   - Checkboxes for selection
   - Sortable columns
   - Metrics display (CTR, CVR, ROAS with color coding)
   - # Ads column (right panel only)
3. **Action buttons** (from Story 5.3 AC#5)
   - Delete Headlines (red, left-aligned, destructive)
   - Apply Direct (white, right-aligned, secondary)
   - Create A/B Tests (blue, right-aligned, primary)
4. **Visual design alignment** with `2a.png`
   - Typography, spacing, colors from design tokens
   - Hover states, selection states

### Out of Scope
- Backend API integration (Story 5.2 - separate)
- Delete functionality implementation (Story 5.5 - separate)
- Variant generation panel (Screen 2B - Epic 6)
- Mobile responsiveness (deferred post-MVP)

---

## Success Metrics

1. **Visual Consistency**: All panels follow consistent design patterns
2. **Design Alignment**: Panels match archived design specifications
3. **User Feedback**: Positive feedback on visual polish and clarity
4. **No Regressions**: All existing functionality preserved

---

## Stories

### Story 5.1.1: Build Split-Panel Container and Layout (Story 5.3 AC#1)
**As a** user,
**I want** to see underperformers and replacement suggestions side-by-side in a split-panel layout,
**so that** I can easily compare current vs. suggested replacements.

**Acceptance Criteria** (from Story 5.3 + Design):
1. Create split-panel container: `flex w-full border border-gray-300 rounded-lg overflow-hidden bg-white`
2. Left panel: `flex-1` (50% width) for underperformers table
3. Dark vertical divider: `w-0.5 bg-gray-600` (2px)
4. Right panel: `flex-1` (50% width) for replacement suggestions table
5. Container height matches design specifications
6. Responsive to viewport changes

**Reuse from BalanceSheetTable**:
- Table container structure (lines 294-297)
- Border and background styling patterns
- Responsive height calculations

**Integration Verification** (Story 5.3 IV#1):
- IV1: Split-panel layout renders correctly
- IV2: Divider is visible and styled per design
- IV3: Both panels are equal width
- IV4: No layout breaks or overflow

---

### Story 5.1.2: Build Left Panel (Underperformers Table) (Story 5.3 AC#2)
**As a** user,
**I want** to see my selected underperformers with all relevant metrics,
**so that** I can confirm which assets I'm replacing.

**Acceptance Criteria** (from Story 5.3 + BalanceSheetTable):
1. Table columns (Story 5.3 AC#2): Asset Text, Campaign, Ad Group, Impressions, Clicks, CTR, Conversions, CVR, Cost, Revenue, ROAS
2. Checkbox column for row selection (reuse BalanceSheetTable pattern lines 362-380)
3. Sortable columns with sort indicators (reuse lines 381-432)
4. Row hover states: `hover:bg-gray-50`
5. Selected row styling: Blue left border (2px)
6. Cell formatting using BalanceSheetTable `formatValue` function (lines 209-243)

**Reuse from BalanceSheetTable**:
- Column definition pattern (lines 260-282)
- Checkbox header and cells (lines 362-380, 452-463)
- SortIcon component (lines 245-258)
- Hover and selection states (lines 449, 466-477)

**Integration Verification** (Story 5.3 IV#1):
- IV1: All columns display correctly
- IV2: Checkboxes work for selection
- IV3: Sorting works on all columns
- IV4: Formatting matches BalanceSheetTable patterns

---

### Story 5.1.3: Build Right Panel (Replacement Suggestions Table) (Story 5.3 AC#3, AC#4)
**As a** user,
**I want** to see replacement suggestions with aggregated metrics and ad count,
**so that** I can choose the best performing replacements.

**Acceptance Criteria** (from Story 5.3):
1. Table columns (Story 5.3 AC#3): Asset Text, Campaign, Ad Group, Impressions, Clicks, CTR, Conversions, CVR, Cost, Revenue, ROAS, **# Ads**
2. **# Ads column** displays `adsAffected` count (Story 5.3 AC#4): e.g., "12", "8", "15"
3. Tooltip on # Ads: "This replacement aggregates data from X ads"
4. Same table styling as left panel (consistent UX)
5. Row pairing: Visual alignment with left panel rows
6. Suggested replacement highlighting: Subtle blue background `bg-blue-50`

**Reuse from BalanceSheetTable**:
- Column structure and formatting
- Cell alignment (right-aligned for metrics)
- Table header styling (lines 358-433)

**Design Spec Reference**:
- frontend-specification.md lines 552-559 (# Ads column spec)

**Integration Verification** (Story 5.3 IV#2):
- IV1: # Ads column displays aggregation count
- IV2: Tooltip shows on hover
- IV3: Row pairing visually aligned
- IV4: Metrics formatted consistently

---

### Story 5.1.4: Build Action Button Bar (Story 5.3 AC#5, AC#6)
**As a** user,
**I want** action buttons to apply, test, or delete replacements,
**so that** I can take action on my selections.

**Acceptance Criteria** (from Story 5.3 AC#5):
1. Fixed bottom bar: `flex justify-between items-center w-full px-8 py-4 bg-white border-t border-gray-300`
2. **Delete Headlines** (left): Red destructive button, `bg-red-600 hover:bg-red-700 text-white h-9 w-[140px]`
3. **Apply Direct** (right): Secondary button, `bg-white hover:bg-gray-50 border border-gray-400 h-9 w-[140px]`
4. **Create A/B Tests** (right): Primary button, `bg-blue-600 hover:bg-blue-700 text-white h-9 w-[120px]`
5. Buttons enable/disable based on selection (Story 5.3 AC#6, AC#7)
6. Button gap: `gap-3` between Apply and Create buttons

**Design Spec Reference**:
- frontend-specification.md lines 574-622 (ActionButtons spec)
- docs/ux/designs/2a.png (visual reference)

**Integration Verification** (Story 5.3 IV#3, IV#4):
- IV1: Three buttons render with correct styling and placement
- IV2: Buttons enable/disable based on selection
- IV3: Button styling matches design exactly
- IV4: Fixed positioning works correctly

---

### Story 5.1.5: Update Filter UI to Match Google Ads Design
**As a** user,
**I want** a clean, Google Ads-inspired filter interface,
**so that** I can efficiently filter asset data with a familiar, professional UI pattern.

**Acceptance Criteria**:
1. **Add Filter Button**: Remove Plus icon, change from rounded-full to rounded-md
   - Width: `w-[85px]`, Height: `h-8`
   - Border: `border border-[#dadce0]`, Border Radius: `rounded` (4px)
   - Text: "Add filter" (no icon)
2. **Inline Chip Layout**: Chips appear inline next to "Add filter" button on same row
   - Layout: `[Add filter] [Chip 1] [Chip 2] ... [Clear all]`
   - Spacing: 12px gap between button and first chip, 8px between chips
   - "Clear all" stays right-aligned
3. **Simplified Modal**: Update FilterConfigModal to match Google Ads style
   - Title: Use abbreviated metric name ("Impr.", "CTR", "Conv.", etc.)
   - Operator and Value fields side-by-side (currently stacked vertically)
   - Operator width: `w-[70px]`, Value width: `w-[140px]`
   - Gap: `gap-2.5` (10px) between fields
4. **Responsive Behavior**: Chips wrap to next row if overflow
   - Use `flex-wrap` on chip container
   - "Add filter" button always visible on first row

**Design Spec Reference**:
- docs/ux/google-ads-filter-ui-spec.md (complete specification)
- docs/ux/designs/filter state 1-4.png (visual states)

**Files to Modify**:
- `frontend/src/components/FilterBar.tsx` (button style, inline chip layout)
- `frontend/src/components/FilterConfigModal.tsx` (abbreviated titles, side-by-side layout)

**Integration Verification**:
- IV1: Button renders without Plus icon with rectangular shape
- IV2: Chips appear inline with button on same row
- IV3: Modal shows abbreviated metric names with side-by-side fields
- IV4: All existing filter functionality preserved

---

## Technical Notes

### Current Component Structure

**Files to Modify**:
- `frontend/src/components/ReplacementPanel.tsx` (lines 90-114)
- `frontend/src/components/SelectedHeadlinesPanel.tsx` (lines 1-52)
- `frontend/src/components/SuggestionsPanel.tsx` (lines 1-52)
- `frontend/src/components/SuggestionRow.tsx` (needs review)

**Current Layout** (ReplacementPanel.tsx:90-114):
```tsx
<div className="min-h-screen bg-gray-50 p-6">
  <div className="max-w-7xl mx-auto">
    <h1 className="text-2xl font-bold mb-6">
      Step 2: Replacement Suggestions
    </h1>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-12rem)]">
      <SelectedHeadlinesPanel />
      <SuggestionsPanel />
    </div>
  </div>
</div>
```

### Design References

**Primary Design Source**: `docs/ux/designs/`
- `2a.png` - Screen 2A: Review & Confirm Replacements
- `2b.png` - Screen 2B: Generate & Test Variations
- `1.png` - Screen 1: Asset Balance Sheet (for reference)

**Implementation Specification**: `docs/ux/frontend-specification.md`
- Lines 402-628: Screen 2A detailed specs (ReplacementActionPanel, ReplacementTable)
- Lines 630-849: Screen 2B detailed specs (VariantGenerationPanel, VariantTable, VariantCard)
- Lines 1120-1178: Styling guidelines and Tailwind CSS usage
- Lines 1452-1501: Design tokens (colors, spacing, typography)

**Key Visual Specifications** (from frontend-specification.md):

**Split Panel Layout**:
- Container: `flex w-full border border-gray-300 rounded-lg overflow-hidden bg-white`
- Left Panel: `flex-1` (50% width) - Current assets table
- Divider: `w-0.5 bg-gray-600` (2px dark gray vertical line)
- Right Panel: `flex-1` (50% width) - Replacements table OR Variant grid

**Color Palette**:
- Primary: `#1a73e8` (blue), hover: `#1557b0`
- Destructive: `#d93025` (red), hover: `#b52a1f`
- Neutral grays: `#f9fafb`, `#f3f4f6`, `#d1d5db`, `#5f6368`, `#374151`, `#111827`
- ROAS color coding: Red for low (<2x), Yellow for medium (2-3x), Green for high (>3x)

**Typography**:
- Headers: `text-lg font-semibold` (18px bold)
- Body text: `text-sm` (14px)
- Labels: `text-xs text-gray-600` (12px gray)
- Metrics: `text-sm text-gray-900`

**Table Styling**:
- Header: `bg-gray-100 border-b border-gray-300 h-12`
- Rows: `h-12 border-b border-gray-300 hover:bg-gray-50`
- Checkboxes: 14x14px, 2px border-radius, blue when checked (#1a73e8)
- Selected rows: Blue left border (2px)

**Button Specifications** (from designs):
- Delete: `bg-red-600 hover:bg-red-700 text-white h-9 w-[140px]`
- Apply Direct: `bg-white hover:bg-gray-50 border border-gray-400 h-9 w-[140px]`
- Create A/B Tests: `bg-blue-600 hover:bg-blue-700 text-white h-9 w-[120px]`

---

## Dependencies

### Depends On
- **BalanceSheetTable.tsx** (source of truth for table patterns)
- Story 5.2 API endpoint (for data, but UI can be built with mock data)

### Blocks
- None (can run in parallel with Epic 5 stories)

---

## Risk Assessment

**Low Risk**:
- Pure styling/layout changes
- No functional logic modifications
- Easy to revert if issues arise

**Potential Issues**:
- May need to iterate on design if specs are unclear
- Could require user feedback to validate improvements

---

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-07 | 1.0 | Initial epic creation, incorporated Story 5.3 from Epic 5 | John (PM) |
| 2025-11-07 | 1.1 | Updated with design references and BalanceSheetTable reuse patterns | John (PM) |

---

## Summary

**Epic 5.1** consolidates deferred **Story 5.3** from Epic 5 with complete design implementation from `docs/ux/designs/`.

**Key Integration Points**:
- **Story 5.3** acceptance criteria fully incorporated across 4 stories (5.1.1-5.1.4)
- **BalanceSheetTable.tsx** patterns reused for consistency and speed
- **Design files** (`2a.png`, `2b.png`) serve as visual source of truth
- **Frontend spec** provides detailed component specifications

**Implementation Approach**:
1. Story 5.1.1: Container layout (split-panel foundation)
2. Story 5.1.2: Left table (reuse BalanceSheetTable patterns heavily)
3. Story 5.1.3: Right table (add # Ads column, reuse rest)
4. Story 5.1.4: Action buttons (match design specs exactly)

**Benefits**:
- Maximizes code reuse from BalanceSheetTable (proven patterns)
- Ensures visual consistency across all table UIs
- Fulfills Story 5.3 requirements with design-complete implementation
- Can be developed independently while Epic 5 backend work continues

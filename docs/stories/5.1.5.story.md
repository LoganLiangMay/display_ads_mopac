# Story 5.1.5: Update Filter UI to Match Google Ads Design

## Status

Done

## Story

**As a** user,
**I want** a clean, Google Ads-inspired filter interface,
**so that** I can efficiently filter asset data with a familiar, professional UI pattern.

## Acceptance Criteria

1. **Add Filter Button**: Remove Plus icon, change from rounded-full to rounded-md (AC from google-ads-filter-ui-spec.md:59-71)

   - Width: `w-[85px]`, Height: `h-8`
   - Border: `border border-[#dadce0]`
   - Border Radius: `rounded` (4px)
   - Text: "Add filter" (no icon)
   - Remove Plus icon completely

2. **Inline Chip Layout**: Chips appear inline next to "Add filter" button on same row (AC from google-ads-filter-ui-spec.md:48-53, 237-258)

   - Move chips from separate row to inline with button
   - Layout: `[Add filter] [Chip 1] [Chip 2] ... [Clear all]`
   - Spacing: 12px gap between button and first chip, 8px between chips
   - "Clear all" stays right-aligned

3. **Simplified Modal**: Update FilterConfigModal to match Google Ads style (AC from google-ads-filter-ui-spec.md:119-186)

   - Title: Use abbreviated metric name ("Impr.", "CTR", "Conv.", etc.)
   - Operator and Value fields side-by-side (currently stacked vertically)
   - Operator width: `w-[70px]`, Value width: `w-[140px]`
   - Gap: `gap-2.5` (10px) between fields
   - Simplified modal styling (less padding, more compact)

4. **Filter Bar Container**: Maintain existing layout structure

   - Background: `bg-[#f5f5f5]` (unchanged)
   - Border: `border-b border-[#dadce0]` (unchanged)
   - Padding: `px-4 py-3` (unchanged)
   - Height: Auto (remove fixed height for wrap behavior)

5. **Chip Styling**: Maintain existing chip design (already matches spec)

   - Keep existing pill shape (`rounded-full`)
   - Keep existing colors (`bg-[#e8f0fe] text-[#1a73e8]`)
   - Keep existing hover state (`hover:bg-[#d2e3fc]`)
   - No changes needed

6. **Responsive Behavior**: Chips wrap to next row if overflow
   - Use `flex-wrap` on chip container
   - "Add filter" button always visible on first row
   - "Clear all" stays in top-right corner

## Tasks / Subtasks

- [ ] Update Add Filter button styling (AC: 1)

  - [ ] Remove Plus icon import and usage
  - [ ] Change `rounded-full` to `rounded` (4px)
  - [ ] Update width from auto to `w-[85px]`
  - [ ] Update padding from `px-3` to match design spec
  - [ ] Remove icon from button JSX

- [ ] Restructure FilterBar layout for inline chips (AC: 2, 4, 6)

  - [ ] Combine button and chips into single flex row
  - [ ] Add `flex-wrap` to allow chips to wrap
  - [ ] Update spacing: `gap-3` between button and chips, `gap-2` between chips
  - [ ] Ensure "Clear all" stays right-aligned on first row
  - [ ] Test wrap behavior with many filters

- [ ] Create metric abbreviation mapping (AC: 3)

  - [ ] Add `METRIC_ABBREVIATIONS` constant to FilterConfigModal
  - [ ] Map full names to abbreviations (Impressions → "Impr.", Conversions → "Conv.", etc.)
  - [ ] Use abbreviation in modal title instead of full metric name

- [ ] Update FilterConfigModal layout (AC: 3)

  - [ ] Change operator and value from vertical stack to horizontal layout
  - [ ] Apply widths: operator `w-[70px]`, value `w-[140px]`
  - [ ] Add `gap-2.5` (10px) between fields
  - [ ] Simplify modal padding and spacing
  - [ ] Update DialogTitle to use abbreviated metric name

- [ ] Test filter bar with multiple scenarios (AC: 1-6)
  - [ ] Verify button renders without Plus icon
  - [ ] Verify button is rectangular (not pill-shaped)
  - [ ] Verify chips appear inline with button
  - [ ] Verify "Clear all" stays right-aligned
  - [ ] Verify chips wrap to next row with many filters (test 5+ filters)
  - [ ] Verify modal shows abbreviated metric names
  - [ ] Verify operator and value fields are side-by-side
  - [ ] Verify all existing filter functionality still works
  - [ ] Build passes without TypeScript errors

## Dev Notes

### Design Source

**Primary Reference**: `docs/ux/google-ads-filter-ui-spec.md`

- Complete specification for Google Ads-inspired filter UI
- Four states documented with designs in `docs/ux/designs/filter state 1-4.png`
- Detailed component specs, interactions, and styling guidelines

**Visual Designs**:

- State 1: `docs/ux/designs/filter state 1.png` - Initial state with "Add filter" button
- State 2: `docs/ux/designs/filter state 2.png` - Dropdown open showing metrics
- State 3: `docs/ux/designs/filter state 3.png` - Modal with operator + value
- State 4: `docs/ux/designs/filter state 4.png` - Applied filters as chips (inline layout)

### Current Implementation Analysis

**Existing Components** (already closely match target design):

- `FilterBar.tsx` (lines 1-140): Main container, already has correct structure
- `FilterChip.tsx` (lines 1-40): Chip component, already matches design perfectly
- `FilterConfigModal.tsx` (lines 1-112): Modal component, needs layout adjustment only

**Key Differences to Address**:

1. **Button Style** (FilterBar.tsx:74-82):

   - Current: `<Plus className="h-4 w-4 mr-1" />` + `rounded-full`
   - Target: No icon + `rounded` (4px) + `w-[85px]`

2. **Chip Layout** (FilterBar.tsx:72-125):

   - Current: Chips in separate `<div>` below button (lines 115-125)
   - Target: Chips inline with button in same flex row

3. **Modal Layout** (FilterConfigModal.tsx:62-93):
   - Current: Operator and value stacked vertically (separate `<div>` elements)
   - Target: Side-by-side in horizontal flex layout

### Metric Abbreviations

From google-ads-filter-ui-spec.md:494-506:

```typescript
const METRIC_ABBREVIATIONS: Record<string, string> = {
  Impressions: "Impr.",
  Clicks: "Clicks",
  Conversions: "Conv.",
  CTR: "CTR",
  ROAS: "ROAS",
  CVR: "CVR",
  CPC: "CPC",
  CPA: "CPA",
  Revenue: "Rev.",
  Spend: "Spend",
};
```

Add this to FilterConfigModal.tsx and use in modal title.

### Layout Specification

**Target Layout** (from google-ads-filter-ui-spec.md:248-258):

```
┌──────────────────────────────────────────────────────────────┐
│  [Add filter] [Chip 1] [Chip 2] [Chip 3] ...  [Clear all]   │
└──────────────────────────────────────────────────────────────┘
```

**Implementation**:

```tsx
<div className="flex items-center justify-between">
  <div className="flex items-center gap-3 flex-wrap">
    <Button>Add filter</Button>
    {activeFilters.map((filter) => (
      <FilterChip key={filter.id} />
    ))}
  </div>
  {activeFilters.length > 0 && <button>Clear all</button>}
</div>
```

### Styling Guidelines

**Colors** (from google-ads-filter-ui-spec.md:536-553):

- Button border: `#dadce0` (gray-300)
- Button text: `#5f6368` (gray-600)
- Button hover: `#f8f9fa` (gray-100)
- Button active: `#1a73e8` (blue - when dropdown open)
- Background: `#f5f5f5` (gray-50)

**Spacing**:

- Button height: `h-8` (32px)
- Button width: `w-[85px]` (85px)
- Gap between button and first chip: `gap-3` (12px)
- Gap between chips: `gap-2` (8px)
- Container padding: `px-4 py-3` (16px horizontal, 12px vertical)

### Modal Adjustments

**Current Modal Structure** (FilterConfigModal.tsx:62-93):

```tsx
<div className="flex flex-col gap-4 py-4">
  <div className="flex flex-col gap-2">
    <label>Operator</label>
    <select />
  </div>
  <div className="flex flex-col gap-2">
    <label>Value</label>
    <Input />
  </div>
</div>
```

**Target Structure**:

```tsx
<div className="flex flex-col gap-4 py-4">
  <div className="flex gap-2.5">
    <div className="flex flex-col gap-2">
      <label>Operator</label>
      <select className="w-[70px]" />
    </div>
    <div className="flex flex-col gap-2">
      <label>Value</label>
      <Input className="w-[140px]" />
    </div>
  </div>
</div>
```

### Integration Notes

**No Breaking Changes**:

- All existing props interfaces remain unchanged
- Filter state management stays the same
- Component APIs are identical
- Only visual/layout changes

**Existing Functionality Preserved**:

- Filter creation flow (button → dropdown → modal → chip)
- Filter removal (click X on chip)
- Clear all functionality
- Dropdown behavior
- Modal interactions

### Tech Stack

**Frontend Framework**: React 19 with TypeScript 5.9.3
**Styling**: Tailwind CSS 4.1.16
**UI Components**: shadcn/ui (Button, Dialog, Input)
**Icons**: lucide-react (X icon for chips, removing Plus icon)
**Build Tool**: Vite 7.1.7

### File Locations

**Files to Modify**:

- `frontend/src/components/FilterBar.tsx` (button style, inline chip layout)
- `frontend/src/components/FilterConfigModal.tsx` (abbreviated titles, side-by-side layout)

**Files Unchanged** (already match spec):

- `frontend/src/components/FilterChip.tsx` (no changes needed)
- `frontend/src/components/EmptyFilterState.tsx` (out of scope)

**Reference Files**:

- `docs/ux/google-ads-filter-ui-spec.md` (complete specification)
- `docs/ux/designs/filter state 1-4.png` (visual reference)

### Testing Strategy

**Testing Strategy**: YOLO mode - manual testing approach.

**Manual Testing Checklist**:

1. **Initial State** (State 1):

   - Verify "Add filter" button has no Plus icon
   - Verify button is rectangular (rounded, not rounded-full)
   - Verify button width is 85px
   - Verify no chips visible when no filters applied

2. **Dropdown State** (State 2):

   - Click "Add filter" button
   - Verify dropdown appears below button
   - Verify dropdown shows all 10 metrics
   - Click outside dropdown to close, verify it closes

3. **Modal State** (State 3):

   - Select metric from dropdown (e.g., "Impressions")
   - Verify modal opens with abbreviated title ("Impr.")
   - Verify operator and value fields are side-by-side (not stacked)
   - Verify operator width is ~70px, value width is ~140px
   - Verify 10px gap between fields
   - Click Apply to create filter

4. **Applied Filters** (State 4):

   - Verify chip appears inline next to "Add filter" button (same row)
   - Verify chip format: "Impr. > 1" or "CTR < 5%"
   - Verify "Clear all" link appears on right side
   - Add 2-3 more filters, verify they appear inline
   - Add 5+ filters, verify chips wrap to next row if needed

5. **Interactions**:

   - Click X on chip, verify filter removes
   - Click "Clear all", verify all filters remove
   - Verify "Clear all" link disappears when no filters
   - Verify table data updates when filters applied/removed

6. **Build & TypeScript**:
   - Run `npm run build` to verify TypeScript compilation
   - Verify no console errors in browser

### Previous Story Context

**Epic 5.1 Stories**:

- Story 5.1.1: Split-panel container layout ✓ Complete
- Story 5.1.2: Left panel table (SelectedHeadlinesPanel) ✓ Complete
- Story 5.1.3: Right panel table (SuggestionsPanel) ✓ Complete
- Story 5.1.4: Action button bar ✓ Complete
- **Story 5.1.5**: Filter UI refinement (this story)

**Context**: This story refines the existing filter UI to match Google Ads design patterns, completing the UI polish for Epic 5.1.

### Implementation Strategy

**Recommended Order**:

1. Start with FilterBar.tsx button changes (simplest, most visible)
2. Update FilterBar.tsx layout for inline chips
3. Update FilterConfigModal.tsx with abbreviations and side-by-side layout
4. Test all four states against design screenshots
5. Test wrap behavior with many filters

**Estimated Time**: 2-3 hours

- Button changes: 15 minutes
- Inline chip layout: 45 minutes (most complex - requires restructuring)
- Modal adjustments: 30 minutes
- Testing: 30-60 minutes

---

## Change Log

| Date       | Version | Description            | Author                 |
| ---------- | ------- | ---------------------- | ---------------------- |
| 2025-11-07 | 1.0     | Initial story creation | Product Manager (John) |

---

## Dev Agent Record

### Agent Model Used

(To be filled by Dev Agent)

### Debug Log References

(To be filled by Dev Agent)

### Completion Notes List

(To be filled by Dev Agent)

### File List

(To be filled by Dev Agent)

---

## QA Results

(To be filled by QA Agent after implementation)

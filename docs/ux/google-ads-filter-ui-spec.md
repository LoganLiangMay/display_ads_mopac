# Google Ads-Inspired Filter UI - Front-End Specification

## Overview
Redesign the filter UI to match Google Ads' clean, efficient filtering pattern. This spec covers the complete user flow from adding a filter to displaying applied filters as chips.

**Target Pattern**: Google Ads filter interface (screenshots provided)

---

## Design Principles

1. **Simplicity First**: Remove unnecessary iconography (no plus icon)
2. **Direct Interaction**: Single-level dropdown (no nested dropdowns)
3. **Clear Visual Hierarchy**: Text-based buttons, prominent chips
4. **Consistency**: Match Google Ads visual language and interaction patterns

---

## UI States

### State 1: Initial State
**When**: No filters applied
**Display**:
- "Add filter" button (text only, no plus icon)
- Light gray background bar (#f5f5f5)

### State 2: Dropdown Open
**When**: User clicks "Add filter"
**Display**:
- Button border changes to blue (#1a73e8) to show active state
- Dropdown menu appears below button
- Scrollable list of available metrics (single column)
- Hover state: light gray background (#f8f9fa) on item hover

### State 3: Operator + Value Modal
**When**: User selects a metric from dropdown
**Display**:
- Modal overlay with white background
- Abbreviated metric name as title (e.g., "Impr.")
- Close X button (top right)
- Operator dropdown (left side)
- Value input field (right side)
- Blue "Apply" button (bottom right)

### State 4: Applied Filters
**When**: User clicks Apply
**Display**:
- Filter chips appear **inline** next to "Add filter" button (same row)
- "Add filter" button stays on far left
- Each chip shows: `[Metric] [Operator] [Value][Unit]`
- Chips have blue background (#e8f0fe) with blue text (#1a73e8)
- X icon on each chip for removal
- "Clear all" link appears on right side

---

## Component Specifications

### 1. Add Filter Button

**Visual Design**:
- **Dimensions**: Width: 85px, Height: 32px
- **Background**: White (#ffffff)
- **Border**: 1px solid #dadce0
- **Border Radius**: 4px
- **Text**: "Add filter" (no icon)
  - Font Size: 13px
  - Color: #5f6368
  - Weight: Regular
- **Active State**: Border changes to #1a73e8 (blue)
- **Hover**: Background #f8f9fa

**Behavior**:
- Click opens dropdown menu
- No toggle behavior - stays visually active while dropdown is open

---

### 2. Metric Dropdown Menu

**Visual Design**:
- **Dimensions**: Width: 160px, Height: Auto (max 280px)
- **Background**: White (#ffffff)
- **Border**: 1px solid #dadce0
- **Border Radius**: 4px
- **Shadow**: 0 2px 6px rgba(0,0,0,0.15)
- **Padding**: 4px 0

**Positioning**:
- Appears 4px below the "Add filter" button
- Left-aligned with button

**List Items**:
- **Height**: 28px per item
- **Padding**: 8px 12px
- **Font Size**: 13px
- **Color**: #202124
- **Hover**: Background #f8f9fa

**Available Metrics** (in this order):
1. Impressions
2. Clicks
3. Conversions
4. CTR
5. ROAS
6. CVR
7. CPC
8. CPA
9. Revenue
10. Spend

**Behavior**:
- Click outside dropdown to close (no selection)
- Click item to select and open operator/value modal
- Scrollable if content exceeds max height

---

### 3. Operator + Value Modal

**Visual Design**:
- **Dimensions**: Width: 280px, Height: 200px
- **Background**: White (#ffffff)
- **Border**: 1px solid #dadce0
- **Border Radius**: 8px
- **Shadow**: 0 4px 12px rgba(0,0,0,0.2)
- **Padding**: 20px

**Positioning**:
- Centered on screen
- Modal overlay: semi-transparent background

**Header**:
- **Title**: Abbreviated metric name
  - Font Size: 15px
  - Weight: Medium
  - Color: #202124
  - Examples: "Impr.", "CTR", "Conv.", "CPC"
- **Close Button**: X icon (16×16px)
  - Position: Top right, 15px from edge
  - Color: #5f6368
  - Hover: #202124

**Operator Dropdown**:
- **Dimensions**: Width: 70px, Height: 36px
- **Border**: 1px solid #dadce0
- **Border Radius**: 4px
- **Font Size**: 13px
- **Options**:
  - `>` (Greater than)
  - `<` (Less than)
  - `=` (Equal to)
  - `≥` (Greater than or equal)
  - `≤` (Less than or equal)

**Value Input**:
- **Dimensions**: Width: 140px, Height: 36px
- **Border**: 1px solid #dadce0
- **Border Radius**: 4px
- **Font Size**: 13px
- **Placeholder**: "Value" (#9aa0a6)
- **Input Type**: Number (with decimals for percentage/currency metrics)

**Layout**:
- Operator and Value fields side-by-side
- 10px gap between them
- Positioned 40px below title

**Apply Button**:
- **Dimensions**: Width: 70px, Height: 32px
- **Background**: #1a73e8 (Google blue)
- **Text**: "Apply"
  - Font Size: 13px
  - Color: White
  - Weight: Medium
- **Border Radius**: 4px
- **Position**: Bottom right of modal
- **Hover**: Background #1765cc
- **Disabled**: Gray background when value is empty

**Behavior**:
- ESC key or click X to close
- Click outside modal to cancel
- Enter key or click Apply to submit
- Apply button disabled until value is entered

---

### 4. Filter Chips

**Visual Design**:
- **Dimensions**: Height: 32px, Width: Auto (based on content)
- **Background**: #e8f0fe (light blue)
- **Border**: None
- **Border Radius**: 16px (fully rounded pill shape)
- **Padding**: 0 12px
- **Margin**: 0 8px 0 0 (spacing between chips)

**Text**:
- **Font Size**: 13px
- **Color**: #1a73e8 (Google blue)
- **Weight**: Medium
- **Format**: `[Metric] [Operator] [Value][Unit]`
  - Example: "Impr. > 1"
  - Example: "CTR < 5%"
  - Example: "CPC ≤ $2.50"

**Remove Icon (X)**:
- **Size**: 16×16px
- **Color**: #1a73e8
- **Position**: 8px from right edge
- **Hover**: Color #174ea6 (darker blue)

**Behavior**:
- Click chip body: No action (not clickable in initial version)
- Click X: Remove filter immediately
- Hover on chip: Slight background color change (#d2e3fc)

---

### 5. Clear All Link

**Visual Design**:
- **Text**: "Clear all"
- **Font Size**: 13px
- **Color**: #1a73e8
- **Weight**: Regular
- **Position**: Top right of filter bar, vertically aligned with "Add filter" button

**Behavior**:
- Only visible when filters are applied
- Click removes all active filters
- Hover: Underline

---

## Layout & Positioning

### Filter Bar Container

**Visual Design**:
- **Background**: #f5f5f5 (light gray)
- **Border Bottom**: 1px solid #dadce0
- **Padding**: 16px
- **Height**: 70px (fixed height, chips wrap if needed)

**Layout Structure**:
```
┌──────────────────────────────────────────────────────────────┐
│  [Add filter] [Chip 1] [Chip 2] [Chip 3] ...  [Clear all]   │
└──────────────────────────────────────────────────────────────┘
```

**CRITICAL**: All items on same row
- "Add filter" button: Far left
- Filter chips: Inline immediately after button
- "Clear all": Far right
- If chips overflow: Wrap to next row (but keep "Add filter" visible)

**Spacing**:
- Between "Add filter" and first chip: 12px
- Between chips: 8px
- "Clear all": Right-aligned with 16px from edge

---

## Interaction Flows

### Flow 1: Adding a Filter

1. **User clicks "Add filter"**
   - Button border turns blue
   - Dropdown menu appears

2. **User selects metric (e.g., "Impressions")**
   - Dropdown closes
   - Modal opens with metric abbreviation as title

3. **User selects operator (e.g., ">")**
   - Dropdown shows selected operator

4. **User enters value (e.g., "1000")**
   - Apply button becomes enabled

5. **User clicks "Apply"**
   - Modal closes
   - Filter chip appears inline after "Add filter" button
   - "Clear all" link appears
   - Data table updates to show filtered results

### Flow 2: Removing a Filter

**Option A: Remove Individual Filter**
1. User clicks X on specific chip
2. Chip disappears with fade animation (100ms)
3. Remaining chips reflow
4. Data table updates
5. If no filters remain, "Clear all" link disappears

**Option B: Clear All Filters**
1. User clicks "Clear all" link
2. All chips disappear
3. "Clear all" link disappears
4. Data table resets to show all data

### Flow 3: Canceling Filter Creation

**Dropdown Stage**:
- Click outside dropdown → Dropdown closes
- ESC key → Dropdown closes

**Modal Stage**:
- Click X button → Modal closes
- Click outside modal → Modal closes
- ESC key → Modal closes

---

## Accessibility

### Keyboard Navigation

**Dropdown**:
- Tab: Focus on "Add filter" button
- Enter/Space: Open dropdown
- Arrow Up/Down: Navigate items
- Enter: Select item
- ESC: Close dropdown

**Modal**:
- Tab: Cycle through operator → value → apply → close
- Enter: Submit (when value is filled)
- ESC: Close modal

**Chips**:
- Tab: Focus on X button of each chip
- Enter/Space: Remove filter

### ARIA Labels

```tsx
// Add filter button
<button aria-label="Add filter" aria-haspopup="menu">
  Add filter
</button>

// Dropdown menu
<div role="menu" aria-label="Select metric to filter">
  <div role="menuitem">Impressions</div>
  ...
</div>

// Modal
<div role="dialog" aria-labelledby="filter-modal-title" aria-modal="true">
  <h2 id="filter-modal-title">Impr.</h2>
  ...
</div>

// Filter chip
<div role="group" aria-label="Filter: Impressions greater than 1000">
  <span>Impr. > 1000</span>
  <button aria-label="Remove filter">×</button>
</div>
```

### Focus Management

1. **Opening dropdown**: Focus stays on button
2. **Opening modal**: Focus moves to value input
3. **Closing modal**: Focus returns to "Add filter" button
4. **Removing chip**: Focus moves to next chip (or "Add filter" if none remain)

---

## Responsive Behavior

### Desktop (≥1024px)
- Full layout as specified
- All items inline on one row
- Chips wrap if overflow

### Tablet (768px - 1023px)
- Filter bar maintains layout
- Modal: Width adjusts to 90% of viewport (max 400px)

### Mobile (<768px)
- "Add filter" and "Clear all" maintain positions
- Chips wrap to multiple rows more aggressively
- Modal: Full-screen overlay
  - Width: 100% minus 20px margin
  - Operator and value stack vertically
  - Apply button: Full width

---

## Edge Cases & Error Handling

### Invalid Input
- **Non-numeric value**: Show inline error "Please enter a number"
- **Negative value for percentage**: Show inline error "Value must be positive"
- **Empty value**: Keep Apply button disabled

### Maximum Filters
- **Limit**: No hard limit initially
- **Warning**: If >5 filters, show info tooltip: "Multiple filters may significantly reduce results"

### Duplicate Filters
- **Allow**: User can apply same metric multiple times (e.g., "Impr. > 100" AND "Impr. < 5000")
- **Display**: Each appears as separate chip

### Network Errors
- **On Apply**: If filter application fails, show error toast
- **Message**: "Unable to apply filter. Please try again."
- **Action**: Modal stays open, user can retry

---

## Animation & Transitions

### Dropdown
- **Open**: Fade in + slide down 100ms
- **Close**: Fade out 75ms

### Modal
- **Open**: Fade in background + scale modal from 95% to 100% (150ms)
- **Close**: Fade out + scale to 95% (100ms)

### Chips
- **Add**: Slide in from left + fade in (150ms)
- **Remove**: Fade out + shrink (100ms)
- **Reflow**: Smooth position transition (200ms)

### Hover States
- **Transition**: All hover effects 100ms ease

---

## Technical Implementation Notes

### Component Architecture

```
FilterBar/
├── FilterBar.tsx           (Main container)
├── FilterButton.tsx        (Add filter button)
├── FilterDropdown.tsx      (Metric selection)
├── FilterModal.tsx         (Operator + value)
├── FilterChip.tsx          (Individual chip)
└── FilterBar.css           (Styles)
```

### State Management

```typescript
interface FilterState {
  isDropdownOpen: boolean;
  selectedMetric: string | null;
  isModalOpen: boolean;
  activeFilters: Filter[];
}

interface Filter {
  id: number;
  metric: string;
  operator: string;
  value: number;
  unit?: string; // '%', '$', or undefined
}
```

### Key Props

```typescript
// FilterBar
interface FilterBarProps {
  activeFilters: Filter[];
  onAddFilter: (filter: Filter) => void;
  onRemoveFilter: (filterId: number) => void;
  onClearAllFilters: () => void;
}

// FilterModal
interface FilterModalProps {
  isOpen: boolean;
  metric: string;
  onClose: () => void;
  onApply: (operator: string, value: string) => void;
}
```

### Metric Metadata

```typescript
const METRIC_CONFIG = {
  Impressions: { abbreviation: 'Impr.', unit: undefined },
  Clicks: { abbreviation: 'Clicks', unit: undefined },
  Conversions: { abbreviation: 'Conv.', unit: undefined },
  CTR: { abbreviation: 'CTR', unit: '%' },
  ROAS: { abbreviation: 'ROAS', unit: undefined },
  CVR: { abbreviation: 'CVR', unit: '%' },
  CPC: { abbreviation: 'CPC', unit: '$' },
  CPA: { abbreviation: 'CPA', unit: '$' },
  Revenue: { abbreviation: 'Rev.', unit: '$' },
  Spend: { abbreviation: 'Spend', unit: '$' },
};
```

---

## Changes from Current Implementation

### Removed Features
1. ✗ Plus icon in "Add filter" button
2. ✗ Nested dropdowns
3. ✗ Rounded pill-shaped "Add filter" button
4. ✗ Chips on separate row below button

### Modified Features
1. ✓ Button style: From rounded pill → standard rounded rectangle
2. ✓ Dropdown: From nested → single-level list
3. ✓ Modal layout: Combined operator + value in one view
4. ✓ **Chip layout**: Now inline with button (same row)
5. ✓ Chip style: Maintained but refined

### New Features
1. ✓ Abbreviated metric names in modal title
2. ✓ Inline operator + value (side by side)
3. ✓ Simplified interaction flow
4. ✓ **Inline chip display**: Chips appear next to "Add filter" button

---

## Color Palette Reference

```css
/* Google Ads-inspired colors */
--google-blue: #1a73e8;
--google-blue-hover: #1765cc;
--google-blue-dark: #174ea6;
--google-blue-light: #e8f0fe;
--google-blue-lighter: #d2e3fc;

--gray-50: #f5f5f5;         /* Filter bar background */
--gray-100: #f8f9fa;        /* Hover states */
--gray-300: #dadce0;        /* Borders */
--gray-400: #9aa0a6;        /* Placeholder text */
--gray-600: #5f6368;        /* Secondary text */
--gray-700: #202124;        /* Primary text */

--white: #ffffff;
--shadow-sm: 0 2px 6px rgba(0,0,0,0.15);
--shadow-md: 0 4px 12px rgba(0,0,0,0.2);
```

---

## Design Assets

Frame0 designs available in project:
- **State 1**: Filter State 1: Initial
- **State 2**: Filter State 2: Dropdown
- **State 3**: Filter State 3: Modal
- **State 4**: Filter State 4: Applied

---

## Implementation Checklist

### Phase 1: Core Components (2-3 days)
- [ ] Update FilterButton (remove plus icon, adjust styling)
- [ ] Refactor FilterDropdown (single-level, no nesting)
- [ ] Rebuild FilterModal (operator + value side-by-side)
- [ ] Update FilterBar layout (inline chips)

### Phase 2: Refinement (1-2 days)
- [ ] Update FilterChip styles
- [ ] Polish animations
- [ ] Accessibility audit
- [ ] Inline layout adjustments

### Phase 3: Testing & Polish (1 day)
- [ ] Visual QA against Google Ads screenshots
- [ ] Cross-browser testing
- [ ] Responsive testing
- [ ] Bug fixes

**Total Estimate**: 4-6 days

---

## Notes

- Layout is key: Chips must be inline with "Add filter" button
- Wrapping behavior: If many filters, chips wrap to next row
- "Clear all" always stays top-right aligned
- Match Google Ads visual language closely

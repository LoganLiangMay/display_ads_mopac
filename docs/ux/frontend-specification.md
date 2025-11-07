# Frontend Specification

## Overview

This document provides detailed implementation specifications for the three main screens of the Ad Copy Optimization Tool, based on the wireframes created in Frame0. These specs are designed for React 19 with Tailwind CSS v4.

**Reference Wireframes:**
- Screen 1: Asset Balance Sheet (Page ID: 5imbbd3nd66ibW4FbKB0B)
- Modal: Select Optimization Metric (Page ID: FzgPt1U9gVx8TdcH0nPSp)
- Screen 2A: Replace - With Selection (Page ID: 8hT7G2YCThY89QgFO_Y4x)
- Screen 2B: Test Variations - With Selection (Page ID: uF-lb7tUO96s76xPpX7iM)

---

## Screen 1: Asset Balance Sheet

### Purpose
Primary landing screen where users filter, sort, and select assets to mark as under/over performers.

### Component Hierarchy

```
BalanceSheetView
├── PageHeader
│   ├── Logo (left)
│   └── DateRangePicker (right)
├── FilterBar
│   ├── AssetTextFilter
│   ├── AssetTypeFilter (Headline/Description)
│   ├── CampaignFilter
│   ├── AdGroupFilter
│   ├── CTRRangeFilter
│   └── ROASRangeFilter
├── BalanceSheetTable
│   ├── TableHeader (with sortable columns)
│   └── TableBody
│       └── AssetRow[] (with checkbox selection)
├── PaginationControls
└── ActionButtons
    ├── MarkAsUnderPerformers (primary)
    └── MarkAsOverPerformers (secondary)
```

### Component Specifications

#### BalanceSheetView
**File:** `frontend/src/components/balance-sheet/BalanceSheetView.tsx`

**Props:**
```typescript
interface BalanceSheetViewProps {
  // No props - pulls data from AppContext
}
```

**State (from AppContext):**
```typescript
{
  assets: Asset[];
  selectedAssetIds: Set<string>;
  filters: FilterState;
  sortConfig: SortConfig;
  pagination: PaginationState;
  dateRange: DateRange;
}
```

**Layout:**
- Width: Full viewport
- Padding: `p-8` (32px)
- Background: `bg-gray-50`

---

#### DateRangePicker
**File:** `frontend/src/components/balance-sheet/DateRangePicker.tsx`

**Props:**
```typescript
interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

interface DateRange {
  preset: 'Last 7 Days' | 'Last 30 Days' | 'Last 90 Days' | 'Last Year' | 'Custom';
  startDate?: Date;
  endDate?: Date;
}
```

**Styling:**
- Width: `w-40` (160px)
- Height: `h-8` (32px)
- Border: `border border-gray-300 rounded`
- Background: `bg-white`
- Position: Absolute top-right at `(600px, 20px)` relative to frame
- Dropdown icon: Chevron down, right-aligned

**Behavior:**
- Click to open dropdown menu with preset options
- Custom option opens date picker modal
- Updates all data on change (triggers API refetch)

**Implementation Notes:**
- Use shadcn/ui `<Popover>` component
- Display selected preset as text
- Arrow icon rotates when open

---

#### FilterBar
**File:** `frontend/src/components/balance-sheet/FilterBar.tsx`

**Props:**
```typescript
interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (key: keyof FilterState, value: any) => void;
  onClearFilters: () => void;
}

interface FilterState {
  assetText: string;
  assetType: 'All' | 'Headline' | 'Description';
  campaign: string;
  adGroup: string;
  ctrRange: [number, number];
  roasRange: [number, number];
}
```

**Layout:**
- Display: `flex flex-wrap gap-4`
- Margin bottom: `mb-6`
- Items per row: Responsive (wrap as needed)

**Components:**
- Text input for Asset Text (placeholder: "Search asset text...")
- Dropdown for Asset Type (All, Headline, Description)
- Dropdown for Campaign (populated from API)
- Dropdown for Ad Group (populated from API)
- Range slider for CTR (0-100%)
- Range slider for ROAS (0-1000%)
- Clear filters button (appears when filters active)

---

#### BalanceSheetTable
**File:** `frontend/src/components/balance-sheet/BalanceSheetTable.tsx`

**Props:**
```typescript
interface BalanceSheetTableProps {
  assets: Asset[];
  selectedIds: Set<string>;
  sortConfig: SortConfig;
  onSort: (column: keyof Asset) => void;
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (assetId: string, checked: boolean) => void;
}

interface Asset {
  id: string;
  assetText: string;
  assetType: 'Headline' | 'Description';
  campaign: string;
  adGroup: string;
  impressions: number;
  clicks: number;
  ctr: number;
  conversions: number;
  cvr: number;
  cost: number;
  revenue: number;
  roas: number;
}

interface SortConfig {
  column: keyof Asset;
  direction: 'asc' | 'desc';
}
```

**Styling:**
- Table container: `w-full border border-gray-300 rounded-lg overflow-hidden`
- Background: `bg-white`
- Header row: `bg-gray-100 border-b border-gray-300`
- Body rows: Alternating `bg-white` and `bg-gray-50`
- Row height: `h-12` (48px)
- Font size: `text-sm`

**Columns:**
1. **Checkbox** (40px) - Multi-select
   - Header: Select all checkbox
   - Body: Individual row checkboxes
   - Checked: Blue fill (#1a73e8) with white checkmark
   - Unchecked: White with gray border (#5f6368)
   - Size: 14x14px with 2px corner radius

2. **Asset Text** (300px) - Left-aligned, truncate with ellipsis
3. **Type** (100px) - Badge style (blue for Headline, green for Description)
4. **Campaign** (150px) - Truncate with tooltip on hover
5. **Ad Group** (150px) - Truncate with tooltip on hover
6. **Impressions** (100px) - Right-aligned, comma-separated
7. **Clicks** (80px) - Right-aligned, comma-separated
8. **CTR** (80px) - Right-aligned, percentage (2 decimals)
9. **Conversions** (100px) - Right-aligned, comma-separated
10. **CVR** (80px) - Right-aligned, percentage (2 decimals)
11. **Cost** (100px) - Right-aligned, currency ($X,XXX.XX)
12. **Revenue** (100px) - Right-aligned, currency
13. **ROAS** (80px) - Right-aligned, 2 decimals

**Sortable Columns:**
- All columns except Checkbox
- Click header to toggle sort
- Arrow icon indicates direction (↑ asc, ↓ desc)
- Default sort: ROAS descending

**Row Selection:**
- Click checkbox to select/deselect row
- Click row (except checkbox) to view details (future feature)
- Selected rows: Blue border on left edge (2px)

**Empty State:**
- Display when no assets match filters
- Message: "No assets found. Try adjusting your filters."
- Icon: Search/filter icon

---

#### PaginationControls
**File:** `frontend/src/components/balance-sheet/PaginationControls.tsx`

**Props:**
```typescript
interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (count: number) => void;
}
```

**Layout:**
- Display: `flex items-center justify-between`
- Margin top: `mt-4`
- Padding: `p-4`
- Background: `bg-white border-t border-gray-300`

**Left Section:**
- Text: "Showing X-Y of Z assets"
- Font: `text-sm text-gray-600`

**Center Section:**
- Page numbers: 1, 2, 3, ..., N
- Current page: `bg-blue-600 text-white`
- Other pages: `bg-white text-gray-700 hover:bg-gray-100`
- Button size: `w-10 h-10 rounded`
- Ellipsis (...) for large page counts

**Right Section:**
- Items per page dropdown: [50, 100, 200, 500]
- Label: "Items per page:"
- Default: 100

**Behavior:**
- Disable prev/next at boundaries
- Click page number to jump to page
- Keyboard navigation: Arrow keys

---

#### ActionButtons
**File:** `frontend/src/components/balance-sheet/ActionButtons.tsx`

**Props:**
```typescript
interface ActionButtonsProps {
  selectedCount: number;
  onMarkUnderPerformers: () => void;
  onMarkOverPerformers: () => void;
}
```

**Layout:**
- Position: Fixed bottom-right of viewport
- Display: `flex gap-3`
- Padding: `p-6`

**Buttons:**

1. **Mark as Under Performers**
   - Width: `w-[155px]` (155px)
   - Height: `h-9` (36px)
   - Background: `bg-blue-600 hover:bg-blue-700`
   - Text: `text-white text-sm font-medium`
   - Disabled: When selectedCount === 0
   - Click: Opens OptimizationMetricModal

2. **Mark as Over Performers**
   - Width: `w-[155px]`
   - Height: `h-9`
   - Border: `border border-gray-400`
   - Background: `bg-white hover:bg-gray-50`
   - Text: `text-gray-700 text-sm font-medium`
   - Disabled: When selectedCount === 0
   - Click: Navigates to Screen 2B (Variant Generation)

**Badge:**
- Display selected count on both buttons
- Position: Top-right corner
- Background: `bg-red-500 text-white`
- Size: `w-5 h-5 rounded-full text-xs`

---

## Modal: Select Optimization Metric

### Purpose
Intermediate step after marking assets as under performers, allowing users to select which metric to optimize for when generating replacement suggestions.

### Component Specifications

#### OptimizationMetricModal
**File:** `frontend/src/components/approval/OptimizationMetricModal.tsx`

**Props:**
```typescript
interface OptimizationMetricModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: (metric: OptimizationMetric) => void;
  selectedAssetIds: string[];
}

type OptimizationMetric = 'CTR' | 'CVR' | 'ROAS' | 'Conversions' | 'Revenue';
```

**Layout:**
- Overlay: Full viewport with `bg-black/50` (semi-transparent)
- Modal container: `w-[400px] h-[250px]` centered
- Background: `bg-white rounded-lg shadow-xl`
- Padding: `p-6`

**Structure:**

1. **Title**
   - Text: "Finding Replacements"
   - Font: `text-lg font-semibold text-gray-900`
   - Margin bottom: `mb-2`

2. **Subtitle**
   - Text: "What metric do you want us to optimize for?"
   - Font: `text-sm text-gray-600`
   - Margin bottom: `mb-6`

3. **Metric Selector**
   - Component: Dropdown/Select
   - Width: `w-full` (360px)
   - Height: `h-[45px]`
   - Border: `border border-gray-300 rounded`
   - Font: `text-sm`
   - Options:
     ```typescript
     [
       { label: 'Click Through Rate (CTR)', value: 'CTR' },
       { label: 'Conversion Rate (CVR)', value: 'CVR' },
       { label: 'Return on Ad Spend (ROAS)', value: 'ROAS' },
       { label: 'Total Conversions', value: 'Conversions' },
       { label: 'Total Revenue', value: 'Revenue' }
     ]
     ```

4. **Continue Button**
   - Width: `w-full`
   - Height: `h-[45px]`
   - Background: `bg-blue-600 hover:bg-blue-700`
   - Text: `text-white text-sm font-medium`
   - Margin top: `mt-6`
   - Click: Calls `onContinue(selectedMetric)`

**Behavior:**
- Default metric: 'CTR'
- Clicking Continue:
  1. Calls API: `POST /api/suggestions` with selected assets and metric
  2. Shows loading state
  3. Navigates to Screen 2A with generated suggestions
- Clicking overlay or ESC: Calls `onClose()` without action
- Keyboard: Tab navigation, Enter to submit

**Implementation Notes:**
- Use shadcn/ui `<Dialog>` component
- Use shadcn/ui `<Select>` for dropdown
- Add loading spinner during API call
- Show error toast if API fails

---

## Screen 2A: Replace Panel

**NOTE**: This screen (Story 5.3) is being implemented separately by a teammate. The specifications below are provided for reference and coordination.

### Purpose
Display replacement suggestions for under-performing assets, allowing users to review, select, and apply replacements or delete headlines.

### Component Hierarchy

```
ReplacementActionPanel
├── PageHeader
│   ├── BackButton
│   ├── Title ("Replace Under Performers")
│   └── DateRangePicker
├── ReplacementTable (Split panel design)
│   ├── LeftPanel (Under Performers)
│   │   ├── TableHeader
│   │   │   ├── SelectAllCheckbox
│   │   │   └── ColumnHeaders (Asset Text, Campaign, Ad Group, Impressions, Clicks, CTR, Conversions, CVR, Cost, Revenue, ROAS)
│   │   └── TableBody
│   │       └── UnderPerformerRow[] (with checkboxes)
│   ├── Divider (Dark vertical line)
│   └── RightPanel (Suggested Replacements)
│       ├── TableHeader (Asset Text, Campaign, Ad Group, Impressions, Clicks, CTR, Conversions, CVR, Cost, Revenue, ROAS, # Ads)
│       └── TableBody
│           └── ReplacementRow[] (paired with left rows)
└── ActionButtons
    ├── DeleteHeadlines (destructive, left)
    ├── ApplyReplacements (primary, right)
    └── StartABTest (secondary, right)
```

### Component Specifications

#### ReplacementActionPanel
**File:** `frontend/src/components/replacement/ReplacementActionPanel.tsx`

**Props:**
```typescript
interface ReplacementActionPanelProps {
  underPerformers: Asset[];
  optimizationMetric: OptimizationMetric;
}
```

**State:**
```typescript
{
  suggestions: Record<string, ReplacementSuggestion[]>;
  selectedRows: Set<string>; // Asset IDs from left panel
  loading: boolean;
  error: string | null;
}
```

**API Integration:**
- On mount: Fetch suggestions for each under performer
- Endpoint: `POST /api/suggestions`
- Request per asset:
  ```typescript
  {
    assetId: string;
    adId: string;
    count: 10
  }
  ```
- Response caches in state

**Layout:**
- Full viewport width
- Padding: `p-8`
- Background: `bg-gray-50`

---

#### ReplacementTable
**File:** `frontend/src/components/replacement/ReplacementTable.tsx`

**Props:**
```typescript
interface ReplacementTableProps {
  underPerformers: Asset[];
  suggestions: Record<string, ReplacementSuggestion[]>;
  selectedRows: Set<string>;
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (assetId: string, checked: boolean) => void;
  onReplacementSelect: (underPerformerId: string, suggestion: ReplacementSuggestion) => void;
}

interface ReplacementSuggestion {
  id: string;
  assetText: string;
  campaign: string;
  adGroup: string;
  impressions: number;
  clicks: number;
  ctr: number;
  conversions: number;
  cvr: number;
  cost: number;
  revenue: number;
  roas: number;
  adsAffected: number; // NEW - number of ads aggregated
  relevanceScore: number; // 0-100
}
```

**Layout:**
- Container: `flex w-full border border-gray-300 rounded-lg overflow-hidden bg-white`
- Left Panel: `flex-1` (50% width)
- Divider: `w-0.5 bg-gray-600` (2px dark gray vertical line)
- Right Panel: `flex-1` (50% width)

**Left Panel Styling:**
- Header row: `bg-gray-100 border-b border-gray-300 h-12`
- Body rows: `h-12 border-b border-gray-300 last:border-b-0`
- Selected rows: Blue left border (2px) on entire row
- Hover: `hover:bg-gray-50`

**Right Panel Styling:**
- Header row: Same as left
- Body rows: Same as left
- Suggested row: Highlight with subtle blue background `bg-blue-50`
- Best match indicator: Blue dot or star icon next to asset text

**Columns (Left Panel):**
1. **Checkbox** (40px)
   - Header: Select all (14x14px, 2px radius)
   - Body: Row checkboxes
   - Position: `left: 43px` from frame edge
   - Checked: Blue fill (#1a73e8) with white checkmark
   - Unchecked: White with gray border (#5f6368)

2. **Asset Text** (shifted 10px right to accommodate checkbox)
   - Position: Starts at `left: 65px`
   - Width: ~250px
   - Truncate with ellipsis
   - Tooltip on hover showing full text

3. **Campaign** (120px) - Truncate
4. **Ad Group** (120px) - Truncate
5. **Impressions** (80px) - Right-aligned
6. **Clicks** (70px) - Right-aligned
7. **CTR** (70px) - Right-aligned, percentage
8. **Conversions** (80px) - Right-aligned
9. **CVR** (70px) - Right-aligned, percentage
10. **Cost** (80px) - Right-aligned, currency
11. **Revenue** (80px) - Right-aligned, currency
12. **ROAS** (70px) - Right-aligned, 2 decimals

**Columns (Right Panel):**
Same as left panel, plus:

13. **# ADS** (60px) - Right-aligned
    - Shows number of ads aggregated (e.g., "12", "8", "15")
    - Position: `left: 735px` for header, `x: 740px` for values
    - Font: `text-sm text-gray-700`
    - Tooltip: "This replacement aggregates data from X ads"

**Row Pairing:**
- Each left row is visually paired with its corresponding right row
- Same vertical position
- Light horizontal line connects them across divider (optional)
- Hover on left row highlights both sides

**Replacement Selection:**
- Click on right row to select as replacement
- Selected replacement: Blue background `bg-blue-100`, checkmark icon
- Can select different replacement from dropdown (future feature)

---

#### ActionButtons (Screen 2A)
**File:** `frontend/src/components/replacement/ActionButtons.tsx`

**Props:**
```typescript
interface ReplacementActionButtonsProps {
  selectedCount: number;
  onDeleteHeadlines: () => void;
  onApplyReplacements: () => void;
  onStartABTest: () => void;
}
```

**Layout:**
- Position: Fixed bottom of viewport
- Display: `flex justify-between items-center`
- Width: `w-full`
- Padding: `px-8 py-4`
- Background: `bg-white border-t border-gray-300`

**Buttons:**

1. **Delete Headlines** (Left)
   - Position: `left: 40px` from frame edge
   - Width: `w-[140px]`
   - Height: `h-9`
   - Background: `bg-red-600 hover:bg-red-700`
   - Text: `text-white text-sm font-medium`
   - Icon: Trash icon (left of text)
   - Disabled: When selectedCount === 0
   - Click: Opens confirmation modal, then calls DELETE endpoint

2. **Apply Replacements** (Right, Primary)
   - Width: `w-[140px]`
   - Height: `h-9`
   - Background: `bg-blue-600 hover:bg-blue-700`
   - Text: `text-white text-sm font-medium`
   - Disabled: When selectedCount === 0
   - Click: Opens ApprovalModal with "apply" action

3. **Start A/B Test** (Right, Secondary)
   - Width: `w-[120px]`
   - Height: `h-9`
   - Border: `border border-gray-400`
   - Background: `bg-white hover:bg-gray-50`
   - Text: `text-gray-700 text-sm font-medium`
   - Disabled: When selectedCount === 0
   - Click: Opens ApprovalModal with "ab_test" action
   - Position: Right of "Apply Replacements" with `gap-3`

**Confirmation Modal (Delete):**
- Title: "Delete Headlines?"
- Message: "Are you sure you want to delete X headlines? This action cannot be undone."
- Buttons: "Cancel" (secondary), "Delete" (destructive red)

---

## Screen 2B: Test Variations Panel

### Purpose
Display AI-generated variations of high-performing assets, allowing users to review and test multiple variants.

### Component Hierarchy

```
VariantGenerationPanel
├── PageHeader
│   ├── BackButton
│   ├── Title ("Test Variations")
│   └── DateRangePicker
├── VariantTable (Split panel design)
│   ├── LeftPanel (High Performers)
│   │   ├── TableHeader
│   │   │   ├── SelectAllCheckbox
│   │   │   └── ColumnHeaders
│   │   └── TableBody
│   │       └── HighPerformerRow[] (with checkboxes)
│   ├── Divider
│   └── RightPanel (Generated Variants)
│       ├── VariantGrid (3 columns per row)
│       └── VariantCard[]
└── ActionButtons
    ├── GenerateMore (secondary, left)
    └── StartABTest (primary, right)
```

### Component Specifications

#### VariantGenerationPanel
**File:** `frontend/src/components/variants/VariantGenerationPanel.tsx`

**Props:**
```typescript
interface VariantGenerationPanelProps {
  overPerformers: Asset[];
}
```

**State:**
```typescript
{
  variants: Record<string, Variant[]>;
  selectedRows: Set<string>; // Asset IDs from left panel
  selectedVariants: Record<string, string[]>; // assetId -> variantIds[]
  loading: boolean;
  generating: boolean;
  error: string | null;
}
```

**API Integration:**
- On mount: Fetch variants for each over performer
- Endpoint: `POST /api/generate-variants`
- Request per asset:
  ```typescript
  {
    assetId: string;
    count: 5,
    variantTypes: ['same-length', 'emotional', 'benefit-focused', 'question', 'urgency']
  }
  ```

**Layout:**
- Same as ReplacementActionPanel
- Full viewport width, padding, gray background

---

#### VariantTable
**File:** `frontend/src/components/variants/VariantTable.tsx`

**Props:**
```typescript
interface VariantTableProps {
  overPerformers: Asset[];
  variants: Record<string, Variant[]>;
  selectedRows: Set<string>;
  selectedVariants: Record<string, string[]>;
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (assetId: string, checked: boolean) => void;
  onSelectVariant: (assetId: string, variantId: string, checked: boolean) => void;
}

interface Variant {
  id: string;
  assetId: string;
  variantText: string;
  variantType: VariantType;
  estimatedCTR?: number; // AI prediction
  estimatedCVR?: number;
  estimatedROAS?: number;
}

type VariantType = 'same-length' | 'emotional' | 'benefit-focused' | 'question' | 'urgency';
```

**Layout:**
- Same split panel design as Screen 2A
- Left panel: Standard table (same as Screen 2A left panel)
- Right panel: Variant grid instead of table

**Left Panel:**
- Identical to Screen 2A left panel
- Shows high performers with all metrics
- Row selection with checkboxes
- Select all in header

**Right Panel Structure:**
- Header: "Generated Variants" text (not a table header)
- Grid layout: 3 columns per row
- Gap: `gap-3` between cards
- Padding: `p-4`

---

#### VariantCard
**File:** `frontend/src/components/variants/VariantCard.tsx`

**Props:**
```typescript
interface VariantCardProps {
  variant: Variant;
  originalAsset: Asset;
  isSelected: boolean;
  onSelect: (checked: boolean) => void;
}
```

**Layout:**
- Width: `flex-1` (approximately 1/3 of right panel)
- Min height: `min-h-[120px]`
- Border: `border border-gray-300 rounded-lg`
- Background: `bg-white hover:bg-gray-50`
- Padding: `p-3`
- Selected: Blue border `border-blue-600 border-2`, blue background `bg-blue-50`

**Structure:**

1. **Header Row**
   - Display: `flex justify-between items-start mb-2`
   - Left: Variant type badge
   - Right: Checkbox (14x14px, same styling as table checkboxes)

2. **Variant Type Badge**
   - Background: Different colors per type:
     - `same-length`: `bg-gray-200 text-gray-800`
     - `emotional`: `bg-pink-100 text-pink-800`
     - `benefit-focused`: `bg-green-100 text-green-800`
     - `question`: `bg-purple-100 text-purple-800`
     - `urgency`: `bg-orange-100 text-orange-800`
   - Padding: `px-2 py-1`
   - Font: `text-xs font-medium`
   - Rounded: `rounded`

3. **Variant Text**
   - Font: `text-sm text-gray-900`
   - Line clamp: `line-clamp-3` (show up to 3 lines)
   - Margin bottom: `mb-2`

4. **Estimated Metrics** (if available)
   - Display: `flex gap-2 text-xs text-gray-600`
   - Format: "Est. CTR: 5.2%" or "Est. ROAS: 3.5x"
   - Show up to 2 most relevant metrics

5. **Character Count**
   - Font: `text-xs text-gray-500`
   - Format: "30 characters" (Google Ads headline limit)
   - Warning if over limit: Red text `text-red-600`

**Behavior:**
- Click anywhere on card to toggle selection (not just checkbox)
- Selected cards: Blue border and background
- Checkbox updates to reflect selection
- Hover: Slight shadow `hover:shadow-md`

---

#### ActionButtons (Screen 2B)
**File:** `frontend/src/components/variants/ActionButtons.tsx`

**Props:**
```typescript
interface VariantActionButtonsProps {
  selectedRowCount: number;
  selectedVariantCount: number;
  onGenerateMore: () => void;
  onStartABTest: () => void;
}
```

**Layout:**
- Same fixed bottom layout as Screen 2A
- Two buttons: left and right

**Buttons:**

1. **Generate More Variants** (Left)
   - Width: `w-[160px]`
   - Height: `h-9`
   - Border: `border border-gray-400`
   - Background: `bg-white hover:bg-gray-50`
   - Text: `text-gray-700 text-sm font-medium`
   - Icon: Sparkles/AI icon
   - Disabled: When selectedRowCount === 0
   - Click: Calls `POST /api/generate-variants` for selected rows
   - Shows loading spinner during generation

2. **Start A/B Test** (Right)
   - Width: `w-[120px]`
   - Height: `h-9`
   - Background: `bg-blue-600 hover:bg-blue-700`
   - Text: `text-white text-sm font-medium`
   - Disabled: When selectedVariantCount === 0
   - Click: Opens ApprovalModal with variants
   - Badge: Shows `selectedVariantCount` in top-right corner

---

## Shared Components

### ApprovalModal
**File:** `frontend/src/components/approval/ApprovalModal.tsx`

**Purpose:**
Final confirmation step before applying changes or starting A/B tests. Shows summary of pending actions.

**Props:**
```typescript
interface ApprovalModalProps {
  isOpen: boolean;
  actionType: 'apply' | 'ab_test';
  pendingActions: ApprovalAction[];
  onConfirm: () => void;
  onCancel: () => void;
}

interface ApprovalAction {
  targetAssetId: string;
  targetAssetText: string;
  newAssetText: string;
  sourceType: 'replacement' | 'variant';
  sourceId: string;
  campaign: string;
  adGroup: string;
}
```

**Layout:**
- Overlay: Full viewport `bg-black/50`
- Modal: `w-[600px] max-h-[80vh]` centered
- Background: `bg-white rounded-lg shadow-xl`
- Scrollable if content overflows

**Structure:**

1. **Header**
   - Title: "Confirm Changes" or "Start A/B Test"
   - Subtitle: "Review the X changes below before applying"
   - Close button (X icon, top-right)

2. **Summary Table**
   - Columns: Original Asset, Arrow, New Asset, Campaign, Ad Group
   - Row height: `h-16`
   - Alternating row colors
   - Scrollable: `overflow-y-auto max-h-96`

3. **Footer**
   - Display: `flex justify-end gap-3 p-4 border-t`
   - Cancel button: Secondary style
   - Confirm button: Primary blue
   - Confirm text: "Apply X Changes" or "Start A/B Test"

**Behavior:**
- Click Confirm:
  1. Calls `POST /api/apply-changes`
  2. Shows loading state
  3. On success: Shows success toast, navigates back to Screen 1
  4. On error: Shows error message, stays on modal
- Click Cancel: Closes modal without action
- ESC key: Same as Cancel

---

## State Management

### AppContext
**File:** `frontend/src/contexts/AppContext.tsx`

**Context Structure:**
```typescript
interface AppState {
  // Global
  dateRange: DateRange;

  // Screen 1: Balance Sheet
  assets: Asset[];
  pagination: PaginationState;
  selectedAssetIds: Set<string>;
  sortConfig: SortConfig;
  filters: FilterState;

  // Screen 2A: Replacements
  underPerformers: Asset[];
  optimizationMetric: OptimizationMetric | null;
  suggestions: Record<string, ReplacementSuggestion[]>;
  selectedReplacements: Record<string, string>; // assetId -> suggestionId

  // Screen 2B: Variants
  overPerformers: Asset[];
  variants: Record<string, Variant[]>;
  selectedVariants: Record<string, string[]>; // assetId -> variantIds[]

  // Modal
  isApprovalModalOpen: boolean;
  pendingActions: ApprovalAction[];

  // Loading states
  loading: {
    assets: boolean;
    suggestions: boolean;
    variants: boolean;
    applyingChanges: boolean;
  };

  // Errors
  errors: {
    assets: string | null;
    suggestions: string | null;
    variants: string | null;
    applyingChanges: string | null;
  };
}

interface AppActions {
  // Date range
  setDateRange: (range: DateRange) => void;

  // Assets
  fetchAssets: (query: GetAssetsQuery) => Promise<void>;
  setSelectedAssets: (ids: Set<string>) => void;
  toggleAssetSelection: (id: string) => void;
  selectAllAssets: (checked: boolean) => void;

  // Filters & sorting
  updateFilter: (key: keyof FilterState, value: any) => void;
  clearFilters: () => void;
  updateSort: (column: keyof Asset) => void;

  // Pagination
  setPage: (page: number) => void;
  setItemsPerPage: (count: number) => void;

  // Workflow
  markAsUnderPerformers: (metric: OptimizationMetric) => Promise<void>;
  markAsOverPerformers: () => Promise<void>;

  // Suggestions
  fetchSuggestions: (assetIds: string[], metric: OptimizationMetric) => Promise<void>;
  selectReplacement: (assetId: string, suggestionId: string) => void;

  // Variants
  fetchVariants: (assetIds: string[]) => Promise<void>;
  generateMoreVariants: (assetIds: string[]) => Promise<void>;
  toggleVariantSelection: (assetId: string, variantId: string) => void;

  // Apply changes
  applyChanges: (actionType: 'apply' | 'ab_test') => Promise<void>;
  deleteHeadlines: (assetIds: string[]) => Promise<void>;

  // Modal
  openApprovalModal: () => void;
  closeApprovalModal: () => void;
}
```

**Provider:**
```typescript
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);

  // Action implementations...

  return (
    <AppContext.Provider value={{ state, actions }}>
      {children}
    </AppContext.Provider>
  );
}
```

**Custom Hook:**
```typescript
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
```

---

## API Integration

### Frontend API Client
**File:** `frontend/src/lib/api.ts`

**Base Configuration:**
```typescript
const API_BASE_URL = 'http://localhost:3001/api';

const apiClient = {
  async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    return response.json();
  },

  get: <T>(endpoint: string) =>
    apiClient.request<T>(endpoint, { method: 'GET' }),

  post: <T>(endpoint: string, data: any) =>
    apiClient.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
```

**Endpoint Functions:**

```typescript
// GET /api/assets
export async function getAssets(
  query: GetAssetsQuery
): Promise<GetAssetsResponse> {
  const params = new URLSearchParams(
    Object.entries(query).filter(([_, v]) => v != null)
  );
  return apiClient.get(`/assets?${params}`);
}

// POST /api/suggestions
export async function generateSuggestions(
  request: GenerateSuggestionsRequest
): Promise<GenerateSuggestionsResponse> {
  return apiClient.post('/suggestions', request);
}

// POST /api/generate-variants
export async function generateVariants(
  request: GenerateVariantsRequest
): Promise<GenerateVariantsResponse> {
  return apiClient.post('/generate-variants', request);
}

// POST /api/apply-changes
export async function applyChanges(
  request: ApplyChangesRequest
): Promise<ApplyChangesResponse> {
  return apiClient.post('/apply-changes', request);
}
```

**Error Handling:**
```typescript
// Use React Error Boundary for global error handling
// Display error toasts using shadcn/ui Toast component
// Log errors to console in development
```

---

## Styling Guidelines

### Tailwind CSS v4 Usage

**Color Palette:**
```css
/* Primary */
--color-primary: #1a73e8;
--color-primary-hover: #1557b0;

/* Destructive */
--color-destructive: #d93025;
--color-destructive-hover: #b52a1f;

/* Neutral */
--color-gray-50: #f9fafb;
--color-gray-100: #f3f4f6;
--color-gray-300: #d1d5db;
--color-gray-600: #5f6368;
--color-gray-700: #374151;
--color-gray-900: #111827;

/* Success */
--color-green-100: #d1fae5;
--color-green-800: #065f46;

/* Badges */
--color-pink-100: #fce7f3;
--color-pink-800: #9f1239;
--color-purple-100: #f3e8ff;
--color-purple-800: #6b21a8;
--color-orange-100: #ffedd5;
--color-orange-800: #9a3412;
```

**Component Classes:**

```typescript
// Button variants
const buttonStyles = {
  primary: 'bg-blue-600 hover:bg-blue-700 text-white font-medium rounded',
  secondary: 'bg-white hover:bg-gray-50 border border-gray-400 text-gray-700 font-medium rounded',
  destructive: 'bg-red-600 hover:bg-red-700 text-white font-medium rounded',
};

// Table styles
const tableStyles = {
  container: 'w-full border border-gray-300 rounded-lg overflow-hidden bg-white',
  header: 'bg-gray-100 border-b border-gray-300 h-12 text-sm font-medium text-gray-700',
  row: 'h-12 border-b border-gray-300 last:border-b-0 hover:bg-gray-50',
  cell: 'px-4 text-sm text-gray-900',
};

// Checkbox styles
const checkboxStyles = {
  unchecked: 'w-3.5 h-3.5 rounded-sm border border-gray-600 bg-white',
  checked: 'w-3.5 h-3.5 rounded-sm bg-blue-600 border-blue-600 text-white',
};
```

---

## Accessibility

### WCAG 2.1 AA Compliance

**Keyboard Navigation:**
- All interactive elements: Focusable via Tab
- Tables: Arrow keys to navigate cells
- Modals: Tab trap, ESC to close
- Dropdowns: Arrow keys, Enter to select
- Checkboxes: Space to toggle

**Screen Reader Support:**
- Table headers: `<th scope="col">`
- Row headers: `aria-label` on rows
- Checkboxes: `aria-label` describing action
- Buttons: Clear labels, no icon-only buttons
- Modals: `role="dialog"`, `aria-labelledby`, `aria-describedby`
- Loading states: `aria-busy="true"`, live regions for updates

**Focus Management:**
- Visible focus indicators: `focus:ring-2 focus:ring-blue-600 focus:ring-offset-2`
- Skip to main content link
- Focus trap in modals
- Restore focus after modal close

**Color Contrast:**
- Text on white: Minimum 4.5:1 ratio
- Interactive elements: Clear visual states (hover, active, focus, disabled)
- Error messages: Red text with icon, not color alone

**ARIA Attributes:**
```typescript
// Checkboxes
<input
  type="checkbox"
  aria-label="Select asset: Get 20% Off Today"
  aria-checked={isChecked}
/>

// Sortable column headers
<th
  role="columnheader"
  aria-sort={sortDirection}
  tabIndex={0}
>
  CTR
</th>

// Loading states
<div aria-busy="true" aria-live="polite">
  Loading suggestions...
</div>

// Modals
<div
  role="dialog"
  aria-labelledby="modal-title"
  aria-describedby="modal-description"
  aria-modal="true"
>
  ...
</div>
```

---

## Performance Optimization

### Frontend Optimizations

**React 19 Features:**
- Use `useMemo` for expensive calculations (filtering, sorting)
- Use `useCallback` for event handlers passed to children
- Use `React.lazy` for code splitting (modals, heavy components)
- Use Suspense boundaries for async data loading

**Pagination:**
- Load 100 assets per page (not all 2,000)
- Server-side pagination via `/api/assets?page=X&limit=100`
- No virtualization needed for 100 rows

**Debouncing:**
- Filter inputs: Debounce 300ms before API call
- Search: Debounce 500ms

**Caching:**
- Cache API responses in AppContext
- Invalidate on date range change
- Use stale-while-revalidate pattern

**Image/Icon Optimization:**
- Use SVG icons (lighter than icon fonts)
- Lazy load non-critical images
- Use `loading="lazy"` attribute

### API Response Optimization

**Payload Size:**
- Paginate all list endpoints
- Only return necessary fields
- Compress responses (gzip)

**Request Batching:**
- Batch suggestion requests: Single POST with multiple asset IDs
- Batch variant generation: Single request per selected assets

**Streaming (Future):**
- Stream variant generation using Server-Sent Events
- Show variants as they're generated (OpenAI SDK v6 streaming)

---

## Testing Requirements

### Unit Tests

**Components to Test:**
- `BalanceSheetTable`: Rendering, sorting, selection
- `FilterBar`: Filter updates, clear filters
- `PaginationControls`: Page changes, items per page
- `ReplacementTable`: Suggestion display, selection
- `VariantCard`: Variant display, checkbox interaction
- `OptimizationMetricModal`: Dropdown selection, continue action
- `ApprovalModal`: Action summary, confirm/cancel

**Testing Library:**
- Use React Testing Library
- Test user interactions (click, type, select)
- Test accessibility (keyboard nav, ARIA)
- Snapshot tests for complex layouts

### Integration Tests

**Workflows to Test:**
1. Filter assets → Select → Mark as under performers → Select metric → View suggestions
2. Select assets → Mark as over performers → View variants → Select variants → Start A/B test
3. Select suggestions → Apply replacements → Confirm in modal
4. Select headlines → Delete → Confirm deletion

**API Mocking:**
- Use MSW (Mock Service Worker)
- Mock all API endpoints
- Test error states, loading states

### E2E Tests

**Critical Paths:**
1. Complete replacement workflow
2. Complete variant generation workflow
3. Pagination and filtering
4. Date range changes

**Testing Framework:**
- Use Playwright or Cypress
- Run in CI/CD pipeline
- Test on multiple browsers

---

## Development Workflow

### Component Development Order

**Phase 1: Core Components**
1. `AppContext` (state management)
2. `BalanceSheetTable` (foundation for both screens)
3. `FilterBar`
4. `PaginationControls`
5. `DateRangePicker`

**Phase 2: Screen 1**
6. `BalanceSheetView` (compose core components)
7. `ActionButtons` (Screen 1 variant)
8. `OptimizationMetricModal`

**Phase 3: Screen 2A**
9. `ReplacementTable`
10. `ActionButtons` (Screen 2A variant)
11. `ApprovalModal`

**Phase 4: Screen 2B**
12. `VariantTable`
13. `VariantCard`
14. `ActionButtons` (Screen 2B variant)

**Phase 5: Polish**
15. Error boundaries
16. Loading skeletons
17. Toast notifications
18. Accessibility audit
19. Performance optimization

### Git Workflow

**Branch Strategy:**
- `main`: Production-ready code
- `develop`: Integration branch
- `feature/*`: Individual features
- `bugfix/*`: Bug fixes

**Commit Messages:**
- Format: `[component] description`
- Examples:
  - `[BalanceSheetTable] Add sortable columns`
  - `[FilterBar] Implement CTR range filter`
  - `[API] Add suggestions endpoint integration`

### Code Review Checklist

- [ ] Component follows React 19 best practices
- [ ] Tailwind CSS v4 classes used correctly
- [ ] TypeScript types defined for all props and state
- [ ] Accessibility: Keyboard nav, ARIA labels
- [ ] Error handling: Try/catch, error boundaries
- [ ] Loading states: Skeletons or spinners
- [ ] Responsive: Works on different screen sizes
- [ ] Tests: Unit tests for logic, integration tests for workflows
- [ ] Performance: No unnecessary re-renders
- [ ] Comments: Complex logic explained

---

## Future Enhancements

### Post-MVP Features

**Screen 1:**
- Bulk actions: Edit, delete, export
- Column customization: Show/hide columns
- Saved filter presets
- Export to CSV/Excel
- Real-time updates (WebSocket)

**Screen 2A:**
- Inline replacement editing
- Replacement ranking/scoring
- Multiple replacement options per asset
- Preview ad with replacement
- Batch operations

**Screen 2B:**
- Variant editing before testing
- Custom variant prompts (LLM)
- Variant comparison matrix
- Character count warnings
- Preview multiple variants in ad format

**Shared:**
- Dark mode
- Mobile responsive design
- Undo/redo functionality
- Keyboard shortcuts
- Onboarding tour
- Analytics dashboard

**API Integration:**
- Real Google Ads API integration (replace mocks)
- A/B test result tracking
- Performance monitoring
- Rate limiting UI feedback

---

## Appendix

### Design Tokens

```typescript
// frontend/src/lib/designTokens.ts

export const colors = {
  primary: {
    DEFAULT: '#1a73e8',
    hover: '#1557b0',
    light: '#e8f0fe',
  },
  destructive: {
    DEFAULT: '#d93025',
    hover: '#b52a1f',
    light: '#fce8e6',
  },
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    300: '#d1d5db',
    400: '#9ca3af',
    600: '#5f6368',
    700: '#374151',
    900: '#111827',
  },
};

export const spacing = {
  checkbox: '14px',
  rowHeight: '48px',
  headerHeight: '48px',
  buttonHeight: '36px',
  gap: '12px',
};

export const typography = {
  fontSize: {
    xs: '12px',
    sm: '14px',
    base: '16px',
    lg: '18px',
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
  },
};

export const borderRadius = {
  sm: '2px',
  base: '4px',
  lg: '8px',
};
```

### Component File Sizes (Estimated)

- `BalanceSheetTable.tsx`: ~300 lines
- `ReplacementTable.tsx`: ~400 lines
- `VariantTable.tsx`: ~350 lines
- `VariantCard.tsx`: ~150 lines
- `FilterBar.tsx`: ~250 lines
- `PaginationControls.tsx`: ~150 lines
- `OptimizationMetricModal.tsx`: ~120 lines
- `ApprovalModal.tsx`: ~200 lines
- `AppContext.tsx`: ~500 lines

**Total estimated LOC:** ~2,500 lines for components + ~500 lines for hooks/utils = **~3,000 lines**

---

**Document Status:** Complete
**Last Updated:** 2025-01-06
**Author:** Claude (based on Frame0 wireframes)
**For Questions:** Reference wireframe exports and architecture docs

# Step 1: Performance Report (NEW - With In-Table Filtering)

**Version:** 4.0
**Updated:** 2025-11-05
**Changes:**
- Removed pre-filtering (no more filter builder in Step 0)
- Added in-table column filtering UI
- All assets shown by default (no pre-filtered dataset)
- User applies filters directly in table interface

---

## Purpose

Display all categorized assets with full metrics and provide in-table filtering tools so users can dynamically narrow down to assets they want to optimize.

**Key Change:** Users now see ALL assets and use table filters (not Step 0 filters) to find underperformers.

---

## Layout

**Frame Size:** 800px width, desktop view
**Scroll:** Vertical scroll for table rows, horizontal scroll for rich metrics columns

---

## Key Elements

### 1. Page Header

**Title:** "Asset Performance Report" (28px, bold, #1a1a1a)
**Subtitle:** Dynamic based on category source:
- AI: "Your assets have been organized by AI into 8 categories" (14px, #666666)
- Default: "Showing 1,250 assets across 10 default categories" (14px, #666666)
- Custom: "Showing 1,250 assets across your 6 custom categories" (14px, #666666)

**Action Links (Top Right):**
- "Edit Categories" (14px, Google blue #1a73e8, cursor pointer)
  - Opens Category Management modal
- Spacing: 16px from right edge

---

### 2. View Tabs (TabGroup Component)

**Tab Bar:**
- White background, 1px bottom border (#e0e0e0)
- Sticky on scroll (stays at top when scrolling table)

**Tabs:**
- **"Category View"** - Active by default
  - Active state: Google blue (#1a73e8) underline (3px), bold text
- **"Asset View"** - Inactive by default
  - Inactive state: Gray text (#5f6368)

**Typography:** 16px, medium weight
**Tab Height:** 48px
**Hover State:** Light gray background (#f9fafb)

---

### 3. Filter Bar (NEW - Applies to Both Views)

**Container:**
- Light gray background (#f5f5f5), 8px border radius
- Padding: 12px 16px
- Full width (768px)
- Positioned below tabs, above table

**Layout:** Horizontal flexbox with left-aligned filter inputs and right-aligned clear button

**Filter Inputs (Inline):**

Each filter input follows this pattern:
- **Label:** Metric name (12px, #5f6368, above input)
- **Input Field:**
  - Dropdown (for categorical) or Text input (for numeric)
  - Width: 120px
  - Height: 36px
  - Border: 1px solid #dadce0
  - Border radius: 4px
  - Padding: 6px 10px

**Available Filters:**

1. **Efficiency** (Dropdown)
   - Options: "All" | "< 40%" | "< 50%" | "< 60%" | "< 70%" | "> 70%"
   - Default: "All"

2. **Clicks** (Numeric input)
   - Placeholder: "Min clicks"
   - Type: Number
   - Operators: ≥ (greater than or equal)

3. **CTR** (Numeric input)
   - Placeholder: "Min CTR %"
   - Type: Number
   - Operators: ≥

4. **ROAS** (Numeric input)
   - Placeholder: "Min ROAS"
   - Type: Number (decimal)
   - Operators: ≥

5. **Category** (Multi-select dropdown)
   - Options: All categories (from Step 0)
   - Allows multiple selections
   - Shows badge count when >1 selected: "3 categories"

**Active Filter Chips (Below Filter Bar):**
- Displayed when filters are applied
- Background: #e8f0fe (light blue)
- Text: #1a73e8, 13px
- Padding: 6px 12px, 16px border radius
- X icon to remove individual filter
- Example: "Efficiency < 60% ✕" "Clicks ≥ 100 ✕"

**Clear All Button:**
- Label: "Clear Filters" (14px, #1a73e8)
- Background: Transparent
- Position: Right-aligned in filter bar
- Hover: Underline
- Only visible when filters are active

**Result Count (Below Filter Bar):**
- Text: "Showing 65 of 1,250 assets" (13px, #5f6368)
- Updates in real-time as filters change
- If no filters: "Showing all 1,250 assets"

---

## Category View Table

### Container
- White background (#ffffff), 8px border radius
- 1px border (#e0e0e0)
- Horizontal scroll enabled for rich metrics columns

### Header Row
- Light gray background (#f5f5f5)
- Height: 50px
- Sticky on scroll (stays visible when scrolling rows)

### Columns (Always Visible - Left, Fixed)

1. **Expand Icon** (40px width)
   - Triangle/chevron (▶) icon (14px, #5f6368)
   - Click to expand/collapse category row
   - Collapsed: ▶ | Expanded: ▼

2. **Category** (250px width, left-aligned, sortable)
   - Typography: 14px, medium weight, #202124
   - Sort icon: Up/down arrows (12px, #5f6368)

3. **# Assets** (80px width, right-aligned, sortable)
   - Shows count of assets in category
   - Typography: 14px, regular, #202124

4. **Imp** (90px width, right-aligned, sortable)
   - Abbreviated "Impressions"
   - Tooltip on hover: "Impressions"

5. **Opp** (90px width, right-aligned, sortable)
   - Abbreviated "Opportunities"
   - Tooltip on hover: "Impression Opportunities"

6. **Efficiency** (90px width, center-aligned, sortable)
   - Badge display (same styling as Asset View)

### Rich Metrics Columns (Scrollable - Right Side)

7. **Click** (90px, right-aligned, sortable)
8. **Conv** (90px, right-aligned, sortable, tooltip: "Conversions")
9. **CTR** (80px, right-aligned, sortable, "%")
10. **CVR** (80px, right-aligned, sortable, "%", tooltip: "Conversion Rate")
11. **CPC** (90px, right-aligned, sortable, "$", tooltip: "Cost Per Click")
12. **CPA** (90px, right-aligned, sortable, "$", tooltip: "Cost Per Acquisition")
13. **Revenue** (110px, right-aligned, sortable, "$")
14. **Spend** (100px, right-aligned, sortable, "$")
15. **ROAS** (90px, right-aligned, sortable, tooltip: "Return on Ad Spend")

### Data Rows

**Row Height:** 64px
**Divider:** 1px light gray (#f0f0f0) between rows
**Hover State:** Subtle gray background (#f9fafb), cursor pointer

**Expand/Collapse Behavior:**
- Click anywhere on row OR click ▶ icon to expand
- Expanded view shows nested table with individual assets
- Multiple categories can be expanded simultaneously

**Efficiency Badge:**
- Low Performers: Background #fce8e6 (red), text #c5221f
- Medium: Background #fef7e0 (yellow), text #ea8600
- High Performers: Background #e6f4ea (green), text #34a853
- Border radius: 12px, padding: 4px 12px

**Adaptive Display:**
- Columns with all null/zero values hidden automatically
- Show indicator: "45/200 with full metrics" below category name if mixed

### Expanded Category View (Nested Table)

**Trigger:** Click category row or ▶ icon

**Container:**
- Light gray background (#f9fafb)
- Nested within category row
- Indentation: 20px left indent
- Border: 1px solid #e0e0e0
- Padding: 12px

**Nested Table Columns:**
- Asset Text (300px, left-aligned, truncated with "...")
- Imp | Opp | Efficiency | Click | Conv | CTR | CVR | CPC | CPA | Revenue | Spend | ROAS
- Same styling as main table but smaller font (13px)

**Row Height:** 48px (smaller than main table)

**Rows Displayed:**
- Show first 10 assets by default
- If >10 assets in category, show "Show X more assets" link at bottom
- Clicking link expands to show all assets in category

**Checkbox Column (in nested view):**
- 20x20px checkbox, left of Asset Text
- Allows multi-select of individual assets within category
- Selected assets can be sent to Step 2

**Collapse:**
- Click category row again or ▼ icon to collapse

---

## Asset View Table

### Strategic Value Proposition

**Key Differentiator:** Asset View provides a granular ledger that Google Ads does not offer. Each row represents a **specific asset instance within a specific ad group**, enabling **surgical optimization**.

**Surgical Optimization:**
- Users can identify and remove underperforming asset instances while keeping high-performing ones
- Prevents blunt instrument mistakes (e.g., removing an asset that performs well in 5% of ads but poorly in 95%)
- Provides context-aware decision making at the ad group level

### Container
- Same styling as Category View
- Shows individual asset instances (not aggregated)
- Each row = one asset in one ad group

### Header Row
- Same as Category View

### Columns (Always Visible - Left, Fixed)

1. **Checkbox** (60px, center-aligned)
   - 20x20px checkbox, 3px border radius
   - Google blue when checked (#1a73e8)
   - Header checkbox: Select/deselect all visible rows

2. **Ad ID** (120px, left-aligned, sortable)
   - Shows which ad this asset instance belongs to
   - Typography: 13px, regular, #5f6368
   - **Critical for surgical optimization** - same asset text may appear in multiple ads with different performance

3. **Ad Group** (150px, left-aligned, sortable)
   - Shows which ad group this asset instance belongs to
   - Typography: 13px, medium weight, #5f6368
   - Provides context for ad organization

4. **Category** (130px, left-aligned, sortable)
   - Shows which category the asset belongs to
   - Typography: 13px, medium weight, #5f6368

5. **Asset Text** (280px, left-aligned, searchable)
   - Shows full asset text (truncated with "..." if too long)
   - Typography: 14px, regular, #202124
   - Click to expand full text in tooltip

6. **Imp** (90px, right-aligned, sortable)
7. **Opp** (90px, right-aligned, sortable)
8. **Efficiency** (90px, center-aligned, sortable, badge)

### Rich Metrics Columns (Scrollable - Right Side)
- Same 9 columns as Category View
- Show individual asset values (not aggregated)

### Data Rows

**Row Height:** 64px
**Divider:** 1px light gray (#f0f0f0)
**Hover State:** Subtle gray background (#f9fafb)
**Selected State:**
- Light blue background (#e8f0fe)
- Google blue left border (3px, #1a73e8)

**Adaptive Display:**
- Rich metrics columns hidden if all values null for that asset
- Show "N/A" or "--" in cells when `hasRichMetrics: false`

**Efficiency Badge:** Same styling as Category View

### Bulk Actions Bar (Sticky at Bottom)

**Appears when:** User selects 1+ assets via checkbox
**Container:**
- White background (#ffffff)
- 1px top border (#e0e0e0)
- Height: 64px
- Padding: 12px 24px
- Sticky at bottom of viewport

**Selection Count:**
- Text: "3 assets selected" (14px, #5f6368, left-aligned)

**Clear Selection Link:**
- Text: "Clear" (14px, Google blue #1a73e8, cursor pointer)
- Position: 12px right of selection count

**Next Button:**
- Label: "Next" (14px, white, bold)
- Background: Google blue (#1a73e8)
- Size: 120x40px, 4px border radius
- Position: Right-aligned
- Hover: Darker blue (#1557b0)
- Disabled state: Grayed out (#e0e0e0) when no selections

---

## Interaction Notes

### Filter Behavior

**Real-time Filtering:**
- Filters apply immediately as user types/selects
- 300ms debounce on text inputs (to avoid excessive re-renders)
- Table updates with filtered results
- Result count updates: "Showing 65 of 1,250 assets"

**Multiple Filters (AND Logic):**
- All active filters are combined with AND logic
- Example: "Efficiency < 60%" AND "Clicks ≥ 100" shows assets matching BOTH criteria

**Filter Persistence:**
- Filters persist when switching between Category View and Asset View
- Filters reset when user leaves Step 1 (returns to Step 0 or proceeds to Step 2)

**Clear Filters:**
- "Clear Filters" button removes all active filters
- Clicking X on individual filter chip removes that specific filter
- Filters automatically clear if result count = 0 (with warning: "No assets match these filters")

### Sorting

**Default Sort:**
- Category View: By # Assets (descending)
- Asset View: By Efficiency (ascending) - shows worst performers first

**Multi-Column Sort:**
- Click column header to sort (toggles asc/desc)
- Sort indicator: Arrow icon changes direction
- Only one column sorted at a time (replaces previous sort)

### Selection (Asset View)

**Individual Selection:**
- Click checkbox to select/deselect row
- Shift+click for multi-row selection (selects range)

**Select All:**
- Header checkbox selects/deselects all visible rows
- Only selects filtered results (not all 1,250 assets)

**Bulk Actions Bar:**
- Slides up from bottom when selections > 0
- "Next" button navigates to Step 2 with selected asset IDs

### Expand/Collapse (Category View)

**Expand:**
- Click category row or ▶ icon
- Nested table appears with individual assets
- Icon changes to ▼

**Collapse:**
- Click category row again or ▼ icon
- Nested table hides
- Icon changes to ▶

**Multiple Expansions:**
- User can expand multiple categories simultaneously
- No limit on number of expanded categories

---

## Edge Cases & Error Handling

### No Assets After Filtering
- **Empty State:**
  - Icon: Magnifying glass (🔍) (32px, #9aa0a6, centered)
  - Message: "No assets match your filters" (16px, #202124, centered)
  - Suggestion: "Try adjusting your filter criteria" (14px, #5f6368, centered)
  - Button: "Clear Filters" (secondary button, centered)

### No Rich Metrics Available
- **Message:** "Rich metrics not available for these assets" (13px, #9aa0a6, below table)
- Hide rich metrics columns entirely
- Show only: Category | # Assets | Imp | Opp | Efficiency

### API Error Loading Assets
- **Error Message:**
  - Icon: Warning icon (⚠️) (32px, #ea8600, centered)
  - Message: "Unable to load assets. Please try again." (16px, #202124, centered)
  - Button: "Retry" (primary button, centered)

### Empty Category (0 assets)
- Category row still visible in Category View
- Shows "0" in # Assets column
- Expand icon disabled (grayed out, cursor not-allowed)

---

## Accessibility

**Keyboard Navigation:**
- Tab through filters, checkboxes, and action buttons
- Enter/Space activates buttons and checkboxes
- Arrow keys navigate between table rows

**Screen Reader Support:**
- ARIA labels on all interactive elements
- Table headers announced properly
- Filter changes announced ("Now showing 65 assets")

**Focus Indicators:**
- Clear blue outline on focused elements (#1a73e8, 2px)

---

## Responsive Behavior

**Desktop (800px+):** Full layout as described
**Tablet (600-799px):**
- Horizontal scroll for rich metrics
- Filter bar wraps to multiple rows
- Reduce column widths slightly

**Mobile (<600px):**
- Not primary use case for MVP
- If implemented: Card-based layout instead of table

---

## Technical Implementation Notes

### State Management
- Store active filters in component state
- Track expanded categories (array of category IDs)
- Track selected assets (array of asset IDs)
- Persist filters when switching between Category/Asset view

### Performance
- Virtualize table rows if >500 assets (use react-window or similar)
- Debounce filter inputs (300ms)
- Lazy-load rich metrics data (fetch only when scrolled into view)

### API Contracts

**GET /api/assets**
```json
Response: {
  "assets": [
    {
      "id": 1,
      "text": "Book Oceanfront Suite - Save 30%",
      "category": "Discount",
      "impressions": 1250,
      "opportunities": 3125,
      "efficiency": 40.0,
      "hasRichMetrics": true,
      "clicks": 30,
      "conversions": 5,
      "ctr": 2.4,
      "cvr": 16.67,
      "cpc": 15.50,
      "cpa": 93.00,
      "revenue": 1250,
      "spend": 465,
      "roas": 2.69
    },
    ...
  ],
  "categories": ["Discount", "CTA", "Availability", ...],
  "categorySource": "ai" | "default" | "custom"
}
```

---

**Document Status:** ✅ Ready for Frame Design & Development

**Related Documents:**
- Step 0: Category Definition (NEW)
- Step 2: Bulk Replacement Panel (unchanged)
- User Flows v4.0 (to be updated)

# Step 1: Filter Design (Google-Style Pattern)

**Version:** 6.0
**Updated:** 2025-11-05
**Changes:** Changed to Google Ads-style dropdown pattern (single "+ Add filter" button with dropdown menu)

---

## Filter Pattern: Google Ads-Style Dropdown

Instead of inline filter inputs or multiple filter buttons, use a **single "+ Add filter" dropdown button** that reveals all available filter options. This matches the Google Ads UI pattern.

---

## Filter Bar Layout

**Container:**
- Light background (#f5f5f5 or white)
- Positioned below view tabs, above table
- Padding: 12px 16px
- Full width

**Contents:**
- Single "+ Add filter" dropdown button (left-aligned)
- "Clear all" link (right-aligned, only visible when filters active)
- Active filter chips displayed below button

---

## "+ Add filter" Button

**Visual Style:**
- White background
- 1px gray border (#dadce0)
- Border radius: 16px (pill shape)
- Height: 32px
- Padding: 0 12px
- Gray text (#5f6368)
- Plus icon (+) on left
- Hover: Light gray background (#f8f9fa)
- Label: "+ Add filter"

---

## Filter Dropdown Menu

**Trigger:** Click "+ Add filter" button

**Dropdown Container:**
- White background (#ffffff)
- 1px gray border (#dadce0)
- Border radius: 4px
- Width: 150px
- Shadow: 0 2px 8px rgba(0,0,0,0.1)
- Positioned below "+ Add filter" button

**Available Filter Options:**
1. Efficiency
2. Clicks
3. Conversions
4. CTR
5. CVR
6. CPC
7. CPA
8. ROAS
9. Revenue
10. Spend
11. Category

**Each Menu Item:**
- Height: 32px
- Padding: 8px 12px
- Hover: Light gray background (#f8f9fa)
- Text: 14px, #202124
- Click behavior: Select metric → Configure operator & value → Appears as blue chip

**Layout:** Vertical list, single column

---

## Active Filter Chips (After Applying)

**Visual Style:**
- Light blue background (#e8f0fe)
- No border (or subtle blue border #1a73e8)
- Border radius: 16px (pill shape)
- Height: 32px
- Padding: 0 12px
- Blue text (#1a73e8)
- X icon on right to remove
- Hover: Slightly darker blue background

**Examples:**
- `Efficiency < 60% ✕`
- `Clicks > 100 ✕`
- `CTR ≥ 3% ✕`
- `Category: Discount ✕`

**Click Behavior:**
- Click chip → Opens filter modal to edit
- Click X icon → Removes filter immediately

---

## Filter Configuration (After Selecting Metric)

**Trigger:** User selects a metric from "+ Add filter" dropdown (e.g., "Clicks")

**Configuration Pattern:** Inline popover or small modal

**Contents:**

1. **Operator Dropdown**
   - Label: "Operator" (12px, gray)
   - Options:
     - "Less than (<)"
     - "Less than or equal to (≤)"
     - "Greater than (>)"
     - "Greater than or equal to (≥)"
     - "Equal to (=)"
   - Default: "Greater than (>)"
   - Width: 200px
   - Height: 40px

2. **Value Input**
   - Label: "Value" (12px, gray)
   - Text input (numeric)
   - Placeholder: "Enter value"
   - Width: 200px
   - Height: 40px
   - Unit suffix displayed (e.g., "%" for CTR, "$" for CPC)

3. **Footer Actions**
   - "Cancel" button (secondary, gray)
   - "Apply" button (primary, blue)
   - Horizontal layout, right-aligned

**Example Flow:**
```
User clicks "+ Add filter"
  ↓
Dropdown opens with all metric options
  ↓
User selects "Clicks"
  ↓
Configuration popover appears
  ↓
User selects "Greater than (>)"
  ↓
User enters "100"
  ↓
User clicks "Apply"
  ↓
Popover closes, chip appears: "Clicks > 100 ✕"
  ↓
Table updates with filtered results
```

---

## Filter Configuration (Category)

**Trigger:** User selects "Category" from "+ Add filter" dropdown

**Configuration Pattern:** Same as numeric filters

**Contents:**

1. **Header**
   - Title: "Filter by Category" (18px, bold)
   - Close button (X icon, top right)

2. **Category Selection**
   - **Multi-select dropdown** or **Checkbox list**
   - Shows all available categories from Step 0
   - User can select multiple categories (OR logic between selected)
   - Example:
     - ☑ Discount
     - ☑ CTA
     - ☐ Availability
     - ☐ Amenities
     - etc.

3. **Footer Actions**
   - "Cancel" button (secondary)
   - "Apply Filter" button (primary)

**Active Chip (Multiple Selected):**
- If 1 category: "Category: Discount ✕"
- If 2-3 categories: "Category: Discount, CTA ✕"
- If >3 categories: "Category: 5 selected ✕"

---

## Filter Combination Logic

**Multiple Filters:** AND logic
- Example: "Efficiency < 60%" AND "Clicks > 100" shows assets matching BOTH criteria

**Multiple Categories:** OR logic within Category filter
- Example: "Category: Discount, CTA" shows assets in EITHER category

---

## Result Count Display

**Position:** Below filter chips (or below filter buttons if no active filters)

**Format:** "Showing X of Y assets" (13px, gray)
- Updates in real-time as filters change
- If no filters: "Showing all 1,250 assets"
- If filters active: "Showing 65 of 1,250 assets"

---

## Clear All Filters

**Trigger:** Click "Clear all" link (right side of filter bar)

**Behavior:**
- All active filter chips removed
- Table shows all assets
- Result count updates: "Showing all 1,250 assets"

---

## Benefits of This Pattern

✅ **Cleaner Initial State:** Single "+ Add filter" button instead of multiple chip buttons
✅ **Google Ads-Native:** Matches the exact filter pattern in Google Ads UI
✅ **Scalability:** Can add unlimited metrics to dropdown without cluttering the UI
✅ **Clear Active State:** Blue chips clearly show what's being filtered
✅ **Operator Support:** Users can choose ">" or "<" for any metric
✅ **Discoverable:** All filter options visible in one dropdown menu

---

## Comparison: v4 vs v5 vs v6

| Aspect | v4 (Inline Inputs) | v5 (Multiple Filter Buttons) | v6 (Dropdown - Current) |
|--------|-------------------|------------------------------|------------------------|
| **Initial Load** | Multiple visible inputs | Row of "+ Metric" buttons | Single "+ Add filter" button |
| **Filter Selection** | Direct input | Click individual button | Dropdown menu |
| **Active Filters** | Filled inputs | Blue chips with labels | Blue chips with labels |
| **Operator Selection** | Fixed ("Min Clicks") | Flexible (>, <, ≥, ≤, =) | Flexible (>, <, ≥, ≤, =) |
| **Space Usage** | Always visible (56px) | Grows with # of options | Always compact |
| **Scalability** | Limited | Limited by horizontal space | Unlimited (vertical scroll) |
| **Familiarity** | Custom | Gmail/Drive pattern | **Google Ads pattern** |

---

**Document Status:** ✅ Complete - Frame0 Wireframe Updated

**Completed:**
1. ✅ Updated Frame0 wireframe with "+ Add filter" dropdown
2. ✅ Dropdown shows all 11 metric options (Efficiency, Clicks, Conversions, CTR, CVR, CPC, CPA, ROAS, Revenue, Spend, Category)
3. ✅ Active filter chips displayed (blue background, X to remove)
4. ✅ Result count and "Clear all" link implemented

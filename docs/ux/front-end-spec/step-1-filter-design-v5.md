# Step 1: Filter Design (Google-Style Pattern)

**Version:** 5.0
**Updated:** 2025-11-05
**Changes:** Simplified to Google-style filter chips with operator modals

---

## Filter Pattern: Google-Style Filter Chips

Instead of inline filter inputs, use **filter buttons/chips** that open modals for configuration.

---

## Filter Bar Layout

**Container:**
- Light background (#f5f5f5 or white)
- Positioned below view tabs, above table
- Padding: 12px 16px
- Full width

**Contents:**
- Row of filter chip buttons (left-aligned)
- "Clear all" link (right-aligned, only visible when filters active)
- Active filter chips displayed below button row

---

## Filter Chip Buttons (Before Filtering)

**Visual Style:**
- White background
- 1px gray border (#dadce0)
- Border radius: 16px (pill shape)
- Height: 32px
- Padding: 0 12px
- Gray text (#5f6368)
- Plus icon (+) on left
- Hover: Light gray background (#f8f9fa)

**Available Filters:**
1. **+ Efficiency**
2. **+ Clicks**
3. **+ Conversions**
4. **+ CTR**
5. **+ CPC**
6. **+ ROAS**
7. **+ Category**

**Layout:** Horizontal row with 8px spacing between chips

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

## Filter Modal (Numeric Metrics)

**Trigger:** User clicks "+ Efficiency" (or any numeric filter chip)

**Modal:**
- Overlay: Semi-transparent (#00000080)
- Container: White, 400px width, centered
- Border radius: 8px
- Shadow: 0 4px 12px rgba(0,0,0,0.15)

**Contents:**

1. **Header**
   - Title: "Filter by [Metric Name]" (18px, bold)
   - Close button (X icon, top right)

2. **Operator Dropdown**
   - Label: "Operator" (12px, gray)
   - Options:
     - "Less than (<)"
     - "Less than or equal to (≤)"
     - "Greater than (>)"
     - "Greater than or equal to (≥)"
     - "Equal to (=)"
   - Default: "Less than (<)"
   - Width: Full width (368px)
   - Height: 40px

3. **Value Input**
   - Label: "Value" (12px, gray)
   - Text input (numeric)
   - Placeholder: "Enter value"
   - Width: Full width (368px)
   - Height: 40px
   - Unit suffix displayed (e.g., "%" for CTR, "$" for CPC)

4. **Footer Actions**
   - "Cancel" button (secondary, gray)
   - "Apply Filter" button (primary, blue)
   - Horizontal layout, right-aligned

**Example Flow:**
```
User clicks "+ Clicks"
  ↓
Modal opens: "Filter by Clicks"
  ↓
User selects "Greater than (>)"
  ↓
User enters "100"
  ↓
User clicks "Apply Filter"
  ↓
Modal closes, chip appears: "Clicks > 100 ✕"
  ↓
Table updates with filtered results
```

---

## Filter Modal (Category)

**Trigger:** User clicks "+ Category"

**Modal:** Same layout as numeric filters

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

✅ **Simpler Initial State:** Clean button row instead of cluttered inline inputs
✅ **Google-Native:** Matches Google Ads, Gmail, Google Drive filter patterns
✅ **Flexibility:** Easy to add/remove filters without taking up space
✅ **Clear Active State:** Blue chips clearly show what's being filtered
✅ **Operator Support:** Users can choose ">" or "<" for any metric
✅ **Scalable:** More filter options can be added without UI crowding

---

## Comparison: Old vs New

| Aspect | Old (Inline Inputs) | New (Filter Chips) |
|--------|---------------------|-------------------|
| **Initial Load** | Multiple visible inputs | Clean button row |
| **Active Filters** | Filled inputs | Blue chips with labels |
| **Operator Selection** | Fixed ("Min Clicks") | Flexible (>, <, ≥, ≤, =) |
| **Space Usage** | Always visible (56px height) | Collapses when unused |
| **Clarity** | Implicit filtering | Explicit chips |
| **Familiarity** | Custom pattern | Google-standard pattern |

---

**Document Status:** ✅ Ready for Frame0 Wireframe Update

**Next Steps:**
1. Update Frame0 wireframe to show filter chip buttons
2. Create modal wireframe for numeric filter configuration
3. Update screen specs document with this new pattern
4. Update Epic 3.5 stories to reflect operator selection feature

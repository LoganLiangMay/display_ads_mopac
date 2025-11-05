# Screen Specifications (Updated for Rich Metrics)

**Version:** 3.0
**Updated:** 2025-11-05
**Changes:** Added rich metrics support, modular filter builder, simplified flow

---

## Step 0: Filter Builder

**Purpose:** Allow users to define flexible performance criteria using modular AND/OR logic across all available metrics

**Layout:** Full-width desktop view (800px frame)

**Key Elements:**

1. **Page Header**
   - Title: "Define Performance Criteria" (28px, bold, #1a1a1a)
   - Subtitle: "Create filters to identify assets that need attention" (14px, #666666)

2. **Filter Builder Section**
   - **Container:** White background (#ffffff), 8px border radius, 1px border (#e0e0e0), padding: 24px

   **Default Filter Row (pre-populated):**
   - **Metric Dropdown:** "Efficiency" (selected), width: 180px
     - Options: Imp, Opp, Efficiency, Click, Conv, CTR, CVR, CPC, CPA, Revenue, Spend, ROAS
   - **Operator Dropdown:** "<" (selected), width: 80px
     - Options: <, >, ≤, ≥, =, ≠
   - **Value Input:** Number field, value: 60, width: 120px, 40px height
   - **Logic Toggle:** "AND" (default), width: 80px, toggle button style
     - Options: AND | OR
   - **Remove Button:** X icon (16px, #5f6368, hover: #c5221f)

   **Add Filter Button:**
   - **Styling:** Secondary button (white background, 1px border #dadce0, Google blue text #1a73e8)
   - **Label:** "+ Add Filter" (14px, medium weight)
   - **Icon:** Plus icon (16px, left of text)
   - **Width:** 150px, 40px height, 4px border radius
   - **Position:** Below last filter row, left-aligned

3. **Filter Preview Box**
   - **Container:** Light gray background (#f9fafb), 8px border radius, padding: 16px
   - **Label:** "Applied Filters:" (12px, #5f6368, caps)
   - **Text:** Dynamic preview of filter logic (14px, #202124)
     - Example: "Efficiency < 60% AND Clicks > 100"
   - **Empty State:** "No filters applied - showing all assets" (14px, #9aa0a6, italic)

4. **Info Box**
   - **Container:** Light blue background (#e8f0fe), 8px border radius, 1px border (#1a73e8)
   - **Icon:** Info icon (16px, Google blue #1a73e8, left-aligned)
   - **Text:** "Tip: Start simple with 1-2 filters. You can always refine later." (14px, #202124)
   - **Width:** Full width (752px), padding: 16px

5. **Generate Report Button**
   - **Styling:** Google blue (#1a73e8), 180x40px, 4px border radius
   - **Label:** "Generate Report" (14px, white, bold)
   - **Position:** Right-aligned, 20px from bottom

**Interaction Notes:**
- Metric dropdown adapts value input (percentage, count, currency) based on selection
- Operators adapt to metric type (e.g., currency shows "$" prefix)
- AND/OR toggle applies to the relationship between current row and next row
- Last filter row has no AND/OR toggle (no row below it)
- Clicking "+ Add Filter" adds new blank row below
- Filter preview updates in real-time as user modifies filters
- "Generate Report" validates filters and navigates to Step 1

**Frame0 Reference:** Page 1 - "Step 0: Filter Builder"

---

## Step 1: Performance Report (Category View)

**Purpose:** Display aggregated performance metrics by category with rich metrics support and sorting

**Layout:** Full-width desktop view (800px frame) with horizontal scroll

**Key Elements:**

1. **Page Header**
   - Title: "Asset Performance Report" (28px, bold, #1a1a1a)
   - Subtitle: "Showing 142 assets matching your filters" (14px, #666666)
   - **Edit Filters Link:** "Edit Filters" (14px, Google blue #1a73e8, right-aligned, cursor pointer)

2. **View Tabs (TabGroup Component)**
   - **Tab Bar:** White background, 1px bottom border (#e0e0e0)
   - **Tabs:**
     - "Category View" - Active state: Google blue (#1a73e8) underline, bold text
     - "Asset View" - Inactive state: Gray text (#5f6368)
   - **Typography:** 16px, medium weight
   - **Tab Height:** 48px
   - **Active Indicator:** 3px bottom border, Google blue (#1a73e8)
   - **Hover State:** Light gray background (#f9fafb)

3. **Category View Table (Read-Only, Sortable)**
   - **Container:** White background (#ffffff), 8px border radius, 1px border (#e0e0e0)
   - **Scrollable:** Horizontal scroll for rich metrics columns
   - **Header Row:** Light gray background (#f5f5f5), 50px height, sticky on scroll

   **Always Visible Columns (left, fixed):**
   - Category (250px width, left-aligned)
     - **Sort Icon:** Up/down arrows (12px, #5f6368, right of label)
   - # Assets (80px width, right-aligned, sortable)
   - Imp (100px width, right-aligned, sortable, abbreviated "Impressions")
   - Opp (100px width, right-aligned, sortable, abbreviated "Opportunities")
   - Efficiency (100px width, badge display, sortable)

   **Rich Metrics Columns (scrollable, right side):**
   - Click (90px width, right-aligned, sortable)
   - Conv (90px width, right-aligned, sortable, abbreviated "Conversions")
   - CTR (80px width, right-aligned, sortable, "%")
   - CVR (80px width, right-aligned, sortable, "%")
   - CPC (90px width, right-aligned, sortable, "$")
   - CPA (90px width, right-aligned, sortable, "$")
   - Revenue (110px width, right-aligned, sortable, "$")
   - Spend (100px width, right-aligned, sortable, "$")
   - ROAS (90px width, right-aligned, sortable)

   **Column Headers:**
   - **Typography:** 12px, medium weight, #5f6368, caps
   - **Tooltip:** Hover shows full metric name (e.g., "CTR" → "Click-Through Rate")
   - **Sort Indicator:** Arrow icon changes direction on click (asc/desc)

   **Data Rows:**
   - **Row Height:** 64px with 1px divider (#f0f0f0)
   - **Hover State:** Subtle gray background (#f9fafb), cursor pointer
   - **Click Action:** Navigates to Asset View filtered by that category
   - **Typography:**
     - Category Name: 14px, medium weight, #202124
     - Numbers: 14px, regular weight, #202124
     - Efficiency Badge: Same styling as Asset View

   **Adaptive Display:**
   - Columns with all null/zero values hidden automatically
   - "No rich metrics available" message if all assets lack rich data
   - Show indicator: "45/200 with full metrics" below category name

4. **Sample Data**
   - Row 1: "Discount" | 198 | 24,500 | 62,400 | 39.3% | 850 | 120 | 3.47% | 14.12% | $15.20 | $107.50 | $36,000 | $12,900 | 2.79
   - Row 2: "CTA" | 205 | 18,900 | 48,200 | 39.2% | 720 | 95 | 3.81% | 13.19% | $18.40 | $139.50 | $28,500 | $13,250 | 2.15
   - Row 3: "Availability" | 187 | 15,600 | 41,800 | 37.3% | -- | -- | -- | -- | -- | -- | -- | -- | --

5. **Footer Info**
   - **Text:** "Click any category to view individual assets" (14px, #5f6368, centered)

**Expandable Category Drill-Down:**

5. **Expand Icon**
   - **Icon:** Triangle/chevron (▶) left of category name (14px, #5f6368)
   - **Collapsed State:** Points right (▶)
   - **Expanded State:** Points down (▼)
   - **Hover:** Cursor pointer, icon color changes to Google blue (#1a73e8)

6. **Expanded View (when category expanded)**
   - **Container:** Light gray background (#f9fafb), 8px border radius, nested within table
   - **Indentation:** 20px left indent from category row
   - **Nested Table:**
     - Shows individual assets within that category
     - Columns: Asset Text | Imp | Opp | Efficiency | Click | Conv | CTR | CVR | CPC | CPA | Revenue | Spend | ROAS
     - Same styling as main table (smaller font: 13px)
     - Row height: 40px
   - **Footer:** "...X more assets in this category" (11px, #9aa0a6) if list truncated
   - **Collapse:** Click category row or chevron icon to collapse

**Interaction Notes:**
- Table loads with default sort (by # Assets descending)
- Click column header to sort (toggles asc/desc)
- Horizontal scroll enabled when rich metrics present
- Click **expand icon (▶)** to show individual assets within category
- Expanded view shows first 5-10 assets with metrics, scrollable or paginated
- Multiple categories can be expanded simultaneously
- Clicking expanded category row (or ▼ icon) collapses it
- Clicking asset row within expanded view can navigate to Asset View filtered by that asset
- "Edit Filters" link returns to Step 0 with current filters pre-populated

**Frame0 Reference:** Page 2 - "Step 1: Category View + Rich Metrics (with Expandable Drill-Down)"

---

## Step 1: Performance Report (Asset View)

**Purpose:** Display individual asset performance with multi-select, rich metrics support, and sorting

**Layout:** Full-width desktop view (800px frame) with horizontal scroll

**Key Elements:**

1. **Page Header** (same as Category View)

2. **View Tabs** (same as Category View, but "Asset View" is active)

3. **Filter Chips** (if category filter applied from Category View)
   - **Container:** Light gray background (#f5f5f5), 8px border radius, padding: 12px
   - **Chip:** "Category: Discount" with X icon to remove
   - **Styling:** 32px height, Google blue background (#e8f0fe), blue text (#1a73e8), 16px border radius
   - **Clear All Link:** "Clear all filters" (14px, Google blue, right-aligned)

4. **Asset View Table (Multi-Select, Sortable)**
   - **Container:** White background (#ffffff), 8px border radius, 1px border (#e0e0e0)
   - **Scrollable:** Horizontal scroll for rich metrics columns
   - **Header Row:** Light gray background (#f5f5f5), 50px height, sticky on scroll

   **Always Visible Columns (left, fixed):**
   - Checkbox (60px left, 20x20px, 3px border radius, Google blue when checked #1a73e8)
     - **Header Checkbox:** Select/deselect all visible rows
   - Category (150px width, left-aligned, sortable)
   - Asset Text (280px width, left-aligned, truncated with "..." if too long)
   - Imp (90px width, right-aligned, sortable)
   - Opp (90px width, right-aligned, sortable)
   - Efficiency (90px width, badge display, sortable)

   **Rich Metrics Columns (scrollable, right side):**
   - Same columns as Category View but showing individual asset values
   - All columns sortable with arrow indicators

   **Data Rows:**
   - **Row Height:** 64px with 1px divider (#f0f0f0)
   - **Hover State:** Subtle gray background (#f9fafb)
   - **Selected State:** Light blue background (#e8f0fe), Google blue left border (3px)
   - **Typography:**
     - Asset Text: 14px, regular weight, #202124
     - Numbers: 14px, regular weight, #202124
   - **Efficiency Badge:**
     - Low Performers: Background #fce8e6 (light red), text #c5221f (red)
     - High Performers: Background #e6f4ea (light green), text #34a853 (green)
     - Border radius: 12px, padding: 4px 12px, 13px font, medium weight

   **Adaptive Display:**
   - Rich metrics columns hidden if all values null
   - "N/A" or "--" shown in cells when `hasRichMetrics: false` for that asset
   - Visual indicator (icon) in row if asset has rich metrics

5. **Sample Data**
   - Row 1: ☑ | Discount | "Book Oceanfront Suite - Save 30%" | 1,250 | 3,125 | 40.0% | 30 | 5 | 2.4% | 16.67% | $15.50 | $93.00 | $1,250 | $465 | 2.69
   - Row 2: ☐ | Amenities | "Downtown Hotel - Free Parking" | 890 | 1,780 | 50.0% | -- | -- | -- | -- | -- | -- | -- | -- | --
   - Row 3: ☑ | Availability | "Last 2 Rooms - Book Tonight" | 2,100 | 2,450 | 85.7% | 84 | 12 | 4.0% | 14.29% | $18.75 | $131.25 | $3,600 | $1,575 | 2.29

6. **Bulk Actions Bar** (appears when selections made, sticky at bottom)
   - **Container:** White background, 1px top border (#e0e0e0), 64px height, padding: 12px 24px
   - **Selection Count:** "3 assets selected" (14px, #5f6368, left-aligned)
   - **Clear Selection Link:** "Clear" (14px, Google blue, cursor pointer)
   - **Next Button:** Google blue (#1a73e8), 120x40px, 4px border radius, "Next" label (14px, white, bold)
   - **Disabled State:** Button grayed out (#e0e0e0) when no selections

**Interaction Notes:**
- Table loads with default sort (by Efficiency ascending)
- Click column header to sort (toggles asc/desc)
- Shift+click for multi-row selection
- Checkbox click selects individual row
- Header checkbox selects/deselects all visible rows
- Bulk actions bar slides up from bottom when selections made
- "Next" navigates to Step 2 with selected asset IDs

**Frame0 Reference:** Page 3 - "Step 1: Asset View + Rich Metrics"

---

## Step 2: Bulk Replacement Panel

**Purpose:** Show AI suggestions for all selected assets in scannable, compact table format with 4 action paths

**Layout:** Full-width view (800px frame), scrollable content area

**Key Elements:**

1. **Page Header**
   - Title: "Replacement Suggestions" (28px, bold, #1a1a1a)
   - Subtitle: "5 assets selected | 5 suggestions ready" (14px, #666666)
   - **Back Button:** "← Back to Report" (14px, Google blue, left-aligned, cursor pointer)

2. **Bulk Actions Bar** (sticky at top, below header)
   - **Container:** Light blue background (#e8f0fe), 60px height, 1px border (#1a73e8), padding: 12px 24px
   - **Apply All Button:** Google blue (#1a73e8), 140x40px, 4px border radius, "Apply All" label (14px, white, bold)
   - **Create All Experiments Button:** Secondary button (white background, blue border, blue text), 180x40px, "Create All Experiments" label
   - **Info Text:** "Apply all suggestions or use action buttons for individual control" (13px, #5f6368)

3. **Replacement Table** (compact rows, not cards)
   - **Container:** White background, 8px border radius, 1px border (#e0e0e0)
   - **Table Header:** Light gray background (#f5f5f5), 50px height, sticky on scroll
     - **Columns:**
       - # (40px width) - Asset number
       - Original (240px width) - Original text
       - Suggestion (240px width) - AI suggested text
       - Key Metrics (120px width, right-aligned) - CTR / ROAS display
       - Actions (280px width, right-aligned) - 4 action buttons

   **Table Row** (repeated for each asset):
   - **Row Height:** 80px
   - **Divider:** 1px light gray (#f0f0f0) between rows
   - **Hover State:** Light gray background (#f9fafb)

   **Column 1: # (Asset Number)**
   - **Text:** "#1", "#2", "#3" (14px, #5f6368)
   - **Category Badge:** Small pill below number
     - "Discount" (9px, caps, #1a73e8, background #e8f0fe, padding: 2px 6px, border-radius: 8px)

   **Column 2: Original**
   - **Label:** "ORIGINAL" (9px, caps, #9aa0a6, above text)
   - **Text:** Original headline (13px, #5f6368, max 2 lines, ellipsis)
   - **Metrics:** (if hasRichMetrics) "CTR 2.4% | ROAS 2.69" (10px, #9aa0a6)

   **Column 3: Suggestion**
   - **Label:** "AI SUGGESTION" (9px, caps, #1a73e8, above text)
   - **Text:** Suggested headline (13px, bold, #202124, max 2 lines)
   - **Insight:** (if hasRichMetrics) "💡 Adds urgency" (10px, #5f6368, italic)

   **Column 4: Key Metrics**
   - **Efficiency Badge:** Same styling as tables (background #fce8e6, text #c5221f)
   - **Rich Metrics:** (if hasRichMetrics)
     - "CTR 2.4%" (11px, #202124)
     - "ROAS 2.69" (11px, #202124)
   - **Vertical Stack:** Efficiency on top, metrics below

   **Column 5: Actions (4 Paths)**
   - **Button Layout:** 2x2 grid, compact spacing (6px gap)
   - **Button Size:** 130x28px each, 3px border radius

   **4 Action Buttons:**

   **Path A: Accept Suggestion**
   - **Button:** "Apply" (primary style, Google blue #1a73e8, white text)
   - **Icon:** Checkmark (left of text, 12px)
   - **Hover:** Darker blue (#1557b0)

   **Path B: Create Experiment**
   - **Button:** "Experiment" (secondary style, white background, blue border, blue text)
   - **Icon:** Beaker/flask (left of text, 12px)
   - **Hover:** Light blue background (#f8f9fa)

   **Path C: Generate Alternatives**
   - **Button:** "Alternatives" (secondary style, white background, gray border #dadce0, gray text #5f6368)
   - **Icon:** Multiple lines icon (left of text, 12px)
   - **Action:** Opens inline expansion showing 5 alternative suggestions

   **Path D: Brainstorm Custom**
   - **Button:** "Brainstorm" (secondary style, white background, gray border, gray text)
   - **Icon:** Sparkle ✨ (left of text, 12px)
   - **Action:** Opens conversational chat modal

4. **Action Buttons - Detailed Specs**

   **Top Row (Primary Actions):**
   - **Left:** "Apply" button (Path A)
   - **Right:** "Experiment" button (Path B)

   **Bottom Row (Exploratory Actions):**
   - **Left:** "Alternatives" button (Path C)
   - **Right:** "Brainstorm" button (Path D)

   **Button States:**
   - **Default:** As described above
   - **Hover:** Background color change + subtle shadow
   - **Active:** Border thickens to 2px
   - **Disabled:** Grayed out (#e0e0e0), cursor not-allowed

5. **Expanded Alternatives View** (Path C - inline)
   - **Container:** Nested within row, light gray background (#f9fafb), padding: 16px
   - **Layout:** Vertical list of 5 alternatives
   - **Each Alternative:**
     - Text (13px, #202124, left-aligned)
     - "Apply" button (small, 80x24px, right-aligned)
     - "Experiment" button (small, 100x24px, right-aligned)
   - **Collapse:** Click "Alternatives" button again or "Close" link

6. **Loading States**
   - **Generating:** Skeleton rows with pulsing animation
   - **Per Row:** Spinner icon (16px) in Suggestion column until ready
   - **Text:** "Generating..." (11px, #9aa0a6)

7. **Empty State** (if no suggestions generated)
   - **Icon:** Warning icon (32px, #ea8600, centered)
   - **Message:** "Unable to generate suggestions. Please try again." (14px, #202124, centered)
   - **Retry Button:** Secondary button, "Retry All" label (centered)

**Interaction Notes:**
- Auto-generates suggestions on mount (POST /api/suggestions for each selected asset)
- **"Apply All"** triggers bulk application of all suggestions (Path A for all)
- **"Create All Experiments"** triggers bulk experiment creation (Path B for all)
- Individual action buttons work per-row
- "Alternatives" (Path C) expands inline, collapses others
- "Brainstorm" (Path D) opens modal overlay
- Rows show loading state until suggestion ready
- Table is scrollable if many assets selected (virtualization recommended for 50+ assets)
- Back button returns to Step 1 Asset View with selections preserved

**Frame0 Reference:** Page 4 - "Step 2: Bulk Replacement Panel (Compact Table)"

---

### **4 Action Paths Summary**

| Path | Button Label | Icon | Color | Action | Use Case |
|------|-------------|------|-------|--------|----------|
| **A** | Apply | ✓ | Blue (primary) | Accept AI suggestion, replace asset | Quick optimization, trust AI |
| **B** | Experiment | 🧪 | Blue outline | Create A/B test with suggestion | Validate before committing |
| **C** | Alternatives | ≡ | Gray outline | Generate 5 more options | Want more choices |
| **D** | Brainstorm | ✨ | Gray outline | Open conversational chat | Need custom solution |

---

## Step 3: Confirmation Modal

**Purpose:** Confirm successful headline application or test creation (single or bulk)

**Layout:** Centered modal (340x260px) over dimmed background

**Key Elements:**

1. **Modal Overlay**
   - Background: Semi-transparent black (rgba(0,0,0,0.5))
   - Covers entire viewport

2. **Success Modal**
   - **Size:** 340x260px, centered
   - **Background:** White (#ffffff), 12px border radius
   - **Shadow:** 0 4px 12px rgba(0,0,0,0.15)

3. **Success Icon**
   - Large green checkmark circle (56px, #34a853)
   - Centered horizontally, 30px from top

4. **Success Message**
   - Title: "Success!" (24px, bold, #202124, centered)
   - Message: Dynamic based on action:
     - Single Apply: "Your headline has been applied successfully"
     - Bulk Apply: "5 headlines have been applied successfully"
     - Single Test: "Test created for headline"
     - Bulk Test: "5 tests have been created"
   - **Typography:** 14px, #5f6368, centered, 300px width

5. **Action Summary** (for bulk actions)
   - **Container:** Light gray background (#f9fafb), 8px border radius, padding: 12px
   - **Text:** "• 5 headlines applied\n• 0 errors" (13px, #202124, left-aligned)

6. **Continue Button**
   - **Styling:** Google blue (#1a73e8), 240x40px, 4px border radius
   - **Label:** "Done" (14px, white, bold)
   - **Position:** Centered, 20px from bottom

**Interaction Notes:**
- Modal displays immediately after Apply/Create Test action
- For bulk actions, shows count and summary
- "Done" button closes modal and returns to Step 2 (or Step 1 if all complete)
- Modal can be dismissed by clicking overlay (same behavior as Done button)
- Auto-dismisses after 3 seconds for single actions (optional)

**Frame0 Reference:** Page 5 - "Step 3: Confirmation Modal (Bulk)"

---

## Path D: Brainstorm Chat Modal

**Purpose:** Conversational interface for custom headline generation (unchanged from original)

**Layout:** Centered modal overlay (600x480px) over dimmed background

*(No changes to this screen - remains as originally specified)*

**Frame0 Reference:** Page 6 - "Path D: Brainstorm Chat Modal"

---

# Step 0: Category Definition (NEW)

**Version:** 4.0
**Updated:** 2025-11-05
**Changes:** Complete redesign - removed filter builder, added 3-path category selection (AI, Default, Custom)

---

## Purpose

Allow users to define how their assets should be categorized using one of three approaches:
1. **AI-Powered** - Let LLM automatically categorize based on content analysis
2. **Default Categories** - Use proven 10-category system
3. **Custom Categories** - Manually define business-specific categories

This replaces the previous "Filter Builder" approach. Filtering now happens in-table at Step 1.

---

## Layout

**Frame Size:** 800px width, desktop view
**Scroll:** Vertical scroll if needed (unlikely with default state)

---

## Key Elements

### 1. Page Header

**Title:** "Define Your Categories" (28px, bold, #1a1a1a)
**Subtitle:** "Organize your assets into meaningful groups for better insights" (14px, #666666)
**Position:** Top of page, 24px padding from top

---

### 2. Section Layout

Three distinct choice cards stacked vertically with 16px spacing between them.

---

### 3. Option A: AI Categories (Recommended)

**Container:**
- White background (#ffffff), 8px border radius
- 2px border (#1a73e8) - Google blue to indicate "recommended"
- Padding: 24px
- Full width (752px)
- Subtle shadow: 0 2px 8px rgba(0,0,0,0.08)

**Badge (Top Right):**
- Label: "RECOMMENDED" (10px, caps, bold, #1a73e8)
- Background: #e8f0fe (light blue)
- Padding: 4px 12px, 12px border radius
- Position: Absolute, top-right corner of card

**Icon:**
- Sparkle emoji: ✨ (24px)
- Position: Left of title, vertically centered

**Title:** "Let AI Decide" (20px, bold, #202124)
**Description:**
"Our AI will analyze your assets and automatically create relevant categories based on content patterns and themes." (14px, #5f6368, line-height: 1.5)

**Benefits List (optional):**
- "• Fastest option - no manual work required"
- "• Smart pattern recognition"
- "• Can be edited later"
- Typography: 13px, #5f6368, 8px spacing between items

**Action Button:**
- Label: "Use AI Categories" (14px, white, bold)
- Background: Google blue (#1a73e8)
- Size: 180px width, 40px height
- Border radius: 4px
- Position: Bottom of card, left-aligned
- Hover: Darker blue (#1557b0)

**Loading State (when clicked):**
- Button disabled with spinner icon
- Label changes to "Analyzing assets..."
- Progress indicator: "Analyzing 1,250 assets..." (13px, #5f6368) appears below button

---

### 4. Option B: Default Categories

**Container:**
- White background (#ffffff), 8px border radius
- 1px border (#e0e0e0) - standard gray border
- Padding: 24px
- Full width (752px)

**Icon:**
- Clipboard emoji: 📋 (24px)
- Position: Left of title, vertically centered

**Title:** "Use Default Categories" (20px, bold, #202124)
**Description:**
"Start with our proven 10-category system used by successful ad optimizers." (14px, #5f6368, line-height: 1.5)

**Category Preview:**
- **Container:** Light gray background (#f9fafb), 8px border radius, padding: 12px, margin-top: 12px
- **Layout:** Inline tags, wrap to multiple rows
- **Category Tags:** (repeated for each)
  - Background: #e8f0fe (light blue)
  - Text: #1a73e8 (Google blue), 13px, medium weight
  - Padding: 6px 12px, 16px border radius
  - Margin: 4px between tags
  - Examples: "Discount" "CTA" "Availability" "Amenities" "Location" "Value Prop" "Urgency" "Social Proof" "Feature" "Brand"

**Action Button:**
- Label: "Use Default Categories" (14px, white, bold)
- Background: #34a853 (Google green)
- Size: 200px width, 40px height
- Border radius: 4px
- Position: Bottom of card, left-aligned
- Hover: Darker green (#2d8e47)

---

### 5. Option C: Custom Categories

**Container:**
- White background (#ffffff), 8px border radius
- 1px border (#e0e0e0) - standard gray border
- Padding: 24px
- Full width (752px)

**Icon:**
- Pencil emoji: ✏️ (24px)
- Position: Left of title, vertically centered

**Title:** "Define Custom Categories" (20px, bold, #202124)
**Description:**
"Create your own categories tailored to your specific business needs." (14px, #5f6368, line-height: 1.5)

**Input Section:**
- **Container:** Margin-top: 16px

**Category Input Rows (Default: 3 rows pre-rendered):**
- **Row Layout:** Horizontal flexbox
- **Label:** "Category 1:", "Category 2:", etc. (13px, #5f6368, 80px width, right-aligned)
- **Input Field:**
  - Text input, 320px width, 40px height
  - Border: 1px solid #dadce0
  - Border radius: 4px
  - Padding: 8px 12px
  - Placeholder: "e.g., Seasonal Offers" (13px, #9aa0a6, italic)
  - Focus state: Blue border (#1a73e8)
- **Remove Button:**
  - Icon: ✕ (14px, #5f6368)
  - Size: 24x24px, circular
  - Background: transparent
  - Hover: Light gray background (#f9fafb), red icon (#c5221f)
  - Position: 8px right of input field
  - Disabled if only 1 category remains (grayed out, cursor not-allowed)

**Spacing:** 12px vertical spacing between rows

**Add Category Button:**
- Label: "+ Add Category" (14px, #1a73e8, medium weight)
- Background: Transparent
- Border: 1px dashed #dadce0
- Size: 420px width, 40px height
- Border radius: 4px
- Position: Below last input row, left-aligned (with 80px left margin to align with inputs)
- Hover: Light blue background (#f8f9fa), solid border
- Icon: Plus icon (16px, left of text)
- Max categories: 15 (button disabled when limit reached)

**Character Limit Info:**
- Text: "Maximum 15 categories, 50 characters each" (11px, #9aa0a6)
- Position: Below Add Category button, left-aligned

**Validation Messages:**
- Inline error below input if:
  - Empty category name when trying to submit
  - Duplicate category name
  - Special characters not allowed
- Error text: 11px, #c5221f (red)
- Error icon: ⚠️ (12px, left of text)

**Action Button:**
- Label: "Generate Report" (14px, white, bold)
- Background: Google blue (#1a73e8)
- Size: 180px width, 40px height
- Border radius: 4px
- Position: Bottom of card, left-aligned (with 80px left margin)
- Hover: Darker blue (#1557b0)
- Disabled state:
  - Background: #e0e0e0 (gray)
  - Cursor: not-allowed
  - Condition: No categories defined OR validation errors exist

---

### 6. Info Box (Below all options)

**Container:**
- Light blue background (#e8f0fe), 8px border radius
- 1px border (#1a73e8)
- Padding: 16px
- Full width (752px)
- Margin-top: 24px

**Icon:**
- Info icon (ℹ️) (16px, #1a73e8, left-aligned, vertically centered)

**Text:**
"Don't worry - you can always edit, add, or remove categories later in the Category Management settings." (14px, #202124, line-height: 1.5)

---

## Interaction Behavior

### Option A: AI Categories

**User clicks "Use AI Categories":**
1. Button enters loading state (spinner + "Analyzing assets...")
2. POST `/api/categorize-ai` with payload: `{ assetIds: [...all] }`
3. Loading message updates: "Analyzing 1,250 assets..." (with actual count)
4. LLM response expected within 3-5 seconds
5. On success: Navigate to Step 1 with `categorySource: "ai"` param
6. On error: Show error message below button
   - "Unable to analyze assets. Please try again or choose another option."
   - Button returns to default state
   - Retry button appears

### Option B: Default Categories

**User clicks "Use Default Categories":**
1. No API call required (instant)
2. Navigate to Step 1 with `categorySource: "default"` param
3. Assets automatically tagged with default categories (client-side or pre-tagged)

### Option C: Custom Categories

**User enters category names:**
1. Real-time validation per field:
   - Check for duplicates (case-insensitive)
   - Check for empty strings
   - Check for invalid characters (allow alphanumeric + spaces + hyphens)
   - Check character limit (50 chars max per category)
2. "Generate Report" button enabled only when:
   - At least 1 category defined
   - No validation errors
   - All defined categories have non-empty names

**User clicks "Generate Report":**
1. Button enters loading state (spinner + "Categorizing assets...")
2. POST `/api/categorize-custom` with payload:
   ```json
   {
     "categories": ["Category 1", "Category 2", ...],
     "assetIds": [...all]
   }
   ```
3. LLM categorizes assets based on user-defined categories
4. On success: Navigate to Step 1 with `categorySource: "custom"` param
5. On error: Show error message (same pattern as Option A)

### Add/Remove Category Rows

**User clicks "+ Add Category":**
- New input row appears below existing rows
- Focus automatically moves to new input field
- Max 15 categories (button disabled at limit)

**User clicks ✕ (Remove) button:**
- Confirmation not required (can re-add easily)
- Row removed immediately
- Remaining rows re-numbered (Category 1, Category 2, etc.)
- Cannot remove last remaining category (button disabled)

---

## Edge Cases & Error Handling

### No Assets Available
- If user has 0 assets in account, show empty state:
  - Icon: Warning icon (⚠️) (32px, #ea8600)
  - Message: "No assets found in your account. Please add assets before categorizing."
  - No action buttons shown

### API Timeout (AI or Custom)
- Show error message: "Request timed out. Please try again."
- Button returns to default state
- Retry button appears

### LLM Categorization Fails
- Show error message: "Unable to categorize assets. Please try another method."
- Suggest fallback: Link to "Use Default Categories" option

### Validation Errors (Custom)
- Inline errors shown below invalid fields
- "Generate Report" button disabled
- Clear, actionable error messages (e.g., "Category names must be unique")

### All Categories Empty (Custom)
- Error message below input section: "Please define at least one category"
- "Generate Report" button disabled

---

## Accessibility

- **Keyboard Navigation:**
  - Tab through all interactive elements in logical order
  - Enter/Space activates buttons
  - Arrow keys navigate between input fields

- **Screen Reader Support:**
  - ARIA labels on all buttons and inputs
  - Error messages announced when validation fails
  - Loading states announced ("Analyzing assets, please wait")

- **Focus Indicators:**
  - Clear blue outline on focused elements (#1a73e8, 2px)
  - Visible on all interactive elements

- **Color Contrast:**
  - All text meets WCAG AA standards (4.5:1 minimum)
  - Error states use high contrast red (#c5221f)

---

## Responsive Behavior

**Desktop (800px+):** Full layout as described
**Tablet (600-799px):**
- Cards maintain full width
- Category preview tags wrap to multiple rows
- Input fields reduce to 280px width

**Mobile (<600px):**
- Not primary use case for MVP
- If implemented: Stack all elements vertically, reduce padding

---

## Success Metrics

- **Primary:** >70% of users choose Option A (AI Categories)
- **Secondary:** Average time on page <30 seconds
- **Error Rate:** <5% of categorization requests fail

---

## Design Reference

**Wireframe:** TBD (to be created in Frame0)
**Related Screens:**
- Step 1: Performance Report (receives categorized data)
- Category Management Settings (allows editing categories later)

---

## Technical Implementation Notes

### State Management
- Track selected option (A, B, or C)
- Store custom category input values in form state
- Disable other options once one is clicked (prevent confusion)

### API Contracts

**POST /api/categorize-ai**
```json
Request: { "assetIds": [1, 2, 3, ...] }
Response: {
  "categories": ["Discount", "CTA", ...],
  "assignments": { "1": "Discount", "2": "CTA", ... }
}
```

**POST /api/categorize-custom**
```json
Request: {
  "categories": ["My Cat 1", "My Cat 2"],
  "assetIds": [1, 2, 3, ...]
}
Response: {
  "assignments": { "1": "My Cat 1", "2": "My Cat 2", ... }
}
```

### Performance
- Debounce custom input validation (300ms)
- Show skeleton loaders during API calls
- Cache categorization results to avoid re-computation

---

**Document Status:** ✅ Ready for Frame Design & Development

**Next Steps:**
1. Create Frame0 wireframe based on this spec
2. Update user flows document to reflect new Step 0
3. Update Epic 3.5 stories to include AI categorization feature
4. Update Step 1 screen specs to remove pre-filtering logic

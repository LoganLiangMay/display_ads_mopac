# Modified/New Screens and Views

**Screen 1: Balance Sheet (CLEANED UP - replaces Steps 2-3)**
- Full-width table showing all 2,000 assets
- **Asset Text column locked/frozen** (always visible)
- Horizontal scroll for all other columns
- Column headers: All FR2 columns
- Filter bar above table (filter by any column)
- Sort indicators on column headers (asc/desc toggle)
- Multi-select checkboxes on left
- Selected count indicator
- Action buttons (enabled when assets selected):
  - "Replace Losers" (if low performers selected)
  - "Generate Variants" (if high performers selected)

**Screen 2: Replacement Panel (NEW)**
- Left side: Selected underperforming assets (read-only, for context)
- Right side: Replacement suggestions
  - Each selected asset shows:
    - Original text
    - **Default suggestion** with metrics
    - **Dropdown** to select from 10 alternatives (show metrics from other ad groups)
- Actions: "Apply to ads" | "Create A/B variants"

**Screen 3: Variant Generation Panel (NEW)**
- Left side: Selected high-performing assets
- Right side: LLM-generated variants
  - Show multiple variants per asset
  - User selects which variants to use
- Actions: "Apply to ads" | "Create A/B variants"

**Screen 4: Confirmation Modal (SIMPLIFIED)**
- Summary of changes
- Confirm button
- Success message

---

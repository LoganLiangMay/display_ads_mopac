# UI Enhancement Goals

## Integration with Existing UI

**Removed Components:**
- Categorization wizard flow
- Tabbed report component (Category A/B/C views)
- 4-path replacement panel (A/B/C/D buttons)
- Brainstorm chat interface (Path D)
- Any "Generated UI" components separate from balance sheet

**Cleaned Up/Reused Components:**
- **Balance Sheet Table** (already built, needs cleanup and separation from Generated UI)
  - Uses shadcn/ui DataTable component
  - Sortable columns (all FR2 columns, asc/desc)
  - Filterable (text + metric filters)
  - Multi-select rows
  - Pagination/virtualization for 2,000+ rows
  - **Asset Text column locked/frozen** (horizontal scroll for other columns)

**New Components:**
- **Replacement Action Panel** (new)
  - For selected underperformers:
    - Default suggestion shown
    - Dropdown with 10 alternatives (show metrics in dropdown)
    - User can switch suggestions
  - For selected high-performers:
    - "Generate Variants" button
    - Display LLM-generated variants for selection

- **Approval Modal** (modified)
  - Two actions: "Apply to ads" | "Create A/B ad variants"
  - Show summary of changes before confirmation

**UI Consistency:**
- Maintain existing Tailwind CSS + shadcn/ui design system
- Reuse color palette, spacing, typography
- Keep existing header/navigation structure

---

## Modified/New Screens and Views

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

## UI Consistency Requirements

**UC1**: Balance sheet table shall use shadcn/ui DataTable component with existing theme.

**UC2**: **Asset Text column shall be frozen/locked** while all other columns scroll horizontally.

**UC3**: Filter controls shall match existing form input styling (shadcn/ui Input, Select components).

**UC4**: Dropdown for replacement suggestions shall use shadcn/ui DropdownMenu or Select component and display metrics.

**UC5**: Action buttons shall follow existing button styles (primary/secondary variants).

**UC6**: Loading states for LLM operations shall use existing Spinner/Skeleton components.

**UC7**: Modal confirmations shall use existing Dialog component.

**UC8**: All new components shall be responsive (desktop-first, mobile deferred post-launch - see `docs/future-additions.md` #12).

---

## New UX Patterns

### Metric-Driven Optimization

**Goal:** Empower users to choose their optimization strategy based on campaign goals.

**Implementation:**
- Modal appears after marking assets as "Under Performers"
- Title: "Finding Replacements"
- Subtitle: "What metric do you want us to optimize for?"
- Dropdown with 5 metric options:
  - Click Through Rate (CTR)
  - Conversion Rate (CVR)
  - Return on Ad Spend (ROAS)
  - Total Conversions
  - Total Revenue
- Default selection: CTR
- "Continue" button navigates to replacement panel
- Selected metric drives suggestion prioritization

**Rationale:** Different campaigns optimize for different goals. Giving users control over the optimization metric makes suggestions more relevant and actionable. User control > system assumptions.

---

### Transparency & Trust Signals

**Goal:** Build user confidence in AI-generated suggestions through data transparency.

**Implementation:**
- **"# Ads" column** in replacement suggestions table (right panel)
- Shows how many ads contributed to each suggestion's metrics
- Example display: "12", "8", "15"
- Tooltip: "This replacement aggregates data from X ads"
- Higher number = more reliable metrics

**Rationale:** Users need to trust suggestions. Showing data breadth (# of ads) provides confidence that metrics are reliable, not from a single ad. Transparency builds trust in the system.

---

### Painted Door: Date Range Filtering

**Goal:** Test user interest in date-based performance analysis.

**Implementation:**
- Date range picker in page header (top-right position)
- Preset options: Last 7 Days (default), Last 30 Days, Last 90 Days, Last Year
- **PAINTED DOOR**: Changing selection does NOT filter data (non-functional for MVP)
- Visual feedback only: dropdown interaction works, selection updates display
- Present on all main screens for consistency

**Rationale:** Unknown if users need date filtering. Painted door tests interest before building complex date segmentation. If users click/interact frequently → build real feature in future.

---

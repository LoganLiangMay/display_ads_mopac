# Epic 4: Clean Up Balance Sheet UI

**Epic Goal**: Clean up existing balance sheet table UI and separate from "Generated UI" components.

**Integration Requirements**:
- Uses shadcn/ui DataTable component
- Integrates with `/api/assets` endpoint
- Supports multi-select for actions
- Asset Text column locked/frozen

**Stories**:

## Story 4.1: Separate Balance Sheet from Generated UI
As a developer,
I want to separate the balance sheet table from Generated UI components,
so that the codebase is clean and maintainable.

**Acceptance Criteria**:
1. Identify and extract balance sheet table component
2. Remove any Generated UI-specific logic
3. Ensure balance sheet works independently
4. Frontend builds successfully

**Integration Verification**:
- IV1: Balance sheet component renders standalone
- IV2: No dependencies on Generated UI
- IV3: Existing functionality preserved

---

## Story 4.2: Implement Frozen Asset Text Column
As a user,
I want the Asset Text column to remain visible while scrolling other columns,
so that I always know which asset I'm reviewing.

**Acceptance Criteria**:
1. Implement frozen/locked column for Asset Text (leftmost)
2. Enable horizontal scroll for all other columns
3. Frozen column remains visible during scroll
4. Works with virtualization

**Integration Verification**:
- IV1: Asset Text column stays visible during horizontal scroll
- IV2: No UI glitches or overlap
- IV3: Performance remains acceptable

---

## Story 4.3: Update Table with New Schema Columns
As a user,
I want to see all FR2 columns in the balance sheet,
so that I can review all asset metrics and identifiers.

**Acceptance Criteria**:
1. Add all FR2 columns to table (including Pin Position, Campaign, Ad Group, Ad ID)
2. Remove Opportunities and Efficiency columns
3. Support sorting by any column (asc/desc toggle)
4. Support filtering by any column
5. Display 2,000 rows with pagination/virtualization (NFR7)

**Integration Verification**:
- IV1: Table renders successfully with all FR2 columns
- IV2: Sorting works on all columns (asc/desc)
- IV3: Filtering works on all columns

---

## Story 4.4: Implement Multi-Select for Actions
As a user,
I want to select multiple assets from the table,
so that I can perform batch operations.

**Acceptance Criteria**:
1. Add checkbox column to table
2. Support "select all" checkbox
3. Display selected count
4. Enable action buttons when assets selected

**Integration Verification**:
- IV1: Checkboxes toggle correctly
- IV2: Selected count updates
- IV3: Action buttons enable/disable based on selection

---

## Story 4.5: Build Date Range Picker (Painted Door - UI Only)
As a user,
I want to see a date range selector in the header,
so that I understand the tool has date filtering capabilities.

**Acceptance Criteria**:
1. Add date range picker to page header (top-right position)
2. Preset options: Last 7 Days (default), Last 30 Days, Last 90 Days, Last Year
3. **PAINTED DOOR**: Changing selection does NOT filter data (non-functional for MVP)
4. Visual feedback: Dropdown opens/closes, selection updates display
5. Use shadcn/ui Popover component for dropdown
6. Include in all main screens (Screen 1, 2A, 2B) for consistency

**Integration Verification**:
- IV1: Date picker renders in header on all screens
- IV2: Dropdown interaction works (open/close, selection)
- IV3: Selection updates the displayed value
- IV4: **NO data filtering occurs** (painted door validated)

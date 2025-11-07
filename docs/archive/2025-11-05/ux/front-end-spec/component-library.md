# Component Library

## Design System Approach

**Recommendation:** Use **shadcn/ui** or **Material-UI (MUI)** for rapid prototyping with Tailwind CSS for custom styling

**Rationale:**
- Provides pre-built accessible components (buttons, modals, inputs)
- Google Material Design inspiration aligns with UX goals
- Tailwind enables quick customization for Google-like aesthetics

## Core Components

### Button Component

**Purpose:** Primary and secondary actions throughout the application

**Variants:**
- **Primary:** Google blue background (#1a73e8), white text, 4px border radius
- **Secondary:** White background, light gray border (#dadce0), Google blue text (#1a73e8)
- **Ghost:** No background or border, gray text (#5f6368), hover state changes background to light gray

**States:**
- Default
- Hover (slightly darker blue for primary: #1557b0)
- Active/Pressed (even darker: #1246a8)
- Disabled (gray #e0e0e0, cursor not-allowed)
- Loading (spinner icon, text fades)

**Sizes:**
- Small: 80x32px, 13px font
- Medium: 110x36px, 14px font (default)
- Large: 140x40px, 14px font

**Usage Guidelines:**
- Primary button for main action per screen (e.g., "Next", "Apply")
- Secondary buttons for alternative actions (e.g., "Create Test", "Variants")
- Ghost buttons for tertiary actions (e.g., "Back", "Cancel")

---

### Checkbox Component

**Purpose:** Multi-select in data table

**Variants:**
- **Unchecked:** White background, 1px border (#dadce0), 3px border radius
- **Checked:** Google blue background (#1a73e8), white checkmark icon

**States:**
- Default (unchecked)
- Checked
- Hover (border darkens to #c0c0c0)
- Disabled (gray, cursor not-allowed)

**Size:** 20x20px

**Usage Guidelines:**
- Use in table rows for multi-select
- Include "select all" checkbox in table header for batch operations

---

### Badge Component

**Purpose:** Display efficiency metrics

**Variants:**
- **Error/Low:** Red background (#fce8e6), red text (#c5221f) — for efficiency < 60%
- **Warning/Medium:** Yellow background (#fef7e0), orange text (#f9ab00) — for efficiency 60-79%
- **Success/High:** Green background (#e6f4ea), green text (#34a853) — for efficiency ≥ 80%

**Size:** Auto-width based on text, 24px height, 12px border radius (pill shape), 4px horizontal padding

**Usage Guidelines:**
- Display percentage values (e.g., "27%", "42%")
- Right-align in table cells
- Color-code based on performance thresholds

---

### Modal Component

**Purpose:** Overlays for confirmation and brainstorm chat

**Variants:**
- **Standard Modal:** 300-600px width, centered, white background, 12px border radius
- **Full-Screen Chat Modal:** 600x480px, centered, for Path D brainstorm

**Elements:**
- Overlay (semi-transparent black background)
- Container (white, rounded corners, shadow)
- Header (title + close button)
- Content area (scrollable if needed)
- Footer (action buttons)

**States:**
- Entering (fade-in animation, 200ms)
- Exiting (fade-out animation, 150ms)

**Usage Guidelines:**
- Use for confirmation messages (success, errors)
- Use for multi-step conversational flows (Path D)
- Dismiss via close button, "Continue" button, or clicking overlay

---

### Chat Bubble Component

**Purpose:** Display conversation messages in brainstorm modal

**Variants:**
- **AI Message:** Light blue background (#e8f0fe), left-aligned, rounded corners except bottom-left
- **User Message:** Light gray background (#f1f3f4), right-aligned, rounded corners except bottom-right

**Size:** Auto-width (max 480px), auto-height based on content, 12px border radius

**States:**
- Default
- Streaming (text appears incrementally with cursor/typing indicator)

**Usage Guidelines:**
- Stack vertically with 15px spacing
- Auto-scroll to latest message
- Maintain conversation history within session

---

### Input Component

**Purpose:** Text input for chat and forms

**Variants:**
- **Chat Input:** Pill-shaped (25px border radius), white background, 1px border (#dadce0)
- **Standard Input:** 4px border radius, white background, 1px border (#dadce0)

**States:**
- Default (placeholder text #9aa0a6)
- Focused (border changes to Google blue #1a73e8, 2px width)
- Error (border changes to red #c5221f)
- Disabled (gray background #f5f5f5)

**Size:** Full-width within container, 40-50px height

**Usage Guidelines:**
- Use pill-shaped variant for chat interfaces
- Use standard variant for forms and filters
- Always include accessible labels or aria-labels

---

### Data Table Component

**Purpose:** Display sortable, selectable lists of headlines

**Modes:**
- **With Checkboxes:** Multi-select mode for Asset View
- **Without Checkboxes:** Read-only mode for Category View

**Elements:**
- Header row (light gray background #f5f5f5)
- Data rows (white background, hover state #f9fafb)
- Row dividers (1px border #f0f0f0)
- Checkboxes (multi-select, optional based on mode)
- Sort indicators (up/down arrows in headers)

**Column Types:**
- Text (left-aligned)
- Number (right-aligned)
- Badge (centered or right-aligned)
- Checkbox (left-aligned, optional)

**States:**
- Default
- Hover (row highlights)
- Selected (checkbox checked, optional highlight)
- Loading (skeleton rows or spinner)
- Clickable (cursor pointer for Category View rows)

**Usage Guidelines:**
- Use for displaying 10-1000 rows of data
- Support multi-select via checkboxes when in checkbox mode
- Support clickable rows when in read-only mode (e.g., Category View)
- Include sort functionality on key columns (efficiency, impressions)
- Mobile: Condense to card-based view (out of scope for MVP)

---

### TabGroup Component (Primary Tabs)

**Purpose:** Primary-level navigation between major data views (e.g., Low Performers vs High Performers)

**Elements:**
- Tab bar container (white background, 1px bottom border #e0e0e0)
- Individual tabs with labels and optional badge counts
- Active indicator (3px bottom border, Google blue #1a73e8)

**Visual Design:**
- **Typography:** 16px, medium weight
- **Tab Height:** 48px
- **Active State:**
  - Google blue (#1a73e8) bottom border (3px)
  - Bold text (#202124)
- **Inactive State:**
  - Gray text (#5f6368)
  - Regular weight
- **Hover State:** Light gray background (#f9fafb)
- **Badge:** Display count in parentheses (e.g., "Low Performers (65)")

**States:**
- Active (one tab always active)
- Inactive
- Hover

**Usage Guidelines:**
- Use for top-level navigation between distinct datasets
- Always show exactly 2-4 tabs (no dropdown for MVP)
- Include badge counts when relevant to show data volume
- Clicking tab switches entire content area below

---

### SubtabGroup Component (Secondary Tabs)

**Purpose:** Secondary-level navigation within a primary tab (e.g., Category View vs Asset View)

**Elements:**
- Tab bar container (light gray background #f5f5f5, 1px bottom border #e0e0e0)
- Individual tabs with labels
- Active tab background indicator

**Visual Design:**
- **Typography:** 14px, medium weight
- **Tab Height:** 40px
- **Active State:**
  - Google blue (#1a73e8) background
  - White text (#ffffff)
  - 4px border radius
- **Inactive State:**
  - Transparent background
  - Gray text (#5f6368)
- **Hover State:** Light gray background (#e8e8e8) for inactive tabs

**States:**
- Active (one tab always active)
- Inactive
- Hover

**Usage Guidelines:**
- Use for secondary navigation within a primary tab's context
- Nest below TabGroup component
- Show 2-3 tabs maximum for clarity
- Clicking subtab switches content below without affecting primary tab state
- Visual hierarchy: Subtabs should feel subordinate to primary tabs

---

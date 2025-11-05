# UX Design Deliverables

This folder contains all UX/UI design assets for the Marin Software Headline Optimization Module.

## 📁 Contents

### Wireframes (Frame0)
All wireframes created using Frame0 MCP tool, showing the complete user journey:

1. **Step 0: Configure Thresholds** ✨ LATEST - Nov 5, 2025
   - **First screen users see** before generating report
   - Explains efficiency formula: `(Impressions / Opportunities) × 100`
   - **Two sections:**
     - 🔴 Low Performers: Min Opportunities (1000) + Max Efficiency % (60)
     - 🟢 High Performers: Min Opportunities (1000) + Min Efficiency % (80)
   - "Generate Report" button triggers analysis
   - File reference: Frame0 Page "Step 0: Configure Thresholds (Updated)"

2. **Step 1: Asset Performance Report (Tabbed)** ✨ LATEST - Nov 5, 2025
   - **Two-level tab navigation:**
     - **Primary tabs:** Low Performers (65) | High Performers (23)
     - **Subtabs:** Category View | Asset View

   - **Category View subtab:**
     - Shows aggregate performance by category
     - Columns: Category | Impr. | Opp. | Efficiency
     - Read-only table (no checkboxes)
     - Click category to filter Asset View
     - File reference: Frame0 Page "Step 1: Category View Subtab (Updated)"

   - **Asset View subtab:**
     - Shows individual headlines for selection
     - Columns: Checkbox | Category | Asset Text | Impr. | Opp. | Efficiency
     - Multi-select with "1 headline selected" counter
     - "... 63 more rows ..." scroll indicator
     - "Next" button to proceed
     - File reference: Frame0 Page "Step 1: Asset View Subtab"

3. **Step 2: Replacement Panel (Single Item)**
   - Split layout: Content area (left) + AI Chat panel (right)
   - Shows original headline vs AI suggestion in card format
   - Action buttons: Apply, Create Test, Variants, Brainstorm
   - **AI Chat stays inline** (no separate modal for Path D)
   - File reference: Frame0 Page "Step 3: Replacement Panel"

4. **Step 2: Bulk Replacement View (15-20 Items)**
   - Table-based view for handling multiple headlines efficiently
   - Compact rows with Original, AI Suggestion, and Actions columns
   - Shows "... 12 more items ..." scroll indicator
   - AI Chat panel remains on right side
   - File reference: Frame0 Page "Step 3: Bulk Replacement View"

5. **Step 3: Confirmation Modal**
   - Success message overlay
   - Green checkmark icon
   - "Continue" button to return to workflow
   - File reference: Frame0 Page "Step 4: Confirmation Modal"

**DEPRECATED Wireframes:**
- **Step 2: Low Performers Table** - Old design without threshold configuration
- **Step 1: Asset Performance Report (Table)** - Old single-table design without tabs

### User Flow Diagrams (Mermaid)

1. **flow-complete-with-tabs.png** - ✨ LATEST - Nov 5, 2025
   - **Complete flow with tabbed navigation**
   - Shows Step 0: Configure Thresholds (4 inputs for both Low/High performers)
   - Shows Step 1: Tabbed report (Low/High Performers tabs + Category/Asset View subtabs)
   - All 4 steps: Configure → Report → Replace → Confirm
   - Path D (Brainstorm) flows through inline chat panel
   - All decision points and user actions mapped

2. **flow-path-a-apply-suggestion.png** - Path A: Direct application flow

3. **flow-path-c-variants.png** - Path C: Generate 5 variants flow

4. **information-architecture.png** - Overall system structure
   - Module hierarchy and component relationships

## 📄 Sharded Front-End Specification

The front-end specification has been split into individual files in `docs/ux/front-end-spec/`:

- `index.md` - Table of contents
- `uiux-front-end-specification.md` - Overview
- `introduction.md`
- `overall-ux-goals-principles.md`
- `information-architecture.md`
- `user-flows.md`
- `screen-specifications.md`
- `component-library.md`
- `layout-responsive-strategy.md`
- `branding-style-guide.md`
- `accessibility-requirements.md`
- `performance-considerations.md`
- `next-steps.md`
- `appendix-frame0-wireframes.md`

## 🎯 Key Design Decisions

### 1. Step 0: Threshold Configuration (Both Low & High Performers) - ✨ LATEST
- **Why:** Users need to understand efficiency metric and define their own criteria for BOTH low and high performers
- **Design:** Centered form with two sections:
  - 🔴 Low Performers: Min Opportunities + Max Efficiency %
  - 🟢 High Performers: Min Opportunities + Min Efficiency %
  - Info box explaining efficiency formula
- **UX:** Configuration happens BEFORE report generation, not during
- **Production note:** Will need tutorial/onboarding to explain efficiency metric

### 2. Two-Level Tab Navigation (Step 1) - ✨ LATEST
- **Why:** Users need BOTH aggregate insights AND individual selection, without being forced into a sequential flow
- **Design:**
  - **Primary tabs:** Toggle between Low Performers and High Performers
  - **Subtabs:** Toggle between Category View (aggregate) and Asset View (individual)
- **Benefit:** Users can start with either strategic overview or tactical action
- **Replaced:** Sequential flow that forced users to view aggregate before selecting individuals

### 3. Category View: Read-Only Analysis - ✨ LATEST
- **Why:** Category-level aggregate data is for analysis, not bulk replacement
- **Design:** Table showing Category | Impr. | Opp. | Efficiency (no checkboxes)
- **Interaction:** Click category to filter Asset View to that category
- **Rationale:** Prevents accidental bulk replacements that could hurt well-performing variants within a category

### 4. Asset View: Individual Selection - ✨ LATEST
- **Why:** Users need granular control over which specific headlines to replace
- **Design:** Same columns as Category View, but adds Checkbox + Asset Text columns
- **Features:**
  - Multi-select checkboxes
  - Performance badges (red for low efficiency)
  - "1 headline selected" counter
  - "Next" button only appears here (not in Category View)
- **Replaced:** Card-based design that didn't scale well

### 5. Inline AI Chat (Not Modal)
- **Why:** Cursor-like experience for performance marketers
- **Design:** Persistent right panel with resizable width (200-400px)
- **Behavior:** Always available, no separate modal for Path D

### 6. Bulk Table View for Replacements (15-20 Items)
- **Why:** Card-based approach doesn't scale well for multiple items
- **Design:** Compact table with 3 columns (Original, AI Suggestion, Actions)
- **UX:** Reduces scrolling, shows more items at once, "..." menu for additional actions

### 7. No Separate Brainstorm Modal
- **Old approach:** Clicking "Brainstorm" opened a modal overlay
- **New approach:** Brainstorm happens directly in the right-side AI chat panel
- **Rationale:** Keeps all AI interactions in one place, less context switching

## 🚀 Next Steps for Implementation

1. **Review wireframes** with PM and Engineering Lead
2. **Validate UX flows** match PRD requirements (FR1-FR11)
3. **Create high-fidelity mockups** (optional, can proceed directly to code with Frame0 wireframes)
4. **Handoff to Design Architect** for technical architecture document
5. **Begin frontend development** using shadcn/ui + Tailwind CSS

## 📝 Notes

- All wireframes are resolution: 800x632px (desktop frame)
- Color palette follows Google Ads aesthetic (blues, grays, performance-based reds/greens)
- Accessibility target: WCAG 2.1 Level AA
- No mobile/tablet designs in MVP scope

---

**Last Updated:** 2025-11-05 (Redesigned with tabbed navigation and dual threshold configuration)
**Design Tool:** Frame0 MCP + Mermaid MCP
**Designer:** Sally (UX Expert Agent)

## 📋 Summary of Latest Changes

### Latest Redesign (Nov 5, 2025) - ✨ TABBED NAVIGATION
1. **Expanded Step 0: Configure Thresholds** - Now includes BOTH Low and High Performers
   - 4 total inputs: 2 for Low Performers, 2 for High Performers
   - Users define what "low" and "high" efficiency means to them

2. **Redesigned Step 1 with Two-Level Tab Navigation**
   - **Primary tabs:** Low Performers | High Performers
   - **Subtabs:** Category View | Asset View
   - **Category View:** Aggregate read-only table (no checkboxes), click to filter
   - **Asset View:** Individual selection table (with checkboxes)
   - Eliminates forced sequential flow - users choose their own path

3. **Updated flow diagram** - `flow-complete-with-tabs.png`
   - Shows complete tabbed navigation system
   - Documents all tab interactions and filtering behavior

4. **Updated Front-End Spec Docs**
   - Added TabGroup and SubtabGroup components to component library
   - Updated screen specifications with detailed tab behavior
   - Updated user flows to reflect non-linear navigation

### Previous Redesign (Nov 4, 2025)
- Added Step 0: Configure Thresholds (single set of inputs)
- Redesigned Step 1 as Google Ads-style table
- Created inline AI chat (Cursor-like UX)
- Built bulk replacement table view for 15-20 items
- Removed brainstorm modal in favor of inline chat

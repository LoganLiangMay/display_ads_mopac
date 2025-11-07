# Marin Software - Ad Copy Optimization Tool (v5.0)

**Brownfield Enhancement PRD**

**Version**: 5.0
**Date**: 2025-11-05
**Status**: Active Planning
**Previous Version**: v4 (archived at `docs/archive/2025-11-05/`)

---

## Navigation

### Project Analysis
- [Intro Project Analysis and Context](./intro-project-analysis-and-context.md)

### Requirements
- [Requirements](./requirements.md)
  - Functional Requirements
  - Non-Functional Requirements
  - Compatibility Requirements

### Design & Architecture
- [UI Enhancement Goals](./ui-enhancement-goals.md)
- [Technical Constraints and Integration Requirements](./technical-constraints-and-integration-requirements.md)

### Epics & Stories
- [Epic and Story Structure](./epic-and-story-structure.md)

#### Individual Epics
1. [Epic 1: Remove Categorization & Brainstorming Logic](./epic-1-remove-categorization-brainstorming-logic.md) (FIRST - CLEANUP)
2. [Epic 2: Fix Existing Bugs](./epic-2-fix-existing-bugs.md) (SECOND - STABILIZE)
3. [Epic 3: Re-Mock Data with New Schema](./epic-3-re-mock-data-with-new-schema.md)
4. [Epic 4: Clean Up Balance Sheet UI](./epic-4-clean-up-balance-sheet-ui.md)
5. [Epic 5: Build Replace Losers Logic](./epic-5-build-replace-losers-logic.md) (MOST DIFFICULT)
6. [Epic 6: Build Generate Variants Logic](./epic-6-build-generate-variants-logic.md)
7. [Epic 7: Build Approval Actions](./epic-7-build-approval-actions.md) (MOCKED)
9. [Epic 9: Cleanup](./epic-9-cleanup.md) (PRE-STRETCH GOALS)
8. [Epic 8: Stretch Goals](./epic-8-stretch-goals.md) (POST-24HR MVP)

### Future Planning
- [Future Additions](./future-additions.md)

---

## Quick Summary

**Enhancement Type**: Major Feature Modification + UI/UX Overhaul

**What's Changing**:
- Remove entire AI categorization flow
- Replace with unified balance sheet approach
- 2 actions (Replace Losers, Generate Variants) vs old 4 paths
- Headlines ONLY for MVP (descriptions deferred)

**Impact**: Major (architectural changes required)

**Epic Structure**: 7 Sequential Epics + 1 Stretch Goal Epic (Epic 8 post-24hr MVP)

**Total Stories**: ~25 stories (21 MVP + 4 stretch)

---

## Key Documents

- **For Product Managers**: Start with [Intro Project Analysis](./intro-project-analysis-and-context.md) and [Requirements](./requirements.md)
- **For UX Designers**: Review [UI Enhancement Goals](./ui-enhancement-goals.md)
- **For Engineers**: Read [Technical Constraints](./technical-constraints-and-integration-requirements.md) and individual epic files
- **For Future Planning**: See [Future Additions](./future-additions.md)

---

## Parallelization Strategy

1. **Epic 1** (FIRST): Remove categorization & brainstorming - **must complete first**
2. **Epic 2** (SECOND): Fix existing bugs - **stabilize after cleanup**
3. **Epic 3-7**: Can be parallelized after Epic 1-2 complete

---

**Next Steps**: Begin Epic 1 (Remove Categorization) to enable parallel development.
# Intro Project Analysis and Context

## Analysis Source

- **Source**: IDE-based analysis + Archived PRD v4 (docs/archive/2025-11-05/)
- **Project**: Marin Software - Ad Copy Optimization Tool
- **Tech Stack**: React 19 + Express + OpenAI + TypeScript

---

## Current Project State

The existing system (archived as v4) implements a **4-path replacement workflow** for underperforming Google Ads headlines:

**Current Architecture:**
1. Users configure thresholds for "low performers"
2. System categorizes headlines using AI
3. Users view categorized results in tabs
4. Users select replacement path:
   - **Path A**: Accept AI suggestion
   - **Path B**: Create A/B test
   - **Path C**: Generate 5 variants
   - **Path D**: Brainstorm via conversational AI

**Tech Stack:**
- Frontend: React 19, Vite, TypeScript, Tailwind CSS, shadcn/ui
- Backend: Express, OpenAI SDK, TypeScript
- State: React Context API
- Features: SSE streaming for Path D

**Implementation Status:**
- ✅ PRD complete (6 epics, 19 stories)
- ✅ Architecture documented
- 🔄 Partial implementation (frontend/backend scaffolded)

---

## Available Documentation Analysis

**From Archived v4:**
- ✅ Tech Stack Documentation (package.json, README)
- ✅ Source Tree/Architecture (docs/archive/2025-11-05/architecture/)
- ✅ Coding Standards (docs/archive/2025-11-05/architecture/coding-standards.md)
- ✅ API Documentation (4 endpoints documented)
- ✅ External API Documentation (OpenAI integration)
- ⚠️ UX/UI Guidelines (partial - wireframes in progress)
- ✅ Technical Debt Documentation (validation report)

**Note**: Comprehensive documentation exists in archive. This PRD will reference archived docs for context but define NEW system requirements.

---

## Enhancement Scope Definition

### Enhancement Type
- ✅ **Major Feature Modification**
- ✅ **UI/UX Overhaul**

### Enhancement Description

**What's Changing:**
Remove the entire AI categorization flow (Epics 3.5, 3.6) and 4-path replacement system. Replace with a **unified balance sheet approach** where all RSA headlines are aggregated into one filterable view, allowing users to:
1. Replace underperforming assets with top performers from other ad groups
2. Generate LLM-enhanced variants of high performers

**What's Being Removed:**
- Categorization step (AI-powered category assignment)
- Tabbed report component (Category A/B/C views)
- 4-path replacement system (A/B/C/D)
- Multi-step wizard flow

**What's Being Added:**
- Unified asset "balance sheet" view (all headlines)
- Advanced filtering system (working, bug-fixed)
- Smart suggestion engine (recommend contextually relevant top performers)
- LLM variant generation for high performers
- Simplified approval: Apply or A/B Test

**MVP Simplification:**
- **Headlines ONLY** (no descriptions for demo)
- Asset Type column remains but all values will be "Headline"
- Descriptions support deferred to post-MVP (see `docs/future-additions.md`)

### Impact Assessment
- ✅ **Major Impact** (architectural changes required)

**Rationale:**
- Removes 2 full epics worth of categorization logic
- Changes core UX flow from wizard → balance sheet
- Shifts AI usage from categorization → suggestion/generation
- Requires new filtering/aggregation backend logic
- Simplifies user decision-making (2 actions vs 4 paths)

---

## Goals and Background Context

### Goals
- Simplify UX by removing multi-step categorization wizard
- Provide single unified view of all RSA headlines for better decision-making
- Enable smart "replace with top performer" suggestions based on relevance and performance
- Support LLM variant generation for high-performing assets
- Reduce cognitive load: 2 actions (Replace Losers, Generate Variants) vs 4 paths (A/B/C/D)
- Maintain Apply/A/B Test approval options
- Fix existing bugs in filtering system
- Clean up codebase by removing unused categorization logic

### Background Context

The original design (v4) assumed users needed AI to **categorize** headlines before making decisions. User feedback/analysis revealed:

**Problem with Original Approach:**
- Categorization added friction and didn't match mental model
- Users want to see **all assets** in one place
- Users want to **filter dynamically** rather than pre-categorize
- 4 replacement paths created decision paralysis

**New Approach:**
- **Balance sheet model**: All assets visible, sortable, filterable
- **Action-oriented**: Replace bad → Use good / Generate variants for good
- **Smarter suggestions**: System recommends contextually relevant top performers from other ad groups
- **Simpler approval**: Apply now or A/B test
- **Bug fixes**: Address existing filtering issues

This enhancement maintains the core value (AI-powered optimization) while dramatically simplifying the user experience.

---

## Change Log

| Change | Date | Version | Description | Author |
|--------|------|---------|-------------|--------|
| Initial brownfield PRD | 2025-11-05 | v5.0 | Major UX pivot: Remove categorization, add balance sheet model | BMad Master |

---
# Requirements

## Functional Requirements

**FR1**: System shall query and aggregate all headlines across all RSAs in the account into a single unified data set.

**FR2**: System shall display all assets in a "balance sheet" table with the following columns (in order):
- **Asset Text** (locked/frozen column, always visible during horizontal scroll)
- **Asset Type** (always "Headline" for MVP)
- **Impressions**
- **Clicks**
- **Conversions**
- **CTR** (Click-Through Rate)
- **CVR** (Conversion Rate)
- **CPC** (Cost Per Click)
- **CPA** (Cost Per Acquisition)
- **Cost/Conv** (Cost per Conversion)
- **Rev/Conv** (Revenue per Conversion)
- **Rev** (Revenue)
- **Cost**
- **ROAS** (Return on Ad Spend)
- **Pin Position**
- **Campaign**
- **Ad Group**
- **Ad ID**

**Note**: Asset Text is frozen/locked. All other columns scroll horizontally.

System shall include a date range picker in the page header (top-right position) that filters all displayed data. Preset options: Last 7 Days (default), Last 30 Days, Last 90 Days, Last Year.

**FR3**: System shall provide a working filter system allowing users to filter by ANY of the FR2 columns:
- Asset Text (text search)
- Asset Type (Headline/Description - though MVP only shows Headlines)
- Any performance metric (Impressions, Clicks, Conversions, CTR, CVR, CPC, CPA, Cost/Conv, Rev/Conv, Rev, Cost, ROAS, Pin Position, Campaign, Ad Group, Ad ID)
- System shall support sorting by any column in ascending or descending order
- No custom metrics for MVP

**FR4**: Users shall be able to multi-select assets from the balance sheet for batch operations.

**FR5**: For selected underperforming assets, system shall provide "Replace with Top Performers" action that:
- Displays an auto-selected default replacement suggestion (highest performing + most relevant)
- Provides a dropdown showing ~10 replacement suggestions from other ad groups with their performance metrics visible
- User can select from dropdown to change replacement
- Fetches the complete set of assets for the target ad to avoid duplicates
- De-duplicates within the same ad (do not suggest assets already in that ad)
- Similar ad copy across different ads is acceptable
- (Optional UX future addition: "View all headlines for this ad" panel to confirm cohesion)

**FR6**: For selected high-performing assets, system shall provide "Generate LLM Variants" action that:
- Generates variant headlines with slight variations to "get more juice out of the orange"
- Uses LLM inference to create variants (data-informed variant generation deferred to post-MVP - see `docs/future-additions.md`)
- Returns multiple options for user selection

**FR7**: For all proposed changes (replacements or LLM variants), users shall approve via:
- **Apply to ads**: Implement changes to existing ads
- **Create A/B ad variants**: Use Google Ads Experiment/Variant builder (mock for MVP)

**FR8**: System shall remove all categorization-related functionality (EPIC 1 - FIRST):
- Remove AI categorization step
- Remove category-based tabs or views
- Remove category assignment logic
- Remove any brainstorming logic (if built)
- Clean up all related code

**FR9**: Smart suggestion engine shall select replacement assets based on:
- Highest performing assets (follow the data)
- LLM relevance matching to ensure contextual fit (find RELEVANT copy from other similar ad groups)
- De-duplication (exclude assets already in target ad)
- NOT similarity to existing keywords—focus on performance + relevance
- (Data-informed suggestions deferred to post-MVP - see `docs/future-additions.md`)

**FR10**: System shall support sorting the balance sheet by any of the FR2 columns in ascending or descending order.

**FR11**: ~~System shall persist user filter selections across sessions.~~ **[REMOVED - Not required for MVP, see `docs/future-additions.md` #5]**

**FR12**: System shall provide an optimization metric selection modal when marking assets as under performers. User shall select from CTR, CVR, ROAS, Conversions, or Revenue. The selected metric shall drive replacement suggestion prioritization.

**FR13**: Replacement suggestions shall display the number of ads aggregated for each suggestion (e.g., "# Ads: 12"), providing transparency and confidence signals to users about data reliability.

**FR14**: Users shall be able to delete selected underperforming headlines without replacing them. System shall provide confirmation modal before deletion. Deleted headlines shall be removed from all associated ads.

---

## Non-Functional Requirements

**NFR1**: Balance sheet shall load and display 2,000 assets within 2 seconds.

**NFR2**: Filter operations shall execute in <500ms for responsive UX.

**NFR3**: Smart suggestion engine shall return 10 replacement recommendations within 3 seconds.

**NFR4**: LLM variant generation shall complete within 10 seconds (with streaming feedback for user awareness).

**NFR5**: System shall maintain compatibility with existing React 19 + Express + OpenAI tech stack.

**NFR6**: UI shall remain responsive during LLM operations (use streaming/loading states).

**NFR7**: Balance sheet shall support pagination or virtualized rendering for 2,000+ assets.

**NFR8**: System shall handle edge cases gracefully:
- No top performers available → Show user-friendly message
- LLM API failures → Provide retry mechanism
- Empty data set → Guide user to check account/data source

**NFR9**: ~~Filter state shall be preservable/exportable (e.g., save filter presets).~~ **[REMOVED - Not required for MVP, see `docs/future-additions.md` #5]**

**NFR10**: Code removal epic (Epic 1) shall prioritize clean deletion to enable parallelization with other dev.

---

## Compatibility Requirements

**CR1**: Must maintain compatibility with existing React 19 + TypeScript + Vite frontend stack without framework changes.

**CR2**: Must maintain compatibility with existing Express + TypeScript backend without major architectural changes.

**CR3**: Schema changes required:
- **Remove**: Category-related fields (category_id, category_name, etc.), Opportunities, Efficiency %
- **Add**:
  - Click/conversion/revenue data fields (Clicks, Conversions, CTR, CVR, CPC, CPA, Cost/Conv, Rev/Conv, Rev, Cost, ROAS)
  - Identifier fields (Pin Position, Campaign, Ad Group, Ad ID)
- **Update**: Mock data generation to 2,000 assets (headlines only) with new schema

**CR4**: OpenAI integration must remain functional:
- Reuse existing client setup
- Adapt prompts for variant generation (FR6)
- Use LLM for relevance matching in replacement suggestions (FR9)
- Pure LLM suggestion without heavy data incorporation is acceptable for MVP

**CR5**: Existing SSE streaming infrastructure should be reused for LLM operations if applicable.

**CR6**: UI components from shadcn/ui should be leveraged for balance sheet table (DataTable/Table components) with dropdown for replacement suggestions.

**CR7**: A/B Test functionality will use Google Ads Experiment/Variant builder (mock implementation for MVP).

---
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
# Technical Constraints and Integration Requirements

## Existing Technology Stack

**Frontend:**
- React 19.1.1
- TypeScript ~5.9.3
- Vite 7.1.7
- Tailwind CSS 4.1.16
- shadcn/ui components (lucide-react icons)

**Backend:**
- Node.js + TypeScript 5.9.3
- Express 5.1.0
- OpenAI SDK 6.8.0
- CORS 2.8.5
- tsx 4.20.6 (dev server)

**Infrastructure:**
- Frontend dev: Vite dev server
- Backend dev: tsx src/server.ts
- No database (mock data in-memory for MVP)
- No authentication (deferred - see `docs/future-additions.md` #17)

---

## Integration Approach

**Database Integration Strategy**:
- Mock data stored in backend memory (JSON structure)
- New schema: 2,000 assets (headlines only) with columns from FR2
- Epic 3 will generate new mock data

**API Integration Strategy**:
- Reuse existing Express API structure
- Update endpoints to remove categorization logic
- Add/modify endpoints:
  - `GET /api/assets` - Fetch all assets with filtering/sorting
  - `POST /api/suggestions` - Get replacement suggestions (LLM + de-dupe from other ad groups)
  - `POST /api/generate-variants` - Generate LLM variants for high performers
  - `POST /api/apply-changes` - Apply or create A/B tests (mock)

**Frontend Integration Strategy**:
- Remove categorization components (Epic 1)
- Clean up balance sheet table (separate from Generated UI) (Epic 4)
- Integrate filtering/sorting (fix existing bugs)
- Reuse existing state management (React Context API)

**Testing Integration Strategy**:
- Manual testing (YOLO mode for MVP)
- Bug fixes epic (Epic 2) after cleanup
- Automated testing deferred to post-MVP (see `docs/future-additions.md` #15)

---

## Code Organization and Standards

**File Structure Approach**:
- Frontend: `/frontend/src/components/` (Balance sheet, replacement panel, variant panel, etc.)
- Backend: `/backend/src/routes/` (API endpoints)
- Mock data: `/backend/src/data/` (new schema with 2,000 headlines)
- Existing conventions maintained

**Naming Conventions**:
- React components: PascalCase (BalanceSheet.tsx, ReplacementPanel.tsx)
- API routes: kebab-case (/api/assets, /api/suggestions)
- TypeScript types: PascalCase interfaces (Asset, ReplacementSuggestion, Variant)

**Coding Standards**:
- Existing ESLint config maintained
- TypeScript strict mode
- Follow existing patterns from archived codebase

**Documentation Standards**:
- Inline comments for complex logic (especially de-dupe and LLM matching)
- Update README with new flow description
- Maintain `docs/future-additions.md` for deferred features

---

## Deployment and Operations

**Build Process Integration**:
- Frontend: `npm run build` (Vite build)
- Backend: `npm start` (tsx server)
- No changes to build process

**Deployment Strategy**:
- Local dev environment (no prod deployment for MVP)
- Frontend: `npm run dev` (Vite)
- Backend: `npm start` (tsx)

**Monitoring and Logging**:
- Console logging for debugging
- LLM API call logging for troubleshooting

**Configuration Management**:
- `.env` for OpenAI API key
- No additional config for MVP

---

## Risk Assessment and Mitigation

**Technical Risks**:
1. **Code removal complexity** (Epic 1)
   - Risk: Breaking existing functionality while removing categorization
   - Mitigation: Thorough manual testing after removal, parallel dev workflow

2. **LLM suggestion quality** (FR9) - **MOST DIFFICULT**
   - Risk: Pure LLM suggestions without data may not find RELEVANT copy from other ad groups
   - Mitigation: Iterate on prompts, acceptable for MVP, data-informed enhancement post-MVP (see `docs/future-additions.md` #3)

3. **De-dupe logic** (FR5)
   - Risk: Fetching full ad context may be slow or complex
   - Mitigation: Start simple (mock data), optimize later

4. **Balance sheet performance** (2,000 rows)
   - Risk: Slow rendering/filtering with frozen column
   - Mitigation: Use virtualization (shadcn/ui DataTable supports this)

5. **Bug fixing** (Epic 2)
   - Risk: Existing bugs may be deeply embedded
   - Mitigation: Dedicated epic after cleanup to stabilize

**Integration Risks**:
1. **OpenAI API rate limits**
   - Mitigation: Mock fallback, retry logic

2. **Google Ads Experiment API** (A/B test creation)
   - Mitigation: Fully mocked for MVP (see `docs/future-additions.md` #10 for real integration)

**Deployment Risks**:
1. **No tests** (YOLO mode)
   - Risk: Bugs in production
   - Mitigation: Epic 2 bug fixes, manual testing checklist, automated tests post-MVP (see `docs/future-additions.md` #15)

**Mitigation Strategies**:
- **Epic 1 first**: Clean removal enables parallel dev
- **Epic 2 second**: Fix bugs immediately after cleanup
- **Incremental epics**: Small, testable chunks
- **Manual testing**: Clear checklist for validation
- **Future additions doc**: Track deferred features for post-MVP

---
# Epic and Story Structure

## Epic Approach

**Epic Structure Decision**: **7 Sequential Epics** with parallelization opportunities after Epic 1-2

**Rationale**:
- Epic 1 (removal) must be FIRST to unblock other work
- Epic 2 (bug fixes) should be SECOND to stabilize after cleanup
- Epic 3 (re-mock data) can run parallel with Epic 4-7 after Epic 1-2
- Epics 4-7 (features) can partially parallelize after Epic 1-2 complete

**Parallelization Strategy**:
- You + other dev can split Epic 4-7 after Epic 1-2 cleanup
- Epic 3 (data) can be done by either dev independently

**Epic Summary**:
1. **Epic 1**: Remove Categorization & Brainstorming (FIRST - cleanup)
2. **Epic 2**: Fix Existing Bugs (SECOND - stabilize)
3. **Epic 3**: Re-Mock Data with New Schema (can parallelize)
4. **Epic 4**: Clean Up Balance Sheet UI (existing, needs separation from Generated UI)
5. **Epic 5**: Build Replace Losers Logic (NEW - most difficult)
6. **Epic 6**: Build Generate Variants Logic (NEW)
7. **Epic 7**: Build Approval Actions (NEW - mocked)

---
# Epic 1: Remove Categorization & Brainstorming Logic (FIRST - CLEANUP)

**Epic Goal**: Remove all categorization and brainstorming code to clean up codebase and enable parallel development.

**Integration Requirements**:
- Ensure no broken imports/references after removal
- Update state management to remove category-related state
- Clean up API endpoints related to categorization
- Enable other dev to work in parallel after this epic

**Stories**:

## Story 1.1: Remove AI Categorization Backend Logic
As a developer,
I want to remove all backend categorization endpoints and logic,
so that the codebase is clean and doesn't contain unused code.

**Acceptance Criteria**:
1. Remove `/api/categorize` endpoint (if exists)
2. Remove category-related API logic
3. Remove category-related types/interfaces
4. Backend builds without errors

**Integration Verification**:
- IV1: Backend starts successfully
- IV2: Existing `/api/assets` endpoint still works
- IV3: OpenAI client setup still functional

---

## Story 1.2: Remove Categorization Frontend Components
As a developer,
I want to remove all frontend categorization UI components,
so that the frontend codebase is clean and ready for cleaned-up balance sheet UI.

**Acceptance Criteria**:
1. Remove categorization wizard components
2. Remove tabbed report components (Category A/B/C views)
3. Remove category-related state management
4. Frontend builds without errors

**Integration Verification**:
- IV1: Frontend builds successfully
- IV2: No broken imports or references
- IV3: Existing shadcn/ui components still available

---

## Story 1.3: Remove Brainstorming/Path D Logic
As a developer,
I want to remove brainstorming chat interface and logic (if built),
so that unused features are cleaned up.

**Acceptance Criteria**:
1. Remove brainstorm chat component (if exists)
2. Remove Path D-related API endpoint (if exists)
3. Remove SSE streaming logic for brainstorm (if not reused elsewhere)
4. Update codebase to reflect removal

**Integration Verification**:
- IV1: Frontend and backend build successfully
- IV2: No broken references to Path D
- IV3: Reusable SSE logic preserved if needed for other features

---

## Story 1.4: Remove 4-Path Replacement Panel
As a developer,
I want to remove the 4-path (A/B/C/D) replacement panel,
so that the UI is ready for the new 2-action replacement flow.

**Acceptance Criteria**:
1. Remove 4-path replacement panel component
2. Remove Path A/B/C/D button logic
3. Remove related state management
4. Frontend builds successfully

**Integration Verification**:
- IV1: No broken imports
- IV2: Remaining UI components still functional
- IV3: Routing still works
# Epic 2: Fix Existing Bugs (SECOND - STABILIZE)

**Epic Goal**: Stabilize codebase by fixing known bugs after cleanup, especially filtering issues.

**Integration Requirements**:
- Ensure filtering works correctly with existing schema (before new schema migration)
- Address performance issues if any
- Manual testing to catch regression issues from Epic 1

**Stories**:

## Story 2.1: Fix Filtering Bugs
As a user,
I want filtering to work correctly without bugs,
so that I can reliably filter assets by any column.

**Acceptance Criteria**:
1. Identify and document existing filter bugs
2. Fix filter logic (backend or frontend)
3. Test filtering on all existing columns
4. Filters execute in <500ms (NFR2)

**Integration Verification**:
- IV1: Filters work on Asset Text, Asset Type, all metrics
- IV2: No console errors during filtering
- IV3: Filter results are accurate

---

## Story 2.2: Address Performance Issues
As a user,
I want the balance sheet to load quickly,
so that I can work efficiently with existing data.

**Acceptance Criteria**:
1. Balance sheet loads existing assets in <2 seconds (NFR1)
2. Implement pagination or virtualization if needed
3. Optimize rendering performance

**Integration Verification**:
- IV1: Initial load meets NFR1
- IV2: Scrolling is smooth (virtualization working)
- IV3: No memory leaks

---

## Story 2.3: Manual Testing & Bug Triage
As a developer,
I want to manually test all existing features and fix critical bugs,
so that the base is stable before adding new features.

**Acceptance Criteria**:
1. Create manual testing checklist
2. Test all existing user flows
3. Fix critical bugs found during testing
4. Document known issues for post-MVP

**Integration Verification**:
- IV1: Existing user flows complete without errors
- IV2: Edge cases handled gracefully (no data, API errors, etc.)
- IV3: Known issues documented
# Epic 3: Re-Mock Data with New Schema

**Epic Goal**: Generate 2,000 mock assets (headlines only) with new schema (remove categories, add click/conversion/revenue data, add identifier fields).

**Integration Requirements**:
- Compatible with cleaned-up balance sheet UI
- Includes all FR2 columns
- Realistic performance distribution for testing

**Stories**:

## Story 3.1: Define New Asset Schema
As a developer,
I want to define the new TypeScript interface for assets,
so that the schema includes all FR2 columns.

**Acceptance Criteria**:
1. Create `Asset` interface with fields: Asset Text, Asset Type (always "Headline"), Impressions, Clicks, Conversions, CTR, CVR, CPC, CPA, Cost/Conv, Rev/Conv, Rev, Cost, ROAS, Pin Position, Campaign, Ad Group, Ad ID
2. Add `adIds` field (string array) to track which ads contain this asset (enables "# Ads" aggregation count)
3. Remove category-related fields, Opportunities, Efficiency %
4. Type definitions compile successfully

**Integration Verification**:
- IV1: New schema matches FR2 requirements
- IV2: No category fields, Opportunities, or Efficiency present
- IV3: Backend and frontend use same schema (shared types)

---

## Story 3.2: Generate 2,000 Mock Headlines
As a developer,
I want to generate 2,000 mock headlines with realistic data,
so that the balance sheet has sufficient data for testing.

**Acceptance Criteria**:
1. Generate 2,000 assets (all Asset Type = "Headline")
2. Populate all FR2 columns with realistic values
3. Create realistic ad aggregation structure:
   - Some assets appear in 1-2 ads (niche/low usage)
   - Some assets appear in 8-15 ads (popular/high performers, enables high "# Ads" count)
   - Track which assets appear in which ads via `adIds` array
4. Include metric variety for optimization testing (FR12):
   - 20% high CTR + low ROAS (optimize for clicks)
   - 20% high ROAS + low CTR (optimize for revenue)
   - 30% balanced performers
   - 30% underperformers (enable replacement testing)
5. Ensure variety in asset text (no exact duplicates globally)
6. Include realistic Campaign names (e.g., "Spring Sale", "Q4 Promo"), Ad Group names (e.g., "Keywords - Brand"), Pin Position, and Ad ID for each asset

**Integration Verification**:
- IV1: Mock data loads successfully in backend
- IV2: Data includes full range of metrics
- IV3: Performance distribution allows testing both "replace losers" and "generate variants" features

---

## Story 3.3: Integrate Mock Data into Backend
As a developer,
I want to serve mock data via `/api/assets` endpoint,
so that the frontend can fetch and display the balance sheet.

**Acceptance Criteria**:
1. Update `/api/assets` to return 2,000 mock headlines
2. Support filtering query params
3. Support sorting query params (asc/desc)
4. Return JSON with new schema

**Integration Verification**:
- IV1: `/api/assets` endpoint returns 200 OK
- IV2: Response matches new `Asset` schema
- IV3: 2,000 assets returned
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
# Epic 5: Build Replace Losers Logic (MOST DIFFICULT)

**Epic Goal**: Build the replacement suggestion system with LLM relevance matching and de-duplication. Find high-performing RELEVANT copy from other similar ad groups.

**Integration Requirements**:
- Integrates with OpenAI API for relevance matching
- Fetches full ad context for de-duping
- Displays suggestions with metrics in dropdown
- Suggests multiple options from other ad groups

**Stories**:

## Story 5.1: Build Optimization Metric Selection Modal
As a user,
I want to choose which metric to optimize for when replacing underperformers,
so that suggestions align with my campaign goals.

**Acceptance Criteria**:
1. Modal appears when user clicks "Mark as Under Performers"
2. Modal displays title "Finding Replacements" and subtitle "What metric do you want us to optimize for?"
3. Dropdown contains 5 options:
   - Click Through Rate (CTR)
   - Conversion Rate (CVR)
   - Return on Ad Spend (ROAS)
   - Total Conversions
   - Total Revenue
4. Default selection: CTR
5. "Continue" button triggers navigation to Screen 2A
6. Pass selected metric to suggestion API
7. Use shadcn/ui Dialog and Select components

**Integration Verification**:
- IV1: Modal appears on button click
- IV2: Dropdown selection updates state
- IV3: Selected metric passed to suggestion API (Story 5.2)
- IV4: ESC key or overlay click closes modal

---

## Story 5.2: Build Replacement Suggestions API Endpoint (Data-Driven)
As a developer,
I want to create `/api/suggestions` endpoint that returns 10 replacement suggestions from other ad groups,
so that users can select the best replacement for underperformers.

**Acceptance Criteria**:
1. Accept input: selected underperforming asset + ad context (Ad ID) + **optimizationMetric** (from modal)
2. Fetch top performers from mock data (across all ad groups)
3. **DATA-DRIVEN ONLY**: Sort by selected optimization metric (CTR, CVR, ROAS, Conversions, or Revenue) descending
4. Calculate `adsAffected` count for each suggestion (from `adIds` array)
5. De-duplicate (exclude assets already in target ad - FR5)
6. Return up to 10 suggestions with metrics (from FR2) + `adsAffected` count
7. Complete in <3 seconds (NFR3)
8. **NOTE**: LLM semantic relevance layer deferred to Epic 8 (Stretch Goals)

**Integration Verification**:
- IV1: Endpoint returns 200 OK with up to 10 suggestions
- IV2: Suggestions include all relevant metrics (from FR2) + `adsAffected`
- IV3: Suggestions sorted by selected optimization metric (descending)
- IV4: No duplicates from target ad present

---

## Story 5.3: Build Replacement Panel UI (DEFERRED - Handled by Teammate)
As a user,
I want to see replacement suggestions for my underperformers,
so that I can choose the best replacements.

**NOTE**: This story is being implemented separately by a teammate and is not part of the current epic scope.

**Acceptance Criteria**:
1. **Split-panel layout**:
   - Left panel: Selected underperformers (read-only table with checkboxes)
   - Right panel: Suggested replacements (paired with left rows)
2. Left panel columns: Asset Text, Campaign, Ad Group, Impressions, Clicks, CTR, Conversions, CVR, Cost, Revenue, ROAS
3. Right panel columns: Asset Text, Campaign, Ad Group, Impressions, Clicks, CTR, Conversions, CVR, Cost, Revenue, ROAS, **# Ads**
4. **# Ads column** displays `adsAffected` count (e.g., "12", "8", "15")
5. **Three action buttons** (bottom bar):
   - "Delete Headlines" (red, left-aligned, destructive)
   - "Apply Replacements" (blue, right-aligned, primary)
   - "Start A/B Test" (white, right-aligned, secondary)
6. Buttons enable/disable based on row selection
7. User can select rows via checkboxes

**Integration Verification**:
- IV1: Split-panel layout renders correctly
- IV2: # Ads column displays aggregation count
- IV3: Three buttons render with correct styling and placement
- IV4: Buttons enable/disable based on selection

---

## Story 5.4: Implement De-dupe Logic (Fetch Ad Context)
As a system,
I want to fetch the full ad's asset list before suggesting replacements,
so that I don't suggest duplicates within the same ad.

**Acceptance Criteria**:
1. Mock API endpoint to fetch ad context (all assets in target ad by Ad ID)
2. De-dupe logic excludes assets already in ad
3. Handle edge case: no valid suggestions available (show user-friendly message)
4. Similar ad copy across different ads is acceptable

**Integration Verification**:
- IV1: Ad context fetched successfully (mock data)
- IV2: De-dupe logic prevents duplicates within same ad
- IV3: Edge case handled gracefully (message to user)

---

## Story 5.5: Implement Delete Headlines Functionality
As a user,
I want to delete underperforming headlines without replacing them,
so that I can quickly clean up my ads.

**Acceptance Criteria**:
1. "Delete Headlines" button enabled when rows selected in left panel
2. Click opens confirmation modal
3. Modal displays:
   - Title: "Delete Headlines?"
   - Message: "Are you sure you want to delete X headlines? This action cannot be undone."
   - List of headlines to be deleted
   - Buttons: "Cancel" (secondary), "Delete" (red, destructive)
4. Clicking "Delete" calls `DELETE /api/assets` endpoint (mock)
5. Success: Show toast "X headlines deleted", return to Screen 1
6. Error: Show error toast, stay on modal

**Integration Verification**:
- IV1: Confirmation modal displays correctly
- IV2: Mock DELETE endpoint succeeds
- IV3: Success toast appears and user navigated back to Screen 1
- IV4: Error handling works correctly
# Epic 6: Build Generate Variants Logic

**Epic Goal**: Build LLM variant generation feature to create slight variations of high-performing assets.

**Integration Requirements**:
- Integrates with OpenAI API
- Pure LLM inference (data-informed deferred)
- Returns multiple variants for selection

**Stories**:

## Story 6.1: Build Variant Generation API Endpoint
As a developer,
I want to create `/api/generate-variants` endpoint that generates LLM variants,
so that users can get more value from high-performing assets.

**Acceptance Criteria**:
1. Accept input: selected high-performing asset(s)
2. Use OpenAI API to generate **3 variants per asset** with specific types:
   - **Type 1: Same-length** (matches character count of original)
   - **Type 2: Emotional** (urgency, FOMO, emotional appeal)
   - **Type 3: Benefit-focused** (clear value proposition)
3. Return variant text + `variantType` field for each
4. Pure LLM inference (data-informed prompting deferred to post-MVP - see `docs/future-additions.md` #2)
5. Complete in <10 seconds (NFR4) with streaming feedback if applicable

**Integration Verification**:
- IV1: Endpoint returns 3 variants per asset
- IV2: Each variant includes `variantType` field
- IV3: Variants are contextually relevant
- IV4: Streaming feedback works (if implemented)

---

## Story 6.2: Build Variant Generation Panel UI
As a user,
I want to see LLM-generated variants for my high-performing assets,
so that I can select which variants to test.

**Acceptance Criteria**:
1. Display selected high-performers on left side (table format with metrics)
2. **Display variants in 3-column grid on right side**
3. **Each variant displayed as a card** with:
   - **Type badge** (color-coded by type: same-length=gray, emotional=pink, benefit-focused=green, question=purple, urgency=orange)
   - Variant text (line-clamp 3)
   - Character count
   - Selection checkbox
4. **Click anywhere on card to toggle selection** (not just checkbox)
5. **Two action buttons** (bottom bar):
   - "Generate More Variants" (left, secondary) - appends 3 additional variants per asset
   - "Start A/B Test" (right, primary)
6. Buttons enable/disable based on selection

**Integration Verification**:
- IV1: 3-column grid renders correctly
- IV2: Variant cards display type badges
- IV3: Card click toggles selection
- IV4: "Generate More" appends new variants
- IV5: Buttons enable/disable correctly
# Epic 7: Build Approval Actions (MOCKED)

**Epic Goal**: Implement approval flow for applying changes or creating A/B tests (fully mocked for MVP).

**Integration Requirements**:
- Mock Google Ads Experiment/Variant builder
- Confirmation modal
- Success feedback

**Stories**:

## Story 7.1: Build Apply to Ads Action (Mock)
As a user,
I want to apply changes to ads directly,
so that replacements/variants are implemented.

**Acceptance Criteria**:
1. "Apply to ads" button triggers confirmation modal
2. Modal shows summary of changes
3. **Modal handles both replacement AND variant workflows**
4. Display change type (Replace or Variant) in modal
5. User confirms → Mock API call to apply changes
6. Success message displayed

**Integration Verification**:
- IV1: Modal displays correctly
- IV2: Mock API call succeeds
- IV3: Success message shows

---

## Story 7.2: Build A/B Test Creation Action (Mock)
As a user,
I want to create A/B test variants instead of applying directly,
so that I can test changes safely.

**Acceptance Criteria**:
1. "Create A/B variants" button triggers confirmation modal
2. Modal shows summary of A/B test setup (using Google Ads Experiment/Variant builder concept)
3. User confirms → Mock API call
4. Success message displayed

**Integration Verification**:
- IV1: Modal displays correctly
- IV2: Mock API call succeeds
- IV3: Success message shows

---

## Story 7.3: Build Confirmation Modal & Success Feedback
As a user,
I want to see confirmation before applying changes,
so that I can review before committing.

**Acceptance Criteria**:
1. Confirmation modal shows:
   - List of changes (replacements or variants)
   - Action type (Apply, A/B Test, or **Delete**)
   - **For delete workflow**: List of headlines to be deleted
   - Confirm/Cancel buttons
2. Success message after confirmation
3. User returned to balance sheet

**Integration Verification**:
- IV1: Modal matches existing Dialog component style
- IV2: **Delete workflow** integrated and displays correctly
- IV3: Cancel button closes modal without changes
- IV4: Success state updates UI
# Epic 8: Stretch Goals (Post-24hr MVP)

**Epic Goal**: Enhance replacement suggestions with LLM semantic relevance layer and keyword-aware context matching.

**Integration Requirements**:
- Integrates with OpenAI API for semantic analysis
- Requires mocked keyword data structure
- Validates suggestions against ad copy + keywords
- Enhances data-driven suggestions from Epic 5

**Timeline**: Post-MVP (after 24-hour deadline)

**Stories**:

## Story 8.1: Mock Keywords Data Structure
As a developer,
I want to create mock keyword data for each ad group,
so that the semantic layer can validate suggestion relevance.

**Acceptance Criteria**:
1. Create `Keyword` interface with fields: keyword text, match type, ad group ID
2. Generate realistic keywords for each ad group (5-15 keywords per ad group)
3. Link keywords to existing ad groups in mock data
4. Include variety: brand keywords, generic keywords, competitor keywords
5. Store in mock data structure accessible to suggestion engine

**Integration Verification**:
- IV1: Keyword data loads successfully
- IV2: Keywords properly linked to ad groups
- IV3: Variety of keyword types present

---

## Story 8.2: Implement LLM Semantic Relevance Layer
As a system,
I want to use LLM to find RELEVANT copy from other ad groups,
so that replacement suggestions make sense in the target ad context.

**Acceptance Criteria**:
1. Accept input: target asset, ad context, optimization metric, **keywords for target ad group**
2. Use OpenAI API to analyze target ad context:
   - Existing ad copy (all assets in target ad)
   - Keywords for target ad group
   - Campaign/ad group name
3. For each candidate suggestion (from Epic 5 data-driven sort):
   - Score semantic relevance (0-100)
   - Identify potential mismatches (e.g., mentions "pool" but no pool keywords)
   - Flag red flags (specific claims, amenities not in keywords)
4. Re-rank top 10 candidates by: (performance * 0.6) + (relevance * 0.4)
5. Return suggestions with relevance scores
6. Complete in <5 seconds (total: 8 seconds with Epic 5 data layer)

**Integration Verification**:
- IV1: LLM returns relevance scores for all candidates
- IV2: Suggestions are contextually appropriate
- IV3: Red flags identified for specific claims
- IV4: No generic/irrelevant suggestions in top 10

---

## Story 8.3: Build Functional Date Range Filtering
As a user,
I want the date range picker to actually filter data,
so that I can analyze performance for specific time periods.

**Acceptance Criteria**:
1. Add `performanceDate` field to Asset schema (see Epic 3)
2. Update mock data generator to distribute dates across last 90 days
3. Wire date range picker to trigger data refetch
4. API endpoint accepts `dateRange` parameter
5. Filter assets by performance date
6. Update all data displays (assets, suggestions, variants)

**Integration Verification**:
- IV1: Date range picker triggers data refetch
- IV2: Assets filtered correctly by date
- IV3: Suggestions and variants filtered by date
- IV4: Performance acceptable (<2 seconds)

---

## Story 8.4: Enhance Variant Generation with Data-Informed Prompts
As a system,
I want to use performance data to inform variant generation prompts,
so that variants are more likely to perform well.

**Acceptance Criteria**:
1. Analyze high-performing asset's metrics (CTR, CVR, ROAS)
2. Include performance context in OpenAI prompt:
   - "This headline has 8.5% CTR (top 10%)"
   - "Emphasize elements that drive clicks"
3. Generate variants that preserve high-performing elements
4. Test with/without data-informed prompts, compare quality

**Integration Verification**:
- IV1: Performance data included in prompts
- IV2: Variants preserve high-performing elements
- IV3: Qualitative improvement over pure LLM approach

---
# Future Additions - Ad Copy Optimization Tool

**Document Purpose**: Track deferred features and enhancements for post-MVP development.

**Last Updated**: 2025-01-12

---

## 🚀 High Priority (Post-MVP)

### 1. Description Support

**Status**: Deferred from MVP
**Reason**: MVP focused on Headlines only for simplicity
**Scope**:

- Add support for RSA Descriptions in balance sheet
- Extend replacement logic to handle descriptions
- Extend variant generation for descriptions
- Update schema to handle both Headlines and Descriptions

**Complexity**: Medium
**Estimated Effort**: 2-3 days

---

### 2. Data-Informed Variant Generation (FR6 Enhancement)

**Status**: Deferred from MVP
**Reason**: MVP uses pure LLM inference for variants
**Scope**:

- Incorporate performance metrics into LLM variant generation prompts
- Use historical data to guide tone/emphasis decisions
- Reference high-performing patterns in variant suggestions

**Complexity**: Medium
**Estimated Effort**: 1-2 days

**Example**: "This headline has high CVR but low CTR. Generate variants that emphasize urgency to improve CTR."

---

### 3. Data-Informed Replacement Suggestions (FR9 Enhancement)

**Status**: Deferred from MVP
**Reason**: MVP uses pure LLM relevance matching
**Scope**:

- Use performance data to rank replacement suggestions
- Incorporate campaign/ad group context into ranking
- Weight suggestions by historical conversion/click patterns

**Complexity**: High
**Estimated Effort**: 3-4 days

**Example**: "Suggest replacements that historically perform well in similar ad groups with similar keywords."

---

## 🔧 Medium Priority

### 4. Advanced De-duplication Logic

**Status**: MVP only de-dupes within single ad
**Scope**:

- Add option to prevent same headline across all ads in account
- Provide warning when suggesting headlines that exist in multiple places
- Allow user to configure de-dupe scope (ad-level, ad group-level, campaign-level, account-level)

**Complexity**: Medium
**Estimated Effort**: 2 days

---

### 5. Filter Presets & Saved Views

**Status**: FR11 was removed from MVP
**Scope**:

- Allow users to save filter configurations
- Create filter presets (e.g., "Low ROAS Headlines", "High CTR Low CVR")
- Export/import filter configurations

**Complexity**: Low-Medium
**Estimated Effort**: 1-2 days

---

### 6. "View All Headlines for This Ad" Panel

**Status**: Mentioned as future UX enhancement
**Scope**:

- Add button/link in replacement panel to view full ad context
- Show all headlines + descriptions for target ad
- Allow user to review cohesion before approving replacements

**Complexity**: Low
**Estimated Effort**: 1 day

---

### 7. Bulk Operations Enhancements

**Status**: MVP supports basic batch operations
**Scope**:

- Support "Replace All Losers" with auto-suggestions
- Support "Generate Variants for All Winners"
- Progress tracking for bulk operations
- Ability to undo bulk changes

**Complexity**: Medium
**Estimated Effort**: 2-3 days

---

### 19. Web Scraping for Replacement Suggestions

**Status**: Not in MVP scope
**Reason**: Enhances replacement suggestion semantic filtering with external context
**Scope**:

- Scrape competitor landing pages to inform replacement suggestions
- Analyze competitor ad copy patterns from search results
- Extract semantic context from target landing pages
- Use scraped content to improve relevance matching in replacement suggestions
- Cache and respect robots.txt and rate limiting

**Complexity**: High
**Estimated Effort**: 4-5 days

**Example**: "Scrape the landing page for this ad group to understand product context, then suggest replacements that align with the page's messaging and value propositions."

---

### 20. Inventory-Aware Replacement Suggestions

**Status**: Not in MVP scope
**Reason**: Enhances replacement suggestion semantic filtering with account context
**Scope**:

- Analyze existing headline inventory across all ads in account
- Identify semantic gaps in current headline portfolio
- Suggest replacements that diversify semantic coverage
- Avoid suggesting semantically similar headlines to existing high-performers
- Provide inventory diversity metrics and recommendations

**Complexity**: Medium-High
**Estimated Effort**: 3-4 days

**Example**: "This account has 15 headlines about 'discount' but none about 'quality'. Suggest replacements that introduce semantic diversity while maintaining relevance."

---

## 📊 Analytics & Insights

### 8. Performance Trends Over Time

**Status**: Not in MVP scope
**Scope**:

- Show performance trends for assets (7-day, 30-day, 90-day)
- Identify assets with declining performance
- Predict which assets may become underperformers

**Complexity**: High
**Estimated Effort**: 4-5 days

---

### 9. Campaign-Level Insights

**Status**: Not in MVP scope
**Scope**:

- Aggregate performance by campaign
- Show campaign-level recommendations
- Identify campaigns with highest optimization opportunity

**Complexity**: Medium
**Estimated Effort**: 2-3 days

---

## 🔗 Integrations

### 10. Google Ads API Integration (Real Data)

**Status**: MVP uses mock data only
**Scope**:

- Authenticate with Google Ads API
- Fetch real RSA asset performance data
- Implement real Apply/A-B Test actions (not mocked)
- Handle Google Ads API rate limits and errors

**Complexity**: High
**Estimated Effort**: 5-7 days

---

### 11. Export to CSV/Excel

**Status**: Not in MVP scope
**Scope**:

- Export balance sheet data to CSV
- Export filtered views
- Export replacement suggestions for review

**Complexity**: Low
**Estimated Effort**: 1 day

---

## 🎨 UX Enhancements

### 12. Mobile Support

**Status**: MVP is desktop-first
**Scope**:

- Responsive design for tablets
- Mobile-optimized views
- Touch-friendly controls

**Complexity**: Medium
**Estimated Effort**: 3-4 days

---

### 13. Dark Mode

**Status**: Not in MVP scope
**Scope**:

- Add dark mode theme toggle
- Update all components to support dark mode
- Persist user preference

**Complexity**: Low
**Estimated Effort**: 1-2 days

---

### 14. Keyboard Shortcuts

**Status**: Not in MVP scope
**Scope**:

- Add keyboard shortcuts for common actions (filter, sort, select)
- Show shortcut hints in UI
- Configurable shortcuts

**Complexity**: Low
**Estimated Effort**: 1 day

---

## 🧪 Testing & Quality

### 15. Automated Testing

**Status**: MVP is YOLO mode (manual testing only)
**Scope**:

- Unit tests for critical logic (de-dupe, filtering, sorting)
- Integration tests for API endpoints
- E2E tests for user flows
- CI/CD pipeline

**Complexity**: High
**Estimated Effort**: 5-7 days

---

### 16. Performance Optimization

**Status**: MVP targets 2,000 assets
**Scope**:

- Optimize for 10,000+ assets
- Implement advanced virtualization
- Backend pagination and lazy loading
- Query optimization

**Complexity**: Medium-High
**Estimated Effort**: 3-4 days

---

## 🔐 Security & Compliance

### 17. User Authentication & Authorization

**Status**: MVP has no auth
**Scope**:

- Add user login/authentication
- Role-based access control
- Audit logging

**Complexity**: High
**Estimated Effort**: 4-5 days

---

### 18. Data Privacy & Compliance

**Status**: MVP uses mock data
**Scope**:

- GDPR compliance for real user data
- Data encryption at rest and in transit
- Privacy policy and terms of service

**Complexity**: High
**Estimated Effort**: 5-7 days

---

## 📝 Notes

- **Prioritization**: Features should be prioritized based on user feedback from MVP demo
- **Dependencies**: Some features depend on Google Ads API integration (#10)
- **Effort Estimates**: Based on single full-time developer; adjust for team size
- **Complexity Definitions**:
  - **Low**: <1 day, straightforward implementation
  - **Medium**: 1-3 days, some complexity or dependencies
  - **High**: 3-7 days, significant complexity or architectural changes

---

## 🎯 Immediate Post-MVP Candidates

Based on user feedback, these are likely first priorities:

1. **Description Support** (#1) - Completes the asset type coverage
2. **Google Ads API Integration** (#10) - Moves from mock to real data
3. **"View All Headlines for This Ad" Panel** (#6) - Addresses cohesion concern
4. **Data-Informed Suggestions** (#2, #3) - Improves quality of recommendations

---

**Document Owner**: BMad Master
**Review Cadence**: After MVP demo, re-prioritize based on feedback

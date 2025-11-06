# Marin Software - Ad Copy Optimization Tool (v5.0)

**Brownfield Enhancement PRD**

**Version**: 5.0
**Date**: 2025-11-05
**Status**: Active Planning
**Previous Version**: v4 (archived at `docs/archive/2025-11-05/`)

---

## Table of Contents

1. [Intro Project Analysis and Context](#intro-project-analysis-and-context)
2. [Requirements](#requirements)
3. [UI Enhancement Goals](#ui-enhancement-goals)
4. [Technical Constraints and Integration Requirements](#technical-constraints-and-integration-requirements)
5. [Epic and Story Structure](#epic-and-story-structure)
6. [Epic Details](#epic-details)
7. [Future Additions](#future-additions)

---

## Intro Project Analysis and Context

### Analysis Source

- **Source**: IDE-based analysis + Archived PRD v4 (docs/archive/2025-11-05/)
- **Project**: Marin Software - Ad Copy Optimization Tool
- **Tech Stack**: React 19 + Express + OpenAI + TypeScript

---

### Current Project State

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

### Available Documentation Analysis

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

### Enhancement Scope Definition

#### Enhancement Type
- ✅ **Major Feature Modification**
- ✅ **UI/UX Overhaul**

#### Enhancement Description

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

#### Impact Assessment
- ✅ **Major Impact** (architectural changes required)

**Rationale:**
- Removes 2 full epics worth of categorization logic
- Changes core UX flow from wizard → balance sheet
- Shifts AI usage from categorization → suggestion/generation
- Requires new filtering/aggregation backend logic
- Simplifies user decision-making (2 actions vs 4 paths)

---

### Goals and Background Context

#### Goals
- Simplify UX by removing multi-step categorization wizard
- Provide single unified view of all RSA headlines for better decision-making
- Enable smart "replace with top performer" suggestions based on relevance and performance
- Support LLM variant generation for high-performing assets
- Reduce cognitive load: 2 actions (Replace Losers, Generate Variants) vs 4 paths (A/B/C/D)
- Maintain Apply/A/B Test approval options
- Fix existing bugs in filtering system
- Clean up codebase by removing unused categorization logic

#### Background Context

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

### Change Log

| Change | Date | Version | Description | Author |
|--------|------|---------|-------------|--------|
| Initial brownfield PRD | 2025-11-05 | v5.0 | Major UX pivot: Remove categorization, add balance sheet model | BMad Master |

---

## Requirements

### Functional Requirements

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

---

### Non-Functional Requirements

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

### Compatibility Requirements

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

## UI Enhancement Goals

### Integration with Existing UI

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

### Modified/New Screens and Views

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

### UI Consistency Requirements

**UC1**: Balance sheet table shall use shadcn/ui DataTable component with existing theme.

**UC2**: **Asset Text column shall be frozen/locked** while all other columns scroll horizontally.

**UC3**: Filter controls shall match existing form input styling (shadcn/ui Input, Select components).

**UC4**: Dropdown for replacement suggestions shall use shadcn/ui DropdownMenu or Select component and display metrics.

**UC5**: Action buttons shall follow existing button styles (primary/secondary variants).

**UC6**: Loading states for LLM operations shall use existing Spinner/Skeleton components.

**UC7**: Modal confirmations shall use existing Dialog component.

**UC8**: All new components shall be responsive (desktop-first, mobile deferred post-launch - see `docs/future-additions.md` #12).

---

## Technical Constraints and Integration Requirements

### Existing Technology Stack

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

### Integration Approach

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

### Code Organization and Standards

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

### Deployment and Operations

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

### Risk Assessment and Mitigation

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

## Epic and Story Structure

### Epic Approach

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

## Epic Details

### Epic 1: Remove Categorization & Brainstorming Logic (FIRST - CLEANUP)

**Epic Goal**: Remove all categorization and brainstorming code to clean up codebase and enable parallel development.

**Integration Requirements**:
- Ensure no broken imports/references after removal
- Update state management to remove category-related state
- Clean up API endpoints related to categorization
- Enable other dev to work in parallel after this epic

**Stories**:

#### Story 1.1: Remove AI Categorization Backend Logic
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

#### Story 1.2: Remove Categorization Frontend Components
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

#### Story 1.3: Remove Brainstorming/Path D Logic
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

#### Story 1.4: Remove 4-Path Replacement Panel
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

---

### Epic 2: Fix Existing Bugs (SECOND - STABILIZE)

**Epic Goal**: Stabilize codebase by fixing known bugs after cleanup, especially filtering issues.

**Integration Requirements**:
- Ensure filtering works correctly with existing schema (before new schema migration)
- Address performance issues if any
- Manual testing to catch regression issues from Epic 1

**Stories**:

#### Story 2.1: Fix Filtering Bugs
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

#### Story 2.2: Address Performance Issues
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

#### Story 2.3: Manual Testing & Bug Triage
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

---

### Epic 3: Re-Mock Data with New Schema

**Epic Goal**: Generate 2,000 mock assets (headlines only) with new schema (remove categories, add click/conversion/revenue data, add identifier fields).

**Integration Requirements**:
- Compatible with cleaned-up balance sheet UI
- Includes all FR2 columns
- Realistic performance distribution for testing

**Stories**:

#### Story 3.1: Define New Asset Schema
As a developer,
I want to define the new TypeScript interface for assets,
so that the schema includes all FR2 columns.

**Acceptance Criteria**:
1. Create `Asset` interface with fields: Asset Text, Asset Type (always "Headline"), Impressions, Clicks, Conversions, CTR, CVR, CPC, CPA, Cost/Conv, Rev/Conv, Rev, Cost, ROAS, Pin Position, Campaign, Ad Group, Ad ID
2. Remove category-related fields, Opportunities, Efficiency %
3. Type definitions compile successfully

**Integration Verification**:
- IV1: New schema matches FR2 requirements
- IV2: No category fields, Opportunities, or Efficiency present
- IV3: Backend and frontend use same schema (shared types)

---

#### Story 3.2: Generate 2,000 Mock Headlines
As a developer,
I want to generate 2,000 mock headlines with realistic data,
so that the balance sheet has sufficient data for testing.

**Acceptance Criteria**:
1. Generate 2,000 assets (all Asset Type = "Headline")
2. Populate all FR2 columns with realistic values
3. Include performance distribution (some high, some low performers)
4. Ensure variety in asset text (no exact duplicates globally)
5. Include Pin Position, Campaign, Ad Group, Ad ID for each asset

**Integration Verification**:
- IV1: Mock data loads successfully in backend
- IV2: Data includes full range of metrics
- IV3: Performance distribution allows testing both "replace losers" and "generate variants" features

---

#### Story 3.3: Integrate Mock Data into Backend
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

---

### Epic 4: Clean Up Balance Sheet UI

**Epic Goal**: Clean up existing balance sheet table UI and separate from "Generated UI" components.

**Integration Requirements**:
- Uses shadcn/ui DataTable component
- Integrates with `/api/assets` endpoint
- Supports multi-select for actions
- Asset Text column locked/frozen

**Stories**:

#### Story 4.1: Separate Balance Sheet from Generated UI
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

#### Story 4.2: Implement Frozen Asset Text Column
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

#### Story 4.3: Update Table with New Schema Columns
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

#### Story 4.4: Implement Multi-Select for Actions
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

### Epic 5: Build Replace Losers Logic (MOST DIFFICULT)

**Epic Goal**: Build the replacement suggestion system with LLM relevance matching and de-duplication. Find high-performing RELEVANT copy from other similar ad groups.

**Integration Requirements**:
- Integrates with OpenAI API for relevance matching
- Fetches full ad context for de-duping
- Displays suggestions with metrics in dropdown
- Suggests multiple options from other ad groups

**Stories**:

#### Story 5.1: Build Replacement Suggestions API Endpoint
As a developer,
I want to create `/api/suggestions` endpoint that returns 10 replacement suggestions from other ad groups,
so that users can select the best replacement for underperformers.

**Acceptance Criteria**:
1. Accept input: selected underperforming asset + ad context (Ad ID)
2. Fetch top performers from mock data (across all ad groups)
3. Use LLM to rank by relevance to target ad group/campaign context (find RELEVANT copy)
4. De-duplicate (exclude assets already in target ad - FR5)
5. Return 10 suggestions with metrics (from FR2)
6. Complete in <3 seconds (NFR3)

**Integration Verification**:
- IV1: Endpoint returns 200 OK with up to 10 suggestions
- IV2: Suggestions include all relevant metrics (from FR2)
- IV3: No duplicates from target ad present
- IV4: Suggestions are from other ad groups (not same ad group if possible)

---

#### Story 5.2: Build Replacement Panel UI
As a user,
I want to see a default replacement suggestion with a dropdown to select alternatives from other ad groups,
so that I can choose the best replacement for each underperformer.

**Acceptance Criteria**:
1. Display selected underperformers on left side (read-only)
2. For each underperformer, show:
   - Original text
   - Default suggestion (first from API) with metrics
   - Dropdown with up to 10 alternatives (show metrics, campaign, ad group in dropdown)
3. User can change selection via dropdown
4. "Apply to ads" and "Create A/B variants" buttons enabled

**Integration Verification**:
- IV1: Panel renders with suggestions
- IV2: Dropdown shows all options with metrics and identifiers
- IV3: User can change selection

---

#### Story 5.3: Implement De-dupe Logic (Fetch Ad Context)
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

#### Story 5.4: Implement LLM Relevance Matching
As a system,
I want to use LLM to find RELEVANT copy from other ad groups,
so that replacement suggestions make sense in the target ad context.

**Acceptance Criteria**:
1. Use OpenAI API to analyze target ad group/campaign context
2. Rank top performers by relevance (contextual fit, not just performance)
3. Prioritize assets from "similar" ad groups where possible
4. Pure LLM matching is acceptable for MVP (data-informed deferred to post-MVP - see `docs/future-additions.md` #3)

**Integration Verification**:
- IV1: LLM returns relevance scores
- IV2: Suggestions are contextually appropriate
- IV3: No generic/irrelevant suggestions

---

### Epic 6: Build Generate Variants Logic

**Epic Goal**: Build LLM variant generation feature to create slight variations of high-performing assets.

**Integration Requirements**:
- Integrates with OpenAI API
- Pure LLM inference (data-informed deferred)
- Returns multiple variants for selection

**Stories**:

#### Story 6.1: Build Variant Generation API Endpoint
As a developer,
I want to create `/api/generate-variants` endpoint that generates LLM variants,
so that users can get more value from high-performing assets.

**Acceptance Criteria**:
1. Accept input: selected high-performing asset(s)
2. Use OpenAI API to generate 3-5 variants per asset
3. Variants should be slight variations (emphasis, tone, wording)
4. Pure LLM inference (data-informed prompting deferred to post-MVP - see `docs/future-additions.md` #2)
5. Complete in <10 seconds (NFR4) with streaming feedback if applicable

**Integration Verification**:
- IV1: Endpoint returns variants successfully
- IV2: Variants are contextually relevant
- IV3: Streaming feedback works (if implemented)

---

#### Story 6.2: Build Variant Generation Panel UI
As a user,
I want to see LLM-generated variants for my high-performing assets,
so that I can select which variants to test.

**Acceptance Criteria**:
1. Display selected high-performers on left side
2. Display 3-5 variants per asset on right side
3. User can select which variants to use (checkboxes)
4. "Apply to ads" and "Create A/B variants" buttons enabled

**Integration Verification**:
- IV1: Panel renders with variants
- IV2: User can select/deselect variants
- IV3: Action buttons work

---

### Epic 7: Build Approval Actions (MOCKED)

**Epic Goal**: Implement approval flow for applying changes or creating A/B tests (fully mocked for MVP).

**Integration Requirements**:
- Mock Google Ads Experiment/Variant builder
- Confirmation modal
- Success feedback

**Stories**:

#### Story 7.1: Build Apply to Ads Action (Mock)
As a user,
I want to apply changes to ads directly,
so that replacements/variants are implemented.

**Acceptance Criteria**:
1. "Apply to ads" button triggers confirmation modal
2. Modal shows summary of changes
3. User confirms → Mock API call to apply changes
4. Success message displayed

**Integration Verification**:
- IV1: Modal displays correctly
- IV2: Mock API call succeeds
- IV3: Success message shows

---

#### Story 7.2: Build A/B Test Creation Action (Mock)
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

#### Story 7.3: Build Confirmation Modal & Success Feedback
As a user,
I want to see confirmation before applying changes,
so that I can review before committing.

**Acceptance Criteria**:
1. Confirmation modal shows:
   - List of changes (replacements or variants)
   - Action type (Apply or A/B Test)
   - Confirm/Cancel buttons
2. Success message after confirmation
3. User returned to balance sheet

**Integration Verification**:
- IV1: Modal matches existing Dialog component style
- IV2: Cancel button closes modal without changes
- IV3: Success state updates UI

---

## Future Additions

See **`docs/future-additions.md`** for comprehensive list of deferred features including:

**High Priority Post-MVP:**
1. Description Support (Headlines + Descriptions)
2. Data-Informed Variant Generation (FR6 enhancement)
3. Data-Informed Replacement Suggestions (FR9 enhancement)
4. "View All Headlines for This Ad" Panel (cohesion review UX)

**Medium Priority:**
5. Advanced De-duplication Logic (account-level, campaign-level)
6. Filter Presets & Saved Views (FR11 restoration)
7. Bulk Operations Enhancements
8. Performance Trends Over Time
9. Campaign-Level Insights

**Integrations:**
10. Google Ads API Integration (Real Data, not mocked)
11. Export to CSV/Excel

**UX Enhancements:**
12. Mobile Support
13. Dark Mode
14. Keyboard Shortcuts

**Testing & Quality:**
15. Automated Testing (Unit, Integration, E2E)
16. Performance Optimization (10,000+ assets)

**Security & Compliance:**
17. User Authentication & Authorization
18. Data Privacy & Compliance (GDPR)

---

## Summary: 7 Epics, ~21 Stories

**Epic 1**: Remove categorization & brainstorming (4 stories) - **FIRST**
**Epic 2**: Fix existing bugs (3 stories) - **SECOND**
**Epic 3**: Re-mock data with new schema (3 stories) - **Can parallelize**
**Epic 4**: Clean up balance sheet UI (4 stories) - **Existing, needs cleanup**
**Epic 5**: Build replace losers logic (4 stories) - **NEW - Most difficult**
**Epic 6**: Build generate variants logic (2 stories) - **NEW**
**Epic 7**: Build approval actions (3 stories) - **NEW - Mocked**

---

**Next Steps**: Begin Epic 1 (Remove Categorization) to enable parallel development.

**Parallelization Ready**: After Epic 1-2, you + other dev can split Epic 3-7.

**Future Tracking**: See `docs/future-additions.md` for post-MVP enhancements.

---

**Document Owner**: BMad Master
**Status**: Active Planning
**Review Date**: After Epic 1-2 completion

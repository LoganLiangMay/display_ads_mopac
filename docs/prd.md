# Marin Software - Ad Copy Optimization Tool (v7.0)

**Production Evolution PRD**

**Version**: 7.0 (Production Evolution)
**Date**: 2025-11-11
**Status**: Active Development - Multiple phases concurrent
**Previous Versions**:
- v6.0 (Refactor Edition) - 2025-11-10
- v5.0 (archived at `docs/archive/2025-11-05/`)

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

#### Phase 1-4 (Original v6.0 Refactor)
1. [Epic 1: Code Quality & Bug Fixes](./prd/epic-1-code-quality.md) - **Phase 1** (P0) - Partially complete ✅
2. [Epic 2: Google Ads Integration via Dispatcher](./prd/epic-2-google-ads-integration.md) - **Phase 2** (P0) - Not started
3. [Epic 3: AWS Secrets Migration](./prd/epic-3-aws-secrets-migration.md) - **Phase 3** (P1) - ✅ COMPLETE
4. [Epic 4: Lambda Deployment for ASH Integration](./prd/epic-4-lambda-deployment.md) - **Phase 4** (P2) - Not started
5. [Epic 5: ElastiCache Redis Caching & Background Sync](./prd/epic-5-redis-caching-infrastructure.md) - **Phase 2** (P0) - Partially complete ✅

#### Quality & AI Optimization (v7.0 additions)
6. [Epic 6: AI Optimization - Replace Losers](./prd/epic-6-ai-optimization-replace-losers.md) - **Quality Phase** (P1) - Not started
7. [Epic 7: Suggestion Quality & Trust](./prd/epic-7-suggestion-quality-trust.md) - **Quality Phase** (P1) - Not started

#### UX Enhancements (v7.0 additions)
8. [Epic 8: Date Range Picker Enhancement](./prd/epic-8-date-range-picker.md) - **UX Phase** (P0) - ✅ COMPLETE
9. [Epic 9: Raw CSV Export](./prd/epic-9-raw-csv-export.md) - **UX Phase** (P1) - In progress 🔄
10. [Epic 10: Google Ads Editor Upload Export](./prd/epic-10-google-ads-editor-export.md) - **UX Phase** (P2) - Not started

#### Archived Epics (v5.0)
- See `docs/archive/2025-11-05/` for original v5.0 epic structure

### Future Planning
- [Future Additions](./future-additions.md)

---

## Quick Summary

**Enhancement Type**: Production Evolution (v6.0 → v7.0)

**What's Complete (v7.0)**:
- ✅ Epic 3: AWS Secrets Manager + OpenRouter migration (Phase 3)
- ✅ Epic 8: Google Ads-style date range picker (UX Phase)
- ✅ Epic 5.3: Background embedding worker with date-range caching (Phase 2)
- ✅ Epic 1 (Partial): Code quality improvements (stories 1.5, 1.7)

**What's In Progress**:
- 🔄 Epic 9: Raw CSV export with performance metrics (UX Phase)
- 🔄 Epic 1: Code quality & bug fixes (remaining stories)
- 🔄 Epic 5: Redis caching infrastructure (remaining stories)

**What's Planned**:
- 📋 Epic 2: Google Ads API integration via Dispatcher (Phase 2)
- 📋 Epic 4: Lambda deployment for ASH integration (Phase 4)
- 📋 Epic 6 & 7: AI optimization and suggestion quality (Quality Phase)
- 📋 Epic 10: Google Ads Editor upload export (UX Phase)

**Impact**: Major (architectural evolution, production infrastructure)

**Epic Structure**: 10 Epics across 6 Phases (Original 4 + UX + Quality)

**Total Stories**: ~60+ stories across all epics

**Current Status**: Multiple phases concurrent (pragmatic delivery approach)

---

## Key Documents

- **For Product Managers**: Start with [Intro Project Analysis](./intro-project-analysis-and-context.md) and [Requirements](./requirements.md)
- **For UX Designers**: Review [UI Enhancement Goals](./ui-enhancement-goals.md)
- **For Engineers**: Read [Technical Constraints](./technical-constraints-and-integration-requirements.md) and individual epic files
- **For Future Planning**: See [Future Additions](./future-additions.md)

---

## Execution Strategy

### Completed Work (v7.0)

✅ **Epic 3: AWS Secrets Migration** (Phase 3)
- OpenRouter migration complete
- AWS Secrets Manager integration live
- Pinecone credentials secured

✅ **Epic 8: Date Range Picker** (UX Phase)
- Google Ads-style dual-panel UI complete
- Date-range filtering integrated with backend
- June 5, 2025 data constraint enforced

✅ **Epic 5.3: Background Embedding Worker**
- Date-range caching implemented
- Incremental embedding strategy working
- Daily sync at 2am configured

### In Progress

🔄 **Epic 1: Code Quality & Bug Fixes** (Phase 1)
- Stories 1.5, 1.7 complete
- Remaining bug fixes and technical debt cleanup in progress

🔄 **Epic 9: Raw CSV Export** (UX Phase)
- Story 9.2 in draft
- CSV export with performance metrics

🔄 **Epic 5: Redis Caching** (Phase 2)
- Story 5.3 complete (background worker)
- Remaining Redis infrastructure stories pending

### Upcoming Priorities

📋 **Phase 2: Google Ads Integration (Epic 2)**
- Real asset data from Dispatcher
- Batch write operations
- Label and experiment management

📋 **Phase 4: Lambda Deployment (Epic 4)**
- AWS Lambda functions for ASH integration
- Function URLs for direct HTTP access
- CloudWatch monitoring

📋 **Quality Phase: AI Optimization (Epics 6, 7)**
- Suggestion quality improvements
- Trust signals and transparency
- Performance optimization

---

**Current Approach**: Pragmatic concurrent execution - delivering UX improvements (Epic 8, 9) while infrastructure builds out (Epics 1, 5) to unblock production deployment (Epics 2, 4)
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
# Refactor Epic Structure (v6.0)

## Overview

This refactor pivots from the v5.0 feature-addition approach to an **improvement-focused refactor** that prepares Copy Refresh for production deployment and integration with the ASH ecosystem.

**Key Decision**: Per ADR-001 (Improvement-Focused Refactor), we prioritize:
1. Code quality and bug fixes
2. Real Google Ads integration
3. Production readiness (testing, optimization)
4. Deployment architecture (Lambda functions)

---

## Phase Structure

### Phase 1: Code Quality & Bug Fixes
**Epic 1** - Fix critical bugs, remove technical debt, clean up codebase
- **Status**: In Progress
- **Priority**: P0 - CRITICAL
- **Story Points**: 20
- **Effort**: 11-16 hours dev + 5.5 hours testing

### Phase 2: Google Ads Integration
**Epic 5** (Redis Caching) → **Epic 2** (Google Ads API)
- **Status**: Not Started
- **Priority**: P0 - CRITICAL
- **Story Points**: 14 (Epic 5: 6, Epic 2: 8)
- **Effort**: 10-14 hours dev + 4 hours testing
- **Note**: Epic 5 must complete before Epic 2

### Phase 3: AI Quality & Production Readiness
**Epic 3** - Optimize AI, add testing framework, migrate to OpenRouter
- **Status**: Not Started
- **Priority**: P1 - HIGH
- **Story Points**: 20-21
- **Effort**: 12.5-18 hours dev + 5.5-7.5 hours testing

### Phase 4: Lambda Deployment
**Epic 4** - Deploy as AWS Lambda functions for ASH Express integration
- **Status**: Not Started
- **Priority**: P2 - MEDIUM
- **Story Points**: 13-15
- **Effort**: 16-24 hours (2-3 days)

---

## Epic Details

### Epic 1: Code Quality & Bug Fixes

**Full Documentation**: [Epic 1: Code Quality & Bug Fixes](./prd/epic-1-code-quality.md)

**Epic Summary**:
Fix critical bugs in the replacement suggestion engine, remove technical debt, and clean up unused code from v4 migration. This epic must be completed before Phase 2 (Google Ads API Integration) to ensure a stable foundation.

**Key Stories** (9 total):
1. Fix Suggestion Mapping Bug (P0 - CRITICAL)
2. Audit and Remove Unused Components
3. Create Centralized Configuration
4. Replace Variant ID Counter with UUID
5. Add Cache Invalidation
6. Remove Hardcoded Metric Thresholds
7. Code Refactor Audit and Cleanup
8. Clarify and Standardize Naming Conventions
9. Optimize Pinecone with Unique Headline Vectors

**Success Metrics**:
- ✅ Suggestion mapping returns SAME top suggestions for all selected assets
- ✅ Zero unused components in codebase
- ✅ All configuration centralized in `config.ts`
- ✅ Zero global mutable state in services
- ✅ All functions follow single responsibility principle

---

### Epic 2: Google Ads Integration via Dispatcher

**Full Documentation**: [Epic 2: Google Ads Integration](./prd/epic-2-google-ads-integration.md)

**Epic Summary**:
Integrate Copy Refresh with Google Ads API via Dispatcher for real asset data, bi-directional sync, and production-ready write operations. Replace mock data with real Google Ads assets.

**Key Stories** (8 total):
1. Set Up Dispatcher Service Integration
2. Fetch Real Asset Data from Google Ads
3. Build Asset Approval Write Operations
4. Build Label Management Operations
5. Build Experiment Creation Operations
6. Add Error Handling and Retry Logic
7. Integration Testing with Google Ads Sandbox
8. Performance Monitoring and Logging

**Prerequisites**:
- Epic 1 (Code Quality) must be complete

**Recommended (but optional)**:
- Epic 5 (Redis Caching) - provides persistence, scale, background sync (can use in-memory cache without it)

**Success Metrics**:
- ✅ Real asset data fetched from Google Ads API
- ✅ Batch write operations working (assets, labels, experiments)
- ✅ Error handling with exponential backoff
- ✅ End-to-end integration tested

---

### Epic 3: AI Quality & Production Readiness

**Full Documentation**: [Epic 3: AI Quality & Production Readiness](./prd/epic-3-ai-quality-production-readiness.md)

**Epic Summary**:
Optimize AI prompt engineering for better quality, lower cost, and faster response times, migrate to OpenRouter unified API gateway, AND establish automated testing framework for production readiness.

**Key Stories** (7 total):
1. Optimize Prompt Templates (30-50% cost reduction)
2. Add Character Limit Pre-Enforcement
3. Implement Structured Output (JSON reliability)
4. Add Rate Limiting for External APIs
5. Implement Unit Test Framework (Vitest + Jest) - P0 CRITICAL
6. Add Integration Documentation
7. Migrate to OpenRouter (unified API gateway) - P0 CRITICAL

**Execution Order**:
1. **First**: Story 3.5 (Test Framework) - establish testing before changes
2. **Second**: Story 3.7 (OpenRouter Migration) - switch to final platform
3. **Then**: Stories 3.1-3.4 (AI optimizations) - with test safety net
4. **Finally**: Story 3.6 (Documentation)

**Success Metrics**:
- ✅ All AI calls migrated to OpenRouter
- ✅ Prompts reduced by 30-50% in length
- ✅ Test framework established (>50% coverage)
- ✅ Zero JSON parsing failures
- ✅ Cost reduced by 20-30%

---

### Epic 4: Lambda Deployment for ASH Integration

**Full Documentation**: [Epic 4: Lambda Deployment](./prd/epic-4-lambda-deployment.md)

**Epic Summary**:
Deploy Copy Refresh service as multiple AWS Lambda functions with Function URLs to enable ASH Express server integration. Converts existing Express.js backend into independently deployable Lambda functions.

**Key Stories** (5 total):
1. Set Up Lambda Infrastructure
2. Convert Express Routes to Lambda Handlers
3. Deploy and Configure Lambda Functions
4. ASH Express Integration Testing
5. Production Deployment and Monitoring

**Architecture**:
```
ASH Express Server → Lambda Function URLs:
  ├─ copy-refresh-fetch-assets
  ├─ copy-refresh-suggestions
  ├─ copy-refresh-variants
  ├─ copy-refresh-apply-changes
  ├─ copy-refresh-labels
  └─ copy-refresh-experiments
```

**Prerequisites**:
- Epic 2 (Google Ads Integration) must be complete
- Epic 3 (AI Quality & Testing) must be complete

**Success Metrics**:
- ✅ All 6 Lambda functions deployed
- ✅ ASH Express successfully calls Lambda endpoints
- ✅ Latency <2s fetch, <5s suggestions, <10s variants
- ✅ Costs within budget (<$50/month)

---

### Epic 5: ElastiCache Redis Caching & Background Sync

**Full Documentation**: [Epic 5: Redis Caching Infrastructure](./prd/epic-5-redis-caching-infrastructure.md)

**Epic Summary**:
Build AWS ElastiCache Redis caching infrastructure with background sync worker to handle 100,000+ Google Ads assets without performance bottlenecks. Implements incremental embedding strategy for Pinecone RAG pipeline.

**Key Stories** (4 total):
1. Set Up ElastiCache Redis Integration (P0 - blocks all others)
2. Migrate Assets Caching to Redis
3. Build Background Sync Worker with Incremental Embedding
4. Add Redis-Based Rate Limiting (Optional)

**Prerequisites**:
- AWS ElastiCache provisioned by infrastructure team
- `REDIS_URL` environment variable configured

**Success Metrics**:
- ✅ Server starts in <1 second (non-blocking)
- ✅ ElastiCache Redis caching with 24-hour TTL
- ✅ Background sync handles 100k assets in <2 minutes
- ✅ Incremental embedding reduces costs by 99%
- ✅ Per-account data isolation (Pinecone namespaces)

**Note**: Epic 5 is recommended but OPTIONAL for Epic 2. Epic 2 can use in-memory cache if ElastiCache is not ready. Upgrade to Redis later for production scale.

---

## Epic Dependency Graph

```
Epic 1 (Code Quality) ← REQUIRED FIRST
    ↓
    ├──→ Epic 2 (Google Ads Integration) ← Can start with in-memory cache
    │       ↓
    │       ├──→ Epic 3 (AI Quality & Testing)
    │       │       ↓
    │       └──→ Epic 4 (Lambda Deployment)
    │
    └──→ Epic 5 (Redis Caching) ← OPTIONAL enhancement for Epic 2
            ↓ (upgrade path)
         Epic 2 (with Redis)
```

**Execution Order (MVP Path - Fast)**:
1. Phase 1: Epic 1 (Code Quality) ← Complete first
2. Phase 2: Epic 2 (Google Ads) - use in-memory cache ← Start now
3. Phase 3: Epic 3 (AI Quality & Testing)
4. Phase 4: Epic 4 (Lambda Deployment)
5. **Later**: Epic 5 (Redis) - upgrade to production scale

**Execution Order (Production Path - Redis First)**:
1. Phase 1: Epic 1 (Code Quality)
2. Phase 2: Epic 5 (Redis) → Epic 2 (Google Ads with Redis)
3. Phase 3: Epic 3 (AI Quality & Testing)
4. Phase 4: Epic 4 (Lambda Deployment)

---

## Related Documentation

### Architecture Decision Records (ADRs)
- [ADR-001: Improvement-Focused Refactor](./architecture/adr-001-improvement-refactor.md)
- [ADR-003: Lambda Service Boundary](./architecture/adr-003-lambda-service-boundary.md)

### Architecture Documentation
- [Architecture Overview](./architecture.md)
- [Architecture Index](./architecture/index.md) - Sharded architecture sections
- [RAG Embedding Strategy](./architecture/rag-embedding-strategy.md)
- [Integration Summary Plan](./architecture/integration-summary-plan.md)
- [Coding Standards](./architecture/coding-standards.md)
- [Testing Strategy](./architecture/testing-strategy.md)
- [Feature Flags](./architecture/feature-flags.md)
- [Source Tree](./architecture/source-tree.md)

### Story Documentation
All stories are documented in `docs/stories/` with format: `{epic}.{story}.{title}.md`

---

## Archived Documentation (v5.0)

The original v5.0 PRD focused on feature additions (balance sheet, replace losers, generate variants). This has been archived at:
- `docs/archive/2025-11-05/`

The v6.0 refactor pivots to production readiness and ASH integration per ADR-001.

---

**Document Owner**: BMad Orchestrator
**Last Updated**: 2025-11-10
**Status**: Active Development (Phase 1)

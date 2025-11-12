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

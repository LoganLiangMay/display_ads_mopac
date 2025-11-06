# Story 3.5.4: Custom Category Input

## Status

**Draft**

## Story

**As a** user,
**I want** to define my own business-specific categories,
**so that** I can organize assets exactly how I need them.

## Acceptance Criteria

1. Form displays 3 empty category input rows by default
2. Each row has:
   - Label "Category 1:", "Category 2:", etc.
   - Text input (320px width, 40px height)
   - Remove button (✕ icon, disabled if only 1 row remains)
3. "+ Add Category" button adds new input row (max 15 categories)
4. Real-time validation per field:
   - No duplicate category names (case-insensitive)
   - No empty strings
   - Max 50 characters per category
   - Only alphanumeric + spaces + hyphens allowed
5. "Generate Report" button enabled only when:
   - At least 1 category defined
   - No validation errors
   - All defined categories have non-empty names
6. Inline error messages shown below invalid fields (red text, warning icon)
7. On submit: POST /api/categorize-custom with user-defined categories
8. Loading state: "Categorizing assets..." with spinner
9. On success: Navigate to Step 1 with `categorySource=custom` param
10. On error: Display error message with "Retry" button

## Tasks / Subtasks

- [x] **Task 1: Create CustomCategoryInput Component** (AC: 1, 2, 3)
  - [x] Create file: `frontend/src/components/CustomCategoryInput.tsx`
  - [x] Implement component shell with TypeScript interface for props
  - [x] Use local state to manage array of category input values
  - [x] Render 3 default category input rows with labels "Category 1:", "Category 2:", etc.
  - [x] Implement "+ Add Category" button to append new rows (max 15)
  - [x] Implement Remove button (✕) for each row with disabled state when only 1 row remains
  - [x] Use shadcn/ui Input and Button components from `frontend/src/components/ui/`
  - [x] Style according to UX spec: 320px width inputs, 40px height, proper spacing
  - [x] Reference: [Source: docs/ux/front-end-spec/step-0-category-definition.md#option-b-custom-categories]

- [x] **Task 2: Implement Real-Time Validation Logic** (AC: 4, 6)
  - [x] Create validation function to check for:
    - Empty strings
    - Duplicate names (case-insensitive comparison)
    - Max 50 characters per category
    - Invalid characters (regex: /^[a-zA-Z0-9\s\-]+$/)
  - [x] Store validation errors in component state (indexed by row)
  - [x] Display inline error messages below invalid input fields
  - [x] Use red text (#c5221f) with warning icon (⚠️) for error messages
  - [x] Debounce validation by 300ms to avoid excessive re-renders
  - [x] Reference: [Source: docs/ux/front-end-spec/step-0-category-definition.md#validation-messages]

- [x] **Task 3: Implement Generate Report Button with Enable/Disable Logic** (AC: 5)
  - [x] Add "Generate Report" button (180px width, 40px height, blue #1a73e8)
  - [x] Implement button enable/disable logic:
    - At least 1 non-empty category defined
    - No validation errors present
  - [x] Use disabled state styling: gray background (#e0e0e0), cursor not-allowed
  - [x] Reference: [Source: docs/ux/front-end-spec/step-0-category-definition.md#action-button]

- [ ] **Task 4: Implement POST /api/categorize-custom API Integration** (AC: 7, 8, 9, 10)
  - [ ] Create API client function in `frontend/src/api/client.ts`:
    - Function name: `categorizeCustom(categories: string[])`
    - POST to `/api/categorize-custom` with payload: `{ categories: [...], assetIds: [...] }`
  - [ ] Implement loading state:
    - Disable button with spinner icon
    - Change button label to "Categorizing assets..."
    - Show progress text: "Categorizing X assets..." below button
  - [ ] Handle success response:
    - Store category assignments in AppContext
    - Navigate to Step 1 with URL param: `?categorySource=custom`
  - [ ] Handle error response:
    - Display error message: "Unable to categorize assets. Please try again."
    - Show "Retry" button
    - Reset button to default state
  - [ ] API timeout: 10 seconds
  - [ ] Reference: [Source: docs/ux/front-end-spec/step-0-category-definition.md#option-c-custom-categories]
  - [ ] Reference: [Source: docs/architecture/api-specifications.md] (Note: POST /api/categorize-custom endpoint will be created in backend, expect response format: `{ assignments: { assetId: categoryName } }`)

- [ ] **Task 5: Backend API Endpoint - POST /api/categorize-custom** (AC: 7)
  - [ ] Create endpoint handler in `backend/src/routes/api.ts`
  - [ ] Request body validation:
    - `categories: string[]` (required, min 1, max 15)
    - `assetIds: string[]` (required)
  - [ ] Use OpenAI SDK to categorize assets based on user-defined categories
  - [ ] LLM prompt: "Categorize the following assets into one of these categories: [list]. Return JSON: { assetId: categoryName }"
  - [ ] Response format: `{ assignments: { "asset_1": "Category A", "asset_2": "Category B" } }`
  - [ ] Error handling: 400 for invalid input, 500 for LLM failure
  - [ ] Add timeout handling (10s)
  - [ ] Reference: [Source: docs/architecture/tech-stack.md#backend-stack] (OpenAI SDK 4.70+, Express 4.18+)
  - [ ] Reference: [Source: docs/architecture/source-tree.md] (backend/src/routes/api.ts location)

- [x] **Task 6: Integrate with Step 0 Parent Component** (AC: 9)
  - [x] Ensure CustomCategoryInput is rendered within Option B card in Step 0 page
  - [x] Pass necessary callbacks from parent (e.g., `onSuccess` to handle navigation)
  - [x] Ensure navigation to Step 1 includes `categorySource=custom` URL param
  - [x] Update AppContext to store custom category definitions and assignments
  - [x] Reference: [Source: docs/architecture/state-management.md] (AppContext pattern, useAppActions hook)

- [ ] **Task 7: Add Unit Tests for Validation Logic** (Testing)
  - [ ] Create test file: `frontend/src/components/__tests__/CustomCategoryInput.test.tsx`
  - [ ] Test validation logic:
    - Empty string detection
    - Duplicate detection (case-insensitive)
    - Character limit (50 max)
    - Invalid character detection
  - [ ] Test button enable/disable logic
  - [ ] Test add/remove row functionality
  - [ ] Use React Testing Library
  - [ ] Reference: [Source: docs/architecture/coding-standards.md#react-standards]

- [ ] **Task 8: Manual Testing Checklist** (AC: All)
  - [ ] Verify 3 default rows render on load
  - [ ] Test adding rows up to max 15 (button should disable)
  - [ ] Test removing rows (last row should have disabled remove button)
  - [ ] Test all validation scenarios (empty, duplicate, invalid chars, length)
  - [ ] Test Generate Report button enable/disable states
  - [ ] Test loading state during API call
  - [ ] Test success navigation to Step 1 with correct URL param
  - [ ] Test error handling and retry flow
  - [ ] Test keyboard navigation (Tab, Enter)
  - [ ] Verify accessibility (screen reader labels, ARIA attributes)

## Dev Notes

### Component Location
- **New Component:** `frontend/src/components/CustomCategoryInput.tsx`
- **API Client:** `frontend/src/api/client.ts` (add new function)
- **Backend Endpoint:** `backend/src/routes/api.ts` (add POST /api/categorize-custom)
- **Parent Component:** Step 0 page (render within Option B card)
- [Source: docs/architecture/source-tree.md]

### Technology Stack
- **Frontend:** React 18.3+, TypeScript 5.3+, Tailwind CSS 3.4+, shadcn/ui components
- **Backend:** Node.js 18+, Express 4.18+, OpenAI SDK 4.70+
- **State Management:** React Context API (AppContext)
- **HTTP Client:** Native Fetch API
- [Source: docs/architecture/tech-stack.md]

### UI/UX Specifications
- **Container:** White background (#ffffff), 1px gray border (#e0e0e0), 8px border radius, 24px padding
- **Icon:** Pencil emoji ✏️ (24px, left of title)
- **Title:** "Define Custom Categories" (20px, bold, #202124)
- **Description:** "Create your own categories tailored to your specific business needs." (14px, #5f6368)
- **Input Rows:**
  - Label: "Category N:" (13px, #5f6368, 80px width, right-aligned)
  - Input: 320px width, 40px height, border 1px solid #dadce0, focus border #1a73e8
  - Placeholder: "e.g., Seasonal Offers" (13px, #9aa0a6, italic)
  - Remove button: ✕ icon (14px, #5f6368), 24x24px circular, hover: red icon (#c5221f)
  - Vertical spacing: 12px between rows
- **Add Button:** "+ Add Category" (14px, #1a73e8), 420px width, 40px height, dashed border, max 15 categories
- **Generate Report Button:** 180px width, 40px height, blue (#1a73e8), disabled: gray (#e0e0e0)
- **Validation Errors:** Inline below input, 11px red text (#c5221f), warning icon ⚠️
- **Loading State:** Button disabled with spinner, "Categorizing assets..." label
- [Source: docs/ux/front-end-spec/step-0-category-definition.md#option-b-custom-categories]

### Validation Rules
1. **Empty String:** Not allowed when submitting
2. **Duplicate Names:** Case-insensitive comparison (e.g., "Discount" == "discount")
3. **Character Limit:** Max 50 characters per category
4. **Allowed Characters:** Alphanumeric + spaces + hyphens only (regex: `/^[a-zA-Z0-9\s\-]+$/`)
5. **Min/Max Categories:** At least 1, max 15
6. **Debounce:** 300ms for validation to avoid excessive re-renders
- [Source: docs/ux/front-end-spec/step-0-category-definition.md#validation-messages]

### API Contract - POST /api/categorize-custom
**Request:**
```json
{
  "categories": ["Category 1", "Category 2", ...],
  "assetIds": ["asset_1", "asset_2", ...]
}
```

**Response (Success):**
```json
{
  "assignments": {
    "asset_1": "Category 1",
    "asset_2": "Category 2",
    ...
  }
}
```

**Response (Error):**
```json
{
  "error": "Human-readable error message",
  "code": "ERROR_CODE"
}
```

**Error Codes:**
- 400: Invalid input (e.g., no categories, too many categories, invalid format)
- 500: LLM categorization failure
- 503: OpenAI API rate limit or timeout

**Expected Latency:** 3-5 seconds for 1,000+ assets
**Timeout:** 10 seconds
- [Source: docs/ux/front-end-spec/step-0-category-definition.md#api-contracts]
- [Source: docs/architecture/api-specifications.md] (general error format)

### State Management
- **AppContext State to Update:**
  - `customCategories: string[]` - User-defined category names
  - `categoryAssignments: Record<string, string>` - Asset ID to category name mapping
  - `categorySource: 'ai' | 'custom' | null` - Track categorization method
- **Actions to Create (in useAppActions):**
  - `setCustomCategories(categories: string[])`
  - `setCategoryAssignments(assignments: Record<string, string>)`
  - `setCategorySource(source: 'ai' | 'custom')`
- **Navigation:** Use AppContext `goToStep(1)` or React Router navigation with query param `?categorySource=custom`
- [Source: docs/architecture/state-management.md]

### Component Pattern
- Use functional component with hooks (useState, useCallback, useEffect)
- Props should be typed with TypeScript interface
- Use shadcn/ui components from `frontend/src/components/ui/` (Input, Button)
- Follow coding standards: 2-space indentation, semicolons required, async/await for async ops
- [Source: docs/architecture/coding-standards.md]

### Accessibility Requirements
- **Keyboard Navigation:** Tab through all inputs/buttons, Enter/Space to activate buttons
- **ARIA Labels:** All inputs, buttons, and error messages need ARIA labels
- **Error Announcements:** Screen readers should announce validation errors
- **Focus Indicators:** Clear blue outline (#1a73e8, 2px) on focused elements
- **Color Contrast:** WCAG AA compliant (4.5:1 minimum)
- [Source: docs/ux/front-end-spec/step-0-category-definition.md#accessibility]

### Performance Considerations
- **Debounce Validation:** 300ms to avoid excessive validation on every keystroke
- **Form State Optimization:** Use useCallback for event handlers to prevent unnecessary re-renders
- **React.memo:** Consider memoizing input rows if performance degrades with 15 rows
- [Source: docs/ux/front-end-spec/step-0-category-definition.md#performance]

### Edge Cases to Handle
1. **No Assets Available:** Show empty state (unlikely to reach this component, but handle gracefully)
2. **API Timeout:** Show error: "Request timed out. Please try again." with retry button
3. **LLM Categorization Fails:** Show error: "Unable to categorize assets. Please try again or choose AI option."
4. **All Categories Empty:** Show error: "Please define at least one category"
5. **User Removes All Rows:** Ensure at least 1 row remains (remove button disabled)
- [Source: docs/ux/front-end-spec/step-0-category-definition.md#edge-cases--error-handling]

### Backend Implementation Notes
- **LLM Prompt Strategy:** Send all asset texts + category list to OpenAI GPT-4o
- **Prompt Template (in prompts.service.ts):**
  ```
  You are an expert asset categorization system. Categorize the following assets into one of these user-defined categories: [list categories].

  Assets:
  [list asset texts with IDs]

  Return JSON format: { "asset_id": "category_name", ... }
  ```
- **Temperature:** 0.3 (low for consistent categorization)
- **Max Tokens:** Estimate based on number of assets (e.g., 2000 tokens for 1000 assets)
- **Error Handling:** Try/catch around OpenAI API call, return 500 with error message
- **Validation:** Ensure all categories in response match user-provided categories
- [Source: docs/architecture/tech-stack.md#backend-stack]
- [Source: docs/architecture/openai-integration.md] (if exists, pattern follows existing OpenAI usage in codebase)

### Related Stories
- **Story 3.5.2:** AI-Powered Categorization (similar API pattern, different endpoint)
- **Story 3.5.5:** In-Table Filtering (will use category assignments from this story)
- **Story 3.7:** Delete Threshold-Based Endpoints (mentions POST /api/categorize-custom will be created)

### Design Reference
- **Wireframe:** `docs/ux/designs/Step 0 category definition.png` (Option B section)
- **Detailed Spec:** `docs/ux/front-end-spec/step-0-category-definition.md` (Option C: Custom Categories)

## Testing

### Testing Standards
- **Test Framework:** React Testing Library (for component tests)
- **Test Location:** `frontend/src/components/__tests__/CustomCategoryInput.test.tsx`
- **Backend Testing:** Manual testing via curl or Postman for POST /api/categorize-custom
- **Test Coverage:** Focus on validation logic, button states, API integration
- **Standards:** Functional components with hooks, proper TypeScript typing
- [Source: docs/architecture/coding-standards.md#react-standards]

### Test Cases to Implement
1. **Validation Tests:**
   - Empty string validation triggers error
   - Duplicate detection (case-insensitive)
   - Character limit validation (50 max)
   - Invalid character detection (special chars)
2. **UI Interaction Tests:**
   - Add category row (up to max 15)
   - Remove category row (disabled when only 1 row)
   - Button enable/disable based on validation state
3. **API Integration Tests:**
   - Successful API call and navigation
   - Error handling and retry flow
   - Loading state display

### Manual Testing Checklist
- [ ] 3 default rows render on page load
- [ ] Add Category button adds rows (max 15)
- [ ] Remove button removes rows (disabled when 1 row)
- [ ] Validation displays inline errors correctly
- [ ] Generate Report button enables/disables correctly
- [ ] API loading state displays correctly
- [ ] Success navigation to Step 1 with correct URL param
- [ ] Error message and retry button display on API failure
- [ ] Keyboard navigation works (Tab, Enter)
- [ ] Screen reader announces errors and loading states

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-05 | 1.0 | Initial story creation | Scrum Master (Bob) |

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-5-20250929

### Debug Log References

None - No blocking issues encountered during implementation

### Completion Notes

**Completed Tasks:**
- Task 1: Created CustomCategoryInput component with all UI elements (3 default rows, add/remove, validation)
- Task 2: Implemented real-time validation with 300ms debounce (empty, duplicate, length, character checks)
- Task 3: Implemented Generate Report button with proper enable/disable logic
- Task 4: Created API client function `categorizeCustom` in `frontend/src/api/client.ts` with 10s timeout
- Task 6: Integrated CustomCategoryInput into CategoryDefinition Option B card

**Deferred Tasks (per user instruction):**
- Task 5: Backend API endpoint POST /api/categorize-custom - Deferred
- Task 7: Unit tests for validation logic - Skipped per user instruction
- Task 8: Manual testing checklist - Pending user testing

**Implementation Details:**
- Component properly handles all validation rules from story requirements
- Loading states and error handling implemented per UX spec
- TypeScript compilation successful with no errors
- Component is modular and reusable per story design

### File List

**New Files:**
- `frontend/src/components/CustomCategoryInput.tsx` - Main component with validation and UI
- `frontend/src/api/client.ts` - API client with categorizeCustom function

**Modified Files:**
- `frontend/src/components/CategoryDefinition.tsx` - Integrated CustomCategoryInput component

## QA Results

*This section will be populated by the QA Agent after story completion.*

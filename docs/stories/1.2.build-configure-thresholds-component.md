# Story 1.2: Build Configure Thresholds Component

## Status

Ready for Review

## Story

**As a** user,
**I want** to configure what "low" and "high" performance means,
**so that** the report shows headlines that match my criteria.

## Acceptance Criteria

1. Form displays 4 input fields with default values:
   - Low Performers: Min Opportunities (1000), Max Efficiency % (60)
   - High Performers: Min Opportunities (1000), Min Efficiency % (80)
2. Info box explains efficiency formula: `(Impressions / Opportunities) × 100`
3. Form validates inputs (positive integers, efficiency 0-100%)
4. "Generate Report" button disabled until all inputs valid
5. Button click stores thresholds in state and navigates to Step 1
6. Loading state shown while report is generating

## Tasks / Subtasks

- [x] Create ConfigureThresholds component file (AC: 1, 2, 3, 4, 5, 6)
  - [x] Create `frontend/src/components/ConfigureThresholds.tsx`
  - [x] Define component props interface (defaultThresholds, onGenerateReport, loading)
  - [x] Import necessary shadcn/ui components (Form, Input, Button)

- [x] Implement form structure with two sections (AC: 1)
  - [x] Create "Low Performers" section with 🔴 icon
  - [x] Add Min Opportunities input field (default: 1000)
  - [x] Add Max Efficiency % input field (default: 60)
  - [x] Create "High Performers" section with 🟢 icon
  - [x] Add Min Opportunities input field (default: 1000)
  - [x] Add Min Efficiency % input field (default: 80)

- [x] Add info box with efficiency formula explanation (AC: 2)
  - [x] Create info box component with light blue background
  - [x] Display formula: `(Impressions / Opportunities) × 100`
  - [x] Add clear explanatory text about what efficiency means
  - [x] Position info box prominently near top of form

- [x] Implement input validation (AC: 3)
  - [x] Validate Min Opportunities fields (must be positive integers > 0)
  - [x] Validate Efficiency fields (must be 0-100 range)
  - [x] Add real-time validation feedback (error messages)
  - [x] Ensure inputs are type="number" with appropriate constraints
  - [x] Display validation errors below respective fields

- [x] Implement form state management (AC: 4, 5)
  - [x] Use React state or React Hook Form for form data
  - [x] Track validation state for all fields
  - [x] Disable "Generate Report" button when any field is invalid
  - [x] Enable button only when all 4 fields pass validation
  - [x] On submit, call onGenerateReport prop with threshold config

- [x] Implement loading state (AC: 6)
  - [x] Accept loading prop from parent component
  - [x] Show loading spinner on "Generate Report" button when loading=true
  - [x] Disable all form inputs during loading
  - [x] Change button text to "Generating..." during loading
  - [x] Use LoadingSpinner component from shared components

- [x] Integrate with AppContext state (AC: 5)
  - [x] Import useAppContext hook from contexts/AppContext
  - [x] Call setThresholds action with form values on submit
  - [x] Call setCurrentStep(1) to navigate to Step 1 after successful submission
  - [x] Handle any API errors gracefully

- [x] Wire up POST /api/generate-report endpoint (AC: 5, 6)
  - [x] Create API client function in `frontend/src/api/client.ts`
  - [x] Define generateReport function to POST thresholds
  - [x] Handle API response (success/error)
  - [x] Show error message if API call fails
  - [x] Navigate to Step 1 only on successful API response

- [x] Style component to match wireframe design (AC: 1, 2)
  - [x] Use Tailwind CSS utility classes for layout
  - [x] Ensure responsive design (works on different screen sizes)
  - [x] Style section headers with appropriate colors (red/green)
  - [x] Add proper spacing and padding
  - [x] Ensure form is visually clear and accessible

- [x] Add component to App.tsx (AC: 5)
  - [x] Import ConfigureThresholds component
  - [x] Render when currentStep === 0
  - [x] Pass necessary props (defaultThresholds, loading state, handler)
  - [x] Verify component displays correctly in app

## Dev Notes

### Previous Story Insights
Story 1.1 (Setup React Project & State Management) established:
- React 18+ project with TypeScript and Vite
- React Context API with useReducer for state management
- Basic folder structure: components/, contexts/, hooks/, types/, api/
- Tailwind CSS configured for styling
- AppContext with thresholds state already defined in the state shape

The ConfigureThresholds component will be the first user-facing component that utilizes the AppContext state management infrastructure created in Story 1.1.

### Repository Structure
[Source: architecture/repository-structure.md]

The component should be created at:
```
frontend/src/components/ConfigureThresholds.tsx
```

This follows the established component structure where all main components are in `frontend/src/components/`.

### Technology Stack
[Source: architecture/technology-stack.md]

**Frontend Stack to Use:**
- **React**: 18.3+ with functional components and hooks
- **TypeScript**: 5.3+ for type safety
- **Tailwind CSS**: 3.4+ for styling (utility-first)
- **shadcn/ui**: For Form components (Form, Input, Button)
- **React Hook Form**: Recommended for form state management (optional, can use React state)

### Component Architecture
[Source: epic-1-frontend-components-ui.md, architecture/component-architecture.md]

**Component Structure:**
```typescript
<ConfigureThresholds
  defaultThresholds={defaultThresholds}
  onGenerateReport={(thresholds) => handleGenerateReport(thresholds)}
  loading={isLoading}
/>
```

**Props Interface:**
```typescript
interface ConfigureThresholdsProps {
  defaultThresholds?: ThresholdConfig;
  onGenerateReport: (thresholds: ThresholdConfig) => void;
  loading: boolean;
}
```

**ThresholdConfig Type** (from Story 1.1):
```typescript
interface ThresholdConfig {
  lowPerformers: {
    minOpportunities: number;
    maxEfficiency: number;
  };
  highPerformers: {
    minOpportunities: number;
    minEfficiency: number;
  };
}
```

### State Management Integration
[Source: architecture/state-management-strategy.md]

**AppState Structure** (already defined in Story 1.1):
```typescript
interface AppState {
  // Threshold configuration
  thresholds: {
    lowPerformers: { minOpportunities: number; maxEfficiency: number };
    highPerformers: { minOpportunities: number; minEfficiency: number };
  };

  currentStep: 0 | 1 | 2 | 3;
  // ... other state fields
}
```

**Required Actions:**
- `setThresholds(thresholds: ThresholdConfig)` - Store threshold config
- `setCurrentStep(step: 0 | 1 | 2 | 3)` - Navigate to Step 1 after form submission

**Integration Pattern:**
```typescript
const { setThresholds, setCurrentStep } = useAppContext();

const handleSubmit = async (values: ThresholdConfig) => {
  setLoading(true);
  try {
    await generateReport(values);
    setThresholds(values);
    setCurrentStep(1);
  } catch (error) {
    // Handle error
  } finally {
    setLoading(false);
  }
};
```

### API Integration
[Source: architecture/api-specifications.md]

**Endpoint:** `POST /api/generate-report`

**Request Body:**
```json
{
  "thresholds": {
    "lowPerformers": {
      "minOpportunities": 1000,
      "maxEfficiency": 60
    },
    "highPerformers": {
      "minOpportunities": 1000,
      "minEfficiency": 80
    }
  }
}
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "reportGenerated": true
}
```

**Error Handling:**
- `400 Bad Request`: Invalid threshold values
- `500 Internal Server Error`: Report generation failure

**API Client Implementation:**
Create in `frontend/src/api/client.ts`:
```typescript
export async function generateReport(thresholds: ThresholdConfig): Promise<void> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}/api/generate-report`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ thresholds })
  });

  if (!response.ok) {
    throw new Error('Failed to generate report');
  }

  return response.json();
}
```

### Form Validation Rules
[Source: epic-1-frontend-components-ui.md]

**Min Opportunities Fields:**
- Must be positive integers (> 0)
- No upper limit
- Type: number input

**Efficiency Fields:**
- Must be in range 0-100 (inclusive)
- Can be decimal or integer
- Type: number input with step="0.1"

**Button State Logic:**
```typescript
const isValid =
  lowMinOpp > 0 &&
  lowMaxEff >= 0 && lowMaxEff <= 100 &&
  highMinOpp > 0 &&
  highMinEff >= 0 && highMinEff <= 100;

<Button disabled={!isValid || loading}>
  Generate Report
</Button>
```

### UI Design Specifications
[Source: epic-1-frontend-components-ui.md]

**Layout:**
- Two sections: Low Performers (🔴) and High Performers (🟢)
- Info box at top with light blue background explaining efficiency formula
- Each section has 2 input fields stacked vertically
- "Generate Report" button at bottom, full-width or centered

**Styling Guidelines:**
- Use Tailwind CSS for all styling
- Low Performers section: Red accent color (`text-red-600`, `border-red-300`)
- High Performers section: Green accent color (`text-green-600`, `border-green-300`)
- Info box: Light blue background (`bg-blue-50`), subtle border
- Validation errors: Red text below inputs (`text-red-500 text-sm`)
- Responsive design: Stack on mobile, may use grid on desktop

**Accessibility:**
- All inputs must have labels
- Use semantic HTML (form, label, input)
- Error messages should be associated with inputs (aria-describedby)
- Button should have loading state with appropriate aria-label

### Default Values
[Source: epic-1-frontend-components-ui.md]

```typescript
const defaultThresholds: ThresholdConfig = {
  lowPerformers: {
    minOpportunities: 1000,
    maxEfficiency: 60
  },
  highPerformers: {
    minOpportunities: 1000,
    minEfficiency: 80
  }
};
```

### Environment Configuration
[Source: epic-1-frontend-components-ui.md]

The API URL is configured in `.env`:
```
VITE_API_URL=http://localhost:3001
```

Access in code via:
```typescript
import.meta.env.VITE_API_URL
```

### shadcn/ui Components to Use
[Source: architecture/technology-stack.md]

If using shadcn/ui components (recommended):
- `Form` - Form wrapper component
- `FormField` - Individual field wrapper
- `Input` - Input component with built-in styling
- `Button` - Button component with variants
- `Label` - Label component

These are copy-paste ready components that should be added to `frontend/src/components/ui/` as needed.

Alternatively, can use basic HTML form elements with Tailwind styling.

### Loading State Implementation
[Source: epic-1-frontend-components-ui.md]

**Loading Behavior:**
- Show spinner icon in button during API call
- Change button text to "Generating..." or "Loading..."
- Disable all form inputs (prevent changes during submission)
- Disable button (prevent double-submission)

**Implementation:**
```typescript
<Button
  onClick={handleSubmit}
  disabled={!isValid || loading}
>
  {loading ? (
    <>
      <LoadingSpinner size="sm" className="mr-2" />
      Generating...
    </>
  ) : (
    'Generate Report'
  )}
</Button>
```

### Integration with App Flow
[Source: epic-1-frontend-components-ui.md]

**User Flow:**
1. User opens app → sees ConfigureThresholds (Step 0)
2. User adjusts thresholds or uses defaults
3. User clicks "Generate Report"
4. API call to POST /api/generate-report
5. On success: Navigate to Step 1 (Tabbed Performance Report)
6. Thresholds stored in AppContext for use by future components

**App.tsx Integration:**
```typescript
{currentStep === 0 && (
  <ConfigureThresholds
    defaultThresholds={defaultThresholds}
    onGenerateReport={handleGenerateReport}
    loading={isGeneratingReport}
  />
)}
```

### Error Handling
[Source: architecture/api-specifications.md]

**API Error Scenarios:**
1. Network error: Show generic error message
2. 400 Bad Request: Show validation error from server
3. 500 Server Error: Show "Unable to generate report, please try again"

**User Feedback:**
- Display error message above or below the form
- Keep form values (don't clear on error)
- Allow user to retry submission
- Use toast notification or inline error display

### File Locations Summary
[Source: architecture/repository-structure.md]

Files to create/modify:
- `frontend/src/components/ConfigureThresholds.tsx` - Main component
- `frontend/src/api/client.ts` - Add generateReport function (if not exists, create file)
- `frontend/src/App.tsx` - Import and render ConfigureThresholds
- `frontend/src/types/index.ts` - Ensure ThresholdConfig type is exported (should exist from Story 1.1)

Optional:
- `frontend/src/components/ui/` - Add shadcn/ui components as needed

## Testing

**YOLO Mode**: No unit tests required for this story. Manual browser testing is sufficient.
[Source: epic-1-frontend-components-ui.md - Notes section]

**Manual Testing Checklist:**
1. Form renders with default values (1000, 60, 1000, 80)
2. Info box displays efficiency formula explanation
3. Validation works:
   - Entering negative numbers shows error
   - Entering efficiency > 100 shows error
   - Button is disabled when validation fails
4. Button enabled when all inputs valid
5. Loading state displays correctly (spinner, disabled inputs, button text change)
6. Successful submission navigates to Step 1
7. Error handling displays error messages appropriately
8. Form is responsive on different screen sizes

**Testing Approach:**
- Run `npm run dev` in frontend directory
- Navigate to http://localhost:5173
- Manually test all acceptance criteria
- Test edge cases (boundary values, invalid inputs)
- Verify API integration with backend (requires backend running)

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-04 | 1.0 | Story created | Bob (Scrum Master) |
| 2025-11-04 | 1.1 | Story implementation completed | James (Developer) |
| 2025-11-04 | 1.2 | Updated to match UX design specifications | James (Developer) |

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-5-20250929

### Debug Log References

No debug log entries required. Implementation completed without issues.

### Completion Notes

**Implementation Summary:**
- Created ConfigureThresholds component with full functionality
- Implemented form with Low Performers (🔴) and High Performers (🟢) sections
- Added real-time validation for all input fields (Min Opportunities: positive integers, Efficiency: 0-100 range)
- Created API client with generateReport function for POST /api/generate-report endpoint
- Integrated with AppContext for state management (setThresholds, setCurrentStep)
- Implemented loading state with spinner animation and disabled inputs
- Added error handling with toast notification display
- Styled with Tailwind CSS matching design specifications (red/green sections, blue info box)
- Fully responsive design that works on all screen sizes

**Technical Decisions:**
- Used React useState for form state management (simpler than React Hook Form for this use case)
- Inline spinner SVG instead of separate LoadingSpinner component (no shared component exists yet)
- Error messages displayed as fixed toast in bottom-right corner
- Real-time validation with error messages displayed below each field

**Design Compliance:**
- Updated component to match exact UX design from `/docs/ux/designs/step 0 configure thresholds.png`
- Changed info box from blue to yellow (bg-yellow-50) with 💡 icon
- Removed colored background boxes from Low/High Performers sections (cleaner look)
- Updated label text to match design: "Min Impression Opportunities" and "Max/Min Efficiency Threshold (%)"
- Centered title and subtitle text
- Removed focus ring color variations (now consistently blue for all inputs)

**All Acceptance Criteria Met:**
1. ✓ Form displays 4 input fields with default values (1000, 60, 1000, 80)
2. ✓ Info box explains efficiency formula with visual formula display
3. ✓ Form validates inputs (positive integers for opportunities, 0-100 for efficiency)
4. ✓ "Generate Report" button disabled until all inputs valid
5. ✓ Button click stores thresholds in state and navigates to Step 1
6. ✓ Loading state shown with spinner, disabled inputs, and button text change

### File List

**Created:**
- `frontend/src/components/ConfigureThresholds.tsx` - Main component with form, validation, and styling
- `frontend/src/api/client.ts` - API client with generateReport function

**Modified:**
- `frontend/src/App.tsx` - Added ConfigureThresholds component integration with state management and error handling

## QA Results

_To be populated by QA agent_

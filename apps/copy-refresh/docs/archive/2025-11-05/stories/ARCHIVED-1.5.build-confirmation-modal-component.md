# Story 1.5: Build Confirmation Modal Component (Step 3)

## Status

Draft

## Story

**As a** user,
**I want** to see confirmation when I apply or test a headline,
**so that** I know the action succeeded.

## Acceptance Criteria

1. Modal displays on Apply or Create Tests click
2. Shows success message: "Applied 'New Headline'" or "Test created for 'New Headline'"
3. Continue button closes modal and returns to replacement panel
4. Modal is dismissable (escape key, close button)

## Tasks / Subtasks

- [ ] Create data types for confirmation modal (AC: 1, 2)
  - [ ] Define modal state types in `frontend/src/types/index.ts`:
    - `ConfirmationAction`: 'apply' | 'test'
    - `ConfirmationModalState` interface
  - [ ] Verify AppState includes confirmation modal fields (already exists per state-management-strategy.md):
    - `isConfirmationModalOpen: boolean`
    - `confirmationAction: 'apply' | 'test' | null`
    - `confirmationHeadline: string | null`
  - [ ] Verify AppActions includes modal actions:
    - `openConfirmationModal(action, headline)`
    - `closeConfirmationModal()`

- [ ] Create ConfirmationModal component (AC: 1-4)
  - [ ] Create `frontend/src/components/ConfirmationModal.tsx`
  - [ ] Import shadcn/ui Dialog component
  - [ ] Define component props:
    - `isOpen: boolean`
    - `action: 'apply' | 'test' | null`
    - `headline: string | null`
    - `onClose: () => void`
    - `onContinue: () => void`
  - [ ] Implement component structure:
    - Dialog wrapper with controlled `isOpen` prop
    - Success icon (checkmark) at top
    - Success message dynamically showing action type and headline
    - Continue button
    - Close button (X in corner)
  - [ ] Style with Tailwind CSS:
    - Centered modal overlay
    - White background with rounded corners
    - Success icon (green checkmark, large)
    - Bold headline text
    - Primary styled Continue button
    - Subtle close button in top-right
  - [ ] Implement keyboard events (AC: 4):
    - Escape key triggers `onClose`
    - Enter key triggers `onContinue`
  - [ ] Add modal entrance/exit animations:
    - Fade background overlay
    - Scale + fade content (0.95 -> 1.0)
    - Use shadcn/ui Dialog built-in transitions

- [ ] Implement modal state management in AppContext (AC: 1, 3)
  - [ ] Verify reducer cases exist in `frontend/src/contexts/AppContext.tsx`:
    - `OPEN_CONFIRMATION_MODAL` - sets isOpen=true, action, headline
    - `CLOSE_CONFIRMATION_MODAL` - sets isOpen=false, clears action/headline
  - [ ] Verify actions exist:
    - `openConfirmationModal(action: 'apply' | 'test', headline: string)`
    - `closeConfirmationModal()`
  - [ ] Test state transitions:
    - Opening modal sets correct action and headline
    - Closing modal clears all confirmation state

- [ ] Integrate ConfirmationModal into App.tsx (AC: 1-4)
  - [ ] Import ConfirmationModal component
  - [ ] Add modal to App component (outside step conditionals - renders globally)
  - [ ] Pass props from AppContext:
    - `isOpen={isConfirmationModalOpen}`
    - `action={confirmationAction}`
    - `headline={confirmationHeadline}`
    - `onClose={closeConfirmationModal}`
    - `onContinue={closeConfirmationModal}` (stays on Step 2)
  - [ ] Verify modal renders on top of all other content (z-index)

- [ ] Wire modal triggers in ReplacementPanel (AC: 1)
  - [ ] Update `onApply` handler in `ReplacementPanel.tsx`:
    - Call `openConfirmationModal('apply', selectedHeadline)`
  - [ ] Update `onCreateTest` handler in `ReplacementPanel.tsx`:
    - Call `openConfirmationModal('test', selectedHeadline)`
  - [ ] Ensure handlers are passed from AppContext to SuggestionRow components

- [ ] Test modal behavior (AC: 1-4)
  - [ ] Test Apply action:
    - Click "Apply" button on a suggestion
    - Verify modal opens with "Applied 'Headline Text'" message
    - Verify green checkmark icon displays
  - [ ] Test Create Tests action:
    - Click "Create Tests" button on a suggestion
    - Verify modal opens with "Test created for 'Headline Text'" message
  - [ ] Test Continue button:
    - Click Continue
    - Verify modal closes
    - Verify user remains on Step 2 (ReplacementPanel)
  - [ ] Test keyboard dismissal (AC: 4):
    - Press Escape key -> modal closes
    - Press Enter key -> modal closes (same as Continue)
  - [ ] Test close button (X):
    - Click X button -> modal closes

- [ ] Polish UI and accessibility (AC: 1-4)
  - [ ] Ensure modal has proper focus trap (Dialog handles this)
  - [ ] Add ARIA labels:
    - `aria-label="Success confirmation"` on Dialog
    - `aria-describedby` pointing to message text
  - [ ] Ensure sufficient color contrast for text
  - [ ] Test keyboard navigation (Tab between Close and Continue buttons)
  - [ ] Ensure modal overlay prevents interaction with background
  - [ ] Add smooth animations (fade + scale)
  - [ ] Ensure responsive on mobile (modal fits viewport)

## Dev Notes

### Component Architecture Context

**Source:** [docs/architecture/component-architecture.md#step-3-component](../architecture/component-architecture.md)

This component implements Step 3 of the user flow, displayed as a modal overlay after the user takes an action (Apply or Create Test) in Step 2 (ReplacementPanel).

**Component Hierarchy:**
```
App (AppContext.Provider)
└── ConfirmationModal (rendered globally, controlled by AppContext)
    ├── SuccessIcon
    ├── SuccessMessage
    └── ContinueButton
```

**Component Communication:**
- **Parent → Child (Props):** App.tsx passes modal state and handlers from AppContext
- **Child → Parent (Callbacks):** ConfirmationModal calls `onClose` and `onContinue` callbacks to update AppContext
- **State Management:** All modal state lives in AppContext (isConfirmationModalOpen, confirmationAction, confirmationHeadline)

### State Management Integration

**Source:** [docs/architecture/state-management-strategy.md#step-3-confirmation](../architecture/state-management-strategy.md)

**Global State (AppContext):**
```typescript
interface AppState {
  // Step 3: Confirmation modal
  isConfirmationModalOpen: boolean;
  confirmationAction: 'apply' | 'test' | null;
  confirmationHeadline: string | null;
}
```

**Actions:**
```typescript
openConfirmationModal: (action: 'apply' | 'test', headline: string) => void;
closeConfirmationModal: () => void;
```

**Reducer Cases:**
- `OPEN_CONFIRMATION_MODAL` - sets `isConfirmationModalOpen: true`, stores action and headline
- `CLOSE_CONFIRMATION_MODAL` - sets `isConfirmationModalOpen: false`, clears action and headline

**State Flow:**
1. User clicks "Apply" or "Create Test" in ReplacementPanel (Step 2)
2. ReplacementPanel calls `openConfirmationModal(action, headline)`
3. AppContext updates state, triggering modal to open
4. User clicks Continue or presses Escape
5. ConfirmationModal calls `closeConfirmationModal()`
6. AppContext updates state, modal closes
7. User remains on Step 2 (ReplacementPanel)

### Technology Stack

**Source:** [docs/architecture/technology-stack.md](../architecture/technology-stack.md)

**UI Library:**
- **shadcn/ui Dialog** - Pre-built accessible modal component
- **Tailwind CSS** - Utility-first styling for custom design

**Why shadcn/ui Dialog:**
- Accessible by default (ARIA labels, focus trap, keyboard nav)
- Built-in animations (fade + scale transitions)
- Controlled component pattern (works perfectly with React Context)
- Lightweight (no heavy dependencies)
- Better Tailwind integration than Material-UI

**Alternative (not recommended for MVP):**
- Material-UI Modal - heavier bundle size, less Tailwind-friendly

### File Structure

**Source:** [docs/architecture/repository-structure.md](../architecture/repository-structure.md)

**Files to create/modify:**
```
frontend/src/
├── components/
│   └── ConfirmationModal.tsx          # NEW - main component
├── contexts/
│   └── AppContext.tsx                 # VERIFY - state/actions exist
├── types/
│   └── index.ts                       # UPDATE - add ConfirmationAction type
└── App.tsx                            # UPDATE - integrate modal
```

### Previous Story Context

**Source:** [Story 1.4: Build Replacement Selection Panel](./1.4.build-replacement-selection-panel.md)

**Integration Points:**
- Story 1.4 created the ReplacementPanel with Apply and Create Test buttons
- These buttons need to trigger `openConfirmationModal()` from AppContext
- The handlers `onApply` and `onCreateTest` in Story 1.4 should be updated to call the modal action

**Technical Decisions from Story 1.4:**
- All state managed via AppContext (no local component state for modal)
- Action buttons in SuggestionRow trigger parent handlers
- Handlers passed down from App.tsx -> ReplacementPanel -> SuggestionRow

**What Story 1.5 Adds:**
- Visual confirmation feedback after Apply/Create Test actions
- Completes the Step 2 → Step 3 transition
- Provides clear success messaging to the user
- Enables user to return to Step 2 to optimize more headlines

### UI Design Specifications

**Source:** [docs/prd/epic-1-frontend-components-ui.md#story-15](../prd/epic-1-frontend-components-ui.md)

**Component Structure:**
```typescript
<ConfirmationModal
  isOpen={isModalOpen}
  onClose={() => setModalOpen(false)}
  type="apply" | "test"
  headline="New Headline Text"
/>
```

**Visual Design:**
- **Icon:** Green checkmark (large, prominent)
- **Message:**
  - Apply: "Applied 'New Headline'"
  - Test: "Test created for 'New Headline'"
- **Button:** Primary styled "Continue" button
- **Close:** X button in top-right corner
- **Overlay:** Semi-transparent background (blocks interaction)
- **Animation:** Fade background + scale content (0.95 → 1.0)

**Keyboard Interactions:**
- **Escape:** Close modal
- **Enter:** Continue (same as clicking Continue button)
- **Tab:** Navigate between Close (X) and Continue buttons

### shadcn/ui Dialog Implementation

**Source:** shadcn/ui documentation (external reference)

**Basic Usage:**
```typescript
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

<Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Success!</DialogTitle>
    </DialogHeader>
    {/* Modal content */}
  </DialogContent>
</Dialog>
```

**Key Features:**
- `open` prop controls visibility
- `onOpenChange` callback fires on close (Escape, overlay click, etc.)
- Includes focus trap, ARIA labels, and keyboard navigation by default
- Supports custom styling via Tailwind className

**Customization for this story:**
- Override default header to show success icon
- Customize message text based on `action` prop
- Style Continue button with primary Tailwind classes
- Ensure smooth animations (already built-in)

### Testing Standards

**Source:** Project testing standards (inferred from architecture best practices)

**Test Strategy:**
- **Component Tests:** Test modal renders correctly with different props (Apply vs Test)
- **Integration Tests:** Test modal opens when actions triggered in ReplacementPanel
- **Keyboard Tests:** Test Escape and Enter key behavior
- **State Tests:** Verify AppContext state updates correctly on open/close

**Test File Location:**
- `frontend/src/components/__tests__/ConfirmationModal.test.tsx`
- Use React Testing Library for component tests
- Use Jest for unit tests

**Key Test Scenarios:**
1. Modal renders with "Apply" message when action='apply'
2. Modal renders with "Test" message when action='test'
3. Continue button closes modal and calls onClose
4. Escape key closes modal
5. Close (X) button closes modal
6. Modal overlay blocks background interaction
7. Focus trap keeps focus within modal

**Testing Frameworks:**
- **Vitest** - Fast test runner (compatible with Vite)
- **React Testing Library** - Component testing
- **@testing-library/user-event** - Simulate user interactions (keyboard, mouse)

**No specific testing requirements** mentioned in architecture docs for this story, but follow standard React testing practices.

### Edge Cases & Error Handling

**Edge Cases:**
1. **Headline is null:** Display generic message "Action completed successfully"
2. **Action is null:** Should not happen (modal only opens when action is set), but handle gracefully by showing "Success!"
3. **Very long headline text:** Truncate with ellipsis (`text-overflow: ellipsis`)
4. **Multiple rapid opens:** Ensure state updates are batched correctly
5. **Modal open during navigation:** Ensure modal closes on step change

**Error Handling:**
- This component is purely UI - no API calls or data fetching
- Main concern is ensuring modal state is always consistent with AppContext
- If modal state becomes inconsistent, `closeConfirmationModal()` should reset to clean state

### Performance Considerations

**Rendering:**
- Modal is rendered globally in App.tsx (not conditionally mounted/unmounted)
- Uses `display: none` when closed (no re-mount cost)
- No expensive computations or data transformations
- Render time: < 50ms (trivial component)

**Animations:**
- shadcn/ui Dialog uses CSS transitions (performant)
- No JavaScript animation libraries needed
- Hardware-accelerated transforms (scale, opacity)

**State Updates:**
- Opening/closing modal updates 3 AppContext fields (minimal re-render)
- Only ConfirmationModal component re-renders on state change
- No performance concerns for this component

### Accessibility Requirements

**ARIA Labels:**
- `role="dialog"` (provided by shadcn/ui)
- `aria-labelledby` pointing to success message
- `aria-describedby` pointing to headline text
- Continue button: `aria-label="Continue"`
- Close button: `aria-label="Close dialog"`

**Keyboard Navigation:**
- Tab key moves focus between Close (X) and Continue buttons
- Escape key closes modal
- Enter key triggers Continue action
- Focus automatically moves to modal when opened
- Focus returns to trigger element when closed

**Screen Reader Support:**
- Success message announced when modal opens
- Headline text read after message
- Button labels clearly indicate actions

**Color Contrast:**
- Ensure text meets WCAG AA standards (4.5:1 for normal text)
- Success icon color distinguishable from background
- Continue button has sufficient contrast

### Project Structure Notes

**Component Location:**
- Place in `frontend/src/components/ConfirmationModal.tsx`
- Not in a subfolder (it's a top-level modal, not nested within ReplacementPanel)

**shadcn/ui Components:**
- Dialog components already installed (assuming Story 1.1 setup included shadcn/ui)
- If not installed: `npx shadcn-ui@latest add dialog`

**Import Paths:**
- Use `@/components/ui/dialog` alias (configured in tsconfig.json)
- If alias not working, use relative path: `./ui/dialog`

### Success Criteria

**Story is complete when:**
1. ✅ User clicks "Apply" → modal opens with correct message
2. ✅ User clicks "Create Test" → modal opens with correct message
3. ✅ Continue button closes modal and returns to ReplacementPanel
4. ✅ Escape key closes modal
5. ✅ Close (X) button closes modal
6. ✅ Modal is accessible (keyboard nav, ARIA labels)
7. ✅ Modal has smooth animations
8. ✅ UI is polished and matches design specs

### Estimated Effort

**Time:** 1-2 hours

**Breakdown:**
- Component creation: 30 min
- State integration: 15 min
- Styling and animations: 30 min
- Testing and polish: 30 min

**Complexity:** Low (simple UI component, no API calls, straightforward state management)

## Testing

### Test Approach

- **Unit Tests:** Test ConfirmationModal component in isolation with different props
- **Integration Tests:** Test modal opens from ReplacementPanel actions
- **Keyboard Tests:** Test Escape and Enter key behavior
- **Accessibility Tests:** Verify ARIA labels and focus trap

### Key Test Scenarios

1. **Apply Action Modal:**
   - Trigger `openConfirmationModal('apply', 'Test Headline')`
   - Verify modal displays "Applied 'Test Headline'"
   - Verify green checkmark icon visible

2. **Create Test Action Modal:**
   - Trigger `openConfirmationModal('test', 'Test Headline')`
   - Verify modal displays "Test created for 'Test Headline'"
   - Verify green checkmark icon visible

3. **Continue Button:**
   - Click Continue button
   - Verify `closeConfirmationModal()` called
   - Verify modal closes

4. **Escape Key:**
   - Press Escape key
   - Verify modal closes

5. **Close Button:**
   - Click X button
   - Verify modal closes

6. **Focus Trap:**
   - Open modal
   - Press Tab repeatedly
   - Verify focus cycles between Close and Continue buttons only

7. **State Consistency:**
   - Open modal with action='apply'
   - Verify AppContext state: `isConfirmationModalOpen: true, confirmationAction: 'apply'`
   - Close modal
   - Verify AppContext state: `isConfirmationModalOpen: false, confirmationAction: null`

### Test File Location

- `frontend/src/components/__tests__/ConfirmationModal.test.tsx`

### Testing Frameworks

- **Vitest** - Test runner (compatible with Vite)
- **React Testing Library** - Component testing (@testing-library/react)
- **@testing-library/user-event** - User interaction simulation
- **@testing-library/jest-dom** - Custom matchers for DOM assertions

### Special Testing Considerations

- **Modal Animations:** Use `waitFor` to ensure modal is fully rendered before assertions
- **Keyboard Events:** Use `userEvent.keyboard('{Escape}')` to simulate key presses
- **Focus Management:** Use `expect(element).toHaveFocus()` to verify focus trap
- **State Updates:** Use `waitFor` to ensure AppContext updates propagate before assertions

## Change Log

| Date       | Version | Description       | Author          |
|------------|---------|-------------------|-----------------|
| 2025-11-05 | 1.0     | Initial draft     | Scrum Master    |

## Dev Agent Record

### Agent Model Used

_To be filled by dev agent_

### Debug Log References

_To be filled by dev agent_

### Completion Notes List

_To be filled by dev agent_

### File List

_To be filled by dev agent_

## QA Results

_To be filled by QA agent_

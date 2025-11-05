# Epic 3.5: Failure Criteria Definition (Step 0)

**Status:** Ready for Development
**Created:** 2025-11-05
**Priority:** High
**Type:** Configuration/Logic Layer
**Sprint Duration:** 4-6 hours
**Dependencies:** Epic 3 (Backend API Setup)

---

## Context

Before the system can identify which headlines need replacement, users must define what constitutes a "failing" headline. This epic focuses on building the configuration step where users establish **failure criteria** (thresholds and rules) that determine which assets are underperforming.

**Note:** Success criteria (identifying high performers) is planned as a future enhancement, but is not in scope for this epic.

---

## Scope Overview

### Primary Goal
Allow users to configure multi-metric failure thresholds that the system will use to automatically identify headlines requiring replacement.

### Key Components
1. **Failure Criteria Configuration UI** (Step 0)
   - Minimum impression opportunities threshold (e.g., ≥1000)
   - Maximum efficiency threshold (e.g., ≤60%)
   - **Future:** Additional metrics when rich data available (CTR, CVR, CPA thresholds)

2. **Backend Logic**
   - Accept user-defined thresholds via API
   - Filter dataset based on failure criteria
   - Return filtered "low performers" list for Step 1

3. **Validation & Feedback**
   - Real-time preview of how many headlines meet failure criteria
   - Input validation (e.g., efficiency must be 0-100%)
   - Clear error messaging

---

## User Flow

```
Step 0: Configure Failure Criteria
┌─────────────────────────────────────────┐
│ Define Low Performer Thresholds:       │
│                                         │
│ Min Impression Opportunities: [1000  ] │
│ Max Efficiency (%):           [  60  ] │
│                                         │
│ Preview: ~65 headlines match criteria  │
│                                         │
│ [Generate Report] button                │
└─────────────────────────────────────────┘
        ↓
Step 1: View Low Performers (Asset View / Category View)
```

---

## Stories

### Story 3.5.1: Failure Criteria Configuration Form

**As a** user,
**I want** to configure what defines a "low performing" headline,
**so that** the system can identify which headlines need my attention.

**Acceptance Criteria:**

1. Form displays two input fields:
   - "Minimum Impression Opportunities" (numeric input, default: 1000)
   - "Maximum Efficiency %" (numeric input, default: 60)
2. Both fields support manual input and increment/decrement buttons
3. Real-time validation:
   - Opportunities must be > 0
   - Efficiency must be 0-100%
   - Show error messages for invalid inputs
4. "Generate Report" button submits criteria to backend
5. Button disabled until both fields have valid values
6. Loading state displayed while backend processes request

**Technical Notes:**
- Use controlled form inputs with validation hooks
- Debounce validation to avoid excessive re-renders
- Store criteria in component state for submission

**Estimated Effort:** 2 hours

---

### Story 3.5.2: Live Preview of Affected Headlines

**As a** user,
**I want** to see how many headlines match my failure criteria before generating the report,
**so that** I can adjust thresholds to get a meaningful dataset.

**Acceptance Criteria:**

1. As user adjusts thresholds, display count: "~65 headlines match these criteria"
2. Preview updates in real-time (debounced by 500ms to avoid excessive API calls)
3. If count is 0, show warning: "No headlines match these criteria. Try adjusting thresholds."
4. If count is > 500, show info message: "Large dataset may take longer to process"
5. Preview API call happens in background without blocking form interaction

**Technical Notes:**
- Create GET /api/preview-count endpoint that accepts threshold parameters
- Use debouncing to minimize API calls during typing
- Show skeleton/loading state while preview is calculating

**Estimated Effort:** 2 hours

---

### Story 3.5.3: Submit Criteria & Navigate to Step 1

**As a** user,
**I want** to generate a performance report based on my failure criteria,
**so that** I can proceed to view and act on low-performing headlines.

**Acceptance Criteria:**

1. "Generate Report" button calls POST /api/generate-report with thresholds
2. Backend returns filtered low performers dataset
3. App navigates to Step 1 (Asset View) with filtered data loaded
4. Thresholds are stored and displayed at top of Step 1 for reference (e.g., "Low Performers: Efficiency ≤60%, Opportunities ≥1000")
5. User can return to Step 0 to adjust criteria via "Edit Criteria" link

**Technical Notes:**
- Store thresholds in app state/context for reference in subsequent steps
- Pass filtered dataset to Step 1 components
- Consider URL params for shareable report links (optional)

**Estimated Effort:** 1-2 hours

---

## Dependencies

**Blocks:**
- Epic 4 (Flow Logic) - needs failure criteria to drive multi-step flow
- Step 1 UI (Asset/Category Views) - needs filtered dataset

**Blocked By:**
- Epic 3 (Backend API Setup) - requires POST /api/generate-report endpoint

---

## Success Metrics

- Users can configure thresholds in < 30 seconds
- Real-time preview updates within 500ms of threshold change
- Form validation prevents invalid submissions
- Backend filters dataset correctly based on user-defined criteria
- Step 1 receives accurate filtered dataset

---

## Definition of Done

- [ ] Failure criteria configuration form implemented with two threshold inputs
- [ ] Real-time validation provides clear error messages for invalid inputs
- [ ] Live preview shows count of headlines matching criteria
- [ ] "Generate Report" button submits criteria to backend and navigates to Step 1
- [ ] Backend POST /api/generate-report endpoint accepts and processes thresholds
- [ ] Filtered "low performers" dataset correctly returned
- [ ] Thresholds displayed on Step 1 for user reference
- [ ] User can navigate back to Step 0 to adjust criteria
- [ ] Manual testing confirms end-to-end flow works
- [ ] No console errors or warnings

---

## Future Enhancements

**Success Criteria Configuration** (Post-MVP):
- Add configuration for "high performers" to identify benchmark headlines
- Support additional metrics when rich data available:
  - Maximum CPA threshold
  - Minimum CTR threshold
  - Minimum conversion rate threshold
- Save/load threshold presets for reuse

**Advanced Failure Rules** (Post-MVP):
- Compound rules (e.g., "Efficiency <60% AND CTR <2%")
- Category-specific thresholds
- Time-based performance decay rules

---

## UX Design Requirements

**Status:** Ready for Frame design

This epic requires UX/Frame design work for:

1. **Step 0 Configuration Screen**
   - Clean, simple form layout
   - Clear labeling for threshold inputs
   - Visual hierarchy: input fields → preview → action button
   - Inline validation error states
   - Preview count display with color coding (green if reasonable count, yellow if 0 or >500)

2. **Design Considerations**
   - Mobile-responsive layout
   - Accessibility: keyboard navigation, ARIA labels
   - Match existing design system (if applicable)
   - Empty state messaging if no headlines match criteria

**UX Handoff:** See `docs/ux/designs/Step 0 Filter Builder.png` for initial design mockup.

---

## Notes

- This epic establishes the foundation for the entire workflow
- Failure criteria defined here drives all downstream functionality
- Keep UI simple - two inputs + preview + submit button
- Success criteria is deliberately out of scope to maintain MVP focus
- Future rich metrics support will add complexity, but base implementation should be extensible

---

**Epic Owner:** Frontend Engineer + Backend Engineer
**Created:** 2025-11-05
**Last Updated:** 2025-11-05

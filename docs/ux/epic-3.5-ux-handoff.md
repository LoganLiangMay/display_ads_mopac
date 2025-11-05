# Epic 3.5 UX Design Handoff

**Epic:** Epic 3.5 - Failure Criteria Definition (Step 0)
**Date:** 2025-11-05
**Status:** Ready for Frame Design
**Priority:** High

---

## Overview

This epic requires UX design for the **Step 0: Configure Failure Criteria** screen. This is the first step in the user flow where users define what constitutes a "low performing" headline that needs replacement.

---

## Design Requirements

### Screen: Step 0 - Failure Criteria Configuration

**Purpose:** Allow users to set threshold values that determine which headlines the system identifies as needing replacement.

### Layout Components

1. **Header/Title**
   - Clear title: "Define Low Performer Criteria" or similar
   - Optional subtitle explaining purpose: "Set thresholds to identify headlines that need improvement"

2. **Threshold Input Fields (2 required)**
   - **Field 1: Minimum Impression Opportunities**
     - Label: "Minimum Impression Opportunities"
     - Input type: Numeric
     - Default value: 1000
     - Helper text: "Only consider headlines with at least this many opportunities"
     - Validation: Must be > 0

   - **Field 2: Maximum Efficiency %**
     - Label: "Maximum Efficiency %"
     - Input type: Numeric (0-100 range)
     - Default value: 60
     - Helper text: "Headlines below this efficiency threshold are considered low performers"
     - Validation: Must be between 0-100

3. **Live Preview Display**
   - Shows count of headlines matching current criteria
   - Example: "~65 headlines match these criteria"
   - Color coding:
     - Green/neutral: Reasonable count (10-500)
     - Yellow warning: 0 headlines or >500 headlines
     - Red error: Invalid inputs

4. **Primary Action Button**
   - Label: "Generate Report"
   - Disabled state when:
     - Either field is empty
     - Validation errors exist
   - Loading state during API call

5. **Error/Validation Messaging**
   - Inline error messages below invalid fields
   - Error states clearly visible (red border, error icon, etc.)
   - Clear, actionable error text

---

## User Flow

```
1. User lands on Step 0 screen
   ↓
2. User sees default values pre-populated (1000 opportunities, 60% efficiency)
   ↓
3. User adjusts thresholds via input fields
   ↓
4. Preview updates in real-time showing count of matching headlines
   ↓
5. User clicks "Generate Report"
   ↓
6. System navigates to Step 1 with filtered dataset
```

---

## Design Principles

### Simplicity
- Keep form minimal - only 2 inputs required for MVP
- Clear visual hierarchy: inputs → preview → action button
- No unnecessary complexity or options

### Clarity
- Use plain language for labels and helper text
- Explain what each threshold means
- Show real-time feedback on how thresholds affect dataset

### Validation & Feedback
- Inline validation with clear error messages
- Disable submit button until valid inputs provided
- Show loading state during API calls

### Accessibility
- Keyboard navigation support
- ARIA labels for screen readers
- High contrast for error states
- Focus indicators on form fields

---

## Technical Constraints

### Form Behavior
- Real-time preview with 500ms debounce to avoid excessive API calls
- Client-side validation before API submission
- Handle edge cases: 0 matches, >500 matches, API errors

### Responsive Design
- Must work on desktop (primary use case)
- Should be usable on tablet (optional)
- Mobile not required for MVP

---

## Design Assets

**Reference Design:** `docs/ux/designs/Step 0 Filter Builder.png`

Please use this as the starting point for the Frame design.

---

## Success Criteria for Design

- [ ] User can easily identify the two input fields
- [ ] Helper text clearly explains what each threshold does
- [ ] Preview count is prominently displayed and updates in real-time
- [ ] Submit button is clearly the primary action
- [ ] Error states are obvious and actionable
- [ ] Design matches overall app aesthetic (if design system exists)
- [ ] Layout is clean and uncluttered
- [ ] Keyboard navigation works intuitively

---

## Next Steps

1. **UX Team:** Create Frame design based on this spec and reference mockup
2. **Review:** Matt reviews Frame design and provides feedback
3. **Handoff:** UX provides Frame export/specs to frontend engineer
4. **Development:** Frontend engineer implements based on approved design

---

## Questions for UX

- Should we include a "Reset to Defaults" button?
- Do we need step indicators (Step 0 of 4) in the header?
- Should preview count link to a preview modal showing sample headlines?
- Any specific design system or component library to use?

---

## Contact

**Product Owner:** Matt
**Epic Reference:** `/Users/matt/code/copycleanup/docs/prd/epic-3.5-failure-criteria-definition.md`

---

**Status:** Awaiting Frame design from UX team

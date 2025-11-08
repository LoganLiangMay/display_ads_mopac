# Apply Changes Modal - Component Specification

**Version:** 1.0
**Date:** 2025-11-08
**Status:** Ready for Implementation
**Component Type:** Modal Dialog

---

## Overview

The Apply Changes Modal is a confirmation dialog that appears when users click the "Apply" button on either the "Replace with Top Performing Headlines" or "Replace with AI-Generated Variants" pages. It allows users to label their changes for tracking and reporting purposes.

### Wireframe

![Apply Changes Modal Wireframe](../wireframes/apply-changes-modal.png)

---

## User Flow

1. User selects one or more headlines/variants
2. User clicks "Apply" button
3. Modal appears with:
   - Count of selected items
   - Required label input field
   - Cancel/Apply actions
4. User enters a label name or cancels
5. On Apply: Changes are committed with the label for tracking
6. On Cancel: Modal closes, no changes made

---

## Component Specifications

### Modal Container

**Dimensions:**
- Width: `520px`
- Height: Auto (min `380px`)
- Position: Centered on screen
- Overlay: Semi-transparent backdrop (`bg-black/50`)

**Styling:**
- Background: `#ffffff`
- Border: `1px solid #e5e5e5`
- Border radius: `8px`
- Box shadow: `0 10px 25px rgba(0, 0, 0, 0.15)`

---

### Header Section

**Title:** "Apply Changes"
- Font: `font-display`
- Size: `text-xl` (20px)
- Weight: `font-semibold`
- Color: `text-neutral-dark` (#1a1a1a)
- Padding: `px-6 py-4`

**Close Button (×):**
- Position: Absolute top-right
- Size: `24px × 24px`
- Color: `#666666`
- Hover: `#1a1a1a`
- Cursor: pointer

**Divider:**
- Border: `1px solid #e5e5e5`
- Full width

---

### Content Section

**Selection Count Text:**
- Text: "Applying changes to {N} headlines"
- Font size: `text-sm` (14px)
- Color: `text-neutral-medium` (#666666)
- Margin bottom: `mb-4`

**Label Field:**

**Label:** "Label name *"
- Font size: `text-sm` (14px)
- Color: `text-neutral-dark` (#1a1a1a)
- Weight: `font-medium`
- Margin bottom: `mb-2`
- Required indicator: Red asterisk

**Input Field:**
- Width: Full width (`480px` within modal padding)
- Height: `40px`
- Background: `#ffffff`
- Border: `1px solid #d1d5db`
- Border radius: `6px`
- Font size: `text-sm` (14px)
- Placeholder: "Enter label name"
- Placeholder color: `#9ca3af`
- Padding: `px-3 py-2`

**States:**
- Default: Border `#d1d5db`
- Focus: Border `#63b2e0`, Ring `ring-2 ring-brand/20`
- Error: Border `#ef4444`, background `#fef2f2`
- Disabled: Background `#f3f4f6`, cursor `not-allowed`

**Helper Text:**
- Text: "Add a label to track these changes in your reports"
- Font size: `text-xs` (12px)
- Color: `text-neutral-medium` (#9ca3af)
- Margin top: `mt-2`

---

### Footer Section

**Divider:**
- Border: `1px solid #e5e5e5`
- Full width
- Margin top: Auto

**Button Container:**
- Display: `flex`
- Justify: `justify-between`
- Align: `items-center`
- Padding: `px-6 py-4`
- Gap: `gap-4`

**Cancel Button:**
- Style: Outline button
- Width: Auto (min `100px`)
- Height: `36px`
- Background: `#ffffff`
- Border: `1px solid #d1d5db`
- Border radius: `6px`
- Font: `font-display text-sm`
- Color: `#374151`
- Hover: Background `#f9fafb`, border `#9ca3af`
- Transition: All 150ms

**Apply Button:**
- Style: Primary button
- Width: Auto (min `130px`)
- Height: `36px`
- Background: `#63b2e0` (brand blue)
- Border: None
- Border radius: `6px`
- Font: `font-display text-sm font-medium`
- Color: `#ffffff`
- Hover: Background `#5497be` (brand-600)
- Disabled: Background `#d1d5db`, cursor `not-allowed`
- Transition: All 150ms
- Text: "Apply Changes"

---

## Behavior & Interactions

### Validation Rules

1. **Label name is required**
   - Cannot be empty or whitespace only
   - Show error state if user tries to submit without label

2. **Character limits:**
   - Minimum: 1 character (excluding whitespace)
   - Maximum: 50 characters
   - Show character count when > 40 characters

3. **Allowed characters:**
   - Letters, numbers, spaces
   - Hyphens, underscores
   - No special characters (@, #, %, etc.)

### User Actions

**Close Modal (×):**
- Click close button
- Click outside modal (backdrop)
- Press ESC key
- Result: Modal closes, no changes applied

**Cancel Button:**
- Click cancel
- Result: Modal closes, no changes applied

**Apply Button:**
- Enabled when: Label is valid
- Disabled when: Label is empty/invalid
- Click action:
  1. Validate label
  2. Show loading state if API call needed
  3. Close modal on success
  4. Show error toast on failure
  5. Keep modal open on error

### Keyboard Support

- **TAB**: Navigate between input and buttons
- **ESC**: Close modal (same as Cancel)
- **ENTER**: Submit form (Apply action) if input focused

---

## Error States

### Empty Label Error

**Trigger:** User clicks Apply with empty label field

**Display:**
- Input border: `#ef4444`
- Input background: `#fef2f2`
- Error message below input: "Label name is required"
- Error message color: `#ef4444`
- Error message size: `text-xs`

### Invalid Characters Error

**Trigger:** User enters invalid characters

**Display:**
- Same error styling as above
- Error message: "Only letters, numbers, hyphens, and underscores allowed"

### API Error

**Trigger:** Backend fails to apply changes

**Display:**
- Keep modal open
- Show error toast with message
- Re-enable Apply button for retry

---

## Integration Points

### Props Interface

```typescript
interface ApplyChangesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (label: string) => Promise<void>;
  selectedCount: number;
  itemType: 'headlines' | 'variants';
}
```

### Parent Components

1. **ReplacementPanel.tsx**
   - Triggers when user clicks "Apply" button
   - Passes `selectedCount` from selectedRows

2. **HighPerformersPanel.tsx**
   - Triggers when user clicks "Apply" button
   - Passes `selectedCount` from selectedVariants

### API Calls

The `onApply` callback should handle:
- Submitting label with selected item IDs
- Tracking/analytics event
- Success/error handling
- Navigation on success

---

## Accessibility

### ARIA Attributes

- Modal: `role="dialog"`, `aria-modal="true"`, `aria-labelledby="modal-title"`
- Title: `id="modal-title"`
- Close button: `aria-label="Close modal"`
- Input: `aria-required="true"`, `aria-invalid` when error
- Error message: `aria-live="polite"`

### Focus Management

1. **On open:** Focus input field
2. **Tab order:** Input → Cancel → Apply → Close (×) → Input
3. **On close:** Return focus to "Apply" button that triggered modal

### Screen Reader Support

- Announce modal opening
- Read title and count immediately
- Announce errors clearly
- Announce loading states

---

## Component File Structure

```
frontend/src/components/
├── approval/
│   └── ApplyChangesModal.tsx     # New component
```

### Dependencies

- React hooks: `useState`, `useEffect`, `useRef`
- UI components: `Dialog` from `@/components/ui/dialog`
- UI components: `Input` from `@/components/ui/input`
- UI components: `Button` from `@/components/ui/button`
- Toast: `toast` from `sonner`

---

## Implementation Notes

1. **Reuse existing modal pattern:**
   - Follow same structure as `AdVariationModal.tsx` and `OptimizationMetricModal.tsx`
   - Use shadcn Dialog component as base

2. **Form validation:**
   - Use controlled input with real-time validation
   - Validate on blur and on submit
   - Clear errors on input change

3. **Loading states:**
   - Disable all buttons during API call
   - Show spinner in Apply button
   - Prevent modal close during loading

4. **Match existing styling:**
   - Use brand colors consistently
   - Follow button styling from other pages
   - Maintain spacing/sizing patterns

5. **Testing considerations:**
   - Test with long labels (50 chars)
   - Test with special characters
   - Test keyboard navigation
   - Test screen reader announcements

---

## Open Questions / Decisions Needed

1. **Label uniqueness:** Should labels be unique, or can users reuse labels?
2. **Label suggestions:** Should we show recently used labels as suggestions?
3. **Optional vs Required:** Current spec makes label required - confirm this is correct
4. **Character limit:** 50 characters confirmed as sufficient?
5. **Tracking location:** Where will users see their labeled changes later?

---

## Related Components

- `AdVariationModal.tsx` - Similar modal pattern reference
- `OptimizationMetricModal.tsx` - Similar confirmation pattern
- `ReplacementPanel.tsx` - Parent component (Replace with Top Performers)
- `HighPerformersPanel.tsx` - Parent component (AI Variants)

---

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-08 | 1.0 | Initial specification | Sally (UX Expert) |

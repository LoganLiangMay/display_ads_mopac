# Accessibility Requirements

## Compliance Target

**Standard:** WCAG 2.1 Level AA (best-effort for MVP demo)

**Rationale:** Ensures baseline accessibility without delaying launch; full AA compliance in post-launch iteration

## Key Requirements

**Visual:**
- **Color Contrast Ratios:**
  - Text: Minimum 4.5:1 for body text, 3:1 for large text (18px+)
  - UI Components: Minimum 3:1 for buttons, borders, icons
- **Focus Indicators:**
  - All interactive elements (buttons, inputs, checkboxes) must have visible focus ring
  - Focus ring: 2px solid #1a73e8 (Google blue), 2px offset
- **Text Sizing:**
  - Minimum 14px for body text
  - Support browser zoom up to 200% without layout breaking

**Interaction:**
- **Keyboard Navigation:**
  - Tab order follows visual flow (top to bottom, left to right)
  - Enter key activates buttons and submits forms
  - Escape key closes modals
  - Arrow keys navigate table rows (optional enhancement)
- **Screen Reader Support:**
  - All images, icons, and buttons have descriptive aria-labels
  - Table headers use `<th>` with scope attributes
  - Modal focus trapped within modal when open
  - Live regions (aria-live) announce dynamic content (e.g., success messages, streaming chat)
- **Touch Targets:**
  - Minimum 44x44px for all clickable elements (buttons, checkboxes)
  - Adequate spacing between touch targets (8px minimum)

**Content:**
- **Alternative Text:**
  - All icons have aria-labels (e.g., "Close modal", "Send message", "Success checkmark")
  - Decorative icons marked with aria-hidden="true"
- **Heading Structure:**
  - Logical hierarchy (H1 → H2 → H3)
  - No skipped levels
- **Form Labels:**
  - All inputs have associated `<label>` or aria-label
  - Error messages linked to inputs via aria-describedby

## Testing Strategy

**Manual Testing:**
- **Keyboard-Only Navigation:** Test all flows without mouse
- **Screen Reader Testing:** Test with VoiceOver (macOS) or NVDA (Windows)
- **Color Blindness Simulation:** Use browser extensions to test for deuteranopia/protanopia

**Automated Testing:**
- Run axe DevTools or Lighthouse Accessibility audits on each screen
- Target: 90+ accessibility score in Lighthouse

**Known Limitations for MVP:**
- No ARIA live region for streaming chat (will add post-launch)
- Table sorting not keyboard-accessible (click-only for MVP)

---

# Layout & Responsive Strategy

## Breakpoints

| Breakpoint | Min Width | Max Width | Target Devices | Notes |
|------------|-----------|-----------|----------------|-------|
| Desktop | 1024px | - | Desktop, laptop | Primary target for MVP |
| Tablet | 768px | 1023px | iPad, tablets | Deferred to post-launch |
| Mobile | 320px | 767px | Phones | Deferred to post-launch |

## Desktop Layout (MVP Focus)

**Target Resolution:** 1280x720px minimum

**Layout Pattern:** Split layout (Step 3 only)
- **Content Area:** 550px fixed width (left)
- **Chat Panel:** 250px default width, resizable 200-400px (right)

**Adaptation Strategy:**
- Single-column flow for Steps 2 and 4 (centered, max-width 800px)
- Split layout for Step 3 (content left, chat right)
- Modals centered with overlay

## Tablet & Mobile (Post-Launch)

**Tablet Adaptations:**
- Collapse chat panel into slide-out drawer (accessible via button)
- Table columns reduce to essential: Asset Text, Efficiency, Checkbox
- Buttons stack vertically

**Mobile Adaptations:**
- Full-screen modal for brainstorm chat
- Card-based view replaces data table
- Single-column layout for all steps

---

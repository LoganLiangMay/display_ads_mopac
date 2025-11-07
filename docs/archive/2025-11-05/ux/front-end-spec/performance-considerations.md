# Performance Considerations

## Performance Goals

| Metric | Target | Rationale |
|--------|--------|-----------|
| **Page Load** | < 2s | First Contentful Paint (FCP) under 2 seconds |
| **Interaction Response** | < 200ms | Button clicks, checkbox toggles respond instantly |
| **API Latency** | < 5s | Suggestion generation completes within 5 seconds |
| **Streaming Start** | < 2s | Brainstorm chat streaming begins within 2 seconds |
| **Table Render** | < 500ms | Low-performer table renders 200 headlines within 500ms |
| **Animation FPS** | 60 FPS | Smooth modal transitions, no jank |

## Design Strategies

**Minimize API Calls:**
- Batch suggestion requests where possible (parallel for multiple headlines)
- Cache suggestions in React state (no re-fetch on back navigation)

**Optimize Table Rendering:**
- Use virtual scrolling for tables > 100 rows (react-window or similar)
- Paginate if dataset exceeds 1000 rows (not expected for MVP)

**Loading States:**
- Show skeleton loaders or spinners during API calls
- Display "Generating suggestion..." text instead of blank space
- Disable buttons during loading to prevent double-clicks

**Image Optimization:**
- No images in MVP (icon SVGs only)
- If images added post-launch: Use WebP format, lazy loading

**Code Splitting:**
- Lazy load brainstorm modal component (only when "Brainstorm" button clicked)
- Separate bundles for Step 2, Step 3, modals

**Animation Performance:**
- Use CSS transforms (translateX, opacity) for smooth transitions
- Avoid animating width/height (causes reflows)
- Use `will-change` for animated properties

---

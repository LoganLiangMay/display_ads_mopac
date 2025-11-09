# Story 9.7: Replace Underperformers UI Cleanup - Brownfield Addition

## User Story

As a user,
I want the Replace Underperformers panel to have synchronized scrolling, frozen headers, standardized number formatting, and proper empty state handling,
So that I can review and compare underperformers with their suggested replacements efficiently without UI glitches.

## Story Context

**Existing System Integration:**

- Integrates with: Replace Underperformers panel (Screen 2A) and Copy Refresher panel
- Technology: React, Tailwind CSS, shadcn/ui table components
- Follows pattern: Existing dual-panel layout with split tables
- Touch points: Table rendering components, data formatting utilities, API response handling from `/api/suggestions`

## Acceptance Criteria

**Functional Requirements:**

1. **Synchronized Scrolling**: Both left panel (underperformers) and right panel (suggestions) scroll vertically in sync
   - When user scrolls one panel, the other panel scrolls to match the same position
   - Horizontal scrolling remains independent per panel
   - Smooth scroll behavior maintained

2. **Frozen Header Row**: First row (header) remains fixed for both panels
   - Header row stays visible when scrolling vertically
   - Apply to both Replace Underperformers and Copy Refresher panels
   - Headers maintain proper alignment with data columns

3. **Standardized Number Formatting**: All numeric values display with comma separators
   - Cost values: Format as currency (e.g., $1,234.56)
   - Revenue values: Format as currency (e.g., $12,345.67)
   - Impressions, Clicks, Conversions: Format with comma separators (e.g., 1,234)
   - Percentages (CTR, CVR, ROAS): Display with % symbol (e.g., 3.45%)
   - Update JSON data structure or rendering logic to enforce consistent formatting
   - Apply formatting across all metric columns in both panels

4. **Empty State Handling**: Proper messages when suggestions are unavailable
   - When `/api/suggestions` returns empty array for an asset, display: "No suggestions available"
   - When API returns error, display: "Unable to load suggestions. Please try again."
   - Investigate and fix root cause of "nothing returned" appearing for some assets
   - Empty states should be clear and actionable (not ambiguous like current "ntohing returned")

**Integration Requirements:**

5. Existing Replace Underperformers functionality continues to work unchanged
6. New formatting and scroll behavior follows existing UI component patterns
7. Integration with `/api/suggestions` maintains current behavior (no API changes)
8. Copy Refresher panel receives frozen header enhancement as well

**Quality Requirements:**

9. Changes are covered by visual regression tests
10. No performance degradation with synchronized scrolling
11. Verify no regression in existing functionality for both panels

## Technical Notes

- **Synchronized Scroll Approach**:
  - Use React refs to access both table scroll containers
  - Attach `onScroll` event handler to sync vertical scrollPosition between panels
  - Debounce if performance issues occur

- **Frozen Header Pattern**:
  - Use CSS `position: sticky` with `top: 0` on header row
  - Or use Tailwind class: `sticky top-0 z-10 bg-white` on `<thead>` element
  - Ensure header has proper background to cover scrolling content

- **Number Formatting Standardization**:
  - Create/use utility function: `formatCurrency(value)`, `formatNumber(value)`, `formatPercentage(value)`
  - Apply in table cell rendering components
  - Consider updating mock data JSONs to include formatted strings, or format at render time

- **Empty State Investigation**:
  - Check API response structure for edge cases (null vs undefined vs empty array)
  - Verify frontend error handling for `/api/suggestions` endpoint
  - Add logging to identify why some assets show "ntohing returned" (typo suggests hardcoded string)

- **Existing Pattern Reference**:
  - Check existing table components for scroll and formatting patterns
  - Reuse existing formatting utilities if available

- **Key Constraints**:
  - Must work on both Replace Underperformers and Copy Refresher panels
  - No changes to API contracts
  - Maintain responsive design for various screen sizes

## Definition of Done

- [ ] Both panels scroll vertically in sync when either is scrolled
- [ ] Header rows remain fixed at top when scrolling in both Replace Underperformers and Copy Refresher
- [ ] All numeric values (Cost, Revenue, Impressions, Clicks, Conversions, CTR, CVR, ROAS) display with proper formatting
- [ ] Empty states show clear, helpful messages instead of "ntohing returned"
- [ ] Root cause of empty state issue identified and fixed
- [ ] Code follows existing patterns and standards
- [ ] Tests pass (existing and new)
- [ ] Visual regression testing completed
- [ ] No performance degradation observed

## Risk and Compatibility Check

**Minimal Risk Assessment:**

- **Primary Risk**: Synchronized scrolling could introduce performance lag with large datasets
- **Mitigation**: Use debounced scroll handlers; test with realistic data volumes; disable sync if performance degrades
- **Rollback**: Revert scroll sync feature; number formatting and empty state fixes are low-risk and can remain

**Compatibility Verification:**

- [ ] No breaking changes to existing APIs
- [ ] Database changes: None required
- [ ] UI changes follow existing design patterns (sticky headers, number formatting)
- [ ] Performance impact tested with large datasets (100+ rows)

## Story Size

Estimated effort: 4 hours of focused development work
- Synchronized scrolling: 1.5 hours
- Frozen headers: 1 hour
- Number formatting standardization: 1 hour
- Empty state handling: 0.5 hours

---

**Related Epic**: Epic 9 - Cleanup (Pre-Stretch Goals)
**Story Number**: 9.7
**Priority**: High (critical UX issues blocking user workflows)

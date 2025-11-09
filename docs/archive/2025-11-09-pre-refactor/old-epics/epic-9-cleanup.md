# Epic 9: Cleanup (Pre-Stretch Goals)

**Epic Goal**: Fix critical navigation bugs, complete missing UI components, and refine the ad variation workflow before stretch goals.

**Integration Requirements**:

- Fix navigation from metric selection modals to replacement panels
- Complete Iterate Winners UI (mirror Replace Underperformers without delete)
- Build confirmation modal for Delete Headlines action
- Redesign Ad Variation modal to match Google's streamlined approach

**Stories**:

## Story 9.1: Fix Replace Underperformers Metric Selection Navigation

As a user,
I want the metric selection modal to properly navigate to the Replace Underperformers screen,
so that I can proceed with replacing underperforming assets.

**Acceptance Criteria**:

1. "Mark as Under Performers" button triggers metric selection modal (Story 5.1)
2. Modal displays optimization metric dropdown with 5 options (CTR, CVR, ROAS, Conversions, Revenue)
3. "Continue" button navigates to Replace Underperformers panel (Screen 2A)
4. Selected metric passes to `/api/suggestions` endpoint
5. Navigation works consistently from both top action button and inline actions
6. Fix routing issue preventing proper screen transition

**Integration Verification**:

- IV1: Modal opens correctly on button click
- IV2: "Continue" button navigates to Replace Underperformers screen
- IV3: Selected metric is passed through navigation state
- IV4: Screen transition is smooth without errors
- IV5: User can navigate back to previous screen

---

## Story 9.2: Fix Iterate Overperformers Navigation

As a user,
I want the "Iterate Overperformers" button to navigate to the correct screen,
so that I can generate variants for high-performing assets.

**Acceptance Criteria**:

1. "Iterate Overperformers" button (or similar action) triggers navigation
2. Navigation routes to Iterate Winners screen (variant generation UI)
3. Selected overperforming assets pass through to destination screen
4. Button enabled only when overperformers are selected
5. Fix routing issue preventing proper screen transition

**Integration Verification**:

- IV1: Button click navigates to correct screen
- IV2: Selected assets available on destination screen
- IV3: No console errors during navigation
- IV4: User can navigate back without losing context

---

## Story 9.3: Fix Replace Underperformers Panel Asset Population

As a user,
I want the Replace Underperformers panel to populate with my selected assets,
so that I can see replacement suggestions.

**Acceptance Criteria**:

1. When navigating to Replace Underperformers panel, selected assets appear in left panel
2. For each selected asset, display full row with metrics (Asset Text, Campaign, Ad Group, Impressions, Clicks, CTR, Conversions, CVR, Cost, Revenue, ROAS)
3. Right panel displays paired replacement suggestions (from `/api/suggestions`)
4. Fix data flow issue preventing asset population
5. Handle edge case: no selected assets (redirect back with message)
6. Remove bottom button navigation path (if exists) - consolidate to single entry point via metric modal

**Integration Verification**:

- IV1: Selected assets populate in left panel
- IV2: Replacement suggestions populate in right panel
- IV3: Metrics display correctly for both panels
- IV4: # Ads column displays aggregation count
- IV5: Edge case handled gracefully (no assets = redirect with message)

---

## Story 9.4: Build/Rebuild Iterate Winners UI

As a user,
I want to see a polished interface for iterating on high-performing assets,
so that I can generate variants similar to the Replace Underperformers experience.

**Acceptance Criteria**:

1. **Mirror Replace Underperformers UI layout**:
   - Left panel: Selected overperformers (read-only table with checkboxes)
   - Right panel: Generated variants (paired with left rows)
2. Left panel columns: Asset Text, Campaign, Ad Group, Impressions, Clicks, CTR, Conversions, CVR, Cost, Revenue, ROAS
3. Right panel columns: Variant Text, Strategy Used (Marginal/Emotional/Benefit), Temperature, Preview Metrics (estimated)
4. **Two action buttons** (bottom bar):
   - "Generate Variants" (blue, right-aligned, primary) - triggers variant generation modal
   - "Apply Variants" (blue, right-aligned, primary) - enabled when variants selected
5. **Remove "Delete Headlines" button** - not applicable for winners
6. Variants generated via `/api/generate-variants` endpoint
7. User can select which variants to apply via checkboxes

**Integration Verification**:

- IV1: Split-panel layout matches Replace Underperformers aesthetic
- IV2: Selected overperformers populate left panel correctly
- IV3: Generated variants display in right panel with metadata
- IV4: "Generate Variants" button opens variant generation modal (Story 9.6)
- IV5: "Apply Variants" button enables when selections made
- IV6: No "Delete Headlines" button present

---

## Story 9.5: Implement Delete Headlines Confirmation Modal

As a user,
I want a confirmation modal before deleting headlines,
so that I don't accidentally remove assets permanently.

**Acceptance Criteria**:

1. "Delete Headlines" button in Replace Underperformers panel triggers confirmation modal
2. Modal displays:
   - Title: "Delete Headlines?"
   - Message: "Are you sure you want to delete X headlines? This action cannot be undone."
   - List of headlines to be deleted (scrollable if >5)
   - Buttons: "Cancel" (secondary, left-aligned), "Delete" (red, destructive, right-aligned)
3. ESC key or overlay click closes modal (cancels action)
4. "Cancel" button closes modal without action
5. "Delete" button calls `DELETE /api/assets` endpoint (mock)
6. Success: Show toast "X headlines deleted", return to main balance sheet screen
7. Error: Show error toast, keep modal open for retry
8. Use shadcn/ui Dialog component

**Integration Verification**:

- IV1: Modal displays correctly with headline list
- IV2: "Cancel" closes modal without API call
- IV3: "Delete" calls API and handles success/error states
- IV4: Success toast appears and navigation occurs
- IV5: Error toast appears without closing modal

**Note**: This completes the partial implementation from Epic 5, Story 5.5.

---

## Story 9.6: Redesign Ad Variation Modal (Google-Inspired)

As a user,
I want a streamlined modal for creating ad variations using find-and-replace,
so that I can efficiently test copy changes across campaigns.

**Acceptance Criteria**:

1. **Single modal combining Google's Step 1 & Step 3** (skip Step 2):
   - Section 1: Ad Selection
     - Radio buttons: "All campaigns" or "Select campaigns" (with campaign selector)
     - Target ad type: Display "Responsive search ads" (static for MVP)
     - **Remove "Filter ads" dropdown** - not needed for MVP
   - Section 2: Find and Replace
     - "Find text" input field
     - "In" dropdown: Options = ["headlines", "descriptions", "headlines and descriptions"]
     - Checkboxes: "Match case", "Match whole words only"
     - "Replace with" input field
   - Section 3: Variation Details
     - "Variation name" input (required, max 100 chars)
     - Start date picker (default: today)
     - End date options: "Duration" (default, with days input) or specific date picker
     - Experiment split percentage (default: 50%, range: 10-90%)
2. **Modal footer**:
   - "Cancel" button (secondary, left-aligned)
   - "Create Variation" button (primary, right-aligned, enabled when name provided)
3. Character limit validation:
   - Validate replacement text doesn't exceed headline (30 chars) or description (90 chars) limits
   - Show warning if replacement would exceed limits
4. API integration:
   - POST to `/api/variations` endpoint (mock)
   - Pass: campaigns, findText, replaceWith, targetFields, matchCase, matchWholeWords, variationName, startDate, endDate, experimentSplit
5. Success: Show toast "Variation created", close modal, refresh data
6. Error: Show error toast, keep modal open for retry

**Integration Verification**:

- IV1: Modal displays with all three sections in clean, single-page layout
- IV2: Form validation works (required fields, character limits)
- IV3: "Create Variation" button enabled/disabled based on form state
- IV4: API call succeeds with correct payload
- IV5: Success/error states handled appropriately
- IV6: Modal matches Google Ads aesthetic (clean, professional, compact)

**Design Notes**:

- Use shadcn/ui Dialog, Input, Select, DatePicker, Checkbox components
- Match styling of other modals in the app
- Ensure responsive layout for various screen sizes
- Reference images provided by user show Google's 3-step flow - we're combining into 1 modal

---

## Story 9.7: Replace Underperformers UI Cleanup

As a user,
I want the Replace Underperformers panel to have synchronized scrolling, frozen headers, standardized number formatting, and proper empty state handling,
So that I can review and compare underperformers with their suggested replacements efficiently without UI glitches.

**Acceptance Criteria**:

1. **Synchronized Scrolling**: Both left panel (underperformers) and right panel (suggestions) scroll vertically in sync
2. **Frozen Header Row**: First row (header) remains fixed for both panels when scrolling
   - Apply to both Replace Underperformers and Copy Refresher panels
3. **Standardized Number Formatting**: All numeric values display with comma separators
   - Cost values: Format as currency (e.g., $1,234.56)
   - Revenue values: Format as currency (e.g., $12,345.67)
   - Impressions, Clicks, Conversions: Format with comma separators (e.g., 1,234)
   - Percentages (CTR, CVR, ROAS): Display with % symbol (e.g., 3.45%)
   - Update JSON data structure or rendering logic to enforce consistent formatting
4. **Empty State Handling**: Proper messages when suggestions are unavailable
   - When `/api/suggestions` returns empty array, display: "No suggestions available"
   - When API returns error, display: "Unable to load suggestions. Please try again."
   - Investigate and fix root cause of "nothing returned" appearing for some assets

**Integration Verification**:

- IV1: Both panels scroll in sync vertically when either is scrolled
- IV2: Header rows remain fixed at top for both Replace Underperformers and Copy Refresher
- IV3: All numeric columns display with proper formatting (commas, currency symbols, percentages)
- IV4: Empty states show clear, actionable messages
- IV5: No performance degradation with synchronized scrolling
- IV6: Existing functionality for both panels works unchanged

---

## Compatibility Requirements

- [ ] Existing navigation patterns remain consistent
- [ ] No breaking changes to `/api/suggestions` or `/api/generate-variants` endpoints
- [ ] Modal components follow existing shadcn/ui patterns
- [ ] UI changes maintain existing performance (no regression)

## Risk Mitigation

- **Primary Risk**: Navigation fixes might reveal deeper routing architecture issues
- **Mitigation**: Test all navigation paths thoroughly; maintain existing routing patterns where possible
- **Rollback Plan**: Revert navigation changes if issues persist; use feature flags to disable new modal

## Definition of Done

- [ ] All navigation bugs fixed (Stories 9.1, 9.2, 9.3)
- [ ] Iterate Winners UI matches Replace Underperformers aesthetic (Story 9.4)
- [ ] Delete Headlines confirmation modal implemented (Story 9.5)
- [ ] Ad Variation modal redesigned and functional (Story 9.6)
- [ ] All integration verification criteria met
- [ ] No regression in existing functionality
- [ ] Manual testing completed for all user flows

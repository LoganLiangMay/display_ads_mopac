# Epic 8: Stretch Goals (Post-24hr MVP)

**Epic Goal**: Enhance replacement suggestions with LLM semantic relevance layer and keyword-aware context matching.

**Integration Requirements**:

- Integrates with OpenAI API for semantic analysis
- Requires mocked keyword data structure
- Validates suggestions against ad copy + keywords
- Enhances data-driven suggestions from Epic 5

**Timeline**: Post-MVP (after 24-hour deadline)

**Stories**:

## Story 8.0: Re-skin UI Color Scheme

As a user,
I want a more polished and professional color scheme,
so that the tool feels production-ready and visually cohesive.

**Acceptance Criteria**:

1. Define updated color palette:
   - Primary brand color (CTAs, active states)
   - Secondary/accent colors (highlights, notifications)
   - Neutral grays (backgrounds, borders, text hierarchy)
   - Status colors (success/warning/danger for performance metrics)
2. Update Tailwind config with new color tokens
3. Replace hardcoded colors throughout codebase with design tokens
4. Apply consistent color scheme to:
   - Navigation and layout components
   - Data tables and cards
   - Performance metric indicators (good/warning/poor)
   - Action buttons (approve, reject, replace)
   - Modal dialogs and overlays
5. Ensure sufficient contrast ratios for accessibility (WCAG AA)
6. Update hover/focus states for interactive elements
7. Maintain visual distinction between:
   - High/medium/low performers
   - Approved/pending/rejected states
   - Primary/secondary actions

**Integration Verification**:

- IV1: All components use design tokens (no hardcoded colors)
- IV2: Color scheme consistent across all pages
- IV3: Accessibility contrast requirements met
- IV4: Visual hierarchy clear and intuitive
- IV5: Performance metrics easily distinguishable by color

---

## Story 8.1: Mock Keywords Data Structure

As a developer,
I want to create mock keyword data for each ad group,
so that the semantic layer can validate suggestion relevance.

**Acceptance Criteria**:

1. Create `Keyword` interface with fields: keyword text, match type, ad group ID
2. Generate realistic keywords for each ad group (5-15 keywords per ad group)
3. Link keywords to existing ad groups in mock data
4. Include variety: brand keywords, generic keywords, competitor keywords
5. Store in mock data structure accessible to suggestion engine

**Integration Verification**:

- IV1: Keyword data loads successfully
- IV2: Keywords properly linked to ad groups
- IV3: Variety of keyword types present

---

## Story 8.2: Implement LLM Semantic Relevance Layer

As a system,
I want to use LLM to find RELEVANT copy from other ad groups,
so that replacement suggestions make sense in the target ad context.

**Acceptance Criteria**:

1. Accept input: target asset, ad context, optimization metric, **keywords for target ad group**
2. Use OpenAI API to analyze target ad context:
   - Existing ad copy (all assets in target ad)
   - Keywords for target ad group
   - Campaign/ad group name
3. For each candidate suggestion (from Epic 5 data-driven sort):
   - Score semantic relevance (0-100)
   - Identify potential mismatches (e.g., mentions "pool" but no pool keywords)
   - Flag red flags (specific claims, amenities not in keywords)
4. Re-rank top 10 candidates by: (performance _ 0.6) + (relevance _ 0.4)
5. Return suggestions with relevance scores
6. Complete in <5 seconds (total: 8 seconds with Epic 5 data layer)

**Integration Verification**:

- IV1: LLM returns relevance scores for all candidates
- IV2: Suggestions are contextually appropriate
- IV3: Red flags identified for specific claims
- IV4: No generic/irrelevant suggestions in top 10

---

## Story 8.3: Build Functional Date Range Filtering

As a user,
I want the date range picker to actually filter data,
so that I can analyze performance for specific time periods.

**Acceptance Criteria**:

1. Add `performanceDate` field to Asset schema (see Epic 3)
2. Update mock data generator to distribute dates across last 90 days
3. Wire date range picker to trigger data refetch
4. API endpoint accepts `dateRange` parameter
5. Filter assets by performance date
6. Update all data displays (assets, suggestions, variants)

**Integration Verification**:

- IV1: Date range picker triggers data refetch
- IV2: Assets filtered correctly by date
- IV3: Suggestions and variants filtered by date
- IV4: Performance acceptable (<2 seconds)

---

## Story 8.4: Enhance Variant Generation with Data-Informed Prompts

As a system,
I want to use performance data to inform variant generation prompts,
so that variants are more likely to perform well.

**Acceptance Criteria**:

1. Analyze high-performing asset's metrics (CTR, CVR, ROAS)
2. Include performance context in OpenAI prompt:
   - "This headline has 8.5% CTR (top 10%)"
   - "Emphasize elements that drive clicks"
3. Generate variants that preserve high-performing elements
4. Test with/without data-informed prompts, compare quality

**Integration Verification**:

- IV1: Performance data included in prompts
- IV2: Variants preserve high-performing elements
- IV3: Qualitative improvement over pure LLM approach

---

## Story 8.5: User-Driven Custom Replacement Input

As a user,
I want to manually enter a custom replacement value for both underperformers and overperformers,
so that I can use my domain expertise to override algorithmic suggestions when appropriate.

**Acceptance Criteria**:

1. Add "Custom Input" option to both Replace Loser and Replace Winner actions
2. Display inline text input field when Custom Input is selected
3. For Replace Loser (underperformer replacer):
   - Accept custom text input for headline/description
   - Validate against character limits (30/90 chars)
   - Preview change before approval
   - Skip suggestion generation when custom input provided
4. For Replace Winner (overperformer replacer):
   - Accept custom text input for replacement headline/description
   - Validate against character limits (30/90 chars)
   - Show "replace high-performer" warning message
   - Preview change before approval
5. Custom input flows through same approval workflow as algorithmic suggestions
6. Preserve custom value in variant generation (if applicable)
7. Track custom vs. algorithmic changes in metadata

**Integration Verification**:

- IV1: Custom input field appears when option selected
- IV2: Character limit validation works correctly
- IV3: Preview displays custom value accurately
- IV4: Custom replacements flow through approval workflow
- IV5: Custom changes tracked separately from algorithmic suggestions

---

## Story 8.6: Temperature Control Slider for Variant Generation

As a user,
I want to control how much variance the system introduces when generating headline variants,
so that I can balance between conservative modifications and creative alternatives based on my campaign needs.

**Acceptance Criteria**:

1. Add temperature slider UI control to variant generation panel:
   - Visual slider with range 0.0 to 1.0 (displayed as 0-100%)
   - Default value: 0.7 (70% - balanced creativity)
   - Three preset labels: "Conservative" (0.3), "Balanced" (0.7), "Creative" (1.0)
   - Real-time preview of temperature value
2. Temperature parameter definition:
   - Low (0.0-0.4): Minimal changes, preserve original structure and tone
   - Medium (0.5-0.7): Balanced variation, moderate creative adjustments
   - High (0.8-1.0): Maximum creativity, significant reformulations
3. Pass temperature value to OpenAI API calls:
   - Update `generateAssetVariants()` to accept temperature parameter
   - Pass to OpenAI `temperature` field in API request
   - Store temperature value in Variant metadata
4. Update variant generation prompts with temperature-aware instructions:
   - Low temp: "Make minimal changes while preserving the core message and structure"
   - Medium temp: "Create balanced variations that maintain intent but explore different phrasing"
   - High temp: "Generate creative alternatives that reimagine the message with fresh approaches"
5. Persist user's temperature preference:
   - Store in localStorage/session state
   - Remember last-used value across sessions
   - Allow per-asset temperature override
6. Display temperature value in variant preview:
   - Show temperature used to generate each variant
   - Include in variant metadata output
7. Add informational tooltip explaining temperature impact:
   - Examples of low vs high temperature outputs
   - Use case guidance (when to use each setting)

**Integration Verification**:

- IV1: Slider updates temperature value in real-time
- IV2: Temperature parameter correctly passed to OpenAI API
- IV3: Low temperature produces conservative variants (minimal changes)
- IV4: High temperature produces creative variants (significant reformulations)
- IV5: Temperature value persists across user sessions
- IV6: Variants display temperature metadata
- IV7: Tooltip provides clear guidance on temperature usage

**Technical Notes**:

- OpenAI temperature range: 0.0 to 2.0 (but 0.0-1.0 recommended for production)
- Current hardcoded value: 0.8 in `openai.service.ts:479`
- Affects all variant generation strategies (marginal-tweak, emotional, benefit-focused)
- Does NOT affect suggestion generation (separate use case with fixed temperature)

**Implementation Strategy - Prompt Strategy Library**:
As of the marginal-tweak refactor, we now have a library of different prompt strategies that can be leveraged for temperature control:

1. **Marginal-Tweak Strategy** (Current Default)

   - Location: `MARGINAL_TWEAK_VARIANT_PROMPT` in `prompts.service.ts`
   - Focus: Small word swaps, ~5% changes (e.g., "Buy Now" → "Order Now")
   - Best for: Conservative A/B testing, minimal risk
   - Maps to: Low-Medium temperature (0.3-0.7)

2. **Emotional Strategy** (Available, not default)

   - Location: `EMOTIONAL_VARIANT_PROMPT` in `prompts.service.ts`
   - Focus: Urgency, FOMO, emotional appeal
   - Best for: Driving action, creating scarcity
   - Maps to: Medium-High temperature (0.7-0.9)

3. **Benefit-Focused Strategy** (Available, not default)

   - Location: `BENEFIT_FOCUSED_VARIANT_PROMPT` in `prompts.service.ts`
   - Focus: Clear value proposition, "What's in it for me?"
   - Best for: Feature/value testing
   - Maps to: Medium temperature (0.6-0.8)

4. **Generic Variants** (Old system, legacy)
   - Location: `VARIANTS_PROMPT` in `prompts.service.ts`
   - Focus: 5 marginal variations in one call
   - Used by: `/api/variants` endpoint (consider deprecating)
   - Maps to: Medium temperature (0.7-0.8)

**Temperature Slider Implementation Options**:

**Option A: Temperature + Fixed Strategy** (Simpler)

- User selects temperature (0.0-1.0)
- Always use marginal-tweak strategy
- Temperature controls how conservative/creative the word swaps are
- Pros: Simple UX, consistent strategy
- Cons: Less explicit control over variant type

**Option B: Strategy Selection + Temperature** (More Control)

- User selects strategy (marginal/emotional/benefit)
- User selects temperature for that strategy
- Each strategy has recommended temperature range
- Pros: Maximum control, explicit intent
- Cons: More complex UX, potential confusion

**Option C: Preset Modes** (Best UX?)

- "Conservative" → marginal-tweak at temp 0.3
- "Balanced" → marginal-tweak at temp 0.7
- "Creative" → emotional at temp 0.9
- User can customize if desired
- Pros: Easy to understand, good defaults
- Cons: Less granular control

**Current Status**:

- All variant generation now uses marginal-tweak by default
- Other prompts (emotional, benefit-focused) preserved for future temperature slider
- Both `/api/variants` (5 variants) and `/api/generate-variants` (3 variants per asset) use marginal adjustments
- Test scripts in `backend/scripts/test-variants-*.ts` validate marginal-tweak approach

**Next Steps for Implementation**:

1. Decide on temperature slider UX approach (Option A/B/C)
2. Add temperature parameter to API endpoints
3. Build UI slider component
4. Map temperature to prompt strategy selection
5. Store user preference in localStorage
6. Add temperature to variant metadata

---

## Story 8.7: Step-Through Modal Flow for Adding Variance

As a user,
I want a guided step-by-step modal flow for generating variants,
so that I can understand and control each aspect of variant generation with clear context and feedback.

**Acceptance Criteria**:

1. Create multi-step modal wizard component:
   - Step 1: Asset Selection & Context
     - Display selected asset (headline/description)
     - Show current performance metrics (CTR, CVR, ROAS)
     - Display ad group and campaign context
     - Allow user to change selected asset before proceeding
   - Step 2: Variant Strategy Selection
     - Present strategy options: Marginal-Tweak, Emotional, Benefit-Focused
     - Show brief description and use case for each strategy
     - Display recommended temperature range per strategy
     - Include "Learn More" tooltips with examples
   - Step 3: Temperature & Creativity Control
     - Display temperature slider (0.0-1.0)
     - Show preset buttons: Conservative (0.3), Balanced (0.7), Creative (1.0)
     - Real-time preview of what temperature means for selected strategy
     - Display example outputs based on current settings
   - Step 4: Review & Generate
     - Summary of all selections (asset, strategy, temperature)
     - Estimated generation time
     - "Generate Variants" button to trigger API call
     - Loading state with progress indicator
   - Step 5: Results & Selection
     - Display generated variants in preview cards
     - Show variant metadata (temperature used, strategy, generation timestamp)
     - Allow user to select variants for approval
     - "Generate More" option to create additional variants
     - "Finish" button to close modal and return to main view
2. Modal navigation controls:
   - "Back" button to return to previous step (disabled on step 1)
   - "Next" button to advance (disabled until step requirements met)
   - Progress indicator showing current step (e.g., "Step 2 of 5")
   - "Cancel" button to exit modal at any time (with confirmation if changes made)
3. State management:
   - Persist selections across steps
   - Allow editing previous steps without losing progress
   - Store user preferences (strategy, temperature) for future sessions
   - Handle API errors gracefully with retry options
4. Integration with existing variant generation:
   - Use existing `/api/generate-variants` endpoint
   - Pass strategy, temperature, and asset context
   - Display variants in consistent format with main UI
   - Support same approval workflow as inline variant generation
5. Accessibility & UX:
   - Keyboard navigation (Tab, Enter, Escape)
   - Focus management between steps
   - Clear visual feedback for active step
   - Responsive design for mobile/tablet
   - Loading states and error messages
   - Success animations on completion

**Integration Verification**:

- IV1: Modal opens from "Generate Variants" action button
- IV2: All steps navigable with clear progress indication
- IV3: Strategy and temperature selections passed correctly to API
- IV4: Generated variants display correctly in final step
- IV5: User selections persist across modal sessions
- IV6: Modal integrates seamlessly with existing approval workflow
- IV7: Keyboard navigation works throughout modal flow
- IV8: Error states handled gracefully with retry options

**Technical Notes**:

- Modal component should be reusable for other multi-step flows
- Consider using a state machine for step management
- Store modal state in context/Redux for persistence
- Integrate with existing variant generation service layer
- Follow existing design system for modal styling

---

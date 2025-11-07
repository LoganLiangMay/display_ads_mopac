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
4. Re-rank top 10 candidates by: (performance * 0.6) + (relevance * 0.4)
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

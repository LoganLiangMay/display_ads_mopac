# Epic 6: Build Generate Variants Logic

**Epic Goal**: Build LLM variant generation feature to create slight variations of high-performing assets.

**Integration Requirements**:
- Integrates with OpenAI API
- Pure LLM inference (data-informed deferred)
- Returns multiple variants for selection

**Stories**:

## Story 6.1: Build Variant Generation API Endpoint
As a developer,
I want to create `/api/generate-variants` endpoint that generates LLM variants,
so that users can get more value from high-performing assets.

**Acceptance Criteria**:
1. Accept input: selected high-performing asset(s)
2. Use OpenAI API to generate **3 variants per asset** with specific types:
   - **Type 1: Same-length** (matches character count of original)
   - **Type 2: Emotional** (urgency, FOMO, emotional appeal)
   - **Type 3: Benefit-focused** (clear value proposition)
3. Return variant text + `variantType` field for each
4. Pure LLM inference (data-informed prompting deferred to post-MVP - see `docs/future-additions.md` #2)
5. Complete in <10 seconds (NFR4) with streaming feedback if applicable

**Integration Verification**:
- IV1: Endpoint returns 3 variants per asset
- IV2: Each variant includes `variantType` field
- IV3: Variants are contextually relevant
- IV4: Streaming feedback works (if implemented)

---

## Story 6.2: Build Variant Generation Panel UI
As a user,
I want to see LLM-generated variants for my high-performing assets,
so that I can select which variants to test.

**Acceptance Criteria**:
1. Display selected high-performers on left side (table format with metrics)
2. **Display variants in 3-column grid on right side**
3. **Each variant displayed as a card** with:
   - **Type badge** (color-coded by type: same-length=gray, emotional=pink, benefit-focused=green, question=purple, urgency=orange)
   - Variant text (line-clamp 3)
   - Character count
   - Selection checkbox
4. **Click anywhere on card to toggle selection** (not just checkbox)
5. **Two action buttons** (bottom bar):
   - "Generate More Variants" (left, secondary) - appends 3 additional variants per asset
   - "Start A/B Test" (right, primary)
6. Buttons enable/disable based on selection

**Integration Verification**:
- IV1: 3-column grid renders correctly
- IV2: Variant cards display type badges
- IV3: Card click toggles selection
- IV4: "Generate More" appends new variants
- IV5: Buttons enable/disable correctly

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
2. Use OpenAI API to generate 3-5 variants per asset
3. Variants should be slight variations (emphasis, tone, wording)
4. Pure LLM inference (data-informed prompting deferred to post-MVP - see `docs/future-additions.md` #2)
5. Complete in <10 seconds (NFR4) with streaming feedback if applicable

**Integration Verification**:
- IV1: Endpoint returns variants successfully
- IV2: Variants are contextually relevant
- IV3: Streaming feedback works (if implemented)

---

## Story 6.2: Build Variant Generation Panel UI
As a user,
I want to see LLM-generated variants for my high-performing assets,
so that I can select which variants to test.

**Acceptance Criteria**:
1. Display selected high-performers on left side
2. Display 3-5 variants per asset on right side
3. User can select which variants to use (checkboxes)
4. "Apply to ads" and "Create A/B variants" buttons enabled

**Integration Verification**:
- IV1: Panel renders with variants
- IV2: User can select/deselect variants
- IV3: Action buttons work

# Epic 5: Build Replace Losers Logic (MOST DIFFICULT)

**Epic Goal**: Build the replacement suggestion system with LLM relevance matching and de-duplication. Find high-performing RELEVANT copy from other similar ad groups.

**Integration Requirements**:
- Integrates with OpenAI API for relevance matching
- Fetches full ad context for de-duping
- Displays suggestions with metrics in dropdown
- Suggests multiple options from other ad groups

**Stories**:

## Story 5.1: Build Replacement Suggestions API Endpoint
As a developer,
I want to create `/api/suggestions` endpoint that returns 10 replacement suggestions from other ad groups,
so that users can select the best replacement for underperformers.

**Acceptance Criteria**:
1. Accept input: selected underperforming asset + ad context (Ad ID)
2. Fetch top performers from mock data (across all ad groups)
3. Use LLM to rank by relevance to target ad group/campaign context (find RELEVANT copy)
4. De-duplicate (exclude assets already in target ad - FR5)
5. Return 10 suggestions with metrics (from FR2)
6. Complete in <3 seconds (NFR3)

**Integration Verification**:
- IV1: Endpoint returns 200 OK with up to 10 suggestions
- IV2: Suggestions include all relevant metrics (from FR2)
- IV3: No duplicates from target ad present
- IV4: Suggestions are from other ad groups (not same ad group if possible)

---

## Story 5.2: Build Replacement Panel UI
As a user,
I want to see a default replacement suggestion with a dropdown to select alternatives from other ad groups,
so that I can choose the best replacement for each underperformer.

**Acceptance Criteria**:
1. Display selected underperformers on left side (read-only)
2. For each underperformer, show:
   - Original text
   - Default suggestion (first from API) with metrics
   - Dropdown with up to 10 alternatives (show metrics, campaign, ad group in dropdown)
3. User can change selection via dropdown
4. "Apply to ads" and "Create A/B variants" buttons enabled

**Integration Verification**:
- IV1: Panel renders with suggestions
- IV2: Dropdown shows all options with metrics and identifiers
- IV3: User can change selection

---

## Story 5.3: Implement De-dupe Logic (Fetch Ad Context)
As a system,
I want to fetch the full ad's asset list before suggesting replacements,
so that I don't suggest duplicates within the same ad.

**Acceptance Criteria**:
1. Mock API endpoint to fetch ad context (all assets in target ad by Ad ID)
2. De-dupe logic excludes assets already in ad
3. Handle edge case: no valid suggestions available (show user-friendly message)
4. Similar ad copy across different ads is acceptable

**Integration Verification**:
- IV1: Ad context fetched successfully (mock data)
- IV2: De-dupe logic prevents duplicates within same ad
- IV3: Edge case handled gracefully (message to user)

---

## Story 5.4: Implement LLM Relevance Matching
As a system,
I want to use LLM to find RELEVANT copy from other ad groups,
so that replacement suggestions make sense in the target ad context.

**Acceptance Criteria**:
1. Use OpenAI API to analyze target ad group/campaign context
2. Rank top performers by relevance (contextual fit, not just performance)
3. Prioritize assets from "similar" ad groups where possible
4. Pure LLM matching is acceptable for MVP (data-informed deferred to post-MVP - see `docs/future-additions.md` #3)

**Integration Verification**:
- IV1: LLM returns relevance scores
- IV2: Suggestions are contextually appropriate
- IV3: No generic/irrelevant suggestions

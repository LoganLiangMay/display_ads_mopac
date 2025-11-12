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

---

## Story 6.3: CLI Testing Interface for Variant Generation
As a developer,
I want a CLI tool to test variant generation with mocked input,
so that I can validate functionality without running the UI or full API stack.

**Acceptance Criteria**:
1. **CLI Entry Point**: Create `npm run test-variants` script that executes CLI tool
2. **Input Handling**:
   - Accept JSON file path via `--input` flag: `npm run test-variants --input ./mocks/sample-asset.json`
   - Accept stdin pipe: `cat mock.json | npm run test-variants`
   - Default to `./mocks/variant-generation-input.json` if no input specified
3. **Mock Input Schema**: JSON input should match:
   ```json
   {
     "assets": [
       {
         "id": "string",
         "text": "string",
         "metrics": {
           "ctr": "number",
           "conversions": "number"
         }
       }
     ]
   }
   ```
4. **Output Format**: Output structured JSON to stdout:
   ```json
   {
     "success": true,
     "results": [
       {
         "assetId": "string",
         "variants": [
           {
             "type": "same-length|emotional|benefit-focused",
             "text": "string",
             "characterCount": number
           }
         ]
       }
     ],
     "metadata": {
       "executionTime": "number",
       "timestamp": "ISO8601"
     }
   }
   ```
5. **Error Handling**: Return error JSON with `success: false` and `error` field
6. **Mock Data Files**: Include 2 sample mock files in `./mocks/`:
   - `variant-generation-input.json` (single asset)
   - `variant-generation-multi-input.json` (multiple assets)
7. **Integration with Story 6.1**: Use same variant generation logic from API endpoint (share core function)

**Integration Verification**:
- IV1: CLI accepts file input via `--input` flag
- IV2: CLI accepts piped stdin input
- IV3: CLI outputs valid JSON matching schema
- IV4: CLI returns error JSON for invalid input
- IV5: Mock data files are included and functional
- IV6: CLI uses same core logic as API endpoint (no duplication)
- IV7: Execution completes in <10 seconds (NFR4)

**Technical Notes**:
- Extract variant generation logic into shared service/utility
- CLI wrapper calls shared logic with mocked OpenAI responses
- Consider using `commander` or `yargs` for CLI argument parsing
- Output to stdout only (no console.log noise)

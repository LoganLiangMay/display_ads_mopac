# Story 10.1: Unify Mock Data to Single Product Type

## Status

Draft

## Story

**As a** developer,
**I want** all mock data to represent a single coherent product type (sneakers),
**so that** the semantic layer can accurately assess whether suggested copy is relevant to the target ad's product offering.

## Acceptance Criteria

1. **Product Selection**:
   - Use sneakers as the single product vertical
   - All headlines must be contextually relevant to sneakers
   - Campaign names, ad group names should align with sneaker vertical

2. **Update Mock Data Generation Script**:
   - Modify `backend/scripts/generate-mock-data.ts` to generate headlines for sneakers
   - Update `PRODUCTS`, `BENEFITS`, `OFFERS`, `CAMPAIGNS`, `AD_GROUPS` arrays to match vertical
   - Ensure multiple headlines reference same core product attributes (e.g., running shoes, basketball shoes, casual sneakers, high-tops, etc.)
   - Allow smart repeats: same product feature mentioned across multiple headlines/ads

3. **Headline Cohesion Within Ad Groups**:
   - Headlines within the same `adId` should be cohesive (e.g., all about running shoes)
   - Multiple ads can share similar themes to create realistic test cases
   - Generate at least 10-15 distinct product features/attributes that repeat across dataset

4. **Regenerate Mock Data**:
   - Run `npm run generate-mock-data` to create new `assets.json`
   - Validate all 2,000 asset rows represent sneaker vertical
   - Ensure variety still exists (not all identical), but coherent theme

5. **Product Context Documentation**:
   - Add README or comment block documenting chosen product vertical
   - List core product features/attributes used in generation
   - Include examples of expected semantic matches (for future testing)

6. **Preserve Performance Distribution**:
   - Maintain existing Type A/B/C/D performance distribution (20%/20%/30%/30%)
   - Keep all existing metrics (CTR, CVR, ROAS, etc.) working as-is
   - No changes to API endpoints or frontend components required

## Integration Verification

- IV1: All generated headlines contextually relevant to sneaker vertical
- IV2: Headlines within same ad ID are thematically cohesive
- IV3: Core product features repeat across multiple ads (enables semantic testing)
- IV4: Mock data generation script runs without errors
- IV5: `assets.json` contains 2,000 rows with unified sneaker theme
- IV6: Existing API endpoints continue to work with new mock data
- IV7: Frontend displays new headlines correctly (manual smoke test)

## Tasks / Subtasks

- [ ] **Task 1: Update product arrays in generate-mock-data.ts** (AC: 2)
  - [ ] Replace `PRODUCTS` array with sneaker types: ['Running Shoes', 'Basketball Shoes', 'Casual Sneakers', 'High-Tops', 'Low-Tops', 'Training Shoes', 'Trail Runners', 'Cross-Trainers', 'Slip-Ons', 'Skate Shoes', 'Tennis Shoes', 'Walking Shoes', 'Lifestyle Sneakers', 'Performance Shoes', 'Retro Sneakers']
  - [ ] Replace `BENEFITS` array with sneaker features: ['Cushioning', 'Breathable', 'Lightweight', 'Durable', 'Arch Support', 'Non-Slip', 'Waterproof', 'Ankle Support', 'Flexible Sole', 'Memory Foam', 'Impact Protection', 'Shock Absorption']
  - [ ] Replace `OFFERS` array with sneaker promotions: ['New Arrivals', 'Clearance Sale', 'Limited Edition', 'Exclusive Drop', 'Flash Sale', 'Best Sellers', 'End of Season', 'Online Only']
  - [ ] Update `CAMPAIGNS` array with sneaker campaigns: ['Spring Running Collection', 'Basketball Season Launch', 'Back to School Sneakers', 'Holiday Gift Guide', 'Summer Athletic Sale', 'New Release Drop', 'Performance Collection', 'Retro Classics', 'Athleisure Line', 'Kids Sneakers Sale']
  - [ ] Update `AD_GROUPS` array with sneaker targeting: ['Keywords - Running Shoes', 'Keywords - Basketball', 'Keywords - Casual', 'Display - Athletic', 'Search - Performance', 'Shopping - Best Sellers', 'Keywords - Brand Names', 'Display - Retargeting', 'Search - Style Categories', 'Shopping - New Arrivals']

- [ ] **Task 2: Add product feature pool for smart repeats** (AC: 2, 3)
  - [ ] Create new array `SNEAKER_FEATURES` with 15+ distinct attributes: ['cushioned', 'breathable mesh', 'lightweight design', 'durable rubber sole', 'arch support', 'non-slip grip', 'waterproof', 'ankle support', 'flexible', 'memory foam insole', 'shock absorption', 'responsive cushioning', 'traction control', 'ventilated', 'padded collar']
  - [ ] Create new array `SNEAKER_STYLES` with style variations: ['athletic', 'casual', 'retro', 'modern', 'classic', 'minimalist', 'performance', 'lifestyle', 'premium', 'budget-friendly']
  - [ ] Create new array `SNEAKER_ACTIVITIES` with use cases: ['running', 'basketball', 'training', 'walking', 'gym', 'everyday wear', 'sports', 'outdoor', 'indoor']
  - [ ] Ensure these features repeat across multiple headlines to enable semantic matching

- [ ] **Task 3: Update headline templates for sneaker context** (AC: 1, 2)
  - [ ] Review existing `HEADLINE_TEMPLATES` array (lines 147-280)
  - [ ] Ensure templates support sneaker-specific placeholders: {Product}, {Benefit}, {Feature}, {Style}, {Activity}
  - [ ] Add sneaker-specific templates if needed:
    - '{Product} - {Benefit}'
    - '{Style} {Product}'
    - '{Product} for {Activity}'
    - '{Product} w/ {Feature}'
    - 'Shop {Product} - {Benefit}'
  - [ ] Verify existing templates work well with sneaker vocabulary

- [ ] **Task 4: Update headline generation function** (AC: 2, 3)
  - [ ] Modify `generateHeadlineText()` function (lines 298-337)
  - [ ] Add placeholder replacement for {Style} using `SNEAKER_STYLES` array
  - [ ] Add placeholder replacement for {Activity} using `SNEAKER_ACTIVITIES` array
  - [ ] Ensure {Feature} uses `SNEAKER_FEATURES` array
  - [ ] Test that generated headlines are contextually coherent for sneakers
  - [ ] Maintain 30-character limit for Google Ads RSA compliance

- [ ] **Task 5: Add product documentation to script** (AC: 5)
  - [ ] Add comprehensive comment block at top of `generate-mock-data.ts` (after existing header comment)
  - [ ] Document chosen product vertical: "Sneakers"
  - [ ] List all product types used (15 sneaker types)
  - [ ] List all product features used (15+ features)
  - [ ] Include examples of expected semantic matches:
    - High match: "Running Shoes - Lightweight" ↔ "Cushioned Running Sneakers"
    - Low match: "Running Shoes - Lightweight" ↔ "Basketball High-Tops"
  - [ ] Add note: "This unified data enables semantic relevance testing in Epic 10"

- [ ] **Task 6: Regenerate mock data** (AC: 4)
  - [ ] Navigate to project root directory
  - [ ] Run `cd backend && npm run generate-mock-data`
  - [ ] Verify script completes without errors
  - [ ] Check console output shows ~2000 rows generated
  - [ ] Verify `backend/src/data/assets.json` file is updated with new timestamp

- [ ] **Task 7: Validate generated mock data** (AC: 4, 5)
  - [ ] Open `backend/src/data/assets.json`
  - [ ] Spot-check 10-20 random headlines for sneaker relevance
  - [ ] Verify no fashion/clothing terms remain (e.g., "Dresses", "Jackets", "Shirts")
  - [ ] Confirm all headlines use sneaker vocabulary
  - [ ] Count total rows (should be ~2000)
  - [ ] Verify performance metrics still present (CTR, CVR, ROAS, etc.)
  - [ ] Check campaign and ad group names align with sneaker vertical

- [ ] **Task 8: Test existing API endpoints with new data** (AC: 6)
  - [ ] Start backend server: `cd backend && npm start`
  - [ ] Test `GET /api/assets` endpoint returns new sneaker data
  - [ ] Verify response structure unchanged (Asset interface still valid)
  - [ ] Test `POST /api/suggestions` endpoint works with new data
  - [ ] Test `POST /api/generate-variants` endpoint works with sneaker headlines
  - [ ] Confirm no API errors in console
  - [ ] Stop backend server

- [ ] **Task 9: Frontend smoke test** (AC: 7)
  - [ ] Start frontend dev server: `cd frontend && npm run dev`
  - [ ] Navigate to balance sheet (Screen 1)
  - [ ] Verify sneaker headlines display in table
  - [ ] Check filters work (campaign, ad group dropdowns should show sneaker-themed values)
  - [ ] Select 3-5 underperforming assets
  - [ ] Navigate to replacement suggestions (Screen 2A)
  - [ ] Verify suggestions display sneaker headlines
  - [ ] Navigate to variant generation (Screen 2B)
  - [ ] Generate variants for a sneaker headline
  - [ ] Verify variants are contextually relevant to sneakers
  - [ ] Confirm no console errors or rendering issues

- [ ] **Task 10: Document semantic match examples for future reference** (AC: 5)
  - [ ] Create file `backend/scripts/SNEAKER_MOCK_DATA.md` (new file)
  - [ ] Document product vertical: Sneakers
  - [ ] List 15 core features that repeat across dataset
  - [ ] Provide example semantic matches for testing:
    - **High Relevance (>80 score)**: Running shoes ↔ Lightweight running sneakers
    - **Medium Relevance (50-80 score)**: Running shoes ↔ Athletic training shoes
    - **Low Relevance (<50 score)**: Running shoes ↔ Casual lifestyle sneakers
  - [ ] Include sample Ad ID groupings showing cohesive headlines within same ad
  - [ ] Add note: "Use these examples to validate semantic relevance API in Story 10.2"

- [ ] **Task 11: Verify performance distribution preserved** (AC: 6)
  - [ ] Review console output from `npm run generate-mock-data`
  - [ ] Confirm performance distribution matches expected:
    - Type A (High CTR + Low ROAS): ~20% (400 rows)
    - Type B (High ROAS + Low CTR): ~20% (400 rows)
    - Type C (Balanced): ~30% (600 rows)
    - Type D (Underperformers): ~30% (600 rows)
  - [ ] Spot-check 5-10 assets in `assets.json` to verify metrics look realistic
  - [ ] Confirm CTR, CVR, ROAS, cost, revenue fields still populated
  - [ ] Verify no breaking changes to Asset interface

## Dev Notes

### Previous Story Insights

**From Story 9.6** (Ad Variation Modal):
- No relevant insights for mock data generation
- Story 9.6 focused on frontend modal for ad variations

**From Story 9.4** (Build/Rebuild Iterate Winners UI):
- Variant generation API expects coherent headlines for better AI-generated variants
- Current mock data uses random fashion items (Shoes, Dresses, Jackets, etc.)
- Unified data will improve variant quality and semantic relevance testing

**From Story 9.3** (Previous stories):
- Mock data generation script already exists at `backend/scripts/generate-mock-data.ts`
- Script generates 2,000 rows with ~500-600 unique headlines
- Each headline appears in 1-3 ads
- Performance distribution already well-established (Type A/B/C/D)

### Current Mock Data Implementation

**Location**: `backend/scripts/generate-mock-data.ts` [Source: backend/scripts/generate-mock-data.ts:1-657]

**Key Arrays to Update**:
- `PRODUCTS` (line 283): Currently fashion items → Replace with sneaker types
- `BENEFITS` (line 284): Generic benefits → Replace with sneaker features
- `OFFERS` (line 285): Generic offers → Keep mostly as-is, add sneaker-specific
- `CAMPAIGNS` (lines 60-79): Generic campaigns → Replace with sneaker campaigns
- `AD_GROUPS` (lines 81-117): Generic ad groups → Replace with sneaker targeting

**Headline Generation Logic** (lines 298-337):
- Uses template substitution with placeholders: {Product}, {Benefit}, {Offer}, {Feature}, etc.
- Ensures 30-character limit (Google Ads RSA compliance)
- De-duplicates headlines using Set
- Strategy: Keep existing templates, update placeholder arrays only

**Performance Metrics** (lines 368-435):
- Type A: High CTR (8-15%) + Low ROAS (0.8-1.5)
- Type B: High ROAS (4-8) + Low CTR (1-3%)
- Type C: Balanced (CTR 4-7%, ROAS 2-3.5)
- Type D: Underperformers (CTR 0.5-2%, ROAS 0.3-1.2)
- **No changes needed** - preserve as-is

### Sneaker Product Vertical Details

**Why Sneakers**:
- Rich semantic context: style types (running, basketball, casual), features (cushioning, breathable, lightweight), activities (gym, running, everyday)
- Enables diverse headline variations while maintaining coherence
- Clear semantic matches/mismatches for testing semantic layer (e.g., running shoes vs basketball shoes)
- Large product vocabulary for variety

**Sneaker Types** (for PRODUCTS array):
1. Running Shoes
2. Basketball Shoes
3. Casual Sneakers
4. High-Tops
5. Low-Tops
6. Training Shoes
7. Trail Runners
8. Cross-Trainers
9. Slip-Ons
10. Skate Shoes
11. Tennis Shoes
12. Walking Shoes
13. Lifestyle Sneakers
14. Performance Shoes
15. Retro Sneakers

**Sneaker Features** (for BENEFITS/FEATURES arrays):
1. Cushioning / Cushioned
2. Breathable / Breathable Mesh
3. Lightweight / Lightweight Design
4. Durable / Durable Rubber Sole
5. Arch Support
6. Non-Slip / Non-Slip Grip
7. Waterproof
8. Ankle Support
9. Flexible / Flexible Sole
10. Memory Foam / Memory Foam Insole
11. Impact Protection
12. Shock Absorption / Responsive Cushioning
13. Traction Control
14. Ventilated
15. Padded Collar

**Sneaker Campaigns** (for CAMPAIGNS array):
1. Spring Running Collection
2. Basketball Season Launch
3. Back to School Sneakers
4. Holiday Gift Guide
5. Summer Athletic Sale
6. New Release Drop
7. Performance Collection
8. Retro Classics
9. Athleisure Line
10. Kids Sneakers Sale
11. Limited Edition Release
12. End of Season Clearance
13. Training Essentials
14. Lifestyle Collection
15. Pro Series Launch

**Sneaker Ad Groups** (for AD_GROUPS array):
1. Keywords - Running Shoes
2. Keywords - Basketball
3. Keywords - Casual Sneakers
4. Display - Athletic Wear
5. Search - Performance Footwear
6. Shopping - Best Sellers
7. Keywords - Brand Names
8. Display - Retargeting
9. Search - Style Categories
10. Shopping - New Arrivals
11. Keywords - Trail Running
12. Display - Lookalike Audiences
13. Search - Sneaker Types
14. Shopping - Sale Items
15. Keywords - High-Tops
16. Display - In-Market Sports
17. Search - Activity-Based
18. Shopping - Kids Sneakers
19. Keywords - Retro Styles
20. Display - Affinity Audiences

### Data Models

**Asset Interface** [Source: types/models.ts, docs/architecture/data-models.md:20-48]
```typescript
export interface Asset {
  // Identity
  id: string;                    // UUID
  assetText: string;             // Headline text (max 30 chars for Google Ads)
  assetTextId: number;           // Shared ID for same headline across ads
  assetType: 'Headline' | 'Description';

  // Performance Metrics
  impressions: number;
  clicks: number;
  ctr: number;                   // Percentage
  conversions: number;
  cvr: number;                   // Percentage
  cpc: number;                   // Currency
  cpa: number;                   // Currency
  costPerConversion: number;     // Currency
  revenuePerConversion: number;  // Currency
  revenue: number;               // Currency
  cost: number;                  // Currency
  roas: number;                  // Ratio

  // Metadata
  pinPosition: number | null;    // 1, 2, 3, or null
  campaign: string;
  adGroup: string;
  adId: number;                  // 6-digit integer Ad ID
}
```

**No changes to Asset interface required** - only updating data values, not structure

### File Locations

[Source: docs/architecture/unified-project-structure.md]
- **Mock data generation script**: `backend/scripts/generate-mock-data.ts` (modify)
- **Generated mock data**: `backend/src/data/assets.json` (regenerate)
- **Documentation**: `backend/scripts/SNEAKER_MOCK_DATA.md` (create new)
- **npm script**: `package.json` already has `"generate-mock-data": "tsx backend/scripts/generate-mock-data.ts"`

### Testing

**Manual Testing Checklist** [Source: docs/architecture/testing-strategy.md]
- Run generation script without errors
- Validate 2,000 rows generated
- Spot-check headlines for sneaker relevance
- Test API endpoints with new data
- Frontend smoke test: balance sheet, suggestions, variants
- Verify no console errors

**Validation Criteria**:
1. All headlines contain sneaker vocabulary (no fashion/clothing terms)
2. Headlines within same ad ID are thematically cohesive
3. Core features repeat across dataset (enables semantic testing)
4. Performance distribution preserved (20/20/30/30)
5. Existing API endpoints work without code changes
6. Frontend displays correctly

### Technical Constraints

[Source: docs/architecture/tech-stack.md, docs/architecture/coding-standards.md]
- TypeScript 5.9.3
- Node.js v20+
- tsx for script execution
- Asset interface defined in `types/models.ts` (shared between frontend/backend)
- No breaking changes to existing APIs or frontend components
- Maintain backwards compatibility with existing codebase

### Expected Semantic Matches (for Future Testing)

**High Relevance Examples** (>80 semantic score):
- Target: "Running Shoes - Lightweight" → Suggestion: "Cushioned Running Sneakers"
- Target: "Basketball High-Tops" → Suggestion: "Performance Basketball Shoes"
- Target: "Trail Runners - Durable" → Suggestion: "Waterproof Trail Running Shoes"

**Medium Relevance Examples** (50-80 semantic score):
- Target: "Running Shoes - Lightweight" → Suggestion: "Athletic Training Shoes"
- Target: "Basketball High-Tops" → Suggestion: "High-Top Sneakers"
- Target: "Casual Sneakers" → Suggestion: "Lifestyle Shoes"

**Low Relevance Examples** (<50 semantic score):
- Target: "Running Shoes - Lightweight" → Suggestion: "Casual Lifestyle Sneakers"
- Target: "Basketball High-Tops" → Suggestion: "Slip-On Casual Shoes"
- Target: "Trail Runners - Durable" → Suggestion: "Retro Fashion Sneakers"

These examples will be used to validate the semantic relevance API in Story 10.2.

### Implementation Notes

**Recommended Implementation Approach**:

1. **Update arrays in generation script** (Tasks 1-2):
   - Replace PRODUCTS, BENEFITS, OFFERS with sneaker-specific values
   - Update CAMPAIGNS, AD_GROUPS to align with sneaker vertical
   - Add SNEAKER_FEATURES, SNEAKER_STYLES, SNEAKER_ACTIVITIES arrays
   - Ensure 15+ distinct features for semantic testing

2. **Update headline generation** (Tasks 3-4):
   - Review existing templates, ensure compatibility with sneaker vocabulary
   - Add placeholder replacements for {Style}, {Activity}, {Feature}
   - Test generated headlines for coherence and relevance

3. **Add documentation** (Task 5):
   - Document product vertical in script header comment
   - List all features and product types
   - Include semantic match examples

4. **Regenerate and validate** (Tasks 6-7):
   - Run generation script
   - Validate output: 2,000 rows, all sneaker-themed
   - Spot-check headlines for quality and relevance

5. **Test integration** (Tasks 8-9):
   - Test backend API endpoints with new data
   - Frontend smoke test: balance sheet, suggestions, variants
   - Verify no breaking changes

6. **Document for future stories** (Task 10):
   - Create SNEAKER_MOCK_DATA.md with semantic match examples
   - Provide reference for Story 10.2 (semantic relevance API)

**Key Considerations**:
- Maintain 30-character headline limit (Google Ads RSA requirement)
- Preserve performance distribution (Type A/B/C/D: 20/20/30/30)
- No changes to Asset interface or API endpoints
- Ensure backwards compatibility with existing frontend components

## Change Log

| Date       | Version | Description              | Author            |
|------------|---------|--------------------------|-------------------|
| 2025-11-07 | 1.0     | Initial story creation   | Bob (Scrum Master) |

## Dev Agent Record

### Agent Model Used

_To be populated by Dev Agent_

### Debug Log References

_To be populated by Dev Agent_

### Completion Notes List

_To be populated by Dev Agent_

### File List

_To be populated by Dev Agent_

## QA Results

_To be populated by QA Agent_

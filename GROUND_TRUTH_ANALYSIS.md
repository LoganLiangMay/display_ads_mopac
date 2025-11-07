# Ground Truth Analysis: Variant Generation QA Plan vs Current Implementation

**Project:** copy-cleanup
**Analysis Date:** 2025-11-06
**Base Branch:** 6.3

---

## 1. PROJECT STRUCTURE

### 1.1 File Inventory

```
backend/
├── src/
│   ├── services/
│   │   ├── openai.service.ts        (545 lines) - OpenAI API calls
│   │   ├── variants.service.ts      (84 lines)  - Variant generation orchestration
│   │   ├── prompts.service.ts       (153 lines) - Prompt templates
│   │   └── headlines.service.ts     (168 lines) - Data loading/caching
│   ├── cli/
│   │   └── test-variants.ts         (217 lines) - CLI testing tool
│   ├── types/
│   │   └── index.ts                 (75 lines)  - Type definitions
│   └── data/
│       └── headlines.json           - Dataset
└── mocks/
    ├── variant-generation-input.json
    └── variant-generation-multi-input.json
```

### 1.2 Test Commands

```bash
npm run test-variants              # Uses default mock (variant-generation-input.json)
npm run test-variants --input FILE # Uses specified file
cat FILE | npm run test-variants   # Reads from stdin
```

---

## 2. CHARACTER LIMIT VALIDATION (30 chars)

### 2.1 Where Validation EXISTS

**File:** `backend/src/services/openai.service.ts`
**Function:** `validateVariants()`
**Lines:** 210-251

```typescript
// Line 210
function validateVariants(variants: string[], original: string): string[] {
  // ...

  // Line 223-229
  // Validate max length (30 chars)
  const tooLong = cleaned.filter((v) => v.length > 30);
  if (tooLong.length > 0) {
    throw new Error(
      `${tooLong.length} variant(s) exceed 30 character limit: ${tooLong.join(', ')}`
    );
  }

  // Line 242-246
  // Check if we have at least 5 unique variants
  if (cleaned.length < 5) {
    throw new Error(
      `Only ${cleaned.length} unique variants returned (need 5). Duplicates detected.`
    );
  }

  // Return exactly 5 variants
  return cleaned.slice(0, 5);
}
```

**Called by:**
- `generateVariants()` at line 313 (generates 5 variants)

### 2.2 Where Validation DOES NOT EXIST

**File:** `backend/src/services/openai.service.ts`
**Function:** `generateSingleVariant()`
**Lines:** 453-501

```typescript
// Line 453
async function generateSingleVariant(
  assetText: string,
  variantType: 'same-length' | 'emotional' | 'benefit-focused'
): Promise<string> {
  // ... API call ...

  // Line 493
  const variantText = response.choices[0]?.message?.content?.trim() || '';

  if (!variantText) {
    throw new Error(`OpenAI returned empty response for ${variantType} variant`);
  }

  // Line 500 - NO LENGTH CHECK
  return variantText.replace(/^["']|["']$/g, '');
}
```

**Called by:**
- `generateAssetVariants()` at line 524 (generates 3 variants for CLI)

### 2.3 Call Paths

```
Path 1 (HAS validation):
  API endpoint → generateVariants() → validateVariants() ✅

Path 2 (NO validation):
  CLI test-variants → generateVariants() → generateVariantsForAsset()
    → generateAssetVariants() → generateSingleVariant() ❌
```

**FACT:** CLI tool (`npm run test-variants`) can produce variants exceeding 30 characters.

---

## 3. VARIANT STRATEGIES

### 3.1 Active Strategies

**File:** `backend/src/services/openai.service.ts`
**Lines:** 515-519

```typescript
const strategies: Array<'same-length' | 'emotional' | 'benefit-focused'> = [
  'same-length',
  'emotional',
  'benefit-focused',
];
```

**File:** `backend/src/types/index.ts`
**Lines:** 57-62

```typescript
export type VariantType =
  | 'same-length'        // Matches original character count
  | 'emotional'          // Urgency, FOMO, emotional appeal
  | 'benefit-focused'    // Clear value proposition
  | 'question'           // Question format (future)
  | 'urgency';           // Time-sensitive language (future)
```

**FACT:** 3 strategies are currently active. 2 are defined but not used.

### 3.2 Prompt Templates

**File:** `backend/src/services/prompts.service.ts`

| Strategy | Lines | Key Directive |
|----------|-------|---------------|
| `SAME_LENGTH_VARIANT_PROMPT` | 98-111 | "EXACTLY {charCount} characters" |
| `EMOTIONAL_VARIANT_PROMPT` | 119-132 | "power words like 'Now', 'Limited', 'Don't Miss'" |
| `BENEFIT_FOCUSED_VARIANT_PROMPT` | 140-153 | "Clearly states the benefit or value proposition" |

**Exact Emotional Prompt (lines 119-132):**
```typescript
export const EMOTIONAL_VARIANT_PROMPT = (original: string): string => `
You are an expert Google Ads copywriter specializing in emotional marketing.

Original headline: "${original}"

Generate a new headline that:
- Creates urgency or FOMO (fear of missing out)
- Uses emotional appeal (excitement, desire, scarcity)
- Is under 30 characters (strict Google Ads limit)
- Maintains relevance to the original intent
- Uses power words like "Now", "Limited", "Don't Miss", "Today Only", etc.

Output only the headline text. No quotation marks, no explanation.
`.trim();
```

**FACT:** Emotional prompt explicitly encourages generic power words.

---

## 4. DEDUPLICATION

### 4.1 Internal Deduplication (Within Same API Call)

**File:** `backend/src/services/openai.service.ts`
**Lines:** 231-240

```typescript
// Remove duplicates (case-insensitive)
const seen = new Set<string>();
cleaned = cleaned.filter((v) => {
  const lower = v.toLowerCase();
  if (seen.has(lower)) {
    return false;
  }
  seen.add(lower);
  return true;
});
```

**Scope:** Only deduplicates within the same generation request (5 or 3 variants).

### 4.2 Cross-Headline Deduplication

**FACT:** Does NOT exist.

**Evidence:**
- No function like `isDuplicate()` or `getExistingHeadlinesForAd()` in codebase
- `generateVariantsForAsset()` only receives `headline: Headline` parameter
- No check against `cachedHeadlines` in variants.service.ts

**File:** `backend/src/services/variants.service.ts`
**Lines:** 62-84 (complete function)

```typescript
async function generateVariantsForAsset(headline: Headline): Promise<Variant[]> {
  const assetText = headline.text;

  // Generate 3 variant texts using OpenAI
  const variantTexts = await generateAssetVariants(assetText);

  // Strategy order matches the OpenAI service implementation
  const strategies: VariantType[] = ['same-length', 'emotional', 'benefit-focused'];

  // Create Variant objects
  const variants: Variant[] = variantTexts.map((text, index) => {
    return {
      id: randomUUID(),
      originalAssetId: headline.id,
      variantText: text,
      variantType: strategies[index],
      characterCount: text.length,
      createdAt: new Date().toISOString(),
    };
  });

  return variants;
}
```

**FACT:** Function only uses `headline.text`. All other properties ignored.

---

## 5. DATA MODEL

### 5.1 Headline Interface

**File:** `backend/src/types/index.ts`
**Lines:** 5-26

```typescript
export interface Headline {
  // Base fields (always present)
  id: string;
  text: string;
  impressions: number;
  expected_impressions: number;
  efficiency_metric: number;
  category: string;
  hasRichMetrics: boolean;

  // Rich metrics fields (populated when hasRichMetrics: true, null otherwise)
  clicks: number | null;
  conversions: number | null;
  ctr: number | null;        // Click-through rate (%)
  cvr: number | null;        // Conversion rate (%)
  cpc: number | null;        // Cost per click ($)
  cpa: number | null;        // Cost per acquisition ($)
  revenue_per_conversion?: number | null;  // Optional field
  revenue: number | null;    // Total revenue ($)
  spend: number | null;      // Total spend ($)
  roas: number | null;       // Return on ad spend (ratio)
}
```

**Available but NOT used in variant generation:**
- `category` ✅ EXISTS
- `ctr` ✅ EXISTS
- `cvr` ✅ EXISTS
- `roas` ✅ EXISTS

**Missing for ad-level grouping:**
- `adId` ❌ DOES NOT EXIST
- `adGroupId` ❌ DOES NOT EXIST
- `campaignId` ❌ DOES NOT EXIST

### 5.2 Variant Interface

**File:** `backend/src/types/index.ts`
**Lines:** 64-74

```typescript
export interface Variant {
  id: string;                    // Variant UUID
  originalAssetId: string;       // Reference to source Asset
  variantText: string;           // Generated headline text
  variantType: VariantType;      // Strategy used for generation
  characterCount: number;        // Length of variantText
  estimatedCTR?: number;         // AI-predicted CTR (future feature)
  estimatedCVR?: number;         // AI-predicted CVR (future feature)
  estimatedROAS?: number;        // AI-predicted ROAS (future feature)
  createdAt: string;             // ISO timestamp
}
```

**FACT:** `estimatedCTR`, `estimatedCVR`, `estimatedROAS` are defined but never populated.

### 5.3 Categories

**File:** `backend/src/types/index.ts`
**Lines:** 39-50

```typescript
export const CATEGORIES = [
  'CTA',
  'Discount/Promotion',
  'Availability/Urgency',
  'Product Features',
  'Product Type/Style',
  'Collection/Season',
  'Brand Name',
  'Fit/Size Messaging',
  'Social Proof',
  'Sustainability/Values'
] as const;
```

**Total:** 10 categories

**Sample from headlines.json:**
```json
{
  "id": "hl_0789",
  "text": "Understated Elegance",
  "category": "Product Features",
  "ctr": 2.03,
  "cvr": 2.76,
  "roas": 1.82
}
```

---

## 6. CONTEXT PASSING TO PROMPTS

### 6.1 Current Implementation

**Prompt signature:**
```typescript
// prompts.service.ts:140
export const BENEFIT_FOCUSED_VARIANT_PROMPT = (original: string): string => `
```

**Only receives:** `original: string`

**Call chain:**
```typescript
// variants.service.ts:62-66
async function generateVariantsForAsset(headline: Headline): Promise<Variant[]> {
  const assetText = headline.text;  // ← ONLY extracts text
  const variantTexts = await generateAssetVariants(assetText);  // ← Passes string only
  // ...
}

// openai.service.ts:510
export async function generateAssetVariants(assetText: string): Promise<string[]> {
  // ← Receives string, not object
  // ...
  strategies.map((strategy) => generateSingleVariant(assetText, strategy))
}

// openai.service.ts:453-474
async function generateSingleVariant(
  assetText: string,  // ← Only string
  variantType: 'same-length' | 'emotional' | 'benefit-focused'
): Promise<string> {
  // ...
  switch (variantType) {
    case 'emotional':
      prompt = EMOTIONAL_VARIANT_PROMPT(assetText);  // ← Only passes text
      break;
  }
}
```

**FACT:** All prompts only receive the headline text. Performance data (CTR, CVR) and category are never passed.

### 6.2 Available Data Not Used

**At `generateVariantsForAsset()` entry point:**
```typescript
headline: Headline  // Has all properties from Headline interface
```

**Available but ignored:**
- `headline.category` - Could inform tone/style
- `headline.ctr` - Could identify low-performing headlines
- `headline.cvr` - Could identify conversion issues
- `headline.roas` - Could prioritize variants for profitable headlines

---

## 7. HEADLINES SERVICE (Data Loading)

### 7.1 Implementation

**File:** `backend/src/services/headlines.service.ts`
**Lines:** 10-12

```typescript
let cachedHeadlines: Headline[] | null = null;
let cachedMetadata: HeadlinesData['metadata'] | null = null;
```

**Storage:** In-memory array (not indexed)

### 7.2 Available Functions

```typescript
// Line 83
export function getHeadlines(): Headline[]

// Line 96
export function getHeadlinesByCategory(category: string): Headline[]
  // Implementation: O(N) filter
  return cachedHeadlines.filter(h => h.category === category);

// Line 128
export function filterHeadlinesByThresholds(options: FilterOptions): Headline[]
```

**FACT:** No text-based index. All lookups are O(N) scans.

**Missing functions:**
- `isDuplicate(text: string): boolean`
- `getExistingHeadlinesForAd(adId: string): Headline[]`
- Text-based index (e.g., `Map<string, string[]>`)

---

## 8. TESTING INFRASTRUCTURE

### 8.1 CLI Tool

**File:** `backend/src/cli/test-variants.ts`
**Lines:** 1-217
**Command:** `npm run test-variants`

**Input Schema (lines 20-29):**
```typescript
interface CLIInput {
  assets: Array<{
    id: string;
    text: string;
    metrics: {
      ctr: number;
      conversions: number;
    };
  }>;
}
```

**Output Schema (lines 34-49):**
```typescript
interface CLIOutput {
  success: boolean;
  results?: Array<{
    assetId: string;
    variants: Array<{
      type: string;
      text: string;
      characterCount: number;
    }>;
  }>;
  metadata?: {
    executionTime: number;
    timestamp: string;
  };
  error?: string;
}
```

### 8.2 Mock Data

**File:** `backend/mocks/variant-generation-input.json`
```json
{
  "assets": [
    {
      "id": "hl_0789",
      "text": "Understated Elegance",
      "metrics": {
        "ctr": 2.03,
        "conversions": 1
      }
    }
  ]
}
```

**FACT:** Metrics are in the input schema but NOT used by variant generation.

### 8.3 Test Execution Flow

```
npm run test-variants
  ↓
test-variants.ts:main()
  ↓
loadHeadlines() - Load data/headlines.json
  ↓
readFile() - Read mocks/variant-generation-input.json
  ↓
generateVariants(assetIds) - variants.service.ts
  ↓
generateVariantsForAsset(headline)
  ↓
generateAssetVariants(assetText) - openai.service.ts
  ↓
3x generateSingleVariant() in parallel
  ↓
Output JSON to stdout
```

---

## 9. COMPARISON: PLAN vs IMPLEMENTATION

### Plan Item A: Character Limit Validation

| Aspect | Plan | Current State |
|--------|------|---------------|
| **Location** | After line 500 in generateSingleVariant | Line 223 in validateVariants (different function) |
| **Behavior** | Truncate or warn | Throws error |
| **Coverage** | generateAssetVariants() | generateVariants() only |

**Gap:** `generateSingleVariant()` (line 453) has NO validation.

### Plan Item B: Remove Same-Length Strategy

| Aspect | Plan | Current State |
|--------|------|---------------|
| **Strategies** | 2-3 meaningful ones | 3 active (including same-length) |
| **Same-length** | Remove entirely | Active at line 515 |

**Gap:** Same-length is currently used.

### Plan Item C: Dedup Against Existing Headlines

| Aspect | Plan | Current State |
|--------|------|---------------|
| **Dedup scope** | Against existing headlines in same ad | Only within same generation call |
| **Implementation** | `Set<string>` with ad grouping | `Set<string>` for 3-5 variants only |
| **Ad grouping** | Uses `adId` | No `adId` in data model |

**Blocker:** Cannot group by ad because `Headline` interface has no `adId` field.

### Plan Item D: Pass Context to Prompts

| Aspect | Plan | Current State |
|--------|------|---------------|
| **Category** | Pass to prompt | Available but not passed (line 64) |
| **CTR/CVR** | Pass to prompt | Available but not passed (line 64) |
| **Existing headlines** | Pass to prompt | Not implemented |
| **Prompt signature** | `(text, context)` | `(text)` only (line 140) |

**Gap:** All context stripping happens at line 64: `const assetText = headline.text;`

### Plan Item E: Test Script

| Aspect | Plan | Current State |
|--------|------|---------------|
| **CLI exists** | Needed | ✅ EXISTS (test-variants.ts) |
| **Mock data** | Needed | ✅ EXISTS (variant-generation-input.json) |
| **Command** | Run tests | `npm run test-variants` ✅ |

**Status:** COMPLETE

### Plan Item F: Binary Relevance Check

| Aspect | Plan | Current State |
|--------|------|---------------|
| **Implementation** | Word overlap heuristic | Does not exist |

**Gap:** Not implemented.

### Plan Item G: Indexed Dedup Lookup

| Aspect | Plan | Current State |
|--------|------|---------------|
| **Index type** | `Map<lowercaseText, headlineIds[]>` | No index |
| **Lookup complexity** | O(1) | O(N) |
| **Implementation** | In loadHeadlines() | Only array cache (line 11) |

**Gap:** No text-based indexing.

### Plan Item H: Add Minimal Context Data

| Aspect | Plan | Current State |
|--------|------|---------------|
| **Category available** | Yes | ✅ In Headline interface (line 12) |
| **Performance metrics** | Yes | ✅ In Headline interface (lines 18-20) |
| **Usage in generation** | Pass to prompts | ❌ Not used (stripped at line 64) |

**Gap:** Data exists but is not utilized.

---

## 10. CRITICAL FINDINGS

### 10.1 Validation Gap

**Two variant generation code paths:**

| Function | File | Line | Validates 30 Chars? | Used By |
|----------|------|------|---------------------|---------|
| `generateVariants()` | openai.service.ts | 261 | ✅ YES (line 313 → validateVariants) | Web API |
| `generateAssetVariants()` | openai.service.ts | 510 | ❌ NO | CLI tool |

**Risk:** CLI can produce invalid output.

### 10.2 Data Model Limitation

```typescript
// CURRENT (types/index.ts:5)
export interface Headline {
  id: string;
  text: string;
  category: string;
  // ❌ NO: adId, adGroupId, campaignId
}
```

**Impact:** Cannot implement ad-level deduplication without data model changes.

### 10.3 Unused Context Data

**Extraction point:** `variants.service.ts:64`
```typescript
const assetText = headline.text;  // ← All other properties discarded
```

**Available at this point:**
- ✅ `headline.category`
- ✅ `headline.ctr`
- ✅ `headline.cvr`
- ✅ `headline.roas`

**Passed to generation:** None (only `assetText: string`)

---

## 11. EXACT LINE NUMBERS FOR MODIFICATIONS

### To Add Character Validation to CLI Path

**File:** `backend/src/services/openai.service.ts`
**After line:** 500
**Current code:**
```typescript
500:  return variantText.replace(/^["']|["']$/g, '');
501:}
```

**Insert:**
```typescript
500:  // Validate 30 character limit
501:  if (variantText.length > 30) {
502:    throw new Error(`Variant exceeds 30 chars: "${variantText}" (${variantText.length})`);
503:  }
504:
505:  return variantText.replace(/^["']|["']$/g, '');
506:}
```

### To Remove Same-Length Strategy

**File:** `backend/src/services/openai.service.ts`
**Line:** 515-519

**Change from:**
```typescript
const strategies: Array<'same-length' | 'emotional' | 'benefit-focused'> = [
  'same-length',
  'emotional',
  'benefit-focused',
];
```

**To:**
```typescript
const strategies: Array<'emotional' | 'benefit-focused'> = [
  'emotional',
  'benefit-focused',
];
```

**Also update:**
- `backend/src/services/variants.service.ts` line 69
- `backend/src/services/prompts.service.ts` line 98-111 (delete SAME_LENGTH_VARIANT_PROMPT)

### To Pass Category to Prompts

**File:** `backend/src/services/variants.service.ts`
**Line:** 62-66

**Change from:**
```typescript
async function generateVariantsForAsset(headline: Headline): Promise<Variant[]> {
  const assetText = headline.text;
  const variantTexts = await generateAssetVariants(assetText);
```

**To:**
```typescript
async function generateVariantsForAsset(headline: Headline): Promise<Variant[]> {
  const assetText = headline.text;
  const context = {
    category: headline.category,
    ctr: headline.ctr,
    cvr: headline.cvr,
  };
  const variantTexts = await generateAssetVariants(assetText, context);
```

**Then update:** `openai.service.ts:510` signature and all prompt functions.

---

## 12. FILES REQUIRING CHANGES

### Quick Wins (< 1 hour each)

| File | Lines | Change | Complexity |
|------|-------|--------|------------|
| `openai.service.ts` | 500 | Add character validation | 3 lines |
| `openai.service.ts` | 515-519 | Remove same-length | Delete 1 line |
| `prompts.service.ts` | 98-111 | Delete SAME_LENGTH_VARIANT_PROMPT | Delete function |
| `variants.service.ts` | 64-66 | Extract context object | 5 lines |
| `openai.service.ts` | 510 | Update signature | 1 line |

### Requires Design Decision

| File | Change | Blocker |
|------|--------|---------|
| `types/index.ts` | Add `adId` to Headline | Need to update mock data |
| `headlines.service.ts` | Build text index | Need dedup strategy first |
| `variants.service.ts` | Cross-headline dedup | Need adId or category-based grouping |

---

**END OF GROUND TRUTH ANALYSIS**

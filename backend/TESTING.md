# Backend Testing Guide

This guide covers all testing utilities for variant generation, data generation, and API testing.

## Table of Contents

- [Data Sources](#data-sources)
- [Variant Generation Testing](#variant-generation-testing)
- [Test Data Generation](#test-data-generation)
- [Mock Data Files](#mock-data-files)
- [Testing Workflows](#testing-workflows)

---

## Data Sources

### Headlines Database
**Location**: `src/data/headlines.json`

**Content**: 1,782 headlines with performance metrics
- **Fields**: `id`, `text`, `ctr`, `conversions`, `category`, `adGroupId`
- **Metrics**: Some headlines have null metrics (generated data without performance)
- **Valid Headlines**: ~50% have real CTR/conversion data
- **Load Time**: < 100ms (target), typically 1-3ms

**Service**: `src/services/headlines.service.ts`
- `loadHeadlines()`: Loads data from JSON file
- `getHeadlines()`: Returns loaded headlines array

---

## Variant Generation Testing

### 1. Test with Default Input (Single Asset)

**Command**:
```bash
npm run test-variants
```

**What it does**:
- Uses default input file: `mocks/variant-generation-input.json`
- Tests with 1 headline: "Understated Elegance"
- Generates 3 marginal-tweak variants
- Uses OpenAI GPT-4o with temperature 0.7
- Makes 1 API call

**Output**:
- Displays original headline
- Shows 3 generated variants with character counts
- Includes performance metrics (load time, generation time)
- Outputs JSON results

**Use case**: Quick smoke test of variant generation

---

### 2. Test with Multiple Assets

**Command**:
```bash
npm run test-variants -- --input mocks/variant-generation-multi-input.json
```

**What it does**:
- Tests with 3 predefined headlines
- Generates 3 variants per headline (9 total)
- Makes 3 OpenAI API calls (sequential)
- Each asset processed independently

**Input file contains**:
- "Understated Elegance" (CTR: 2.03, Conv: 1)
- "Get The Look Now" (CTR: 3.26, Conv: 3)
- "Free Shipping On All Orders" (CTR: 4.2, Conv: 125)

**Use case**: Test variant quality across different headline styles

---

### 3. Test with Random Headlines

**Command**:
```bash
npm run test-random-variants [count]
```

**Examples**:
```bash
npm run test-random-variants 5   # Test with 5 random headlines
npm run test-random-variants 10  # Test with 10 random headlines
npm run test-random-variants     # Default: 5 headlines
```

**What it does**:
1. Generates N random headlines from database
2. **Filters to only headlines with valid metrics** (non-null CTR/conversions)
3. Saves to temporary file: `mocks/.temp-random-test.json`
4. Runs variant generation on all headlines
5. Cleans up temp file automatically

**Data Selection**:
- Randomly selects from ~891 headlines with valid metrics
- Ensures no duplicate headlines in a single test run
- Preserves actual performance data (CTR, conversions)

**Use case**: Test variant generation quality across diverse real headlines

---

### 4. Test with Custom Input

**Command**:
```bash
npm run test-variants -- --input path/to/your-file.json
```

**Input Schema**:
```json
{
  "assets": [
    {
      "id": "hl_0001",
      "text": "Your Headline Text",
      "metrics": {
        "ctr": 3.5,
        "conversions": 10
      }
    }
  ]
}
```

**Requirements**:
- `assets` array is required
- Each asset must have: `id`, `text`, `metrics` object
- Metrics must have: `ctr` (number), `conversions` (number)
- Both `ctr` and `conversions` cannot be null

**Use case**: Test specific headlines or edge cases

---

### 5. Test with Industry-Specific Generated Headlines

**Command**:
```bash
npm run generate-industry-variants -- --industry "Fashion Retail" --count 5
```

**What it does**:
1. Uses OpenAI to generate N realistic headlines for the specified industry
2. Creates synthetic but realistic metrics (CTR 1.5-8.5%, conversions 1-250)
3. Automatically generates 3 variants for each headline
4. Displays original headlines + all variants
5. Cleans up temporary files automatically

**Examples**:
```bash
# Generate 5 fashion headlines with variants
npm run generate-industry-variants -- --industry "Fashion Retail" --count 5

# Generate 10 tech headlines with variants
npm run generate-industry-variants -- --industry "Tech SaaS" --count 10

# Generate promotional fitness headlines
npm run generate-industry-variants -- --industry "Fitness" --count 3 --style promotional

# Generate headlines only (no variants)
npm run generate-industry-variants -- --industry "E-commerce" --count 10 --headlines-only

# Save original headlines to file
npm run generate-industry-variants -- --industry "Real Estate" --count 5 --output mocks/real-estate.json
```

**Style Options**:
- `mixed` (default): Blend of promotional, informational, and CTA styles
- `promotional`: Sales/discount-focused headlines
- `informational`: Educational/value-prop headlines

**Use case**: Test variant quality for industries not in existing data, create fresh industry-specific test datasets

**API Calls**: 
- Headlines: 1 OpenAI call (generates all headlines at once)
- Variants: N OpenAI calls (3 variants per headline)
- Total: 1 + N calls

---

## Test Data Generation

### Generate Random Test Input

**Command**:
```bash
npm run generate-test-input [count] [--output file.json]
```

**Examples**:
```bash
# Display 5 random headlines as JSON (stdout)
npm run generate-test-input 5

# Save 10 random headlines to file
npm run generate-test-input 10 --output mocks/my-test.json

# Get 20 headlines
npm run generate-test-input 20
```

**What it does**:
1. Loads headlines database (`src/data/headlines.json`)
2. Filters to headlines with valid metrics (non-null CTR/conversions)
3. Randomly selects N headlines (no duplicates)
4. Formats as test input JSON
5. Either prints to stdout OR saves to file

**Output Format** (without `--output`):
```json
{
  "assets": [
    {
      "id": "hl_0787",
      "text": "Fresh Floral Prints",
      "metrics": {
        "ctr": 3.48,
        "conversions": 1
      }
    }
  ]
}
```

**Output Format** (with `--output`):
- Saves JSON to specified file
- Prints summary to stderr:
  ```
  ✅ Written 10 random headlines to mocks/my-test.json
  
  Headlines:
    1. Fresh Floral Prints (hl_0787)
    2. Urban Layer Love (hl_0994)
    ...
  ```

**Use case**: Create reproducible test datasets

---

## Mock Data Files

### Pre-built Mock Files

#### 1. `mocks/variant-generation-input.json`
- **Headlines**: 1
- **Content**: "Understated Elegance"
- **Purpose**: Default single-asset test

#### 2. `mocks/variant-generation-multi-input.json`
- **Headlines**: 3
- **Content**: Mixed styles (elegant, CTA, promotional)
- **Purpose**: Multi-asset batch testing

#### 3. `mocks/.temp-random-test.json`
- **Headlines**: Variable (created dynamically)
- **Content**: Random selection with valid metrics
- **Purpose**: Temporary file for `test-random-variants` script
- **Lifecycle**: Created and deleted automatically

---

## Testing Workflows

### Workflow 1: Quick Smoke Test
```bash
# Test basic functionality with 1 headline
npm run test-variants
```
**Time**: ~1 second  
**API Calls**: 1

---

### Workflow 2: Quality Check Across Styles
```bash
# Test with predefined diverse headlines
npm run test-variants -- --input mocks/variant-generation-multi-input.json
```
**Time**: ~3 seconds  
**API Calls**: 3

---

### Workflow 3: Random Sampling
```bash
# Test with 10 random real headlines
npm run test-random-variants 10
```
**Time**: ~10 seconds  
**API Calls**: 10

---

### Workflow 4: Create Reproducible Test Suite
```bash
# 1. Generate test data
npm run generate-test-input 20 --output mocks/test-suite-v1.json

# 2. Review the selected headlines
cat mocks/test-suite-v1.json

# 3. Run tests multiple times with same data
npm run test-variants -- --input mocks/test-suite-v1.json
npm run test-variants -- --input mocks/test-suite-v1.json

# Same headlines, different variants (temperature 0.7 = variation)
```
**Time**: ~20 seconds per test run  
**API Calls**: 20 per run

---

### Workflow 5: Edge Case Testing
```bash
# Create custom test file with edge cases
cat > mocks/edge-cases.json << 'EOF'
{
  "assets": [
    {
      "id": "test_short",
      "text": "Buy Now",
      "metrics": {"ctr": 5.0, "conversions": 100}
    },
    {
      "id": "test_long",
      "text": "Limited Time Sale Today Only",
      "metrics": {"ctr": 3.0, "conversions": 50}
    },
    {
      "id": "test_numbers",
      "text": "50% Off Everything",
      "metrics": {"ctr": 8.5, "conversions": 200}
    }
  ]
}
EOF

npm run test-variants -- --input mocks/edge-cases.json
```

---

### Workflow 6: Industry-Specific Testing

```bash
# Test variant quality for a specific industry
npm run generate-industry-variants -- --industry "Fashion Retail" --count 5
```
**Time**: ~6 seconds (1 + 5 API calls)  
**API Calls**: 6 total (1 for headlines, 5 for variants)

**Variation A: Headlines Only**
```bash
# Just generate industry headlines without variants
npm run generate-industry-variants -- --industry "Tech SaaS" --count 20 --headlines-only
```
**Time**: ~2 seconds  
**API Calls**: 1

**Variation B: Create Reusable Test Dataset**
```bash
# 1. Generate and save industry-specific headlines
npm run generate-industry-variants -- --industry "Real Estate" --count 15 --headlines-only --output mocks/real-estate-test.json

# 2. Review the generated headlines
cat mocks/real-estate-test.json

# 3. Run variants multiple times on the same headlines
npm run test-variants -- --input mocks/real-estate-test.json
npm run test-variants -- --input mocks/real-estate-test.json

# Different variants each time (temperature 0.7)
```
**Time**: 2 seconds + 15 seconds per test run  
**API Calls**: 1 + (15 per run)

---

## Variant Generation Details

### Strategy: Marginal Tweak
**Prompt**: `THREE_MARGINAL_TWEAKS_PROMPT` in `src/services/prompts.service.ts`

**Characteristics**:
- Small word swaps (1-2 words)
- Maintains structure and tone
- Character count ±3 characters
- Same intent and message
- Under 30 characters (Google Ads limit)

**Examples**:
- "Buy Now" → "Order Now", "Reserve Now", "Get it Today"
- "Shop Sale" → "Shop Deals", "Browse Sale", "View Offers"
- "Free Shipping" → "Free Delivery", "Fast & Free", "Quick Ship Free"

### OpenAI Configuration
- **Model**: GPT-4o (`gpt-4o`)
- **Temperature**: 0.7 (balanced creativity)
- **Max Tokens**: 150
- **Response Format**: JSON array of 3 strings
- **Timeout**: 30 seconds

### API Efficiency
**Old approach** (before fix):
- 3 separate API calls per headline
- Temperature 0 (deterministic → identical results)
- Problem: Wasted API calls, no variation

**New approach** (current):
- 1 API call per headline
- Temperature 0.7 (creative variation)
- Prompt explicitly requests 3 DISTINCT variants
- Result: 3x cost reduction, better quality

---

## Performance Benchmarks

### Headlines Load
- **Target**: < 100ms
- **Typical**: 1-3ms
- **Data Size**: 1,782 headlines (~500KB JSON)

### Variant Generation (per headline)
- **Target**: < 2 seconds
- **Typical**: 800-1200ms
- **Factors**: OpenAI API latency, prompt complexity

### Total Test Time
- **1 headline**: ~1 second
- **5 headlines**: ~5 seconds
- **10 headlines**: ~10 seconds
- **20 headlines**: ~20 seconds

---

## Troubleshooting

### Error: "Input file not found"
**Cause**: Incorrect file path or missing `--output` flag  
**Fix**: Use `--output` flag when saving files
```bash
npm run generate-test-input 10 --output mocks/test.json
```

### Error: "Asset missing valid metrics.ctr field"
**Cause**: Headline has null CTR or conversions  
**Fix**: Use `generate-test-input` (automatically filters valid headlines)

### Error: "OpenAI API error: 400"
**Cause**: Invalid prompt or null content  
**Fix**: Check that all prompt parameters are valid strings

### Error: "Failed to parse OpenAI response as JSON"
**Cause**: OpenAI returned non-JSON text  
**Fix**: Check prompt formatting, verify temperature setting

### Slow performance
**Cause**: Too many headlines or API rate limits  
**Fix**: Test with fewer headlines (5-10), check OpenAI rate limits

---

## Future Enhancements

### Temperature Control (Story 8.9)
- UI slider for temperature selection (0.0-1.0)
- Conservative (0.3), Balanced (0.7), Creative (1.0) presets
- Per-asset temperature override
- Store preference in localStorage

### Alternative Strategies
Available but not currently used by default:
- **Emotional**: Urgency, FOMO, emotional appeal
- **Benefit-Focused**: Clear value proposition
- Could be selected via temperature/strategy picker

### Batch Performance
- Parallel API calls for faster batch processing
- Rate limit handling with exponential backoff
- Progress indicators for large batches

---

## Related Files

### Core Services
- `src/services/openai.service.ts` - OpenAI API integration
- `src/services/variants.service.ts` - Variant generation logic
- `src/services/prompts.service.ts` - Prompt templates
- `src/services/headlines.service.ts` - Headlines data access

### Testing Scripts
- `scripts/generate-test-input.ts` - Random test data generator
- `scripts/test-random-variants.sh` - All-in-one test wrapper
- `src/cli/test-variants.ts` - Main test CLI
- `scripts/generate-industry-headlines.ts` - Industry-specific headline generator
- `scripts/generate-industry-variants.ts` - Full workflow orchestrator (headlines + variants)

### Mock Data
- `mocks/variant-generation-input.json` - Single asset
- `mocks/variant-generation-multi-input.json` - Multiple assets
- `mocks/.temp-random-test.json` - Temporary (auto-cleaned, used by test-random-variants)
- `mocks/.temp-industry-test.json` - Temporary (auto-cleaned, used by generate-industry-variants)

### Data
- `src/data/headlines.json` - Source of truth (1,782 headlines)


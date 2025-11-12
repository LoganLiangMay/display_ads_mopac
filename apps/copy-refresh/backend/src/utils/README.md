# Backend Utilities

This directory contains utility functions and scripts for data processing and validation.

## Asset Aggregation

### Overview

The asset aggregation utilities transform individual asset performance data (one row per asset per ad) into aggregated performance data (one row per unique asset across all ads).

**Anti-Cherry-Picking Strategy**: By aggregating metrics across all ads where an asset appears, we prevent users from selecting assets that perform well in one ad but poorly overall.

### Files

#### `aggregate-assets.ts`

Core aggregation function that groups assets by `assetTextId` and calculates aggregated metrics.

**Function**: `aggregateAssets(assets: Asset[]): AggregatedAsset[]`

**Algorithm**:
1. Group assets by `assetTextId` (unique asset text identifier)
2. For each group, calculate:
   - **Totals**: Sum of impressions, clicks, conversions, cost, revenue across all ads
   - **Rates**: Recalculated from aggregated totals (not averaged)
     - CTR = (total clicks / total impressions) × 100
     - CVR = (total conversions / total clicks) × 100
     - ROAS = total revenue / total cost
     - CPC = total cost / total clicks
     - CPA = total cost / total conversions
   - **Metadata**: adsAffected count, adIds array, representative campaign/adGroup from first occurrence

**Example**:
```typescript
import { aggregateAssets } from './aggregate-assets';
import assetsData from '../data/assets.json';

const aggregated = aggregateAssets(assetsData);
console.log(`Aggregated ${aggregated.length} unique assets`);
```

#### `generate-aggregated-assets.ts`

Script to generate `aggregated-assets.json` from `assets.json`.

**Usage**:
```bash
cd backend
npx tsx src/utils/generate-aggregated-assets.ts
```

**Output**: `backend/src/data/aggregated-assets.json`

This script:
- Reads `assets.json`
- Runs `aggregateAssets()` function
- Adds documentation header explaining aggregation strategy
- Writes formatted JSON output with proper indentation

**When to run**:
- After making changes to `assets.json`
- After modifying aggregation logic
- To regenerate data with updated calculations

#### `validate-aggregated-assets.ts`

Validation script to verify aggregated data integrity.

**Usage**:
```bash
cd backend
npx tsx src/utils/validate-aggregated-assets.ts
```

**Validations**:
1. ✓ All unique assetTextId values from source data are present
2. ✓ No duplicate assetTextId entries
3. ✓ adsAffected matches adIds.length for all entries
4. ✓ Spot-check 10 entries for mathematical correctness
5. ✓ CTR, CVR, ROAS, CPC, CPA calculations are accurate

**Exit codes**:
- `0`: All validations passed
- `1`: Validation errors found

**When to run**:
- After generating aggregated data
- Before committing data changes
- To verify data integrity

### Data Structures

#### Source Data: `assets.json`

Individual asset performance entries (one per asset per ad):

```typescript
interface Asset {
  id: number;
  assetTextId: number;        // Groups same text across ads
  assetText: string;
  assetType: 'Headline' | 'Description';
  impressions: number;
  clicks: number;
  ctr: number;
  conversions: number;
  cvr: number;
  cpc: number;
  cpa: number;
  cost: number;
  revenue: number;
  roas: number;
  pinPosition: number | null;
  campaign: string;
  adGroup: string;
  adId: number;              // Specific ad ID
}
```

#### Aggregated Data: `aggregated-assets.json`

Aggregated performance metrics (one per unique asset):

```typescript
interface AggregatedAsset {
  assetTextId: number;       // Unique identifier
  assetText: string;
  assetType: 'Headline' | 'Description';

  // Aggregated metrics (totals across all ads)
  impressions: number;
  clicks: number;
  ctr: number;               // Recalculated from totals
  conversions: number;
  cvr: number;               // Recalculated from totals
  cpc: number;               // Recalculated from totals
  cpa: number;               // Recalculated from totals
  cost: number;
  revenue: number;
  roas: number;              // Recalculated from totals

  // Transparency metadata
  adsAffected: number;       // Number of ads asset appears in
  adIds: number[];           // List of all ad IDs

  // Representative metadata (from first occurrence)
  campaign: string;
  adGroup: string;
}
```

### Example: Anti-Cherry-Picking in Action

**Scenario**: "Free Shipping Today" headline appears in 12 different ads.

**Without Aggregation** (cherry-picking):
- User sees "Free Shipping Today" with 8.5% CTR in Ad #12345
- But it has 1.2% CTR in the other 11 ads
- User incorrectly thinks it's a high-performing asset

**With Aggregation** (true performance):
- User sees "Free Shipping Today" with 2.8% CTR (aggregated across all 12 ads)
- adsAffected: 12 shows transparency
- User makes informed decision based on true cross-ad performance

### Integration

The aggregated data file is consumed by:
- **Story 5.3**: Replacement suggestions API endpoint
- **Frontend**: Suggestion ranking and display
- **Future**: Performance reports and analytics

---

**Last Updated**: Story 5.2 completion
**Related Stories**: 5.2 (Data Preparation), 5.3 (API Implementation)

/**
 * Validate Aggregated Assets Data
 *
 * This script validates the aggregated-assets.json file to ensure:
 * 1. All unique assetTextId values from assets.json are present
 * 2. Aggregated calculations are mathematically correct
 * 3. adsAffected matches adIds.length
 * 4. No duplicate assetTextId entries
 * 5. CTR, CVR, ROAS, CPC, CPA calculations are accurate
 *
 * Usage:
 *   npx tsx src/utils/validate-aggregated-assets.ts
 */

import fs from 'fs';
import path from 'path';
import assetsData from '../data/assets.json';

// Read aggregated data file manually (has comment header, not pure JSON)
const aggregatedFilePath = path.join(__dirname, '../data/aggregated-assets.json');
const aggregatedFileContent = fs.readFileSync(aggregatedFilePath, 'utf-8');
// Extract JSON array (skip comment block)
const jsonStart = aggregatedFileContent.indexOf('[');
const jsonContent = aggregatedFileContent.substring(jsonStart);
const aggregatedData = JSON.parse(jsonContent);

console.log('=== Validating Aggregated Assets Data ===\n');

let validationErrors = 0;
const warnings: string[] = [];

// Validation 1: Check all unique assetTextId values are present
console.log('1. Checking all unique assetTextId values are present...');
const uniqueAssetTextIds = new Set(assetsData.map(a => a.assetTextId));
const aggregatedAssetTextIds = new Set(aggregatedData.map((a: any) => a.assetTextId));

console.log(`   - Unique assets in source: ${uniqueAssetTextIds.size}`);
console.log(`   - Aggregated assets: ${aggregatedAssetTextIds.size}`);

if (uniqueAssetTextIds.size !== aggregatedAssetTextIds.size) {
  console.error(`   ✗ MISMATCH: Expected ${uniqueAssetTextIds.size}, got ${aggregatedAssetTextIds.size}`);
  validationErrors++;
} else {
  console.log('   ✓ All unique assetTextId values present');
}

// Check for missing IDs
const missingIds: number[] = [];
for (const id of uniqueAssetTextIds) {
  if (!aggregatedAssetTextIds.has(id)) {
    missingIds.push(id);
  }
}

if (missingIds.length > 0) {
  console.error(`   ✗ Missing ${missingIds.length} assetTextId values: ${missingIds.slice(0, 10).join(', ')}...`);
  validationErrors++;
}

// Validation 2: Check for duplicate assetTextId entries
console.log('\n2. Checking for duplicate assetTextId entries...');
const duplicates = new Map<number, number>();
for (const asset of aggregatedData) {
  duplicates.set(asset.assetTextId, (duplicates.get(asset.assetTextId) || 0) + 1);
}

const duplicateIds = Array.from(duplicates.entries()).filter(([_, count]) => count > 1);
if (duplicateIds.length > 0) {
  console.error(`   ✗ Found ${duplicateIds.length} duplicate assetTextId entries`);
  validationErrors++;
} else {
  console.log('   ✓ No duplicate assetTextId entries');
}

// Validation 3: Verify adsAffected matches adIds.length
console.log('\n3. Checking adsAffected matches adIds.length...');
let adsAffectedMismatches = 0;
for (const asset of aggregatedData) {
  if (asset.adsAffected !== asset.adIds.length) {
    adsAffectedMismatches++;
    if (adsAffectedMismatches <= 5) {
      console.error(`   ✗ AssetTextId ${asset.assetTextId}: adsAffected=${asset.adsAffected}, adIds.length=${asset.adIds.length}`);
    }
  }
}

if (adsAffectedMismatches > 0) {
  console.error(`   ✗ Found ${adsAffectedMismatches} mismatches`);
  validationErrors++;
} else {
  console.log('   ✓ All adsAffected values match adIds.length');
}

// Validation 4: Spot-check aggregation math
console.log('\n4. Spot-checking aggregation calculations...');

// Build manual aggregations for comparison
const manualAggregations = new Map<number, {
  impressions: number;
  clicks: number;
  conversions: number;
  cost: number;
  revenue: number;
  adIds: number[];
}>();

for (const asset of assetsData) {
  const existing = manualAggregations.get(asset.assetTextId);
  if (existing) {
    existing.impressions += asset.impressions;
    existing.clicks += asset.clicks;
    existing.conversions += asset.conversions;
    existing.cost += asset.cost;
    existing.revenue += asset.revenue;
    existing.adIds.push(asset.adId);
  } else {
    manualAggregations.set(asset.assetTextId, {
      impressions: asset.impressions,
      clicks: asset.clicks,
      conversions: asset.conversions,
      cost: asset.cost,
      revenue: asset.revenue,
      adIds: [asset.adId],
    });
  }
}

// Sample 10 entries for detailed validation
const sampleSize = Math.min(10, aggregatedData.length);
const sampleIndices = Array.from(
  { length: sampleSize },
  (_, i) => Math.floor((i * aggregatedData.length) / sampleSize)
);

let mathErrors = 0;
for (const idx of sampleIndices) {
  const aggregated = aggregatedData[idx];
  const manual = manualAggregations.get(aggregated.assetTextId);

  if (!manual) {
    console.error(`   ✗ No manual aggregation found for assetTextId ${aggregated.assetTextId}`);
    mathErrors++;
    continue;
  }

  // Check totals
  const tolerance = 0.01; // Allow small floating point differences
  if (Math.abs(aggregated.impressions - manual.impressions) > tolerance) {
    console.error(`   ✗ Impressions mismatch for "${aggregated.assetText}": ${aggregated.impressions} vs ${manual.impressions}`);
    mathErrors++;
  }

  if (Math.abs(aggregated.clicks - manual.clicks) > tolerance) {
    console.error(`   ✗ Clicks mismatch for "${aggregated.assetText}": ${aggregated.clicks} vs ${manual.clicks}`);
    mathErrors++;
  }

  if (Math.abs(aggregated.conversions - manual.conversions) > tolerance) {
    console.error(`   ✗ Conversions mismatch for "${aggregated.assetText}": ${aggregated.conversions} vs ${manual.conversions}`);
    mathErrors++;
  }

  // Check calculated rates
  const expectedCtr = manual.impressions > 0 ? (manual.clicks / manual.impressions) * 100 : 0;
  if (Math.abs(aggregated.ctr - expectedCtr) > 0.02) {
    console.error(`   ✗ CTR mismatch for "${aggregated.assetText}": ${aggregated.ctr}% vs expected ${expectedCtr.toFixed(2)}%`);
    mathErrors++;
  }

  const expectedCvr = manual.clicks > 0 ? (manual.conversions / manual.clicks) * 100 : 0;
  if (Math.abs(aggregated.cvr - expectedCvr) > 0.02) {
    console.error(`   ✗ CVR mismatch for "${aggregated.assetText}": ${aggregated.cvr}% vs expected ${expectedCvr.toFixed(2)}%`);
    mathErrors++;
  }

  const expectedRoas = manual.cost > 0 ? manual.revenue / manual.cost : 0;
  if (Math.abs(aggregated.roas - expectedRoas) > 0.02) {
    console.error(`   ✗ ROAS mismatch for "${aggregated.assetText}": ${aggregated.roas} vs expected ${expectedRoas.toFixed(2)}`);
    mathErrors++;
  }

  const expectedCpc = manual.clicks > 0 ? manual.cost / manual.clicks : 0;
  if (Math.abs(aggregated.cpc - expectedCpc) > 0.02) {
    console.error(`   ✗ CPC mismatch for "${aggregated.assetText}": ${aggregated.cpc} vs expected ${expectedCpc.toFixed(2)}`);
    mathErrors++;
  }

  const expectedCpa = manual.conversions > 0 ? manual.cost / manual.conversions : 0;
  if (Math.abs(aggregated.cpa - expectedCpa) > 0.02) {
    console.error(`   ✗ CPA mismatch for "${aggregated.assetText}": ${aggregated.cpa} vs expected ${expectedCpa.toFixed(2)}`);
    mathErrors++;
  }
}

if (mathErrors > 0) {
  console.error(`   ✗ Found ${mathErrors} calculation errors in ${sampleSize} sampled entries`);
  validationErrors++;
} else {
  console.log(`   ✓ All ${sampleSize} sampled entries have correct calculations`);
}

// Validation 5: Additional checks
console.log('\n5. Additional data quality checks...');

// Check for assets appearing in many ads
const highFrequencyAssets = aggregatedData.filter((a: any) => a.adsAffected >= 10);
console.log(`   - Assets appearing in 10+ ads: ${highFrequencyAssets.length}`);
if (highFrequencyAssets.length > 0) {
  const top3 = highFrequencyAssets.sort((a: any, b: any) => b.adsAffected - a.adsAffected).slice(0, 3);
  for (const asset of top3) {
    console.log(`     • "${asset.assetText}": ${asset.adsAffected} ads`);
  }
}

// Check for single-ad assets
const singleAdAssets = aggregatedData.filter((a: any) => a.adsAffected === 1);
console.log(`   - Assets appearing in exactly 1 ad: ${singleAdAssets.length} (${((singleAdAssets.length / aggregatedData.length) * 100).toFixed(1)}%)`);

// Summary
console.log('\n=== Validation Summary ===');
console.log(`Total aggregated assets: ${aggregatedData.length}`);
console.log(`Source assets: ${assetsData.length}`);
console.log(`Average ads per asset: ${(assetsData.length / aggregatedData.length).toFixed(2)}`);

if (validationErrors > 0) {
  console.error(`\n✗ VALIDATION FAILED: ${validationErrors} error(s) found`);
  process.exit(1);
} else {
  console.log('\n✓ ALL VALIDATIONS PASSED');
  process.exit(0);
}

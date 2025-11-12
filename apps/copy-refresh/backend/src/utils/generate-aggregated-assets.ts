/**
 * Generate Aggregated Assets Data
 *
 * This script reads assets.json and generates aggregated-assets.json
 * by grouping assets by assetTextId and aggregating metrics across all ads.
 *
 * Usage:
 *   npx tsx src/utils/generate-aggregated-assets.ts
 */

import fs from 'fs';
import path from 'path';
import type { Asset } from '../../../types/models.js';
import { aggregateAssets } from './aggregate-assets.js';
import assetsData from '../data/assets.json';

// Run aggregation
console.log('Aggregating assets...');
console.log(`Input: ${assetsData.length} individual asset entries`);

const aggregated = aggregateAssets(assetsData as Asset[]);

console.log(`Output: ${aggregated.length} unique aggregated assets`);
console.log(`Average ads per asset: ${(assetsData.length / aggregated.length).toFixed(1)}`);

// Prepare output with header comment
const header = `/**
 * Aggregated Asset Performance Data
 *
 * This file contains aggregated performance metrics for unique assets (headlines/descriptions)
 * across ALL ads where they appear. This prevents cherry-picking by showing true cross-ad
 * performance instead of individual ad performance.
 *
 * Data Structure:
 * - One entry per unique assetTextId (unique asset text)
 * - Metrics are aggregated totals (sum of impressions, clicks, conversions, cost, revenue)
 * - Rates are recalculated from aggregated totals (CTR, CVR, ROAS, CPC, CPA)
 * - Includes transparency fields showing which ads contributed to aggregation
 *
 * Anti-Cherry-Picking Strategy:
 * If "Free Shipping Today" appears in 12 ads:
 * - Aggregate CTR = Total Clicks (all 12 ads) / Total Impressions (all 12 ads)
 * - Aggregate CVR = Total Conversions (all 12 ads) / Total Clicks (all 12 ads)
 * - Aggregate ROAS = Total Revenue (all 12 ads) / Total Cost (all 12 ads)
 *
 * This ensures users see true performance across all ads, not just the best-performing one.
 *
 * Transparency Fields:
 * - adsAffected: Number of ads this asset appears in
 * - adIds: Array of all ad IDs where this asset appears
 *
 * Regeneration Instructions:
 * If assets.json changes, regenerate this file by running:
 *   cd backend
 *   npx tsx src/utils/generate-aggregated-assets.ts
 *
 * Generated: ${new Date().toISOString()}
 * Source: backend/src/data/assets.json (${assetsData.length} entries)
 * Output: ${aggregated.length} unique aggregated assets
 */

`;

// Write output file
const outputPath = path.join(__dirname, '../data/aggregated-assets.json');
const jsonContent = JSON.stringify(aggregated, null, 2);
const fullContent = header + '\n' + jsonContent;

fs.writeFileSync(outputPath, fullContent, 'utf-8');

console.log(`✓ Generated: ${outputPath}`);
console.log(`✓ File size: ${(fullContent.length / 1024).toFixed(1)} KB`);

// Show sample entries
console.log('\nSample aggregated entries:');
for (let i = 0; i < Math.min(3, aggregated.length); i++) {
  const asset = aggregated[i];
  console.log(`\n${i + 1}. "${asset.assetText}" (ID: ${asset.assetTextId})`);
  console.log(`   Appears in ${asset.adsAffected} ads`);
  console.log(`   Aggregated CTR: ${asset.ctr}%`);
  console.log(`   Aggregated CVR: ${asset.cvr}%`);
  console.log(`   Aggregated ROAS: ${asset.roas}x`);
}

console.log('\n✓ Aggregation complete!');

#!/usr/bin/env tsx
/**
 * Fix Calculated Metrics Script
 *
 * Recalculates all derived metrics (CTR, CVR, CPC, CPA, ROAS) from raw counts.
 * The mock data generation script created inconsistent data where these metrics
 * were randomly generated instead of calculated from impressions/clicks/conversions.
 *
 * This script:
 * 1. Reads assets.json
 * 2. Recalculates CTR, CVR, CPC, CPA, ROAS from raw data
 * 3. Saves fixed assets.json
 * 4. Shows validation summary
 *
 * Usage: npx tsx src/scripts/fix-calculated-metrics.ts
 */

import fs from 'fs';
import path from 'path';
import { Asset } from '../../../types/models.js';

const ASSETS_FILE = path.join(__dirname, '../data/assets.json');
const BACKUP_FILE = path.join(__dirname, '../data/assets.json.backup');

interface FixStats {
  totalAssets: number;
  fixedCTR: number;
  fixedCVR: number;
  fixedCPC: number;
  fixedCPA: number;
  fixedROAS: number;
}

/**
 * Recalculate all derived metrics for an asset
 */
function recalculateMetrics(asset: Asset): Asset {
  // CTR = (clicks / impressions) * 100
  const ctr = asset.impressions > 0
    ? (asset.clicks / asset.impressions) * 100
    : 0;

  // CVR = (conversions / clicks) * 100
  const cvr = asset.clicks > 0
    ? (asset.conversions / asset.clicks) * 100
    : 0;

  // CPC = cost / clicks
  const cpc = asset.clicks > 0
    ? asset.cost / asset.clicks
    : 0;

  // CPA = cost / conversions
  const cpa = asset.conversions > 0
    ? asset.cost / asset.conversions
    : 0;

  // ROAS = revenue / cost
  const roas = asset.cost > 0
    ? asset.revenue / asset.cost
    : 0;

  // Cost per conversion (same as CPA)
  const costPerConversion = cpa;

  // Revenue per conversion
  const revenuePerConversion = asset.conversions > 0
    ? asset.revenue / asset.conversions
    : 0;

  return {
    ...asset,
    ctr: parseFloat(ctr.toFixed(2)),
    cvr: parseFloat(cvr.toFixed(2)),
    cpc: parseFloat(cpc.toFixed(2)),
    cpa: parseFloat(cpa.toFixed(2)),
    roas: parseFloat(roas.toFixed(2)),
    costPerConversion: parseFloat(costPerConversion.toFixed(2)),
    revenuePerConversion: parseFloat(revenuePerConversion.toFixed(2)),
  };
}

/**
 * Check if a metric needs fixing (differs by more than 0.01)
 */
function needsFixing(oldValue: number, newValue: number): boolean {
  return Math.abs(oldValue - newValue) > 0.01;
}

async function main() {
  console.log('\n🔧 Fix Calculated Metrics Script\n');
  console.log('='.repeat(60));

  // 1. Read assets.json
  console.log('\n📖 Reading assets.json...');

  if (!fs.existsSync(ASSETS_FILE)) {
    console.error(`❌ Error: ${ASSETS_FILE} not found`);
    process.exit(1);
  }

  const rawData = fs.readFileSync(ASSETS_FILE, 'utf-8');
  const assets: Asset[] = JSON.parse(rawData);

  console.log(`✓ Loaded ${assets.length} assets`);

  // 2. Create backup
  console.log('\n💾 Creating backup...');
  fs.writeFileSync(BACKUP_FILE, rawData);
  console.log(`✓ Backup saved to ${path.basename(BACKUP_FILE)}`);

  // 3. Fix metrics
  console.log('\n🔢 Recalculating metrics...');

  const stats: FixStats = {
    totalAssets: assets.length,
    fixedCTR: 0,
    fixedCVR: 0,
    fixedCPC: 0,
    fixedCPA: 0,
    fixedROAS: 0,
  };

  const fixedAssets = assets.map(asset => {
    const oldAsset = { ...asset };
    const fixedAsset = recalculateMetrics(asset);

    // Track what was fixed
    if (needsFixing(oldAsset.ctr, fixedAsset.ctr)) stats.fixedCTR++;
    if (needsFixing(oldAsset.cvr, fixedAsset.cvr)) stats.fixedCVR++;
    if (needsFixing(oldAsset.cpc, fixedAsset.cpc)) stats.fixedCPC++;
    if (needsFixing(oldAsset.cpa, fixedAsset.cpa)) stats.fixedCPA++;
    if (needsFixing(oldAsset.roas, fixedAsset.roas)) stats.fixedROAS++;

    return fixedAsset;
  });

  // 4. Save fixed data
  console.log('\n💾 Saving fixed assets...');
  fs.writeFileSync(ASSETS_FILE, JSON.stringify(fixedAssets, null, 2));
  console.log(`✓ Saved ${fixedAssets.length} assets to ${path.basename(ASSETS_FILE)}`);

  // 5. Show validation summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 Fix Summary');
  console.log('='.repeat(60));
  console.log(`Total Assets:     ${stats.totalAssets}`);
  console.log(`Fixed CTR:        ${stats.fixedCTR} (${((stats.fixedCTR / stats.totalAssets) * 100).toFixed(1)}%)`);
  console.log(`Fixed CVR:        ${stats.fixedCVR} (${((stats.fixedCVR / stats.totalAssets) * 100).toFixed(1)}%)`);
  console.log(`Fixed CPC:        ${stats.fixedCPC} (${((stats.fixedCPC / stats.totalAssets) * 100).toFixed(1)}%)`);
  console.log(`Fixed CPA:        ${stats.fixedCPA} (${((stats.fixedCPA / stats.totalAssets) * 100).toFixed(1)}%)`);
  console.log(`Fixed ROAS:       ${stats.fixedROAS} (${((stats.fixedROAS / stats.totalAssets) * 100).toFixed(1)}%)`);
  console.log('='.repeat(60));

  // 6. Show sample validation
  console.log('\n✅ Sample Validation (first 3 assets):');
  console.log('-'.repeat(60));

  for (let i = 0; i < Math.min(3, fixedAssets.length); i++) {
    const asset = fixedAssets[i];
    const calculatedCTR = asset.impressions > 0 ? (asset.clicks / asset.impressions) * 100 : 0;
    const calculatedCVR = asset.clicks > 0 ? (asset.conversions / asset.clicks) * 100 : 0;
    const calculatedROAS = asset.cost > 0 ? asset.revenue / asset.cost : 0;

    console.log(`\nAsset ${asset.id}:`);
    console.log(`  Impressions: ${asset.impressions}, Clicks: ${asset.clicks}, Conversions: ${asset.conversions}`);
    console.log(`  CTR: ${asset.ctr}% (calculated: ${calculatedCTR.toFixed(2)}%) ✓`);
    console.log(`  CVR: ${asset.cvr}% (calculated: ${calculatedCVR.toFixed(2)}%) ✓`);
    console.log(`  ROAS: ${asset.roas} (calculated: ${calculatedROAS.toFixed(2)}) ✓`);
  }

  console.log('\n' + '='.repeat(60));
  console.log('✅ Metrics fixed successfully!');
  console.log('='.repeat(60));
  console.log('\n📝 Next steps:');
  console.log('  1. Re-seed Pinecone: npm run migrate-to-pinecone');
  console.log('  2. Restart backend server');
  console.log('  3. Verify metrics in UI\n');
}

main().catch(error => {
  console.error('\n❌ Fatal error:', error.message);
  process.exit(1);
});

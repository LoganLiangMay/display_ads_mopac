/**
 * Generate Ad Contexts Data
 *
 * This utility generates ad-contexts.json from assets.json by:
 * 1. Grouping assets by adId
 * 2. Collecting all unique assetTextIds for each ad
 * 3. Including campaign and adGroup metadata
 *
 * Usage:
 *   cd backend
 *   npx tsx src/utils/generate-ad-contexts.ts
 */

import fs from 'fs';
import path from 'path';
import type { Asset, AdContext } from '../../../types/models.js';

const ASSETS_PATH = path.join(__dirname, '../data/assets.json');
const OUTPUT_PATH = path.join(__dirname, '../data/ad-contexts.json');

interface AdContextBuilder {
  adId: number;
  assetIds: Set<number>;
  campaign: string;
  adGroup: string;
}

function generateAdContexts() {
  console.log('Reading assets.json...');
  const assetsData = JSON.parse(fs.readFileSync(ASSETS_PATH, 'utf-8')) as Asset[];
  console.log(`Loaded ${assetsData.length} assets`);

  // Group assets by adId
  const adContextsMap = new Map<number, AdContextBuilder>();

  for (const asset of assetsData) {
    if (!adContextsMap.has(asset.adId)) {
      adContextsMap.set(asset.adId, {
        adId: asset.adId,
        assetIds: new Set(),
        campaign: asset.campaign,
        adGroup: asset.adGroup,
      });
    }

    const context = adContextsMap.get(asset.adId)!;
    context.assetIds.add(asset.assetTextId);
  }

  // Convert to AdContext array
  const adContexts: AdContext[] = Array.from(adContextsMap.values()).map(builder => ({
    adId: String(builder.adId), // Convert to string as per AdContext interface
    assetIds: Array.from(builder.assetIds).sort((a, b) => a - b),
    campaign: builder.campaign,
    adGroup: builder.adGroup,
  }));

  // Sort by adId for consistency
  adContexts.sort((a, b) => Number(a.adId) - Number(b.adId));

  // Generate output with header comment
  const output = `/**
 * Ad Context Data
 *
 * This file contains ad context information for de-duplication logic.
 * Each ad context lists all assetTextIds (headlines) that exist within that ad.
 *
 * Purpose:
 * - Used by de-duplication logic to prevent suggesting assets already in an ad
 * - Ensures suggestions are genuinely new options for the user
 *
 * Data Structure:
 * - adId: Unique identifier for the ad (string format)
 * - assetIds: Array of assetTextId values for all headlines in this ad
 * - campaign: Campaign name (for context)
 * - adGroup: Ad group name (for context)
 *
 * Regeneration Instructions:
 * If assets.json changes, regenerate this file by running:
 *   cd backend
 *   npx tsx src/utils/generate-ad-contexts.ts
 *
 * Generated: ${new Date().toISOString()}
 * Source: backend/src/data/assets.json (${assetsData.length} entries)
 * Output: ${adContexts.length} unique ad contexts
 */

${JSON.stringify(adContexts, null, 2)}
`;

  fs.writeFileSync(OUTPUT_PATH, output, 'utf-8');

  console.log(`\n✅ Generated ${adContexts.length} ad contexts`);
  console.log(`📝 Output: ${OUTPUT_PATH}`);

  // Print statistics
  const assetCounts = adContexts.map(ctx => ctx.assetIds.length);
  const minAssets = Math.min(...assetCounts);
  const maxAssets = Math.max(...assetCounts);
  const avgAssets = (assetCounts.reduce((a, b) => a + b, 0) / assetCounts.length).toFixed(1);

  console.log(`\nStatistics:`);
  console.log(`  Min assets per ad: ${minAssets}`);
  console.log(`  Max assets per ad: ${maxAssets}`);
  console.log(`  Avg assets per ad: ${avgAssets}`);
}

generateAdContexts();

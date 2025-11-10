/**
 * Update Ad Group Names to Realistic Watch Search Campaign Names
 *
 * Replaces unrealistic ad group names (Display, Video, Shopping) with
 * realistic search-only watch campaign ad group names.
 */

import fs from 'fs';
import path from 'path';
import type { Asset } from '../../../types/models.js';

// Mapping of old ad group names to new realistic search campaign names
const AD_GROUP_MAPPING: Record<string, string> = {
  'Display - Prospecting': 'Luxury Watches - Generic',
  'Display - Retargeting': 'Sport Watches - Generic',
  'Search - Brand': 'Brand Keywords',
  'Search - Generic': 'Category Keywords',
  'Shopping - High Intent': 'Dress Watches - High Intent',
  'Video - Awareness': 'Vintage Watches - Research',
};

async function updateAdGroups() {
  const assetsPath = path.join(__dirname, '../data/assets.json');

  console.log('📝 Reading assets.json...');
  const assets: Asset[] = JSON.parse(fs.readFileSync(assetsPath, 'utf-8'));

  console.log(`✓ Loaded ${assets.length} assets`);

  // Track replacements
  const replacementCounts: Record<string, number> = {};

  // Update ad group names
  const updatedAssets = assets.map(asset => {
    const newAdGroup = AD_GROUP_MAPPING[asset.adGroup];

    if (newAdGroup) {
      replacementCounts[asset.adGroup] = (replacementCounts[asset.adGroup] || 0) + 1;
      return {
        ...asset,
        adGroup: newAdGroup,
      };
    }

    return asset;
  });

  // Show what was replaced
  console.log('\n📊 Replacements made:');
  Object.entries(replacementCounts).forEach(([oldName, count]) => {
    console.log(`  "${oldName}" → "${AD_GROUP_MAPPING[oldName]}" (${count} assets)`);
  });

  // Write updated data
  console.log('\n💾 Writing updated assets.json...');
  fs.writeFileSync(assetsPath, JSON.stringify(updatedAssets, null, 2));

  console.log('✅ Done! Ad groups updated successfully.');

  // Verify
  const uniqueAdGroups = [...new Set(updatedAssets.map(a => a.adGroup))];
  console.log('\n📋 New ad group names:');
  uniqueAdGroups.forEach(ag => console.log(`  - ${ag}`));
}

updateAdGroups().catch(error => {
  console.error('❌ Error updating ad groups:', error);
  process.exit(1);
});

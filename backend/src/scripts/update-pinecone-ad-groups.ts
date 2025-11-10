/**
 * Update Ad Group Names in Pinecone
 *
 * Updates the adGroup metadata field in Pinecone to match the new
 * realistic search campaign ad group names.
 */

import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import type { Asset } from '../../../types/models.js';

dotenv.config({ path: path.join(__dirname, '../../..', '.env') });

const AD_GROUP_MAPPING: Record<string, string> = {
  'Display - Prospecting': 'Luxury Watches - Generic',
  'Display - Retargeting': 'Sport Watches - Generic',
  'Search - Brand': 'Brand Keywords',
  'Search - Generic': 'Category Keywords',
  'Shopping - High Intent': 'Dress Watches - High Intent',
  'Video - Awareness': 'Vintage Watches - Research',
};

async function updatePineconeAdGroups() {
  const apiKey = process.env.PINECONE_API_KEY;
  const indexName = process.env.PINECONE_INDEX_NAME || 'asset-embeddings';

  if (!apiKey) {
    throw new Error('PINECONE_API_KEY not found in environment');
  }

  console.log('🔌 Connecting to Pinecone...');
  const pinecone = new Pinecone({ apiKey });
  const index = pinecone.index(indexName);

  console.log('📝 Reading updated assets.json...');
  const assetsPath = path.join(__dirname, '../data/assets.json');
  const assets: Asset[] = JSON.parse(fs.readFileSync(assetsPath, 'utf-8'));

  console.log(`✓ Loaded ${assets.length} assets`);

  // Update in batches
  const BATCH_SIZE = 100;
  let updated = 0;

  console.log('\n🔄 Updating Pinecone metadata...');

  for (let i = 0; i < assets.length; i += BATCH_SIZE) {
    const batch = assets.slice(i, i + BATCH_SIZE);

    const updates = batch.map(asset => ({
      id: asset.id.toString(),
      metadata: {
        adGroup: asset.adGroup, // Use the new ad group name from assets.json
      },
    }));

    // Update each vector individually (Pinecone update() expects single update, not array)
    for (const update of updates) {
      await index.update(update);
    }

    updated += updates.length;
    console.log(`  Updated ${updated}/${assets.length} vectors...`);
  }

  console.log('\n✅ Done! Pinecone ad groups updated successfully.');
  console.log('\n📋 New ad group names in Pinecone:');
  const uniqueAdGroups = [...new Set(assets.map(a => a.adGroup))];
  uniqueAdGroups.forEach(ag => console.log(`  - ${ag}`));
}

updatePineconeAdGroups().catch(error => {
  console.error('❌ Error updating Pinecone:', error);
  process.exit(1);
});

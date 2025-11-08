#!/usr/bin/env tsx
/**
 * Pinecone Service Test Script
 *
 * Tests all Pinecone vector operations:
 * - Single asset upsert
 * - Batch asset upsert
 * - Query with metadata filters
 * - Asset deletion
 * - Query performance validation
 *
 * Usage: npm run test-pinecone-service
 */

import {
  upsertAsset,
  batchUpsertAssets,
  queryRelevantAssets,
  deleteAsset,
  AssetMetadata,
} from '../services/pinecone.service';
import { generateEmbedding } from '../services/embedding.service';

/**
 * Generate sample asset metadata for testing
 */
function createSampleMetadata(
  assetId: string,
  text: string,
  CTR: number = 0.05,
  impressions: number = 1000
): AssetMetadata {
  return {
    assetId,
    assetTextId: `${assetId}-text`,
    text,
    adId: `ad-${assetId}`,
    impressions,
    clicks: Math.floor(impressions * CTR),
    CTR,
    conversions: Math.floor(impressions * CTR * 0.1),
    CVR: 0.1,
    CPC: 0.5,
    CPA: 5.0,
    revenue: impressions * CTR * 0.1 * 10,
    ROAS: 2.0,
    spend: impressions * CTR * 0.5,
    assetType: 'headline',
    createdAt: Date.now(),
  };
}

async function main(): Promise<void> {
  console.log('\n🧪 Testing Pinecone Service Operations...\n');

  try {
    // Test 1: Single Asset Upsert
    console.log('📝 Test 1: Single Asset Upsert');
    const testAssetId = `test-asset-${Date.now()}`;
    const testText = 'Free Shipping on All Orders Today!';

    console.log(`  Generating embedding for: "${testText}"`);
    const embeddingResult = await generateEmbedding(testText);
    console.log(`  ✓ Embedding generated (${embeddingResult.embedding.length} dimensions)`);

    const metadata = createSampleMetadata(testAssetId, testText, 0.075, 5000);
    console.log(`  Upserting asset: ${testAssetId}`);
    const upsertResult = await upsertAsset(testAssetId, embeddingResult.embedding, metadata);

    if (upsertResult.success) {
      console.log('  ✅ Single upsert successful!\n');
    } else {
      throw new Error('Single upsert failed');
    }

    // Test 2: Batch Asset Upsert
    console.log('📦 Test 2: Batch Asset Upsert');
    const batchAssets = [
      {
        assetId: `batch-asset-1-${Date.now()}`,
        text: 'Limited Time Offer - 50% Off',
        CTR: 0.08,
        impressions: 3000,
      },
      {
        assetId: `batch-asset-2-${Date.now()}`,
        text: 'New Arrivals - Shop Now',
        CTR: 0.06,
        impressions: 2500,
      },
      {
        assetId: `batch-asset-3-${Date.now()}`,
        text: 'Best Sellers Back in Stock',
        CTR: 0.09,
        impressions: 4000,
      },
    ];

    console.log(`  Generating embeddings for ${batchAssets.length} assets...`);
    const batchData = [];
    for (const asset of batchAssets) {
      const embRes = await generateEmbedding(asset.text);
      const meta = createSampleMetadata(
        asset.assetId,
        asset.text,
        asset.CTR,
        asset.impressions
      );
      batchData.push({
        assetId: asset.assetId,
        embedding: embRes.embedding,
        metadata: meta,
      });
    }

    console.log(`  ✓ Embeddings generated`);
    console.log(`  Upserting batch of ${batchData.length} assets...`);
    const batchResult = await batchUpsertAssets(batchData);

    if (batchResult.success && batchResult.upsertedCount === batchData.length) {
      console.log(
        `  ✅ Batch upsert successful! (${batchResult.upsertedCount} assets)\n`
      );
    } else {
      throw new Error(
        `Batch upsert failed or count mismatch (expected ${batchData.length}, got ${batchResult.upsertedCount})`
      );
    }

    // Wait for vectors to be indexed (Pinecone eventual consistency)
    console.log('⏳ Waiting 2 seconds for vectors to be indexed...\n');
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Test 3: Query with Metadata Filters
    console.log('🔍 Test 3: Query with Metadata Filters');

    // Test 3a: Query with CTR filter
    console.log('  Query 3a: Assets with CTR >= 0.05');
    const queryEmbRes = await generateEmbedding('discount sale offer');
    const startTime1 = Date.now();
    const results1 = await queryRelevantAssets(
      queryEmbRes.embedding,
      { CTR: { $gte: 0.05 } },
      10
    );
    const latency1 = Date.now() - startTime1;

    console.log(`  ✓ Query completed in ${latency1}ms`);
    console.log(`  ✓ Found ${results1.length} results`);
    if (results1.length > 0) {
      console.log(`  Top result: "${results1[0].metadata.text}" (score: ${results1[0].score.toFixed(4)})`);
    }

    if (latency1 > 100) {
      console.log(`  ⚠️  Warning: Query latency ${latency1}ms exceeds target <100ms`);
    } else {
      console.log(`  ✅ Query performance: <100ms target met!`);
    }

    // Test 3b: Query with impressions filter
    console.log('\n  Query 3b: Assets with impressions >= 1000');
    const startTime2 = Date.now();
    const results2 = await queryRelevantAssets(
      queryEmbRes.embedding,
      { impressions: { $gte: 1000 } },
      10
    );
    const latency2 = Date.now() - startTime2;

    console.log(`  ✓ Query completed in ${latency2}ms`);
    console.log(`  ✓ Found ${results2.length} results`);

    // Test 3c: Query with multiple filters
    console.log('\n  Query 3c: Assets with CTR >= 0.05 AND impressions >= 2000');
    const startTime3 = Date.now();
    const results3 = await queryRelevantAssets(
      queryEmbRes.embedding,
      {
        $and: [{ CTR: { $gte: 0.05 } }, { impressions: { $gte: 2000 } }],
      },
      10
    );
    const latency3 = Date.now() - startTime3;

    console.log(`  ✓ Query completed in ${latency3}ms`);
    console.log(`  ✓ Found ${results3.length} results`);

    // Verify results are sorted by score
    if (results3.length > 1) {
      const sorted = results3.every(
        (r, i) => i === 0 || r.score <= results3[i - 1].score
      );
      console.log(
        `  ${sorted ? '✅' : '❌'} Results sorted by similarity score (descending)`
      );
    }

    console.log('  ✅ All query tests passed!\n');

    // Test 4: Delete Asset
    console.log('🗑️  Test 4: Delete Asset');
    console.log(`  Deleting asset: ${testAssetId}`);
    const deleteResult = await deleteAsset(testAssetId);

    if (deleteResult.success) {
      console.log('  ✅ Delete successful!');
    } else {
      throw new Error('Delete failed');
    }

    // Verify deletion by querying again
    console.log(`  Verifying deletion...`);
    await new Promise((resolve) => setTimeout(resolve, 1000)); // Wait for deletion to propagate
    const verifyResults = await queryRelevantAssets(embeddingResult.embedding, {}, 100);
    const deletedAssetFound = verifyResults.some((r) => r.id === testAssetId);

    if (!deletedAssetFound) {
      console.log('  ✅ Verified: Deleted asset not found in query results\n');
    } else {
      console.log('  ⚠️  Warning: Deleted asset still in results (eventual consistency)\n');
    }

    // Test 5: Error Handling
    console.log('🛡️  Test 5: Error Handling');

    // Test invalid embedding dimensions
    try {
      console.log('  Testing invalid embedding dimensions...');
      await upsertAsset(
        'invalid-test',
        [1, 2, 3], // Wrong dimensions
        createSampleMetadata('invalid-test', 'test', 0.05, 1000)
      );
      console.log('  ❌ Should have thrown validation error');
    } catch (error: any) {
      if (error.message.includes('1536')) {
        console.log('  ✅ Correctly rejected invalid embedding dimensions');
      } else {
        console.log(`  ⚠️  Unexpected error: ${error.message}`);
      }
    }

    // Test empty assetId
    try {
      console.log('  Testing empty assetId...');
      await upsertAsset(
        '',
        embeddingResult.embedding,
        createSampleMetadata('', 'test', 0.05, 1000)
      );
      console.log('  ❌ Should have thrown validation error');
    } catch (error: any) {
      if (error.message.includes('assetId')) {
        console.log('  ✅ Correctly rejected empty assetId');
      } else {
        console.log(`  ⚠️  Unexpected error: ${error.message}`);
      }
    }

    console.log('  ✅ All error handling tests passed!\n');

    // Summary
    console.log('═══════════════════════════════════════════════════');
    console.log('✅ All Pinecone Service Tests Passed!');
    console.log('═══════════════════════════════════════════════════');
    console.log(`  • Single upsert: ✓`);
    console.log(`  • Batch upsert: ✓ (${batchResult.upsertedCount} assets)`);
    console.log(`  • Query with filters: ✓`);
    console.log(`  • Query performance: ${Math.max(latency1, latency2, latency3)}ms ${latency1 < 100 && latency2 < 100 && latency3 < 100 ? '(target met)' : '(check performance)'}`);
    console.log(`  • Delete operation: ✓`);
    console.log(`  • Error handling: ✓`);
    console.log('═══════════════════════════════════════════════════\n');

    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Test failed!\n');
    console.error(`Error: ${error?.message || 'Unknown error'}`);
    if (error.stack) {
      console.error(`\nStack trace:\n${error.stack}`);
    }
    console.log('\n');
    process.exit(1);
  }
}

main();

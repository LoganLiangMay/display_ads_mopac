/**
 * Manual Test Script for Batch Scoring Service
 *
 * Tests the scoreBatchSemanticRelevance() function with various batch sizes
 * and validates results, error handling, and performance.
 */

import { scoreBatchSemanticRelevance } from './services/batch-scoring.service.js';
import { getAssets, loadAssets } from './services/assets.service.js';
import type { AggregatedAsset } from '../../types/models.js';

async function runBatchScoringTests() {
  console.log('\n🧪 ========================================');
  console.log('🧪 BATCH SCORING SERVICE - MANUAL TESTS');
  console.log('🧪 ========================================\n');

  // Load assets first
  loadAssets();

  // Get all assets
  const allAssets = getAssets();
  console.log(`📊 Total assets available: ${allAssets.length}\n`);

  // Test 1: Small batch (10 candidates)
  console.log('TEST 1: Small batch (10 candidates)');
  console.log('─'.repeat(50));
  // Convert Asset[] to AggregatedAsset[] by adding required fields
  const smallBatch: AggregatedAsset[] = allAssets.slice(0, 10).map(asset => ({
    ...asset,
    adsAffected: 0,
    adIds: []
  }));
  const targetAdId = '100000'; // Use first ad as target (valid ID)

  try {
    const result1 = await scoreBatchSemanticRelevance(targetAdId, smallBatch);
    console.log(`✓ Test 1 completed in ${result1.latency_ms}ms`);
    console.log(`✓ Results count: ${result1.results.length}`);
    console.log(`✓ Average score: ${(result1.results.reduce((sum, r) => sum + r.relevanceScore, 0) / result1.results.length).toFixed(1)}`);
    console.log(`✓ Sample result:`, {
      assetText: result1.results[0].assetText,
      relevanceScore: result1.results[0].relevanceScore,
      reasoning: result1.results[0].reasoning.slice(0, 50) + '...'
    });
  } catch (error) {
    console.error('✗ Test 1 failed:', error);
  }

  console.log('\n');

  // Test 2: Medium batch (20 candidates)
  console.log('TEST 2: Medium batch (20 candidates)');
  console.log('─'.repeat(50));
  const mediumBatch: AggregatedAsset[] = allAssets.slice(0, 20).map(asset => ({
    ...asset,
    adsAffected: 0,
    adIds: []
  }));

  try {
    const result2 = await scoreBatchSemanticRelevance(targetAdId, mediumBatch);
    console.log(`✓ Test 2 completed in ${result2.latency_ms}ms`);
    console.log(`✓ Results count: ${result2.results.length}`);
    console.log(`✓ Average score: ${(result2.results.reduce((sum, r) => sum + r.relevanceScore, 0) / result2.results.length).toFixed(1)}`);
    console.log(`✓ Avg time per candidate: ${(result2.latency_ms / 20).toFixed(0)}ms`);
  } catch (error) {
    console.error('✗ Test 2 failed:', error);
  }

  console.log('\n');

  // Test 3: Large batch (50 candidates)
  console.log('TEST 3: Large batch (50 candidates)');
  console.log('─'.repeat(50));
  const largeBatch: AggregatedAsset[] = allAssets.slice(0, 50).map(asset => ({
    ...asset,
    adsAffected: 0,
    adIds: []
  }));

  try {
    const result3 = await scoreBatchSemanticRelevance(targetAdId, largeBatch);
    console.log(`✓ Test 3 completed in ${result3.latency_ms}ms`);
    console.log(`✓ Results count: ${result3.results.length}`);
    console.log(`✓ Average score: ${(result3.results.reduce((sum, r) => sum + r.relevanceScore, 0) / result3.results.length).toFixed(1)}`);
    console.log(`✓ Avg time per candidate: ${(result3.latency_ms / 50).toFixed(0)}ms`);
  } catch (error) {
    console.error('✗ Test 3 failed:', error);
  }

  console.log('\n');

  // Test 4: Type contract validation
  console.log('TEST 4: Type Contract Validation');
  console.log('─'.repeat(50));
  const validationBatch: AggregatedAsset[] = allAssets.slice(0, 5).map(asset => ({
    ...asset,
    adsAffected: 0,
    adIds: []
  }));

  try {
    const result4 = await scoreBatchSemanticRelevance(targetAdId, validationBatch);

    // Validate response structure
    const hasResults = Array.isArray(result4.results);
    const hasLatency = typeof result4.latency_ms === 'number';

    // Validate each result has required fields
    const firstResult = result4.results[0];
    const hasAssetTextId = typeof firstResult.assetTextId === 'number';
    const hasAssetText = typeof firstResult.assetText === 'string';
    const hasRelevanceScore = typeof firstResult.relevanceScore === 'number';
    const hasReasoning = typeof firstResult.reasoning === 'string';
    const hasRedFlags = Array.isArray(firstResult.redFlags);

    console.log(`✓ Response has results array: ${hasResults}`);
    console.log(`✓ Response has latency_ms: ${hasLatency}`);
    console.log(`✓ Result has assetTextId: ${hasAssetTextId}`);
    console.log(`✓ Result has assetText: ${hasAssetText}`);
    console.log(`✓ Result has relevanceScore: ${hasRelevanceScore}`);
    console.log(`✓ Result has reasoning: ${hasReasoning}`);
    console.log(`✓ Result has redFlags array: ${hasRedFlags}`);

    const allValid = hasResults && hasLatency && hasAssetTextId &&
                     hasAssetText && hasRelevanceScore && hasReasoning && hasRedFlags;
    console.log(`\n${allValid ? '✓' : '✗'} Type contract validation: ${allValid ? 'PASSED' : 'FAILED'}`);
  } catch (error) {
    console.error('✗ Test 4 failed:', error);
  }

  console.log('\n🧪 ========================================');
  console.log('🧪 TESTS COMPLETE');
  console.log('🧪 ========================================\n');
}

// Run tests
runBatchScoringTests().catch(error => {
  console.error('Test suite failed:', error);
  process.exit(1);
});

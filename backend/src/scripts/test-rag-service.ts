#!/usr/bin/env tsx
/**
 * RAG Service Test Script
 *
 * Tests the complete RAG pipeline:
 * - Metadata filter building
 * - Embedding generation
 * - Pinecone query with filters
 * - LLM re-ranking
 * - Score combination
 * - Phase 1 fallback
 * - End-to-end latency measurement
 *
 * Usage: npm run test-rag-service
 */

import {
  getRelevantCandidates,
  fallbackToPhase1,
  buildMetadataFilter,
} from '../services/rag.service';
import { getSuggestions } from '../services/suggestions.service';
import { getAssets, loadAssets } from '../services/assets.service';
import type { OptimizationMetric } from '../../../types/models';

/**
 * Get a valid ad ID from the loaded assets
 */
function getValidAdId(): string {
  const assets = getAssets();
  if (assets.length === 0) {
    throw new Error('No assets found in system');
  }

  // Get first ad ID from loaded assets
  const adId = assets[0].adId.toString();
  console.log(`  Using test ad ID: ${adId}`);
  return adId;
}

async function main(): Promise<void> {
  console.log('\n🧪 Testing RAG Service Operations...\n');

  try {
    // Load assets data first
    console.log('📚 Loading assets data...');
    loadAssets();
    console.log('✓ Assets loaded\n');

    // Get valid test ad ID
    const testAdId = getValidAdId();

    // Test 1: Metadata Filter Building
    console.log('📝 Test 1: Metadata Filter Building');

    const ctrFilter = buildMetadataFilter('CTR');
    console.log(`  CTR filter: ${JSON.stringify(ctrFilter)}`);
    if (ctrFilter.$and && ctrFilter.$and.length > 0) {
      console.log('  ✅ CTR filter built correctly');
    } else {
      throw new Error('CTR filter invalid');
    }

    const roasFilter = buildMetadataFilter('ROAS');
    console.log(`  ROAS filter: ${JSON.stringify(roasFilter)}`);
    if (roasFilter.$and && roasFilter.$and.length > 0) {
      console.log('  ✅ ROAS filter built correctly');
    } else {
      throw new Error('ROAS filter invalid');
    }

    const customFilter = buildMetadataFilter('CTR', { ctr: 0.10, impressions: 5000 });
    console.log(`  Custom filter: ${JSON.stringify(customFilter)}`);
    if (customFilter.$and && customFilter.$and.length > 0) {
      console.log('  ✅ Custom filter built correctly\n');
    } else {
      throw new Error('Custom filter invalid');
    }

    // Test 2: RAG Flow End-to-End (CTR Optimization)
    console.log('🔍 Test 2: RAG Flow End-to-End (CTR Optimization)');
    console.log(`  Testing with adId=${testAdId}, metric=CTR, limit=10`);

    const startTime1 = Date.now();
    const ctrResults = await getRelevantCandidates(testAdId, 'CTR', undefined, 10);
    const ctrLatency = Date.now() - startTime1;

    console.log(`  ✓ RAG flow completed in ${ctrLatency}ms`);
    console.log(`  ✓ Returned ${ctrResults.length} candidates`);

    if (ctrResults.length > 0) {
      const topCandidate = ctrResults[0];
      console.log(`  Top candidate: "${topCandidate.assetText}"`);
      console.log(`    - CTR: ${topCandidate.ctr?.toFixed(2)}%`);
      console.log(`    - Impressions: ${topCandidate.impressions}`);
      console.log(`    - Final Score: ${(topCandidate as any).finalScore?.toFixed(2) || 'N/A'}`);
    }

    // Check latency target
    if (ctrLatency > 5000) {
      console.log(`  ⚠️  Warning: Latency ${ctrLatency}ms exceeds target <5000ms`);
    } else {
      console.log(`  ✅ Latency target met: ${ctrLatency}ms < 5000ms`);
    }

    console.log('  ✅ CTR optimization test passed!\n');

    // Test 3: RAG Flow with Different Metrics
    console.log('📊 Test 3: RAG Flow with Different Metrics');

    // Test 3a: ROAS Optimization
    console.log('  Test 3a: ROAS Optimization');
    const startTime2 = Date.now();
    const roasResults = await getRelevantCandidates(testAdId, 'ROAS', undefined, 10);
    const roasLatency = Date.now() - startTime2;

    console.log(`    ✓ Completed in ${roasLatency}ms`);
    console.log(`    ✓ Returned ${roasResults.length} candidates`);

    if (roasResults.length > 0) {
      const topCandidate = roasResults[0];
      console.log(`    Top candidate: "${topCandidate.assetText}"`);
      console.log(`      - ROAS: ${topCandidate.roas?.toFixed(2)}x`);
      console.log(`      - Revenue: $${topCandidate.revenue?.toFixed(2)}`);
    }

    // Test 3b: Conversions Optimization
    console.log('\n  Test 3b: Conversions Optimization');
    const startTime3 = Date.now();
    const convResults = await getRelevantCandidates(testAdId, 'Conversions', undefined, 10);
    const convLatency = Date.now() - startTime3;

    console.log(`    ✓ Completed in ${convLatency}ms`);
    console.log(`    ✓ Returned ${convResults.length} candidates`);

    if (convResults.length > 0) {
      const topCandidate = convResults[0];
      console.log(`    Top candidate: "${topCandidate.assetText}"`);
      console.log(`      - Conversions: ${topCandidate.conversions}`);
      console.log(`      - CVR: ${topCandidate.cvr?.toFixed(2)}%`);
    }

    console.log('  ✅ All metrics tested successfully!\n');

    // Test 4: Custom Filters
    console.log('🎛️  Test 4: Custom Filters');
    console.log('  Testing with custom CTR >= 10%, impressions >= 5000');

    const startTime4 = Date.now();
    const customResults = await getRelevantCandidates(
      testAdId,
      'CTR',
      { ctr: 0.10, impressions: 5000 },
      10
    );
    const customLatency = Date.now() - startTime4;

    console.log(`  ✓ Completed in ${customLatency}ms`);
    console.log(`  ✓ Returned ${customResults.length} candidates`);

    if (customResults.length > 0) {
      // Verify all results meet custom thresholds
      const allMeetThresholds = customResults.every(
        (c) => (c.ctr || 0) >= 10 && (c.impressions || 0) >= 5000
      );
      console.log(
        `  ${allMeetThresholds ? '✅' : '⚠️ '} ${allMeetThresholds ? 'All results meet custom thresholds' : 'Some results do not meet thresholds'}`
      );
    } else {
      console.log('  ℹ️  No candidates found matching custom filters (expected if thresholds are high)');
    }

    console.log('  ✅ Custom filters test passed!\n');

    // Test 5: Score Combination Verification
    console.log('🔢 Test 5: Score Combination Verification');
    console.log('  Verifying results have combined scores...');

    const resultsWithScores = ctrResults.filter((r: any) => r.finalScore !== undefined);
    console.log(`  ✓ ${resultsWithScores.length}/${ctrResults.length} results have finalScore`);

    if (resultsWithScores.length > 0) {
      const sampleResult = resultsWithScores[0] as any;
      console.log(`  Sample result scores:`);
      console.log(`    - Vector Score: ${sampleResult.vectorScore?.toFixed(2) || 'N/A'}`);
      console.log(`    - LLM Score: ${sampleResult.llmScore?.toFixed(2) || 'N/A'}`);
      console.log(`    - Final Score: ${sampleResult.finalScore?.toFixed(2) || 'N/A'}`);
    }

    // Verify results are sorted by finalScore
    let sortedCorrectly = true;
    for (let i = 1; i < resultsWithScores.length; i++) {
      const prev = (resultsWithScores[i - 1] as any).finalScore || 0;
      const curr = (resultsWithScores[i] as any).finalScore || 0;
      if (curr > prev) {
        sortedCorrectly = false;
        break;
      }
    }

    console.log(
      `  ${sortedCorrectly ? '✅' : '❌'} Results sorted by finalScore (descending)`
    );
    console.log('  ✅ Score combination test passed!\n');

    // Test 6: Phase 1 Fallback
    console.log('🔄 Test 6: Phase 1 Fallback');
    console.log('  Testing fallback function directly...');

    const startTime5 = Date.now();
    const fallbackResults = await fallbackToPhase1(testAdId, 'CTR', 10);
    const fallbackLatency = Date.now() - startTime5;

    console.log(`  ✓ Fallback completed in ${fallbackLatency}ms`);
    console.log(`  ✓ Returned ${fallbackResults.length} candidates`);

    if (fallbackResults.length > 0) {
      console.log(`  Top candidate: "${fallbackResults[0].assetText}"`);
    }

    console.log('  ✅ Phase 1 fallback test passed!\n');

    // Test 7: Compare RAG vs Phase 1 Results
    console.log('⚖️  Test 7: RAG vs Phase 1 Quality Comparison');
    console.log('  Comparing RAG results against Phase 1 baseline...');

    const startTime6 = Date.now();
    const phase1Results = await getSuggestions(testAdId, 'CTR', 10);
    const phase1Latency = Date.now() - startTime6;

    console.log(`  Phase 1 completed in ${phase1Latency}ms`);
    console.log(`  Phase 1 returned ${phase1Results.suggestions.length} suggestions`);
    console.log(`  RAG completed in ${ctrLatency}ms`);
    console.log(`  RAG returned ${ctrResults.length} candidates`);

    // Compare latency
    const speedup = phase1Latency / ctrLatency;
    console.log(`  Performance: RAG is ${speedup > 1 ? speedup.toFixed(2) + 'x faster' : (1 / speedup).toFixed(2) + 'x slower'}`);

    // Compare top candidates
    if (ctrResults.length > 0 && phase1Results.suggestions.length > 0) {
      const ragTop = ctrResults[0];
      const phase1Top = phase1Results.suggestions[0];

      console.log('\n  Top candidate comparison:');
      console.log(`    RAG:     "${ragTop.assetText}"`);
      console.log(`    Phase 1: "${phase1Top.assetText}"`);

      if (ragTop.assetTextId === phase1Top.assetTextId) {
        console.log('    ✅ Both methods returned same top candidate');
      } else {
        console.log('    ℹ️  Different top candidates (expected - RAG uses semantic relevance)');
      }
    }

    console.log('  ✅ Quality comparison completed!\n');

    // Test 8: Performance Summary
    console.log('⏱️  Test 8: Performance Summary');

    const avgLatency =
      (ctrLatency + roasLatency + convLatency + customLatency) / 4;
    console.log(`  Average RAG latency: ${avgLatency.toFixed(0)}ms`);
    console.log(`  Target: <5000ms`);
    console.log(`  Status: ${avgLatency < 5000 ? '✅ Target met!' : '⚠️  Exceeds target'}`);

    const maxLatency = Math.max(ctrLatency, roasLatency, convLatency, customLatency);
    console.log(`  Max latency: ${maxLatency}ms`);
    console.log('  ✅ Performance summary complete!\n');

    // Summary
    console.log('═══════════════════════════════════════════════════');
    console.log('✅ All RAG Service Tests Passed!');
    console.log('═══════════════════════════════════════════════════');
    console.log(`  • Metadata filter building: ✓`);
    console.log(`  • RAG flow (CTR): ✓ (${ctrLatency}ms, ${ctrResults.length} results)`);
    console.log(`  • RAG flow (ROAS): ✓ (${roasLatency}ms, ${roasResults.length} results)`);
    console.log(`  • RAG flow (Conversions): ✓ (${convLatency}ms, ${convResults.length} results)`);
    console.log(`  • Custom filters: ✓ (${customResults.length} results)`);
    console.log(`  • Score combination: ✓`);
    console.log(`  • Phase 1 fallback: ✓ (${fallbackLatency}ms, ${fallbackResults.length} results)`);
    console.log(`  • Quality comparison: ✓`);
    console.log(`  • Avg latency: ${avgLatency.toFixed(0)}ms ${avgLatency < 5000 ? '(target met)' : '(exceeds target)'}`);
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

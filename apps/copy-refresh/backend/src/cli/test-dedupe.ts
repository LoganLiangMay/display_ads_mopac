/**
 * Test De-duplication Logic
 *
 * Manual test script to verify de-duplication works correctly
 */

import { getSuggestions } from '../services/suggestions.service.js';

async function testDedupe() {
  console.log('🧪 Testing De-duplication Logic\n');

  // Test 1: Normal case with de-duplication
  console.log('Test 1: Ad with existing assets (should filter them out)');
  console.log('  Ad ID: 100737 (has assets: 1000000, 1000137, 1000806)');

  const result1 = await getSuggestions('100737', 'ROAS', 5);
  console.log(`  ✓ Returned ${result1.suggestions.length} suggestions`);

  // Verify none of the suggestions match the ad's existing assets
  const existingAssetIds = [1000000, 1000137, 1000806];
  const hasDuplicates = result1.suggestions.some(s =>
    existingAssetIds.includes(s.assetTextId)
  );

  if (hasDuplicates) {
    console.log('  ✗ ERROR: Found duplicate assets in suggestions!');
  } else {
    console.log('  ✓ No duplicates found (correct)');
  }

  console.log(`  First suggestion: ${result1.suggestions[0]?.assetText || 'N/A'}`);
  console.log();

  // Test 2: Ad with only 1 asset (should return many suggestions)
  console.log('Test 2: Ad with few assets (should return many suggestions)');
  console.log('  Ad ID: 100404 (has assets: 1000001)');

  const result2 = await getSuggestions('100404', 'CTR', 10);
  console.log(`  ✓ Returned ${result2.suggestions.length} suggestions`);

  // Verify the existing asset is filtered out
  const hasExisting = result2.suggestions.some(s => s.assetTextId === 1000001);
  if (hasExisting) {
    console.log('  ✗ ERROR: Found existing asset 1000001 in suggestions!');
  } else {
    console.log('  ✓ Existing asset 1000001 correctly filtered out');
  }
  console.log();

  // Test 3: Edge case - invalid ad ID
  console.log('Test 3: Invalid ad ID (should return error message)');
  console.log('  Ad ID: 999999 (does not exist)');

  const result3 = await getSuggestions('999999', 'ROAS', 5);
  console.log(`  ✓ Returned ${result3.suggestions.length} suggestions`);
  console.log(`  ✓ Message: ${result3.message || 'N/A'}`);
  console.log();

  console.log('✅ All de-duplication tests completed!');
}

testDedupe().catch(error => {
  console.error('❌ Test failed:', error);
  process.exit(1);
});

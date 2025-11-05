/**
 * Test Script for Variants Error Handling and Edge Cases
 *
 * This script validates error handling for the generateVariants function
 * including missing fields, invalid inputs, and edge cases.
 *
 * Run with: npx tsx backend/scripts/test-variants-error-handling.ts
 */

import { generateVariants } from '../src/services/openai.service';

/**
 * Test error scenarios and edge cases
 */
async function runErrorTests() {
  console.log('🧪 VARIANTS ERROR HANDLING & EDGE CASE VALIDATION');
  console.log('==================================================\n');

  let passedTests = 0;
  let failedTests = 0;

  // Test 1: Missing original_headline
  console.log('Test 1: Missing original_headline');
  try {
    await generateVariants('');
    console.log('  ❌ FAIL - Should have thrown error for empty headline\n');
    failedTests++;
  } catch (error: any) {
    if (error.message.includes('original_headline is required')) {
      console.log('  ✅ PASS - Correctly rejected empty headline');
      console.log(`  Error: ${error.message}\n`);
      passedTests++;
    } else {
      console.log('  ❌ FAIL - Wrong error message');
      console.log(`  Error: ${error.message}\n`);
      failedTests++;
    }
  }

  // Test 2: Whitespace-only input
  console.log('Test 2: Whitespace-only headline');
  try {
    await generateVariants('   ');
    console.log('  ❌ FAIL - Should have rejected whitespace-only input\n');
    failedTests++;
  } catch (error: any) {
    if (error.message.includes('original_headline is required')) {
      console.log('  ✅ PASS - Correctly rejected whitespace-only input');
      console.log(`  Error: ${error.message}\n`);
      passedTests++;
    } else {
      console.log('  ❌ FAIL - Wrong error message');
      console.log(`  Error: ${error.message}\n`);
      failedTests++;
    }
  }

  // Test 3: Very long input (should handle gracefully)
  console.log('Test 3: Very long input (200 characters)');
  const longHeadline = 'A'.repeat(200);
  try {
    const result = await generateVariants(longHeadline);
    if (result.variants.length === 5 && result.variants.every((v) => v.length <= 30)) {
      console.log('  ✅ PASS - Handled long input gracefully');
      console.log(`  Variants: ${result.variants.length}`);
      console.log(`  Max length: ${Math.max(...result.variants.map((v) => v.length))} chars\n`);
      passedTests++;
    } else {
      console.log('  ❌ FAIL - Variants validation failed');
      console.log(`  Variants: ${result.variants.length}`);
      console.log(`  Variants: ${result.variants.join(', ')}\n`);
      failedTests++;
    }
  } catch (error: any) {
    console.log('  ❌ FAIL - Should handle long input gracefully');
    console.log(`  Error: ${error.message}\n`);
    failedTests++;
  }

  // Test 4: Special characters and emoji
  console.log('Test 4: Special characters and emoji');
  try {
    const result = await generateVariants('🎉 Special Sale! @ 50% 💰');
    if (
      result.variants.length === 5 &&
      result.variants.every((v) => v.length <= 30) &&
      result.latency_ms > 0
    ) {
      console.log('  ✅ PASS - Handled special chars and emoji');
      console.log(`  Sample variant: "${result.variants[0]}"`);
      console.log(`  Latency: ${result.latency_ms}ms\n`);
      passedTests++;
    } else {
      console.log('  ❌ FAIL - Invalid result');
      failedTests++;
    }
  } catch (error: any) {
    console.log('  ❌ FAIL - Should handle special characters');
    console.log(`  Error: ${error.message}\n`);
    failedTests++;
  }

  // Test 5: Unicode characters
  console.log('Test 5: Unicode characters (Chinese)');
  try {
    const result = await generateVariants('立即购买');
    if (
      result.variants.length === 5 &&
      result.variants.every((v) => v.length <= 30) &&
      result.latency_ms > 0
    ) {
      console.log('  ✅ PASS - Handled Unicode characters');
      console.log(`  Sample variant: "${result.variants[0]}"`);
      console.log(`  Latency: ${result.latency_ms}ms\n`);
      passedTests++;
    } else {
      console.log('  ❌ FAIL - Invalid result');
      failedTests++;
    }
  } catch (error: any) {
    console.log('  ❌ FAIL - Should handle Unicode characters');
    console.log(`  Error: ${error.message}\n`);
    failedTests++;
  }

  // Test 6: Very short headline (1 character)
  console.log('Test 6: Very short headline (1 character)');
  try {
    const result = await generateVariants('$');
    if (result.variants.length === 5 && result.latency_ms > 0) {
      console.log('  ✅ PASS - Handled 1-char headline');
      console.log(`  Variants: ${result.variants.join(', ')}`);
      console.log(`  Latency: ${result.latency_ms}ms\n`);
      passedTests++;
    } else {
      console.log('  ❌ FAIL - Invalid result');
      failedTests++;
    }
  } catch (error: any) {
    console.log('  ❌ FAIL - Should handle 1-char headline');
    console.log(`  Error: ${error.message}\n`);
    failedTests++;
  }

  // Test 7: HTML/script tags (security test)
  console.log('Test 7: HTML/script tags (security)');
  try {
    const result = await generateVariants('<script>alert("xss")</script>');
    if (result.variants.length === 5 && result.latency_ms > 0) {
      console.log('  ✅ PASS - Handled HTML tags safely');
      console.log(`  Sample variant: "${result.variants[0]}"`);
      console.log(`  Latency: ${result.latency_ms}ms\n`);
      passedTests++;
    } else {
      console.log('  ❌ FAIL - Invalid result');
      failedTests++;
    }
  } catch (error: any) {
    console.log('  ❌ FAIL - Should handle HTML tags safely');
    console.log(`  Error: ${error.message}\n`);
    failedTests++;
  }

  // Test 8: All variants are unique (no duplicates)
  console.log('Test 8: Uniqueness check (no duplicates)');
  try {
    const result = await generateVariants('Buy Now');
    const uniqueVariants = new Set(result.variants.map((v) => v.toLowerCase()));
    if (uniqueVariants.size === result.variants.length) {
      console.log('  ✅ PASS - All variants are unique');
      console.log(`  Variants: ${result.variants.join(', ')}`);
      passedTests++;
    } else {
      console.log('  ❌ FAIL - Duplicates found');
      console.log(`  Variants: ${result.variants.join(', ')}`);
      failedTests++;
    }
  } catch (error: any) {
    console.log('  ❌ FAIL - Should generate unique variants');
    console.log(`  Error: ${error.message}\n`);
    failedTests++;
  }

  // Test 9: Invalid variants_count parameter
  console.log('Test 9: Invalid variants_count parameter');
  try {
    await generateVariants('Buy Now', 3);
    console.log('  ❌ FAIL - Should have rejected variants_count !== 5\n');
    failedTests++;
  } catch (error: any) {
    if (error.message.includes('variants_count must be 5')) {
      console.log('  ✅ PASS - Correctly rejected invalid variants_count');
      console.log(`  Error: ${error.message}\n`);
      passedTests++;
    } else {
      console.log('  ❌ FAIL - Wrong error message');
      console.log(`  Error: ${error.message}\n`);
      failedTests++;
    }
  }

  // Test 10: Response contains exactly 5 variants
  console.log('Test 10: Exactly 5 variants returned');
  try {
    const result = await generateVariants('Limited Time Sale');
    if (result.variants.length === 5) {
      console.log('  ✅ PASS - Exactly 5 variants returned');
      console.log(`  Count: ${result.variants.length}`);
      passedTests++;
    } else {
      console.log('  ❌ FAIL - Wrong number of variants');
      console.log(`  Expected: 5, Got: ${result.variants.length}`);
      failedTests++;
    }
  } catch (error: any) {
    console.log('  ❌ FAIL - Should return exactly 5 variants');
    console.log(`  Error: ${error.message}\n`);
    failedTests++;
  }

  // Summary
  console.log('==================================================');
  console.log('📊 ERROR HANDLING TEST SUMMARY');
  console.log('==================================================');
  console.log(`Total Tests: ${passedTests + failedTests}`);
  console.log(`Passed: ${passedTests} ✅`);
  console.log(`Failed: ${failedTests} ❌`);
  console.log(
    `Success Rate: ${((passedTests / (passedTests + failedTests)) * 100).toFixed(1)}%\n`
  );

  if (failedTests === 0) {
    console.log('✅ All error handling tests passed!');
    process.exit(0);
  } else {
    console.log('⚠️  Some error handling tests failed.');
    process.exit(1);
  }
}

// Run the tests
runErrorTests().catch((error) => {
  console.error('Fatal error running tests:', error);
  process.exit(1);
});

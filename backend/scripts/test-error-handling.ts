/**
 * Test Script for Error Handling and Edge Cases
 *
 * This script validates error handling for the generateSuggestion function
 * including missing fields, invalid inputs, and API error scenarios.
 *
 * Run with: npx tsx backend/scripts/test-error-handling.ts
 */

import { generateSuggestion } from '../src/services/openai.service';

/**
 * Test error scenarios
 */
async function runErrorTests() {
  console.log('🧪 ERROR HANDLING & EDGE CASE VALIDATION');
  console.log('==========================================\n');

  let passedTests = 0;
  let failedTests = 0;

  // Test 1: Missing original_headline
  console.log('Test 1: Missing original_headline');
  try {
    await generateSuggestion('', 'CTA');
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

  // Test 2: Missing category
  console.log('Test 2: Missing category');
  try {
    await generateSuggestion('Buy Now', '');
    console.log('  ❌ FAIL - Should have thrown error for empty category\n');
    failedTests++;
  } catch (error: any) {
    if (error.message.includes('category is required')) {
      console.log('  ✅ PASS - Correctly rejected empty category');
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
    const result = await generateSuggestion(longHeadline, 'CTA');
    if (result.suggestion && result.suggestion.length <= 30) {
      console.log('  ✅ PASS - Handled long input gracefully');
      console.log(`  Suggestion: "${result.suggestion}"`);
      console.log(`  Length: ${result.suggestion.length} chars\n`);
      passedTests++;
    } else {
      console.log('  ❌ FAIL - Suggestion exceeded 30 chars');
      console.log(`  Suggestion: "${result.suggestion}"`);
      console.log(`  Length: ${result.suggestion.length} chars\n`);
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
    const result = await generateSuggestion(
      '🎉 Special Sale! @ 50% 💰',
      'Offer'
    );
    if (result.suggestion && result.latency_ms > 0) {
      console.log('  ✅ PASS - Handled special chars and emoji');
      console.log(`  Suggestion: "${result.suggestion}"`);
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

  // Test 5: Whitespace-only input
  console.log('Test 5: Whitespace-only headline');
  try {
    await generateSuggestion('   ', 'CTA');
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

  // Test 6: Unicode characters
  console.log('Test 6: Unicode characters (Chinese)');
  try {
    const result = await generateSuggestion('立即购买', 'CTA');
    if (result.suggestion && result.latency_ms > 0) {
      console.log('  ✅ PASS - Handled Unicode characters');
      console.log(`  Suggestion: "${result.suggestion}"`);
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

  // Test 7: Very short headline (1 character)
  console.log('Test 7: Very short headline (1 character)');
  try {
    const result = await generateSuggestion('$', 'Offer');
    if (result.suggestion && result.latency_ms > 0) {
      console.log('  ✅ PASS - Handled 1-char headline');
      console.log(`  Suggestion: "${result.suggestion}"`);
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

  // Test 8: HTML/script tags (security test)
  console.log('Test 8: HTML/script tags (security)');
  try {
    const result = await generateSuggestion(
      '<script>alert("xss")</script>',
      'CTA'
    );
    if (result.suggestion && result.latency_ms > 0) {
      console.log('  ✅ PASS - Handled HTML tags safely');
      console.log(`  Suggestion: "${result.suggestion}"`);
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

  // Test 9: Optional context parameter
  console.log('Test 9: Optional context parameter');
  try {
    const result = await generateSuggestion(
      'Buy Now',
      'CTA',
      'e-commerce store selling electronics'
    );
    if (result.suggestion && result.latency_ms > 0) {
      console.log('  ✅ PASS - Handled optional context');
      console.log(`  Suggestion: "${result.suggestion}"`);
      console.log(`  Latency: ${result.latency_ms}ms\n`);
      passedTests++;
    } else {
      console.log('  ❌ FAIL - Invalid result');
      failedTests++;
    }
  } catch (error: any) {
    console.log('  ❌ FAIL - Should handle context parameter');
    console.log(`  Error: ${error.message}\n`);
    failedTests++;
  }

  // Summary
  console.log('==========================================');
  console.log('📊 ERROR HANDLING TEST SUMMARY');
  console.log('==========================================');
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

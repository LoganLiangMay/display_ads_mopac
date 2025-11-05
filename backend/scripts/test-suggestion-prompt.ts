/**
 * Test Script for Suggestion Prompt Quality Validation
 *
 * This script tests the generateSuggestion function with diverse sample headlines
 * to validate prompt quality, output format, and response latency.
 *
 * Run with: npx tsx backend/scripts/test-suggestion-prompt.ts
 */

import { generateSuggestion } from '../src/services/openai.service';

// Test case type definition
interface TestCase {
  original: string;
  category: string;
  context?: string;
  description: string;
}

// Define 10+ test cases covering all categories and edge cases
const testCases: TestCase[] = [
  // CTA Category (3 cases)
  {
    original: 'Buy Now',
    category: 'CTA',
    description: 'CTA - Very short (< 10 chars)',
  },
  {
    original: 'Shop Today',
    category: 'CTA',
    description: 'CTA - Short (10-15 chars)',
  },
  {
    original: 'Get Started',
    category: 'CTA',
    description: 'CTA - Medium (10-15 chars)',
  },

  // Offer Category (3 cases)
  {
    original: 'Free Shipping',
    category: 'Offer',
    description: 'Offer - Standard shipping offer',
  },
  {
    original: 'Save 20%',
    category: 'Offer',
    description: 'Offer - Percentage discount',
  },
  {
    original: '50% Off',
    category: 'Offer',
    description: 'Offer - Large discount',
  },

  // Urgency Category (3 cases)
  {
    original: 'Limited Time Offer',
    category: 'Urgency',
    description: 'Urgency - Medium (15-25 chars)',
  },
  {
    original: 'Ends Tonight',
    category: 'Urgency',
    description: 'Urgency - Short deadline',
  },
  {
    original: 'Hurry',
    category: 'Urgency',
    description: 'Urgency - Very short (< 10 chars)',
  },

  // Social Proof Category (2 cases)
  {
    original: 'Join 10K+ Customers',
    category: 'Social Proof',
    description: 'Social Proof - Customer count',
  },
  {
    original: '#1 Rated',
    category: 'Social Proof',
    description: 'Social Proof - Ranking',
  },

  // Value Category (2 cases)
  {
    original: 'Best Price Guarantee',
    category: 'Value',
    description: 'Value - Price promise',
  },
  {
    original: 'Premium Quality',
    category: 'Value',
    description: 'Value - Quality emphasis',
  },

  // Edge Cases (3 cases)
  {
    original: 'Buy',
    category: 'CTA',
    description: 'Edge Case - Very short (< 5 chars)',
  },
  {
    original: 'Save Big on Your Next Purchase',
    category: 'Offer',
    description: 'Edge Case - Long (25-30 chars)',
  },
  {
    original: '50% Off!',
    category: 'Offer',
    description: 'Edge Case - Special characters (exclamation)',
  },
  {
    original: 'Shop Now & Save',
    category: 'CTA',
    description: 'Edge Case - Special characters (ampersand)',
  },
];

// Quality assessment criteria
interface QualityCheck {
  passedMaxLength: boolean;
  passedFormat: boolean;
  passedLatency: boolean;
  passedDistinct: boolean;
  notes: string;
}

/**
 * Assess the quality of a generated suggestion
 */
function assessQuality(
  original: string,
  suggestion: string,
  latency_ms: number
): QualityCheck {
  const notes: string[] = [];

  // Check max length (30 chars)
  const passedMaxLength = suggestion.length <= 30;
  if (!passedMaxLength) {
    notes.push(`Length ${suggestion.length} exceeds 30 char limit`);
  }

  // Check format (single line, no extra text)
  const hasNewlines = suggestion.includes('\n');
  const hasQuotes = /^["']|["']$/.test(suggestion);
  const passedFormat = !hasNewlines && !hasQuotes;
  if (hasNewlines) {
    notes.push('Contains newlines');
  }
  if (hasQuotes) {
    notes.push('Contains quotation marks');
  }

  // Check latency (< 5s)
  const passedLatency = latency_ms < 5000;
  if (!passedLatency) {
    notes.push(`Latency ${latency_ms}ms exceeds 5s target`);
  }

  // Check distinctness (not identical to original)
  const passedDistinct = suggestion.toLowerCase() !== original.toLowerCase();
  if (!passedDistinct) {
    notes.push('Identical to original');
  }

  return {
    passedMaxLength,
    passedFormat,
    passedLatency,
    passedDistinct,
    notes: notes.length > 0 ? notes.join('; ') : 'All checks passed',
  };
}

/**
 * Run all test cases and display results
 */
async function runTests() {
  console.log('🧪 SUGGESTION PROMPT QUALITY VALIDATION');
  console.log('========================================\n');

  let passedTests = 0;
  let failedTests = 0;
  const results: Array<{
    testCase: TestCase;
    suggestion: string;
    latency_ms: number;
    quality: QualityCheck;
    passed: boolean;
  }> = [];

  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    console.log(`Test ${i + 1}/${testCases.length}: ${testCase.description}`);
    console.log(`  Original: "${testCase.original}"`);
    console.log(`  Category: ${testCase.category}`);

    try {
      const { suggestion, latency_ms } = await generateSuggestion(
        testCase.original,
        testCase.category,
        testCase.context
      );

      console.log(`  Suggestion: "${suggestion}"`);
      console.log(`  Latency: ${latency_ms}ms`);

      const quality = assessQuality(testCase.original, suggestion, latency_ms);
      const passed =
        quality.passedMaxLength &&
        quality.passedFormat &&
        quality.passedLatency &&
        quality.passedDistinct;

      if (passed) {
        console.log(`  ✅ PASS - ${quality.notes}`);
        passedTests++;
      } else {
        console.log(`  ❌ FAIL - ${quality.notes}`);
        failedTests++;
      }

      results.push({
        testCase,
        suggestion,
        latency_ms,
        quality,
        passed,
      });
    } catch (error: any) {
      console.log(`  ❌ ERROR: ${error.message}`);
      failedTests++;

      results.push({
        testCase,
        suggestion: '',
        latency_ms: 0,
        quality: {
          passedMaxLength: false,
          passedFormat: false,
          passedLatency: false,
          passedDistinct: false,
          notes: `API Error: ${error.message}`,
        },
        passed: false,
      });
    }

    console.log('');
  }

  // Summary
  console.log('========================================');
  console.log('📊 TEST SUMMARY');
  console.log('========================================');
  console.log(`Total Tests: ${testCases.length}`);
  console.log(`Passed: ${passedTests} ✅`);
  console.log(`Failed: ${failedTests} ❌`);
  console.log(
    `Success Rate: ${((passedTests / testCases.length) * 100).toFixed(1)}%\n`
  );

  // Calculate average latency for successful tests
  const successfulResults = results.filter((r) => r.passed);
  if (successfulResults.length > 0) {
    const avgLatency =
      successfulResults.reduce((sum, r) => sum + r.latency_ms, 0) /
      successfulResults.length;
    console.log(`Average Latency: ${avgLatency.toFixed(0)}ms`);
  }

  // Acceptance criteria check
  console.log('\n========================================');
  console.log('🎯 ACCEPTANCE CRITERIA CHECK');
  console.log('========================================');

  const demoQualityThreshold = 8;
  const meetsQualityTarget = passedTests >= demoQualityThreshold;
  console.log(
    `Demo Quality (8+ pass): ${meetsQualityTarget ? '✅ PASS' : '❌ FAIL'}`
  );
  console.log(
    `  ${passedTests}/${testCases.length} tests passed (${demoQualityThreshold}+ required)\n`
  );

  // Exit with appropriate code
  if (!meetsQualityTarget) {
    console.log('⚠️  Quality threshold not met. Consider iterating on prompt.');
    process.exit(1);
  } else {
    console.log('✅ All acceptance criteria met. Ready for manual review.');
    process.exit(0);
  }
}

// Run the tests
runTests().catch((error) => {
  console.error('Fatal error running tests:', error);
  process.exit(1);
});

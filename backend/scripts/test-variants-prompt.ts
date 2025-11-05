/**
 * Test Script for Variants Prompt Quality Validation
 *
 * This script tests the generateVariants function with diverse sample headlines
 * to validate prompt quality, output diversity, and response latency.
 *
 * Run with: npx tsx backend/scripts/test-variants-prompt.ts
 */

import { generateVariants } from '../src/services/openai.service';

// Test case type definition
interface TestCase {
  original: string;
  description: string;
}

// Define 10+ test cases covering all categories
const testCases: TestCase[] = [
  // Generic Headlines
  {
    original: 'Sale Now On',
    description: 'Generic - Basic sale message',
  },
  {
    original: 'Limited Time Offer',
    description: 'Generic - Limited time urgency',
  },
  {
    original: 'Special Discount',
    description: 'Generic - Discount offer',
  },

  // Specific Offers
  {
    original: '50% Off All Shoes',
    description: 'Specific Offer - Product discount',
  },
  {
    original: 'Buy One Get One Free',
    description: 'Specific Offer - BOGO',
  },
  {
    original: 'Free Shipping Today',
    description: 'Specific Offer - Shipping promo',
  },

  // Branded Headlines
  {
    original: 'Nike - Just Do It',
    description: 'Branded - Nike slogan',
  },
  {
    original: 'Apple - Think Different',
    description: 'Branded - Apple slogan',
  },

  // CTA Headlines
  {
    original: 'Shop Now',
    description: 'CTA - Simple call to action',
  },
  {
    original: 'Get Started Today',
    description: 'CTA - Action-oriented',
  },

  // Value Headlines
  {
    original: 'Best Price Guarantee',
    description: 'Value - Price promise',
  },
  {
    original: 'Premium Quality',
    description: 'Value - Quality emphasis',
  },
];

// Quality assessment criteria
interface QualityCheck {
  passedCount: boolean;
  passedUnique: boolean;
  passedMaxLength: boolean;
  passedLatency: boolean;
  passedVariety: boolean;
  varietyScore: number;
  notes: string;
}

/**
 * Assess variety in variants by checking for different keywords/approaches
 */
function assessVariety(variants: string[]): { score: number; notes: string } {
  const keywords = {
    urgency: ['now', 'today', 'hurry', 'fast', 'quick', 'limited', 'ends', 'soon', 'act'],
    value: ['save', 'off', 'free', 'deal', 'best', 'low', 'discount', 'sale'],
    social: ['join', 'trusted', 'rated', '#1', 'popular', 'loved', 'customers'],
    curiosity: ['discover', 'see', 'find', 'unlock', 'reveal', 'inside'],
    benefit: ['get', 'enjoy', 'experience', 'quality', 'premium', 'guaranteed'],
  };

  const categories = Object.keys(keywords);
  const found = new Set<string>();

  // Check which categories are represented
  variants.forEach((variant) => {
    const lower = variant.toLowerCase();
    categories.forEach((category) => {
      const categoryKeywords = keywords[category as keyof typeof keywords];
      if (categoryKeywords.some((kw) => lower.includes(kw))) {
        found.add(category);
      }
    });
  });

  const score = found.size;
  const notes =
    score >= 3
      ? `Good variety (${found.size}/5 angles: ${Array.from(found).join(', ')})`
      : `Limited variety (${found.size}/5 angles: ${Array.from(found).join(', ')})`;

  return { score, notes };
}

/**
 * Assess the quality of generated variants
 */
function assessQuality(
  original: string,
  variants: string[],
  latency_ms: number
): QualityCheck {
  const notes: string[] = [];

  // Check count (exactly 5)
  const passedCount = variants.length === 5;
  if (!passedCount) {
    notes.push(`Expected 5 variants, got ${variants.length}`);
  }

  // Check uniqueness (no duplicates)
  const uniqueVariants = new Set(variants.map((v) => v.toLowerCase()));
  const passedUnique = uniqueVariants.size === variants.length;
  if (!passedUnique) {
    notes.push(`Duplicates found (${variants.length - uniqueVariants.size} duplicate(s))`);
  }

  // Check max length (30 chars)
  const tooLong = variants.filter((v) => v.length > 30);
  const passedMaxLength = tooLong.length === 0;
  if (!passedMaxLength) {
    notes.push(`${tooLong.length} variant(s) exceed 30 chars: ${tooLong.join(', ')}`);
  }

  // Check latency (< 5s)
  const passedLatency = latency_ms < 5000;
  if (!passedLatency) {
    notes.push(`Latency ${latency_ms}ms exceeds 5s target`);
  }

  // Check variety
  const { score: varietyScore, notes: varietyNotes } = assessVariety(variants);
  const passedVariety = varietyScore >= 3;
  notes.push(varietyNotes);

  return {
    passedCount,
    passedUnique,
    passedMaxLength,
    passedLatency,
    passedVariety,
    varietyScore,
    notes: notes.join('; '),
  };
}

/**
 * Run all test cases and display results
 */
async function runTests() {
  console.log('🧪 VARIANTS PROMPT QUALITY VALIDATION');
  console.log('=====================================\n');

  let passedTests = 0;
  let failedTests = 0;
  const results: Array<{
    testCase: TestCase;
    variants: string[];
    latency_ms: number;
    quality: QualityCheck;
    passed: boolean;
  }> = [];

  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    console.log(`Test ${i + 1}/${testCases.length}: ${testCase.description}`);
    console.log(`  Original: "${testCase.original}"`);

    try {
      const { variants, latency_ms } = await generateVariants(testCase.original);

      console.log(`  Variants:`);
      variants.forEach((v, idx) => {
        console.log(`    ${idx + 1}. "${v}" (${v.length} chars)`);
      });
      console.log(`  Latency: ${latency_ms}ms`);

      const quality = assessQuality(testCase.original, variants, latency_ms);
      const passed =
        quality.passedCount &&
        quality.passedUnique &&
        quality.passedMaxLength &&
        quality.passedLatency &&
        quality.passedVariety;

      if (passed) {
        console.log(`  ✅ PASS - ${quality.notes}`);
        passedTests++;
      } else {
        console.log(`  ❌ FAIL - ${quality.notes}`);
        failedTests++;
      }

      results.push({
        testCase,
        variants,
        latency_ms,
        quality,
        passed,
      });
    } catch (error: any) {
      console.log(`  ❌ ERROR: ${error.message}`);
      failedTests++;

      results.push({
        testCase,
        variants: [],
        latency_ms: 0,
        quality: {
          passedCount: false,
          passedUnique: false,
          passedMaxLength: false,
          passedLatency: false,
          passedVariety: false,
          varietyScore: 0,
          notes: `API Error: ${error.message}`,
        },
        passed: false,
      });
    }

    console.log('');
  }

  // Summary
  console.log('=====================================');
  console.log('📊 TEST SUMMARY');
  console.log('=====================================');
  console.log(`Total Tests: ${testCases.length}`);
  console.log(`Passed: ${passedTests} ✅`);
  console.log(`Failed: ${failedTests} ❌`);
  console.log(
    `Success Rate: ${((passedTests / testCases.length) * 100).toFixed(1)}%\n`
  );

  // Calculate average latency and variety score for successful tests
  const successfulResults = results.filter((r) => r.passed);
  if (successfulResults.length > 0) {
    const avgLatency =
      successfulResults.reduce((sum, r) => sum + r.latency_ms, 0) /
      successfulResults.length;
    console.log(`Average Latency: ${avgLatency.toFixed(0)}ms`);

    const avgVariety =
      successfulResults.reduce((sum, r) => sum + r.quality.varietyScore, 0) /
      successfulResults.length;
    console.log(`Average Variety Score: ${avgVariety.toFixed(1)}/5`);
  }

  // Acceptance criteria check
  console.log('\n=====================================');
  console.log('🎯 ACCEPTANCE CRITERIA CHECK');
  console.log('=====================================');

  const demoQualityThreshold = 8;
  const meetsQualityTarget = passedTests >= demoQualityThreshold;
  console.log(
    `Demo Quality (8+ pass): ${meetsQualityTarget ? '✅ PASS' : '❌ FAIL'}`
  );
  console.log(
    `  ${passedTests}/${testCases.length} tests passed (${demoQualityThreshold}+ required)\n`
  );

  // Check variety across all successful tests
  if (successfulResults.length > 0) {
    const allVarietyPassed = successfulResults.every((r) => r.quality.passedVariety);
    console.log(`Variety Check: ${allVarietyPassed ? '✅ PASS' : '⚠️  NEEDS REVIEW'}`);
    console.log(`  All tests show diverse angles (3+ categories)\n`);
  }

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

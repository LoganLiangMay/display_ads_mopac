/**
 * Test Script: Brainstorm Prompt Quality Validation
 *
 * Tests the conversational brainstorming function across multiple
 * multi-turn conversation flows to validate quality, streaming performance,
 * and context maintenance.
 */

import { generateBrainstormStream, Message } from '../src/services/openai.service';
import { extractSuggestions } from '../src/utils/extractSuggestions';

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  red: '\x1b[31m',
};

/**
 * Print a section header
 */
function printHeader(title: string) {
  console.log(`\n${colors.bright}${colors.blue}${'='.repeat(80)}${colors.reset}`);
  console.log(`${colors.bright}${colors.blue}${title}${colors.reset}`);
  console.log(`${colors.bright}${colors.blue}${'='.repeat(80)}${colors.reset}\n`);
}

/**
 * Print a subsection header
 */
function printSubheader(title: string) {
  console.log(`\n${colors.cyan}${title}${colors.reset}`);
  console.log(`${colors.cyan}${'-'.repeat(60)}${colors.reset}`);
}

/**
 * Simulate a single conversation turn with streaming
 */
async function conversationTurn(
  conversationHistory: Message[],
  userMessage: string,
  turnNumber: number
): Promise<{ response: string; suggestions: string[]; timeToFirstToken: number; totalTime: number }> {
  printSubheader(`Turn ${turnNumber}: User`);
  console.log(`${colors.yellow}${userMessage}${colors.reset}\n`);

  printSubheader(`Turn ${turnNumber}: AI (Streaming)`);

  const startTime = Date.now();
  let firstTokenTime: number | null = null;
  let fullResponse = '';

  try {
    for await (const chunk of generateBrainstormStream(conversationHistory, userMessage)) {
      if (!firstTokenTime) {
        firstTokenTime = Date.now();
      }
      process.stdout.write(chunk);
      fullResponse += chunk;
    }

    console.log('\n'); // New line after streaming completes

    const totalTime = Date.now() - startTime;
    const timeToFirstToken = firstTokenTime ? firstTokenTime - startTime : 0;

    // Extract suggestions from response
    const suggestions = extractSuggestions(fullResponse);

    // Display performance metrics
    console.log(`${colors.green}⏱️  Time to first token: ${timeToFirstToken}ms${colors.reset}`);
    console.log(`${colors.green}⏱️  Total response time: ${totalTime}ms${colors.reset}`);
    console.log(`${colors.green}✓ Suggestions extracted: ${suggestions.length}${colors.reset}`);

    if (suggestions.length > 0) {
      console.log(`${colors.green}  → ${suggestions.join(', ')}${colors.reset}`);
    }

    return { response: fullResponse, suggestions, timeToFirstToken, totalTime };
  } catch (error: any) {
    console.error(`\n${colors.red}❌ Error: ${error.message}${colors.reset}`);
    throw error;
  }
}

/**
 * Validate conversation quality
 */
function validateConversation(
  testName: string,
  turns: Array<{
    userMessage: string;
    response: string;
    suggestions: string[];
    timeToFirstToken: number;
    totalTime: number;
  }>
): boolean {
  printSubheader(`Validation: ${testName}`);

  let allPassed = true;

  // Check each turn
  turns.forEach((turn, index) => {
    console.log(`\nTurn ${index + 1} Validation:`);

    // Check: 3-5 suggestions
    if (turn.suggestions.length >= 3 && turn.suggestions.length <= 5) {
      console.log(`${colors.green}  ✓ Suggestions count: ${turn.suggestions.length} (3-5)${colors.reset}`);
    } else {
      console.log(`${colors.red}  ✗ Suggestions count: ${turn.suggestions.length} (expected 3-5)${colors.reset}`);
      allPassed = false;
    }

    // Check: All suggestions under 30 chars
    const tooLong = turn.suggestions.filter((s) => s.length > 30);
    if (tooLong.length === 0) {
      console.log(`${colors.green}  ✓ All suggestions under 30 characters${colors.reset}`);
    } else {
      console.log(`${colors.red}  ✗ ${tooLong.length} suggestion(s) over 30 characters: ${tooLong.join(', ')}${colors.reset}`);
      allPassed = false;
    }

    // Check: Time to first token < 2s
    if (turn.timeToFirstToken < 2000) {
      console.log(`${colors.green}  ✓ Time to first token: ${turn.timeToFirstToken}ms (< 2s)${colors.reset}`);
    } else {
      console.log(`${colors.yellow}  ⚠ Time to first token: ${turn.timeToFirstToken}ms (> 2s)${colors.reset}`);
    }

    // Check: Total response time < 5s
    if (turn.totalTime < 5000) {
      console.log(`${colors.green}  ✓ Total response time: ${turn.totalTime}ms (< 5s)${colors.reset}`);
    } else {
      console.log(`${colors.yellow}  ⚠ Total response time: ${turn.totalTime}ms (> 5s)${colors.reset}`);
    }
  });

  return allPassed;
}

/**
 * Test Case 1: Basic Refinement
 */
async function testCase1() {
  printHeader('TEST CASE 1: Basic Refinement');

  const conversationHistory: Message[] = [];
  const turns: any[] = [];

  // Turn 1
  let turn = await conversationTurn(conversationHistory, 'I need a headline for a 50% off sale', 1);
  conversationHistory.push({ role: 'user', content: 'I need a headline for a 50% off sale' });
  conversationHistory.push({ role: 'assistant', content: turn.response });
  turns.push({ userMessage: 'I need a headline for a 50% off sale', ...turn });

  // Turn 2
  turn = await conversationTurn(conversationHistory, 'Make them shorter', 2);
  conversationHistory.push({ role: 'user', content: 'Make them shorter' });
  conversationHistory.push({ role: 'assistant', content: turn.response });
  turns.push({ userMessage: 'Make them shorter', ...turn });

  // Turn 3
  turn = await conversationTurn(conversationHistory, 'Add more urgency', 3);
  conversationHistory.push({ role: 'user', content: 'Add more urgency' });
  conversationHistory.push({ role: 'assistant', content: turn.response });
  turns.push({ userMessage: 'Add more urgency', ...turn });

  return validateConversation('Test Case 1', turns);
}

/**
 * Test Case 2: Style Refinement
 */
async function testCase2() {
  printHeader('TEST CASE 2: Style Refinement');

  const conversationHistory: Message[] = [];
  const turns: any[] = [];

  // Turn 1
  let turn = await conversationTurn(conversationHistory, 'Headline for a summer sale', 1);
  conversationHistory.push({ role: 'user', content: 'Headline for a summer sale' });
  conversationHistory.push({ role: 'assistant', content: turn.response });
  turns.push({ userMessage: 'Headline for a summer sale', ...turn });

  // Turn 2
  turn = await conversationTurn(conversationHistory, 'More casual tone', 2);
  conversationHistory.push({ role: 'user', content: 'More casual tone' });
  conversationHistory.push({ role: 'assistant', content: turn.response });
  turns.push({ userMessage: 'More casual tone', ...turn });

  // Turn 3
  turn = await conversationTurn(conversationHistory, 'Add a benefit', 3);
  conversationHistory.push({ role: 'user', content: 'Add a benefit' });
  conversationHistory.push({ role: 'assistant', content: turn.response });
  turns.push({ userMessage: 'Add a benefit', ...turn });

  // Turn 4
  turn = await conversationTurn(conversationHistory, 'Shorten it', 4);
  conversationHistory.push({ role: 'user', content: 'Shorten it' });
  conversationHistory.push({ role: 'assistant', content: turn.response });
  turns.push({ userMessage: 'Shorten it', ...turn });

  return validateConversation('Test Case 2', turns);
}

/**
 * Test Case 3: With Context
 */
async function testCase3() {
  printHeader('TEST CASE 3: With Context');

  const conversationHistory: Message[] = [];
  const turns: any[] = [];

  // Turn 1
  let turn = await conversationTurn(
    conversationHistory,
    'Headline for Black Friday electronics sale, target tech enthusiasts',
    1
  );
  conversationHistory.push({
    role: 'user',
    content: 'Headline for Black Friday electronics sale, target tech enthusiasts',
  });
  conversationHistory.push({ role: 'assistant', content: turn.response });
  turns.push({
    userMessage: 'Headline for Black Friday electronics sale, target tech enthusiasts',
    ...turn,
  });

  // Turn 2
  turn = await conversationTurn(conversationHistory, 'Make it more exclusive sounding', 2);
  conversationHistory.push({ role: 'user', content: 'Make it more exclusive sounding' });
  conversationHistory.push({ role: 'assistant', content: turn.response });
  turns.push({ userMessage: 'Make it more exclusive sounding', ...turn });

  return validateConversation('Test Case 3', turns);
}

/**
 * Test Case 4: Vague Request
 */
async function testCase4() {
  printHeader('TEST CASE 4: Vague Request (Clarifying Questions)');

  const conversationHistory: Message[] = [];
  const turns: any[] = [];

  // Turn 1
  let turn = await conversationTurn(conversationHistory, 'I need a good headline', 1);
  conversationHistory.push({ role: 'user', content: 'I need a good headline' });
  conversationHistory.push({ role: 'assistant', content: turn.response });
  turns.push({ userMessage: 'I need a good headline', ...turn });

  // Turn 2 (provide details)
  turn = await conversationTurn(conversationHistory, "It's for a limited time furniture sale", 2);
  conversationHistory.push({ role: 'user', content: "It's for a limited time furniture sale" });
  conversationHistory.push({ role: 'assistant', content: turn.response });
  turns.push({ userMessage: "It's for a limited time furniture sale", ...turn });

  return validateConversation('Test Case 4', turns);
}

/**
 * Test Case 5: Complex Constraints
 */
async function testCase5() {
  printHeader('TEST CASE 5: Complex Constraints');

  const conversationHistory: Message[] = [];
  const turns: any[] = [];

  // Turn 1
  const turn = await conversationTurn(
    conversationHistory,
    'Headline for luxury brand, emphasize exclusivity, under 25 chars, no discount mention',
    1
  );
  conversationHistory.push({
    role: 'user',
    content: 'Headline for luxury brand, emphasize exclusivity, under 25 chars, no discount mention',
  });
  conversationHistory.push({ role: 'assistant', content: turn.response });
  turns.push({
    userMessage: 'Headline for luxury brand, emphasize exclusivity, under 25 chars, no discount mention',
    ...turn,
  });

  return validateConversation('Test Case 5', turns);
}

/**
 * Main test runner
 */
async function main() {
  console.log(`${colors.bright}${colors.green}
╔═══════════════════════════════════════════════════════════════════════════════╗
║                   BRAINSTORM PROMPT QUALITY VALIDATION                        ║
║                                                                               ║
║  Testing multi-turn conversational flows with streaming, performance,        ║
║  and context maintenance validation.                                          ║
╚═══════════════════════════════════════════════════════════════════════════════╝
${colors.reset}`);

  const results: Record<string, boolean> = {};

  try {
    results['Test Case 1'] = await testCase1();
    results['Test Case 2'] = await testCase2();
    results['Test Case 3'] = await testCase3();
    results['Test Case 4'] = await testCase4();
    results['Test Case 5'] = await testCase5();

    // Summary
    printHeader('TEST SUMMARY');

    let passedCount = 0;
    let totalCount = 0;

    for (const [testName, passed] of Object.entries(results)) {
      totalCount++;
      if (passed) {
        passedCount++;
        console.log(`${colors.green}✓ ${testName}: PASSED${colors.reset}`);
      } else {
        console.log(`${colors.red}✗ ${testName}: FAILED${colors.reset}`);
      }
    }

    console.log(`\n${colors.bright}Total: ${passedCount}/${totalCount} tests passed${colors.reset}\n`);

    // Overall assessment
    if (passedCount === totalCount) {
      console.log(`${colors.green}${colors.bright}🎉 ALL TESTS PASSED! Quality acceptable for demo.${colors.reset}\n`);
    } else {
      console.log(`${colors.yellow}${colors.bright}⚠️  Some tests failed. Review and iterate on prompt.${colors.reset}\n`);
    }
  } catch (error: any) {
    console.error(`\n${colors.red}${colors.bright}❌ Test execution failed: ${error.message}${colors.reset}\n`);
    process.exit(1);
  }
}

// Run tests
main();

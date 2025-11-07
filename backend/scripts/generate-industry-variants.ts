#!/usr/bin/env tsx
/**
 * Generate Industry Headlines and Variants
 *
 * This script orchestrates the full workflow:
 * 1. Generate industry-specific headlines using OpenAI
 * 2. Generate variants for each headline
 * 3. Display comprehensive results
 *
 * Usage:
 *   npm run generate-industry-variants -- --industry "Fashion Retail" --count 5
 *   npm run generate-industry-variants -- --industry "Tech SaaS" --count 10 --output mocks/tech-test.json
 *   npm run generate-industry-variants -- --industry "Fitness" --count 3 --headlines-only
 *   npm run generate-industry-variants -- --industry "E-commerce" --count 5 --style promotional
 */

import { program } from 'commander';
import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const TEMP_FILE = 'mocks/.temp-industry-test.json';

interface TestInput {
  assets: Array<{
    id: string;
    text: string;
    metrics: {
      ctr: number;
      conversions: number;
    };
  }>;
}

/**
 * Clean up temporary file
 */
function cleanupTempFile(): void {
  try {
    if (fs.existsSync(TEMP_FILE)) {
      fs.unlinkSync(TEMP_FILE);
    }
  } catch (error) {
    // Ignore errors
  }
}

/**
 * Main execution
 */
async function main() {
  program
    .requiredOption('--industry <industry>', 'Industry/vertical (e.g., "Fashion Retail", "Tech SaaS")')
    .option('-c, --count <number>', 'Number of headlines to generate', '5')
    .option('-o, --output <file>', 'Output file path (saves both headlines and variants)')
    .option(
      '-s, --style <style>',
      'Headline style: promotional, informational, or mixed',
      'mixed'
    )
    .option('--headlines-only', 'Generate headlines only, skip variant generation')
    .option('--keep-temp', 'Keep temporary files (for debugging)')
    .parse(process.argv);

  const options = program.opts();
  const industry = options.industry;
  const count = parseInt(options.count, 10);
  const outputFile = options.output;
  const style = options.style;
  const headlinesOnly = options.headlinesOnly;
  const keepTemp = options.keepTemp;

  console.log(`\n${'='.repeat(70)}`);
  console.log(`🏭 Industry Headline & Variant Generator`);
  console.log(`${'='.repeat(70)}\n`);

  console.log(`📊 Configuration:`);
  console.log(`   Industry: ${industry}`);
  console.log(`   Count: ${count} headlines`);
  console.log(`   Style: ${style}`);
  console.log(`   Mode: ${headlinesOnly ? 'Headlines Only' : 'Headlines + Variants'}`);
  if (outputFile) {
    console.log(`   Output: ${outputFile}`);
  }
  console.log('');

  // Ensure temp directory exists
  const mocksDir = path.dirname(TEMP_FILE);
  if (!fs.existsSync(mocksDir)) {
    fs.mkdirSync(mocksDir, { recursive: true });
  }

  try {
    // Step 1: Generate headlines
    console.log(`${'─'.repeat(70)}`);
    console.log(`📝 Step 1: Generating Headlines\n`);

    const generateCmd = `tsx scripts/generate-industry-headlines.ts --industry "${industry}" --count ${count} --style ${style} --output ${TEMP_FILE}`;
    execSync(generateCmd, { stdio: 'inherit' });

    // Read generated headlines
    const testInput: TestInput = JSON.parse(fs.readFileSync(TEMP_FILE, 'utf-8'));

    if (headlinesOnly) {
      // Just headlines, no variants
      console.log(`${'─'.repeat(70)}`);
      console.log(`✅ Complete! Generated ${testInput.assets.length} headlines\n`);

      if (outputFile) {
        fs.writeFileSync(outputFile, JSON.stringify(testInput, null, 2));
        console.log(`💾 Saved to: ${outputFile}\n`);
      } else {
        console.log(JSON.stringify(testInput, null, 2));
      }

      if (!keepTemp) {
        cleanupTempFile();
      }
      return;
    }

    // Step 2: Generate variants for each headline
    console.log(`\n${'─'.repeat(70)}`);
    console.log(`🔄 Step 2: Generating Variants (3 per headline)\n`);

    const variantsCmd = `tsx src/cli/test-variants.ts --input ${TEMP_FILE}`;
    execSync(variantsCmd, { stdio: 'inherit' });

    console.log(`\n${'─'.repeat(70)}`);
    console.log(`✅ Complete!\n`);

    console.log(`📊 Summary:`);
    console.log(`   • Generated ${testInput.assets.length} original headlines`);
    console.log(`   • Generated ${testInput.assets.length * 3} total variants`);
    console.log(`   • Made ${testInput.assets.length} OpenAI API calls\n`);

    if (outputFile) {
      // If output file specified, copy the temp file to the output location
      fs.copyFileSync(TEMP_FILE, outputFile);
      console.log(`💾 Original headlines saved to: ${outputFile}\n`);
      console.log(`   (Note: Variants are displayed above but not saved to file)`);
      console.log(`   (Use the test-variants command to regenerate variants later)\n`);
    }

    // Cleanup
    if (!keepTemp) {
      cleanupTempFile();
      console.log(`🧹 Cleaned up temporary files\n`);
    } else {
      console.log(`📁 Temporary file kept: ${TEMP_FILE}\n`);
    }
  } catch (error: any) {
    console.error(`\n❌ Error: ${error.message}\n`);

    // Cleanup on error
    if (!keepTemp) {
      cleanupTempFile();
    }

    process.exit(1);
  }
}

// Handle cleanup on interrupt
process.on('SIGINT', () => {
  console.log('\n\n⚠️  Interrupted by user\n');
  cleanupTempFile();
  process.exit(130);
});

main();


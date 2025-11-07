#!/usr/bin/env tsx
/**
 * Simple Industry Test
 * 
 * Usage: npm run industry-test "Fashion Retail"
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const TEMP_FILE = 'mocks/.temp-industry.json';

const industry = process.argv[2];

if (!industry) {
  console.error('❌ Please provide an industry name');
  console.error('Example: npm run industry-test "Fashion Retail"');
  process.exit(1);
}

console.log(`\n🏭 Testing "${industry}"\n`);

try {
  // Generate 5 headlines
  console.log('1️⃣  Generating headlines...');
  execSync(
    `tsx scripts/generate-industry-headlines.ts --industry "${industry}" --count 5 --output ${TEMP_FILE}`,
    { stdio: 'inherit' }
  );

  // Generate variants
  console.log('\n2️⃣  Generating variants...');
  execSync(
    `tsx src/cli/test-variants.ts --input ${TEMP_FILE}`,
    { stdio: 'inherit' }
  );

  // Cleanup
  fs.unlinkSync(TEMP_FILE);

  console.log('\n✅ Done!\n');
} catch (error: any) {
  console.error(`\n❌ Error: ${error.message}\n`);
  if (fs.existsSync(TEMP_FILE)) {
    fs.unlinkSync(TEMP_FILE);
  }
  process.exit(1);
}


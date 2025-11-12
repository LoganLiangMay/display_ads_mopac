#!/usr/bin/env node
/**
 * Generate random test input from the headlines database
 * 
 * Usage:
 *   tsx scripts/generate-test-input.ts 3              # Get 3 random headlines
 *   tsx scripts/generate-test-input.ts 5 --output test.json
 */

import { loadHeadlines, getHeadlines } from '../src/services/headlines.service.js';
import { type Headline } from '../src/types/index.js';
import * as fs from 'fs';

const count = parseInt(process.argv[2] || '3', 10);
const outputFlag = process.argv[3];
const outputFile = process.argv[4];

// Load headlines
loadHeadlines();
const headlines = getHeadlines();

// Filter to only headlines with valid metrics
const validHeadlines = headlines.filter((hl: Headline) =>
  hl.ctr !== null && hl.ctr !== undefined &&
  hl.conversions !== null && hl.conversions !== undefined
);

if (validHeadlines.length === 0) {
  console.error('❌ No headlines with valid metrics found in database');
  process.exit(1);
}

// Get random headlines
const randomHeadlines = [];
const usedIndices = new Set<number>();

while (randomHeadlines.length < Math.min(count, validHeadlines.length)) {
  const randomIndex = Math.floor(Math.random() * validHeadlines.length);
  if (!usedIndices.has(randomIndex)) {
    usedIndices.add(randomIndex);
    const hl = validHeadlines[randomIndex];
    randomHeadlines.push({
      id: hl.id,
      text: hl.text,
      metrics: {
        ctr: hl.ctr,
        conversions: hl.conversions,
      },
    });
  }
}

const output = {
  assets: randomHeadlines,
};

const jsonOutput = JSON.stringify(output, null, 2);

if (outputFlag === '--output' && outputFile) {
  fs.writeFileSync(outputFile, jsonOutput);
  console.error(`✅ Written ${count} random headlines to ${outputFile}`);
  console.error('');
  console.error('Headlines:');
  randomHeadlines.forEach((hl, i) => {
    console.error(`  ${i + 1}. ${hl.text} (${hl.id})`);
  });
} else {
  console.log(jsonOutput);
}


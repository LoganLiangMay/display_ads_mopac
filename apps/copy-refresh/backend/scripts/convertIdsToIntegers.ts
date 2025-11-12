/**
 * Script to convert string IDs to 10-digit integer IDs in headlines.json
 */

import * as fs from 'fs';
import * as path from 'path';

const INPUT_FILE = path.join(__dirname, '../src/data/headlines.json');
const OUTPUT_FILE = INPUT_FILE; // Overwrite the same file

interface Headline {
  id: string | number;
  [key: string]: any;
}

interface HeadlinesData {
  headlines: Headline[];
  metadata: any;
}

function main() {
  console.log('🔄 Converting headline IDs from strings to integers...\n');

  // Read the input file
  const rawData = fs.readFileSync(INPUT_FILE, 'utf-8');
  const data: HeadlinesData = JSON.parse(rawData);

  console.log(`📊 Found ${data.headlines.length} headlines`);

  // Convert IDs
  let convertedCount = 0;
  data.headlines.forEach((headline, index) => {
    // Generate 10-digit integer ID: start at 1000000000 and increment
    const newId = 1000000000 + index;

    if (typeof headline.id === 'string') {
      headline.id = newId;
      convertedCount++;
    }
  });

  console.log(`✅ Converted ${convertedCount} IDs to integers`);

  // Write back to file
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(data, null, 2));
  console.log(`💾 Saved to: ${OUTPUT_FILE}`);
  console.log('\n✨ Conversion complete!');
}

main();

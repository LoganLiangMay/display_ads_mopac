#!/usr/bin/env tsx
/**
 * Recreate Pinecone Index with Correct Dimensions
 *
 * Deletes the existing index and creates a new one with 1536 dimensions
 * to match the text-embedding-3-small model.
 *
 * Usage: npm run recreate-pinecone-index
 */

import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../..', '.env') });

const PINECONE_API_KEY = process.env.PINECONE_API_KEY;
const INDEX_NAME = process.env.PINECONE_INDEX_NAME || 'copy-cleaner';
const DIMENSION = 1536; // text-embedding-3-small dimension
const METRIC = 'cosine'; // similarity metric

async function main(): Promise<void> {
  console.log('\n🔄 Recreating Pinecone Index...\n');

  if (!PINECONE_API_KEY) {
    console.error('❌ PINECONE_API_KEY not found in environment variables');
    process.exit(1);
  }

  try {
    const pinecone = new Pinecone({ apiKey: PINECONE_API_KEY });

    // Step 1: Check if index exists
    console.log(`📋 Checking for existing index: "${INDEX_NAME}"...`);
    const indexes = await pinecone.listIndexes();
    const indexExists = indexes.indexes?.some((idx) => idx.name === INDEX_NAME);

    if (indexExists) {
      console.log(`  ✓ Found existing index`);
      console.log(`🗑️  Deleting index: "${INDEX_NAME}"...`);
      await pinecone.deleteIndex(INDEX_NAME);
      console.log(`  ✓ Index deleted`);

      // Wait for deletion to complete
      console.log('  ⏳ Waiting for deletion to complete (5 seconds)...');
      await new Promise((resolve) => setTimeout(resolve, 5000));
    } else {
      console.log(`  ℹ️  No existing index found`);
    }

    // Step 2: Create new index
    console.log(
      `\n📦 Creating new index: "${INDEX_NAME}" (${DIMENSION} dimensions, ${METRIC} metric)...`
    );

    await pinecone.createIndex({
      name: INDEX_NAME,
      dimension: DIMENSION,
      metric: METRIC,
      spec: {
        serverless: {
          cloud: 'aws',
          region: 'us-east-1',
        },
      },
    });

    console.log(`  ✓ Index created successfully`);

    // Wait for index to be ready
    console.log('  ⏳ Waiting for index to be ready (10 seconds)...');
    await new Promise((resolve) => setTimeout(resolve, 10000));

    // Step 3: Verify index
    console.log(`\n🔍 Verifying index configuration...`);
    const index = pinecone.index(INDEX_NAME);
    const stats = await index.describeIndexStats();

    console.log('  ✅ Index verified!');
    console.log(`  • Dimension: ${stats.dimension}`);
    console.log(`  • Index Fullness: ${(stats.indexFullness || 0) * 100}%`);
    console.log(`  • Total Record Count: ${stats.totalRecordCount || 0}`);

    if (stats.dimension !== DIMENSION) {
      console.error(
        `\n  ⚠️  Warning: Index dimension (${stats.dimension}) does not match expected (${DIMENSION})`
      );
      process.exit(1);
    }

    console.log('\n═══════════════════════════════════════════════════');
    console.log('✅ Pinecone Index Recreated Successfully!');
    console.log('═══════════════════════════════════════════════════');
    console.log(`  • Index Name: ${INDEX_NAME}`);
    console.log(`  • Dimension: ${DIMENSION}`);
    console.log(`  • Metric: ${METRIC}`);
    console.log(`  • Cloud: AWS (us-east-1)`);
    console.log('═══════════════════════════════════════════════════\n');

    process.exit(0);
  } catch (error: any) {
    console.error('\n❌ Failed to recreate index!\n');
    console.error(`Error: ${error?.message || 'Unknown error'}`);
    if (error.stack) {
      console.error(`\nStack trace:\n${error.stack}`);
    }
    console.log('\n');
    process.exit(1);
  }
}

main();

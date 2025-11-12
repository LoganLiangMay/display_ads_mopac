#!/usr/bin/env tsx
/**
 * Pinecone Health Check Script
 *
 * Tests connection to Pinecone and displays index statistics
 *
 * Usage: npm run test-pinecone
 */

import { checkPineconeConnection } from '../services/pinecone.service.js';

async function main(): Promise<void> {
  console.log('\n🔍 Testing Pinecone connection...\n');

  try {
    const result = await checkPineconeConnection();

    if (result.success) {
      console.log('✅ Pinecone connection successful!\n');
      console.log('Index Statistics:');
      console.log(`  • Dimension: ${result.stats?.dimension}`);
      console.log(`  • Index Fullness: ${(result.stats?.indexFullness || 0) * 100}%`);
      console.log(`  • Total Record Count: ${result.stats?.totalRecordCount}`);

      if (result.stats?.namespaces && Object.keys(result.stats.namespaces).length > 0) {
        console.log(`  • Namespaces: ${Object.keys(result.stats.namespaces).length}`);
        for (const [namespace, stats] of Object.entries(result.stats.namespaces)) {
          console.log(`    - ${namespace}: ${stats.recordCount} records`);
        }
      }

      console.log('\n');
      process.exit(0);
    } else {
      console.error('❌ Pinecone connection failed!\n');
      console.error(`Error: ${result.error}\n`);
      process.exit(1);
    }
  } catch (error: any) {
    console.error('❌ Unexpected error during health check!\n');
    console.error(`Error: ${error?.message || 'Unknown error'}\n`);
    process.exit(1);
  }
}

main();

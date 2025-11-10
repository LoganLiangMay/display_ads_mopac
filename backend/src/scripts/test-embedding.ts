#!/usr/bin/env tsx
/**
 * Embedding Service Test Script
 *
 * Tests OpenAI embedding generation (single and batch) with cache validation
 *
 * Usage: npm run test-embedding
 */

import {
  generateEmbedding,
  generateBatchEmbeddings,
  getCacheStats,
  clearCache,
  EMBEDDING_DIMENSIONS,
} from '../services/embedding.service.js';

async function main(): Promise<void> {
  console.log('\n🧪 Testing Embedding Service...\n');

  try {
    // Clear cache to start fresh
    clearCache();
    console.log('📦 Starting with empty cache\n');

    // Test 1: Single embedding generation
    console.log('Test 1: Single Embedding Generation');
    console.log('─'.repeat(50));
    const testText = 'Shop our best deals on premium running shoes';

    const result1 = await generateEmbedding(testText);

    console.log(`✓ Text: "${testText}"`);
    console.log(`✓ Embedding dimensions: ${result1.embedding.length}`);
    console.log(`✓ Latency: ${result1.latency_ms}ms`);
    console.log(`✓ First 5 values: [${result1.embedding.slice(0, 5).map((v: number) => v.toFixed(4)).join(', ')}...]`);

    if (result1.embedding.length !== EMBEDDING_DIMENSIONS) {
      throw new Error(`Expected ${EMBEDDING_DIMENSIONS} dimensions, got ${result1.embedding.length}`);
    }
    console.log('');

    // Test 2: Cache functionality (same text again)
    console.log('Test 2: Cache Hit Test');
    console.log('─'.repeat(50));

    const result2 = await generateEmbedding(testText);

    console.log(`✓ Cached latency: ${result2.latency_ms}ms (should be 0)`);
    console.log(`✓ Embeddings match: ${JSON.stringify(result1.embedding) === JSON.stringify(result2.embedding)}`);

    if (result2.latency_ms !== 0) {
      throw new Error('Cache hit should have 0ms latency');
    }

    if (JSON.stringify(result1.embedding) !== JSON.stringify(result2.embedding)) {
      throw new Error('Cached embedding does not match original');
    }
    console.log('');

    // Test 3: Batch embedding generation
    console.log('Test 3: Batch Embedding Generation');
    console.log('─'.repeat(50));

    const batchTexts = [
      'Limited time offer - 50% off all items',
      'Free shipping on orders over $50',
      'New arrivals just dropped - shop now',
      'Exclusive deals for members only',
      testText, // This should hit cache
    ];

    const result3 = await generateBatchEmbeddings(batchTexts);

    console.log(`✓ Batch size: ${batchTexts.length} texts`);
    console.log(`✓ Embeddings returned: ${result3.embeddings.length}`);
    console.log(`✓ Total latency: ${result3.latency_ms}ms`);
    console.log(`✓ Average per text: ${Math.round(result3.latency_ms / batchTexts.length)}ms`);

    if (result3.embeddings.length !== batchTexts.length) {
      throw new Error(`Expected ${batchTexts.length} embeddings, got ${result3.embeddings.length}`);
    }

    // Verify all embeddings have correct dimensions
    for (let i = 0; i < result3.embeddings.length; i++) {
      if (result3.embeddings[i].length !== EMBEDDING_DIMENSIONS) {
        throw new Error(`Embedding ${i} has ${result3.embeddings[i].length} dimensions (expected ${EMBEDDING_DIMENSIONS})`);
      }
    }

    // Verify last embedding matches cached single embedding (same text)
    const cachedBatchEmbedding = result3.embeddings[4];
    const cachedSingleEmbedding = result1.embedding;

    if (JSON.stringify(cachedBatchEmbedding) !== JSON.stringify(cachedSingleEmbedding)) {
      throw new Error('Batch embedding for cached text does not match single embedding');
    }

    console.log(`✓ Cache integration: Batch correctly used cached embedding for text #5`);
    console.log('');

    // Test 4: Cache statistics
    console.log('Test 4: Cache Statistics');
    console.log('─'.repeat(50));

    const stats = getCacheStats();
    console.log(`✓ Cache entries: ${stats.entries}`);
    console.log(`✓ Expected entries: 5 unique texts`);

    if (stats.entries !== 5) {
      throw new Error(`Expected 5 cache entries, got ${stats.entries}`);
    }
    console.log('');

    // Test 5: Error handling - empty text
    console.log('Test 5: Error Handling - Empty Text');
    console.log('─'.repeat(50));

    try {
      await generateEmbedding('');
      throw new Error('Should have thrown error for empty text');
    } catch (error: any) {
      if (error.message.includes('cannot be empty')) {
        console.log('✓ Correctly rejected empty text');
      } else {
        throw error;
      }
    }
    console.log('');

    // Test 6: Error handling - batch size validation
    console.log('Test 6: Error Handling - Batch Size Validation');
    console.log('─'.repeat(50));

    try {
      const oversizedBatch = new Array(101).fill('test text');
      await generateBatchEmbeddings(oversizedBatch);
      throw new Error('Should have thrown error for batch > 100');
    } catch (error: any) {
      if (error.message.includes('exceeds maximum of 100')) {
        console.log('✓ Correctly rejected batch size > 100');
      } else {
        throw error;
      }
    }
    console.log('');

    // Summary
    console.log('═'.repeat(50));
    console.log('✅ All tests passed!');
    console.log('═'.repeat(50));
    console.log('');
    console.log('Summary:');
    console.log(`  • Single embedding: ${EMBEDDING_DIMENSIONS} dimensions`);
    console.log(`  • Batch embeddings: ${batchTexts.length} texts processed`);
    console.log(`  • Cache working: ${stats.entries} entries stored`);
    console.log(`  • Error handling: Validated`);
    console.log('');

    process.exit(0);
  } catch (error: any) {
    console.error('❌ Test failed!\n');
    console.error(`Error: ${error?.message || 'Unknown error'}\n`);
    console.error('Stack trace:');
    console.error(error?.stack || 'No stack trace available');
    console.error('');
    process.exit(1);
  }
}

main();

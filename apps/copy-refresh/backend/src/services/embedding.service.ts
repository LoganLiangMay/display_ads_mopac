import { getOpenAIClient } from './openai.service.js';

/**
 * Model configuration for OpenAI embeddings via OpenRouter
 * Note: OpenRouter requires 'openai/' prefix for OpenAI models
 */
export const EMBEDDING_MODEL = 'openai/text-embedding-3-small';
export const EMBEDDING_DIMENSIONS = 1536;

/**
 * Configuration for retry logic
 */
const RETRY_CONFIG = {
  maxAttempts: 3,
  backoffDelays: [1000, 2000], // 1s, 2s
};

/**
 * In-memory cache for embeddings
 * Key: input text
 * Value: embedding vector (1536 numbers)
 */
const embeddingCache = new Map<string, number[]>();

/**
 * Sleep helper for retry backoff
 * @param ms - Milliseconds to sleep
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Generate embedding for a single text
 *
 * @param text - The text to embed
 * @returns Promise with embedding vector and latency in milliseconds
 * @throws Error if text is invalid or API call fails
 */
export async function generateEmbedding(
  text: string
): Promise<{ embedding: number[]; latency_ms: number }> {
  // Validate text parameter
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    throw new Error('text is required and cannot be empty');
  }

  // Check cache
  const cached = embeddingCache.get(text);
  if (cached) {
    console.log('✓ Cache hit for embedding');
    return { embedding: cached, latency_ms: 0 };
  }

  console.log('✗ Cache miss - calling OpenAI API');

  const startTime = Date.now();
  let lastError: any = null;

  // Retry logic with exponential backoff
  for (let attempt = 1; attempt <= RETRY_CONFIG.maxAttempts; attempt++) {
    try {
      const client = await getOpenAIClient();
      const response = await client.embeddings.create({
        model: EMBEDDING_MODEL,
        input: text,
      });

      const embedding = response.data[0].embedding;
      const latency_ms = Date.now() - startTime;

      // Validate embedding dimensions
      if (embedding.length !== EMBEDDING_DIMENSIONS) {
        throw new Error(
          `Unexpected embedding dimensions: ${embedding.length} (expected ${EMBEDDING_DIMENSIONS})`
        );
      }

      // Store in cache
      embeddingCache.set(text, embedding);
      console.log(`✓ Embedding generated in ${latency_ms}ms (${EMBEDDING_DIMENSIONS} dimensions)`);

      return { embedding, latency_ms };
    } catch (error: any) {
      lastError = error;

      // Don't retry on auth errors (401)
      if (error?.status === 401) {
        break;
      }

      // Retry on rate limit (429) with backoff
      if (error?.status === 429) {
        if (attempt < RETRY_CONFIG.maxAttempts) {
          const delayMs = RETRY_CONFIG.backoffDelays[attempt - 1];
          console.log(`Rate limit hit, retrying in ${delayMs}ms (attempt ${attempt}/${RETRY_CONFIG.maxAttempts})`);
          await sleep(delayMs);
          continue;
        }
        break;
      }

      // Retry on timeout with backoff
      if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')) {
        if (attempt < RETRY_CONFIG.maxAttempts) {
          const delayMs = RETRY_CONFIG.backoffDelays[attempt - 1];
          console.log(`Timeout, retrying in ${delayMs}ms (attempt ${attempt}/${RETRY_CONFIG.maxAttempts})`);
          await sleep(delayMs);
          continue;
        }
        break;
      }

      // For other errors, don't retry
      break;
    }
  }

  // All attempts failed, throw appropriate error
  const latency_ms = Date.now() - startTime;

  if (lastError?.status === 401) {
    throw new Error('OpenAI API authentication failed. Check your API key.');
  }

  if (lastError?.status === 429) {
    throw new Error('OpenAI API rate limit exceeded. Please try again later.');
  }

  if (
    lastError?.code === 'ECONNABORTED' ||
    lastError?.message?.includes('timeout')
  ) {
    throw new Error(`OpenAI API request timeout after ${latency_ms}ms`);
  }

  throw new Error(`OpenAI API error: ${lastError?.message || 'Unknown error'}`);
}

/**
 * Generate embeddings for multiple texts in a single batch
 *
 * @param texts - Array of texts to embed (max 100)
 * @returns Promise with array of embeddings and total latency in milliseconds
 * @throws Error if texts array is invalid or API call fails
 */
export async function generateBatchEmbeddings(
  texts: string[]
): Promise<{ embeddings: number[][]; latency_ms: number }> {
  // Validate texts array
  if (!Array.isArray(texts) || texts.length === 0) {
    throw new Error('texts must be a non-empty array');
  }

  if (texts.length > 100) {
    throw new Error(`Batch size exceeds maximum of 100 (got ${texts.length})`);
  }

  // Validate each text
  for (let i = 0; i < texts.length; i++) {
    if (!texts[i] || typeof texts[i] !== 'string' || texts[i].trim().length === 0) {
      throw new Error(`texts[${i}] is invalid or empty`);
    }
  }

  const startTime = Date.now();

  // Check cache for each text
  const results: (number[] | null)[] = new Array(texts.length).fill(null);
  const uncachedIndices: number[] = [];
  const uncachedTexts: string[] = [];

  for (let i = 0; i < texts.length; i++) {
    const cached = embeddingCache.get(texts[i]);
    if (cached) {
      results[i] = cached;
    } else {
      uncachedIndices.push(i);
      uncachedTexts.push(texts[i]);
    }
  }

  const cacheHits = texts.length - uncachedTexts.length;
  console.log(`Cache: ${cacheHits} hits, ${uncachedTexts.length} misses`);

  // If all cached, return immediately
  if (uncachedTexts.length === 0) {
    return {
      embeddings: results as number[][],
      latency_ms: Date.now() - startTime,
    };
  }

  // Call OpenAI API for cache misses with retry logic
  let lastError: any = null;

  for (let attempt = 1; attempt <= RETRY_CONFIG.maxAttempts; attempt++) {
    try {
      const client = await getOpenAIClient();
      const response = await client.embeddings.create({
        model: EMBEDDING_MODEL,
        input: uncachedTexts,
      });

      // Validate we got the right number of embeddings
      if (response.data.length !== uncachedTexts.length) {
        throw new Error(
          `Expected ${uncachedTexts.length} embeddings, got ${response.data.length}`
        );
      }

      // Store embeddings in results array and cache
      for (let i = 0; i < uncachedIndices.length; i++) {
        const embedding = response.data[i].embedding;

        // Validate dimensions
        if (embedding.length !== EMBEDDING_DIMENSIONS) {
          throw new Error(
            `Unexpected embedding dimensions: ${embedding.length} (expected ${EMBEDDING_DIMENSIONS})`
          );
        }

        const originalIndex = uncachedIndices[i];
        results[originalIndex] = embedding;

        // Store in cache
        embeddingCache.set(uncachedTexts[i], embedding);
      }

      const latency_ms = Date.now() - startTime;
      console.log(
        `✓ Batch embeddings generated in ${latency_ms}ms (${texts.length} texts, ${uncachedTexts.length} API calls)`
      );

      return {
        embeddings: results as number[][],
        latency_ms,
      };
    } catch (error: any) {
      lastError = error;

      // Don't retry on auth errors (401)
      if (error?.status === 401) {
        break;
      }

      // Retry on rate limit (429) with backoff
      if (error?.status === 429) {
        if (attempt < RETRY_CONFIG.maxAttempts) {
          const delayMs = RETRY_CONFIG.backoffDelays[attempt - 1];
          console.log(`Rate limit hit, retrying in ${delayMs}ms (attempt ${attempt}/${RETRY_CONFIG.maxAttempts})`);
          await sleep(delayMs);
          continue;
        }
        break;
      }

      // Retry on timeout with backoff
      if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')) {
        if (attempt < RETRY_CONFIG.maxAttempts) {
          const delayMs = RETRY_CONFIG.backoffDelays[attempt - 1];
          console.log(`Timeout, retrying in ${delayMs}ms (attempt ${attempt}/${RETRY_CONFIG.maxAttempts})`);
          await sleep(delayMs);
          continue;
        }
        break;
      }

      // For other errors, don't retry
      break;
    }
  }

  // All attempts failed, throw appropriate error
  const latency_ms = Date.now() - startTime;

  if (lastError?.status === 401) {
    throw new Error('OpenAI API authentication failed. Check your API key.');
  }

  if (lastError?.status === 429) {
    throw new Error('OpenAI API rate limit exceeded. Please try again later.');
  }

  if (
    lastError?.code === 'ECONNABORTED' ||
    lastError?.message?.includes('timeout')
  ) {
    throw new Error(`OpenAI API request timeout after ${latency_ms}ms`);
  }

  throw new Error(`OpenAI API error: ${lastError?.message || 'Unknown error'}`);
}

/**
 * Get cache statistics
 * @returns Object with cache size and hit rate info
 */
export function getCacheStats(): { size: number; entries: number } {
  return {
    size: embeddingCache.size,
    entries: embeddingCache.size,
  };
}

/**
 * Clear the embedding cache
 * Useful for testing or memory management
 */
export function clearCache(): void {
  embeddingCache.clear();
  console.log('✓ Embedding cache cleared');
}

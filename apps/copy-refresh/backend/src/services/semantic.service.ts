/**
 * Semantic Relevance Service
 *
 * Service layer for semantic relevance analysis using OpenAI.
 * Scores how relevant candidate suggestions are to a target ad's context.
 *
 * Responsibilities:
 * - Fetch ad context (all assets in the target ad)
 * - Score candidate suggestions for semantic relevance
 * - Identify red flags (mismatches in product type, tone, etc.)
 * - Return scored and ranked suggestions
 */

import type { AggregatedAsset, AdContext } from '../../../types/models.js';
import { getAdContext } from './ads.service.js';
import { getAssets } from './assets.service.js';
import { openai } from './openai.service.js';
import { SEMANTIC_RELEVANCE_PROMPT } from './prompts.service.js';
import { chunk } from 'lodash';
import { config } from '../config.js';

/**
 * Semantic relevance score for a candidate suggestion
 */
export interface SemanticScore {
  assetTextId: number;
  assetText: string;
  relevanceScore: number; // 0-100
  reasoning: string;
  redFlags: string[];
}

/**
 * Circuit breaker state for API failure protection
 */
type CircuitState = 'closed' | 'open' | 'half-open';

interface CircuitBreaker {
  state: CircuitState;
  failureCount: number;
  lastFailureTime: number | null;
  successCount: number;
}

// Circuit breaker instance (module-level state)
const circuitBreaker: CircuitBreaker = {
  state: 'closed',
  failureCount: 0,
  lastFailureTime: null,
  successCount: 0
};

// Circuit breaker configuration
// Cooldown period before attempting recovery (half-open state)
const CIRCUIT_BREAKER_COOLDOWN_MS = Number(process.env.CIRCUIT_BREAKER_COOLDOWN_MS) || 30000; // 30 seconds default

/**
 * Check if circuit breaker should allow requests
 *
 * Circuit breaker state machine:
 * - CLOSED: Normal operation, requests allowed
 * - OPEN: Too many failures, requests blocked (returns fallback)
 * - HALF-OPEN: Testing recovery after cooldown (allows 1 test request)
 *
 * @returns true if circuit is open (requests blocked), false if closed/half-open (requests allowed)
 */
function isCircuitOpen(): boolean {
  const threshold = Number(process.env.CIRCUIT_BREAKER_THRESHOLD) || 3;

  // If circuit is open, check if cooldown period has passed
  if (circuitBreaker.state === 'open') {
    if (circuitBreaker.lastFailureTime) {
      const timeSinceLastFailure = Date.now() - circuitBreaker.lastFailureTime;

      if (timeSinceLastFailure >= CIRCUIT_BREAKER_COOLDOWN_MS) {
        // Move to half-open state to test recovery
        circuitBreaker.state = 'half-open';
        console.log('🔄 [CIRCUIT-BREAKER] State: half-open (testing recovery)');
        return false;
      }
    }
    return true; // Circuit is still open
  }

  return false; // Circuit is closed or half-open
}

/**
 * Record a successful API call in the circuit breaker
 *
 * State transitions:
 * - HALF-OPEN → CLOSED: Recovery successful, reset counters
 * - CLOSED → CLOSED: Reset failure count
 */
function recordSuccess(): void {
  if (circuitBreaker.state === 'half-open') {
    // Success in half-open state - close the circuit
    circuitBreaker.state = 'closed';
    circuitBreaker.failureCount = 0;
    circuitBreaker.successCount = 0;
    console.log('✅ [CIRCUIT-BREAKER] State: closed (recovery successful)');
  } else if (circuitBreaker.state === 'closed') {
    // Reset failure count on success
    circuitBreaker.failureCount = 0;
  }
}

/**
 * Record a failed API call in the circuit breaker
 *
 * State transitions:
 * - HALF-OPEN → OPEN: Recovery failed, reopen circuit
 * - CLOSED → OPEN: Threshold exceeded, open circuit
 */
function recordFailure(): void {
  const threshold = Number(process.env.CIRCUIT_BREAKER_THRESHOLD) || 3;

  circuitBreaker.failureCount++;
  circuitBreaker.lastFailureTime = Date.now();

  if (circuitBreaker.state === 'half-open') {
    // Failure in half-open state - reopen the circuit
    circuitBreaker.state = 'open';
    console.log(`⚠️  [CIRCUIT-BREAKER] State: open (recovery failed, cooldown: ${CIRCUIT_BREAKER_COOLDOWN_MS}ms)`);
  } else if (circuitBreaker.failureCount >= threshold) {
    // Too many failures - open the circuit
    circuitBreaker.state = 'open';
    console.log(`⚠️  [CIRCUIT-BREAKER] State: open (${circuitBreaker.failureCount} failures, threshold: ${threshold}, cooldown: ${CIRCUIT_BREAKER_COOLDOWN_MS}ms)`);
  }
}

/**
 * Response structure for semantic relevance scoring
 */
export interface SemanticRelevanceResponse {
  results: SemanticScore[];
  latency_ms: number;
}

/**
 * Score semantic relevance of candidate suggestions against a target ad context
 *
 * Includes automatic retry logic with exponential backoff for rate limit errors (429).
 * - Max retries: 3
 * - Base delay: 1000ms
 * - Backoff strategy: Exponential (1s, 2s, 4s)
 * - Only retries on rate limit errors; other errors fail immediately
 *
 * @param targetAdId - The ad ID to score suggestions against
 * @param candidates - Array of candidate suggestions to score
 * @returns Semantic relevance scores for each candidate
 *
 * @example
 * const scores = await scoreSemanticRelevance("100404", [
 *   { assetTextId: 1001, assetText: "Summer Dresses Sale", ... },
 *   { assetTextId: 1002, assetText: "Winter Boots Clearance", ... }
 * ]);
 */
export async function scoreSemanticRelevance(
  targetAdId: string,
  candidates: AggregatedAsset[]
): Promise<SemanticRelevanceResponse> {
  const startTime = Date.now();

  console.log(`\n🎯 [SEMANTIC] Starting semantic scoring for adId=${targetAdId}`);
  console.log(`🎯 [SEMANTIC] Number of candidates: ${candidates.length}`);

  // Fetch ad context (existing assets in the target ad)
  const adContext = await getAdContext(targetAdId);

  if (!adContext) {
    console.warn(`⚠️  Ad context not found for adId=${targetAdId}`);
    // Return low scores if ad not found
    return {
      results: candidates.map(c => ({
        assetTextId: c.assetTextId,
        assetText: c.assetText,
        relevanceScore: 0,
        reasoning: 'Ad context not found',
        redFlags: ['Ad not found']
      })),
      latency_ms: Date.now() - startTime
    };
  }

  // Get all assets to fetch the actual text of assets in the ad
  const allAssets = await getAssets();
  const adAssets = allAssets.filter(a =>
    adContext.assetIds.includes(a.assetTextId)
  );

  // Extract unique asset texts from the ad
  const adAssetTexts = [...new Set(adAssets.map(a => a.assetText))];

  console.log(`🎯 [SEMANTIC] Current ad assets (${adAssetTexts.length}):`);
  adAssetTexts.forEach((text, i) => console.log(`     ${i + 1}. "${text}"`));
  console.log(`🎯 [SEMANTIC] Candidate suggestions:`);
  candidates.forEach((c, i) => console.log(`     ${i + 1}. "${c.assetText}"`));

  // Build the prompt
  const prompt = SEMANTIC_RELEVANCE_PROMPT(
    targetAdId,
    adAssetTexts,
    candidates.map(c => c.assetText)
  );

  // Retry logic for OpenAI API calls
  const maxRetries = 3;
  const baseDelay = 1000; // 1 second

  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      console.log(`🎯 [SEMANTIC] Calling OpenAI API... (attempt ${attempt + 1}/${maxRetries})`);

      // Call OpenAI API
      const response = await openai.chat.completions.create({
        model: config.openai.model,
        temperature: 0, // Deterministic scoring
        max_tokens: 1000, // Enough for multiple candidates
        messages: [
          {
            role: 'system',
            content: 'You are an expert ad copy analyst evaluating semantic relevance for Google Ads.'
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      });

      const content = response.choices[0]?.message?.content;

      if (!content) {
        throw new Error('Empty response from OpenAI');
      }

      // Parse the JSON response
      const parsed = JSON.parse(content);

      // Map the results back to our candidates
      const results: SemanticScore[] = candidates.map((candidate, index) => {
        const score = parsed[index];
        return {
          assetTextId: candidate.assetTextId,
          assetText: candidate.assetText,
          relevanceScore: score?.score || 0,
          reasoning: score?.reasoning || 'No reasoning provided',
          redFlags: score?.redFlags || []
        };
      });

      const duration = Date.now() - startTime;

      console.log(`✓ [SEMANTIC] Scoring completed for adId=${targetAdId} (${duration}ms)`);
      console.log(`🎯 [SEMANTIC] Results:`);
      results.forEach((r, i) => {
        console.log(`     ${i + 1}. "${r.assetText}" - Score: ${r.relevanceScore}/100`);
        console.log(`        Reasoning: ${r.reasoning}`);
        if (r.redFlags.length > 0) {
          console.log(`        ⚠️  Red flags: ${r.redFlags.join(', ')}`);
        }
      });

      return {
        results,
        latency_ms: duration
      };

    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      const errorMessage = lastError.message.toLowerCase();

      // Check if it's a rate limit error
      if (errorMessage.includes('rate limit') || errorMessage.includes('429')) {
        const delay = baseDelay * Math.pow(2, attempt); // Exponential backoff
        console.warn(`⚠️  Rate limit hit on attempt ${attempt + 1}. Retrying in ${delay}ms...`);

        if (attempt < maxRetries - 1) {
          await new Promise(resolve => setTimeout(resolve, delay));
          continue; // Retry
        }
      }

      // For non-rate-limit errors or final retry, log and break
      console.error(`❌ OpenAI API error on attempt ${attempt + 1}:`, lastError.message);

      // Don't retry for non-rate-limit errors
      if (!errorMessage.includes('rate limit') && !errorMessage.includes('429')) {
        break;
      }
    }
  }

  // If we've exhausted all retries or hit a non-retryable error
  const duration = Date.now() - startTime;
  console.error(`❌ Semantic scoring failed for adId=${targetAdId} after ${maxRetries} attempts (${duration}ms)`);

  // Return neutral scores on error
  return {
    results: candidates.map(c => ({
      assetTextId: c.assetTextId,
      assetText: c.assetText,
      relevanceScore: 50, // Neutral score on error
      reasoning: lastError ? `Error: ${lastError.message}` : 'Error during semantic analysis',
      redFlags: ['Analysis failed']
    })),
    latency_ms: duration
  };
}

/**
 * Score semantic relevance of candidate suggestions in parallel batches
 *
 * Uses Promise.all() with configurable batch size to score multiple candidates concurrently.
 * Includes retry logic with exponential backoff for rate limits and circuit breaker pattern
 * for API failure protection.
 *
 * @param targetAdId - The ad ID to score suggestions against
 * @param candidates - Array of candidate suggestions to score
 * @returns Semantic relevance scores for each candidate
 *
 * Environment Variables:
 * - LLM_BATCH_SIZE: Number of concurrent requests per batch (default: 5)
 * - ENABLE_PARALLEL_SCORING: Enable/disable parallel scoring (default: true)
 * - CIRCUIT_BREAKER_THRESHOLD: Number of consecutive failures before opening circuit (default: 3)
 *
 * @example
 * const scores = await scoreSemanticRelevanceParallel("100404", candidates);
 */
export async function scoreSemanticRelevanceParallel(
  targetAdId: string,
  candidates: AggregatedAsset[]
): Promise<SemanticRelevanceResponse> {
  const startTime = Date.now();

  console.log(`\n🚀 [SEMANTIC-PARALLEL] Starting parallel semantic scoring for adId=${targetAdId}`);
  console.log(`🚀 [SEMANTIC-PARALLEL] Total candidates: ${candidates.length}`);
  console.log(`🚀 [SEMANTIC-PARALLEL] Circuit breaker state: ${circuitBreaker.state}`);

  // Check if circuit breaker is open
  if (isCircuitOpen()) {
    console.warn(`⚠️  [SEMANTIC-PARALLEL] Circuit breaker is OPEN - returning fallback scores`);
    const duration = Date.now() - startTime;

    return {
      results: candidates.map(c => ({
        assetTextId: c.assetTextId,
        assetText: c.assetText,
        relevanceScore: 50, // Neutral fallback score
        reasoning: 'Circuit breaker open - API temporarily unavailable',
        redFlags: ['Circuit breaker open']
      })),
      latency_ms: duration
    };
  }

  // Get batch size from environment variable
  const batchSize = Number(process.env.LLM_BATCH_SIZE) || 5;
  console.log(`🚀 [SEMANTIC-PARALLEL] Batch size: ${batchSize}`);

  // Split candidates into batches
  const batches = chunk(candidates, batchSize);
  console.log(`🚀 [SEMANTIC-PARALLEL] Number of batches: ${batches.length}`);

  const allResults: SemanticScore[] = [];
  let totalBatchTime = 0;

  // Process each batch sequentially (to avoid overwhelming rate limits)
  // Within each batch, process in parallel using Promise.all()
  for (let i = 0; i < batches.length; i++) {
    const batch = batches[i];
    const batchStartTime = Date.now();

    console.log(`\n🚀 [SEMANTIC-PARALLEL] Processing batch ${i + 1}/${batches.length} (${batch.length} candidates)`);

    try {
      // Process all candidates in this batch in parallel
      const batchPromises = batch.map(candidate =>
        scoreSemanticRelevance(targetAdId, [candidate])
      );

      const batchResults = await Promise.all(batchPromises);

      // Extract results from each response
      const batchScores = batchResults.flatMap(response => response.results);
      allResults.push(...batchScores);

      const batchDuration = Date.now() - batchStartTime;
      totalBatchTime += batchDuration;

      // Record success in circuit breaker
      recordSuccess();

      console.log(`✓ [SEMANTIC-PARALLEL] Batch ${i + 1} completed in ${batchDuration}ms`);

    } catch (error) {
      const batchDuration = Date.now() - batchStartTime;
      totalBatchTime += batchDuration;

      // Record failure in circuit breaker
      recordFailure();

      console.error(`❌ [SEMANTIC-PARALLEL] Batch ${i + 1} failed after ${batchDuration}ms:`, error);

      // Add neutral scores for failed batch
      const neutralScores = batch.map(candidate => ({
        assetTextId: candidate.assetTextId,
        assetText: candidate.assetText,
        relevanceScore: 50,
        reasoning: `Batch processing error: ${error instanceof Error ? error.message : String(error)}`,
        redFlags: ['Batch processing failed']
      }));

      allResults.push(...neutralScores);
    }
  }

  const totalDuration = Date.now() - startTime;

  // Calculate estimated sequential time for comparison
  // Assume average of 2 seconds per sequential call (based on observed 1-3s range)
  const estimatedSequentialTime = candidates.length * 2000;
  const speedupFactor = estimatedSequentialTime > 0 ? (estimatedSequentialTime / totalDuration).toFixed(1) : 'N/A';

  console.log(`\n✓ [SEMANTIC-PARALLEL] Parallel scoring completed for adId=${targetAdId}`);
  console.log(`🚀 [SEMANTIC-PARALLEL] Total time: ${totalDuration}ms`);
  console.log(`🚀 [SEMANTIC-PARALLEL] Batch processing time: ${totalBatchTime}ms`);
  console.log(`🚀 [SEMANTIC-PARALLEL] Results: ${allResults.length}/${candidates.length} candidates scored`);
  console.log(`📊 [SEMANTIC-PARALLEL] Performance comparison:`);
  console.log(`   - Estimated sequential time: ${estimatedSequentialTime}ms`);
  console.log(`   - Actual parallel time: ${totalDuration}ms`);
  console.log(`   - Speedup factor: ${speedupFactor}x`);

  return {
    results: allResults,
    latency_ms: totalDuration
  };
}

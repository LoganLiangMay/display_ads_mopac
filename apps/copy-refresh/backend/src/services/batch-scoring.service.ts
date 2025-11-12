/**
 * Batch Scoring Service
 *
 * Service layer for optimized batch semantic relevance scoring using OpenAI.
 * Scores multiple candidates in a single LLM call to reduce API costs and improve throughput.
 *
 * Responsibilities:
 * - Score 20-50 candidates in a single API call (vs individual calls)
 * - Handle partial failures gracefully (fallback to individual scoring)
 * - Implement retry logic with exponential backoff for rate limits
 * - Reduce total API calls by 2-10x compared to individual scoring
 *
 * Integration:
 * - Part of Phase 1 RAG Pipeline Epic (Story 11.3)
 * - Works with existing semantic.service.ts types and functions
 * - To be integrated into suggestions.service.ts (Story 11.4)
 */

import type { AggregatedAsset, AdContext } from '../../../types/models.js';
import { SemanticScore, SemanticRelevanceResponse, scoreSemanticRelevance } from './semantic.service.js';
import { openai } from './openai.service.js';
import { SEMANTIC_RELEVANCE_PROMPT } from './prompts.service.js';
import { getAdContext } from './ads.service.js';
import { getAssets } from './assets.service.js';
import { config } from '../config.js';

/**
 * Score semantic relevance for a batch of candidates in a single LLM call
 *
 * Optimized for larger batches (20-50 candidates) with robust error handling.
 * Falls back to individual scoring on API failures or parsing errors.
 *
 * Optimal batch size: 20-50 candidates
 * - Smaller batches: Less cost savings, more API calls
 * - Larger batches: Risk of timeout, token limit issues
 *
 * @param targetAdId - The ad ID to score suggestions against
 * @param candidates - Array of candidates to score (recommended: 20-50)
 * @returns Semantic relevance scores for each candidate
 *
 * @example
 * const scores = await scoreBatchSemanticRelevance("100404", candidates);
 * // Returns: { results: SemanticScore[], latency_ms: number }
 */
export async function scoreBatchSemanticRelevance(
  targetAdId: string,
  candidates: AggregatedAsset[]
): Promise<SemanticRelevanceResponse> {
  const startTime = Date.now();
  const batchSize = candidates.length;

  console.log(`\n📦 [BATCH-SCORING] Starting batch scoring for ${batchSize} candidates (adId=${targetAdId})`);

  // Configuration: Check batch size against recommended maximum
  const maxBatchSize = Number(process.env.BATCH_SCORING_SIZE) || 20;
  if (batchSize > 50) {
    console.warn(`⚠️  [BATCH-SCORING] Batch size ${batchSize} exceeds recommended maximum (50). Consider splitting.`);
  }

  try {
    // Fetch ad context
    const adContext = await getAdContext(targetAdId);
    if (!adContext) {
      console.warn(`⚠️  [BATCH-SCORING] Ad context not found for adId=${targetAdId}`);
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

    console.log(`📦 [BATCH-SCORING] Current ad assets (${adAssetTexts.length}):`);
    adAssetTexts.forEach((text, i) => console.log(`     ${i + 1}. "${text}"`));
    console.log(`📦 [BATCH-SCORING] Batching ${batchSize} candidates for single API call`);

    // Build the prompt for batch scoring
    const prompt = SEMANTIC_RELEVANCE_PROMPT(
      targetAdId,
      adAssetTexts,
      candidates.map(c => c.assetText)
    );

    // Retry logic for OpenAI API calls with exponential backoff
    const maxRetries = 3;
    const baseDelay = 1000; // 1 second
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        console.log(`📦 [BATCH-SCORING] Calling OpenAI API... (attempt ${attempt + 1}/${maxRetries})`);

        // Call OpenAI API with scaled token limit
        // Token limit scales with batch size: 150 tokens per candidate (JSON object + reasoning), capped at 4000
        const maxTokens = Math.min(4000, 200 + batchSize * 150);

        const response = await openai.chat.completions.create({
          model: config.openai.model,
          temperature: 0, // Deterministic scoring
          max_tokens: maxTokens,
          response_format: { type: 'json_object' }, // Ensure valid JSON
          messages: [
            {
              role: 'system',
              content: 'You are an expert ad copy analyst evaluating semantic relevance for Google Ads. You must respond with valid JSON only.'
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

        // Parse JSON response
        const parsed = JSON.parse(content);

        // Validate parsed response has results array
        if (!parsed || !Array.isArray(parsed.results)) {
          throw new Error('OpenAI response missing "results" array');
        }

        // Validate array length matches candidates
        if (parsed.results.length !== candidates.length) {
          console.warn(`⚠️  [BATCH-SCORING] Response length mismatch: expected ${candidates.length}, got ${parsed.results.length}`);
        }

        // Map results to candidates
        const results: SemanticScore[] = candidates.map((candidate, index) => {
          const score = parsed.results[index];
          return {
            assetTextId: candidate.assetTextId,
            assetText: candidate.assetText,
            relevanceScore: score?.score || 0,
            reasoning: score?.reasoning || 'No reasoning provided',
            redFlags: score?.redFlags || []
          };
        });

        const duration = Date.now() - startTime;
        console.log(`✓ [BATCH-SCORING] Batch scoring completed for ${batchSize} candidates (${duration}ms)`);
        console.log(`📦 [BATCH-SCORING] Average time per candidate: ${(duration / batchSize).toFixed(0)}ms`);

        return {
          results,
          latency_ms: duration
        };

      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        const errorMessage = lastError.message.toLowerCase();

        // Retry on rate limit errors (429) with exponential backoff
        if (errorMessage.includes('rate limit') || errorMessage.includes('429')) {
          const delay = baseDelay * Math.pow(2, attempt); // Exponential backoff: 1s, 2s, 4s
          console.warn(`⚠️  [BATCH-SCORING] Rate limit hit on attempt ${attempt + 1}. Retrying in ${delay}ms...`);

          if (attempt < maxRetries - 1) {
            await new Promise(resolve => setTimeout(resolve, delay));
            continue; // Retry
          }
        }

        // For non-rate-limit errors, break immediately (don't retry)
        if (!errorMessage.includes('rate limit') && !errorMessage.includes('429')) {
          console.warn(`⚠️  [BATCH-SCORING] Non-retryable error encountered: ${lastError.message}`);
          break;
        }
      }
    }

    // If batch scoring failed after retries, fall back to individual scoring
    console.warn(`⚠️  [BATCH-SCORING] Batch scoring failed, falling back to individual scoring`);
    console.warn(`⚠️  [BATCH-SCORING] Reason: ${lastError?.message || 'Unknown error'}`);

    return await scoreSemanticRelevance(targetAdId, candidates);

  } catch (error) {
    // Final fallback: return neutral scores if both batch and individual scoring fail
    console.error(`❌ [BATCH-SCORING] Both batch and fallback scoring failed:`, error);
    const duration = Date.now() - startTime;

    return {
      results: candidates.map(c => ({
        assetTextId: c.assetTextId,
        assetText: c.assetText,
        relevanceScore: 50, // Neutral score on error
        reasoning: `Scoring error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        redFlags: ['Scoring failed']
      })),
      latency_ms: duration
    };
  }
}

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
import { openai, MODELS, CONFIG } from './openai.service.js';
import { SEMANTIC_RELEVANCE_PROMPT } from './prompts.service.js';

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
 * Response structure for semantic relevance scoring
 */
export interface SemanticRelevanceResponse {
  results: SemanticScore[];
  latency_ms: number;
}

/**
 * Score semantic relevance of candidate suggestions against a target ad context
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
  const allAssets = getAssets();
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
        model: MODELS.GPT_4O,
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

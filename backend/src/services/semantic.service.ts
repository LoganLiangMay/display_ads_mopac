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

  // Build the prompt
  const prompt = SEMANTIC_RELEVANCE_PROMPT(
    targetAdId,
    adAssetTexts,
    candidates.map(c => c.assetText)
  );

  try {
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

    console.log(
      `✓ Semantic scoring completed for adId=${targetAdId} ` +
      `(${candidates.length} candidates, ${duration}ms)`
    );

    return {
      results,
      latency_ms: duration
    };

  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`❌ Semantic scoring failed for adId=${targetAdId} (${duration}ms):`, error);

    // Return neutral scores on error
    return {
      results: candidates.map(c => ({
        assetTextId: c.assetTextId,
        assetText: c.assetText,
        relevanceScore: 50, // Neutral score on error
        reasoning: 'Error during semantic analysis',
        redFlags: ['Analysis failed']
      })),
      latency_ms: duration
    };
  }
}

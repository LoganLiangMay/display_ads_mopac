/**
 * RAG (Retrieval-Augmented Generation) Service
 *
 * Orchestrates the complete filter-first → vector search → LLM re-rank flow
 * for intelligent asset retrieval using Pinecone + OpenAI embeddings.
 *
 * Flow Overview:
 * 1. Build metadata filter from metric thresholds
 * 2. Generate embedding for target ad context
 * 3. Query Pinecone with filter + vector search (top 50)
 * 4. Parallel LLM re-rank (top 10-20)
 * 5. Combine scores: 40% vector similarity + 60% LLM relevance
 * 6. Return ranked results
 *
 * Graceful Degradation:
 * - Pinecone errors → fallback to Phase 1 parallel scoring
 * - Embedding errors → throw clear error
 * - LLM errors → use vector scores only
 *
 * Part of Epic 11: RAG Pipeline (Story 11.8)
 */

import dotenv from 'dotenv';
import path from 'path';
import type { AggregatedAsset, OptimizationMetric } from '../../../types/models';
import { generateEmbedding } from './embedding.service';
import { queryRelevantAssets, AssetMetadata } from './pinecone.service';
import { scoreBatchSemanticRelevance } from './batch-scoring.service';
import { getSuggestions } from './suggestions.service';
import { getAdContext } from './ads.service';
import { getAssets } from './assets.service';

// Load environment variables from project root
dotenv.config({ path: path.join(__dirname, '../../..', '.env') });

/**
 * Configuration constants for RAG service
 */
const PINECONE_TOP_K = 50; // Retrieve top 50 candidates from Pinecone
const LLM_RERANK_COUNT = 15; // Re-rank top 15 candidates (configurable: 10-20, optimized for batch-scoring reliability)
const VECTOR_WEIGHT = 0.4; // 40% vector similarity
const LLM_WEIGHT = 0.6; // 60% LLM relevance

/**
 * Default metric thresholds for metadata filtering
 */
const DEFAULT_THRESHOLDS: Record<string, any> = {
  CTR: { ctr: 0.05, impressions: 1000 }, // 5% CTR, 1000 impressions
  ROAS: { roas: 2.0, impressions: 1000 }, // 2x ROAS, 1000 impressions
  Conversions: { conversions: 10, impressions: 1000 }, // 10 conversions, 1000 impressions
  Revenue: { revenue: 100, impressions: 1000 }, // $100 revenue, 1000 impressions
};

/**
 * Build Pinecone metadata filter from optimization metric
 *
 * Constructs filter object with quality thresholds based on the metric being optimized.
 * Uses default thresholds if custom thresholds not provided.
 *
 * @param metric - Optimization metric (CTR, ROAS, Conversions, etc.)
 * @param customThresholds - Optional custom threshold overrides
 * @returns Pinecone filter object with $and operator
 *
 * @example
 * const filter = buildMetadataFilter('CTR');
 * // Returns: { $and: [{ CTR: { $gte: 0.05 } }, { impressions: { $gte: 1000 } }] }
 */
export function buildMetadataFilter(
  metric: OptimizationMetric,
  customThresholds?: Record<string, number>
): Record<string, any> {
  // Get default thresholds for metric, or use empty if not defined
  const defaults = DEFAULT_THRESHOLDS[metric] || {};

  // Merge custom thresholds with defaults
  const thresholds = { ...defaults, ...customThresholds };

  // Build filter conditions array
  const conditions: Record<string, any>[] = [];

  // Add each threshold as a filter condition
  Object.entries(thresholds).forEach(([field, value]) => {
    // Pinecone metadata uses PascalCase for some fields (CTR, ROAS)
    // Map lowercase field names to correct Pinecone metadata field names
    const metadataField = field === 'ctr' ? 'CTR' :
                          field === 'roas' ? 'ROAS' :
                          field === 'cvr' ? 'CVR' :
                          field === 'cpc' ? 'CPC' :
                          field === 'cpa' ? 'CPA' :
                          field;

    conditions.push({ [metadataField]: { $gte: value } });
  });

  // Return filter with $and operator (empty array if no conditions)
  return conditions.length > 0 ? { $and: conditions } : {};
}

/**
 * Get relevant asset candidates using RAG pipeline
 *
 * Orchestrates the complete filter-first → vector search → LLM re-rank flow.
 * Falls back to Phase 1 parallel scoring if Pinecone is unavailable.
 *
 * Performance Target: <5s for 50 candidates with re-ranking
 *
 * @param targetAdId - The target ad ID to find replacements for
 * @param metric - Optimization metric (CTR, ROAS, Conversions, etc.)
 * @param customFilters - Optional custom metadata filters
 * @param limit - Number of results to return (default: 10)
 * @returns Array of ranked asset candidates
 *
 * @example
 * const results = await getRelevantCandidates("100404", "ROAS", {}, 10);
 * // Returns: AggregatedAsset[] with finalScore property
 */
export async function getRelevantCandidates(
  targetAdId: string,
  metric: OptimizationMetric,
  customFilters?: Record<string, any>,
  limit: number = 10
): Promise<AggregatedAsset[]> {
  const startTime = Date.now();

  console.log(`\n🔍 [RAG] Starting RAG pipeline for adId=${targetAdId}, metric=${metric}, limit=${limit}`);

  try {
    // Step 1: Build metadata filter
    console.log(`🔍 [RAG] Step 1: Building metadata filter for metric=${metric}`);
    const metadataFilter = buildMetadataFilter(metric, customFilters);
    console.log(`✓ [RAG] Filter built: ${JSON.stringify(metadataFilter)}`);

    // Step 2: Generate embedding for target ad context
    console.log(`🔍 [RAG] Step 2: Generating embedding for target ad`);

    // Fetch ad context to get existing assets
    const adContext = await getAdContext(targetAdId);
    if (!adContext) {
      throw new Error(`Ad context not found for adId=${targetAdId}`);
    }

    // Get asset texts from the target ad
    const allAssets = getAssets();
    const adAssets = allAssets.filter(a => adContext.assetIds.includes(a.assetTextId));
    const adAssetTexts = [...new Set(adAssets.map(a => a.assetText))];

    // Generate embedding from first asset text (or concatenate all)
    const adContextText = adAssetTexts.join(' ');
    if (!adContextText || adContextText.trim().length === 0) {
      throw new Error(`No assets found in ad ${targetAdId}`);
    }

    const { embedding, latency_ms: embeddingLatency } = await generateEmbedding(adContextText);
    console.log(`✓ [RAG] Embedding generated in ${embeddingLatency}ms`);

    // Step 3: Query Pinecone with filter + vector search
    console.log(`🔍 [RAG] Step 3: Querying Pinecone (topK=${PINECONE_TOP_K})`);
    const pineconeStartTime = Date.now();
    const pineconeResults = await queryRelevantAssets(embedding, metadataFilter, PINECONE_TOP_K);
    const pineconeLatency = Date.now() - pineconeStartTime;
    console.log(`✓ [RAG] Pinecone query completed in ${pineconeLatency}ms, returned ${pineconeResults.length} candidates`);

    if (pineconeResults.length === 0) {
      console.warn(`⚠️  [RAG] No candidates found in Pinecone, falling back to Phase 1`);
      return await fallbackToPhase1(targetAdId, metric, limit);
    }

    // Convert Pinecone results to AggregatedAsset format with null-safe mapping
    const candidates: AggregatedAsset[] = pineconeResults.map(result => ({
      assetTextId: parseInt(result.metadata.assetTextId) || 0,
      assetText: result.metadata.text || '',
      assetType: result.metadata.assetType === 'headline' ? 'Headline' : 'Description',
      impressions: result.metadata.impressions || 0,
      clicks: result.metadata.clicks || 0,
      ctr: result.metadata.CTR || 0,
      conversions: result.metadata.conversions || 0,
      cvr: result.metadata.CVR !== undefined ? result.metadata.CVR : 0, // Null-safe CVR mapping
      cpc: result.metadata.CPC || 0,
      cpa: result.metadata.CPA || 0,
      cost: result.metadata.spend || 0,
      revenue: result.metadata.revenue || 0,
      roas: result.metadata.ROAS || 0,
      adsAffected: 1, // Placeholder - Pinecone stores individual ad instances
      adIds: [parseInt(result.metadata.adId) || 0],
      campaign: '', // Not stored in Pinecone metadata
      adGroup: '', // Not stored in Pinecone metadata
    }));

    // Step 4: Parallel LLM re-rank top candidates
    console.log(`🔍 [RAG] Step 4: LLM re-ranking top ${LLM_RERANK_COUNT} candidates`);
    const candidatesToRerank = candidates.slice(0, LLM_RERANK_COUNT);

    let llmScores: Map<string, number> = new Map();

    try {
      const rerankStartTime = Date.now();
      const batchScoreResponse = await scoreBatchSemanticRelevance(targetAdId, candidatesToRerank);
      const rerankLatency = Date.now() - rerankStartTime;

      console.log(`✓ [RAG] LLM re-ranking completed in ${rerankLatency}ms`);

      // Map LLM scores by assetTextId for lookup
      batchScoreResponse.results.forEach((score) => {
        llmScores.set(score.assetTextId, score.relevanceScore);
      });

    } catch (error) {
      console.warn(`⚠️  [RAG] LLM re-ranking failed, using vector scores only:`, error instanceof Error ? error.message : error);
    }

    // Step 5: Combine scores with hybrid formula (40% vector + 60% LLM)
    console.log(`🔍 [RAG] Step 5: Combining scores (${VECTOR_WEIGHT * 100}% vector + ${LLM_WEIGHT * 100}% LLM)`);
    const scoredCandidates = candidates.map((candidate, index) => {
      const vectorScore = pineconeResults[index]?.score || 0; // 0.0 - 1.0
      const vectorScoreNormalized = vectorScore; // Already 0-1

      const llmScore = llmScores.get(candidate.assetTextId) || 0; // 0-100
      const llmScoreNormalized = llmScore / 100; // Convert to 0-1

      // Hybrid scoring: 40% vector + 60% LLM
      const finalScore = (vectorScoreNormalized * VECTOR_WEIGHT) + (llmScoreNormalized * LLM_WEIGHT);
      const finalScoreDisplay = finalScore * 100; // Convert to 0-100 for display

      return {
        ...candidate,
        vectorScore: vectorScore * 100, // For debugging (0-100 scale)
        llmScore: llmScore, // For debugging (0-100 scale)
        finalScore: finalScoreDisplay,
      };
    });

    // Step 6: Sort by finalScore descending and return top limit
    const rankedResults = scoredCandidates.sort((a, b) => (b.finalScore || 0) - (a.finalScore || 0));
    const topResults = rankedResults.slice(0, limit);

    const totalLatency = Date.now() - startTime;
    console.log(`✓ [RAG] RAG pipeline completed in ${totalLatency}ms`);
    console.log(`✓ [RAG] Returning ${topResults.length} ranked candidates`);

    return topResults;

  } catch (error: any) {
    // Check if error is Pinecone-related
    const isPineconeError = error.message?.includes('Pinecone') ||
                           error.message?.includes('pinecone') ||
                           error.message?.includes('query');

    if (isPineconeError) {
      console.warn(`⚠️  [RAG] Pinecone unavailable, falling back to Phase 1: ${error.message}`);
      return await fallbackToPhase1(targetAdId, metric, limit);
    }

    // For other errors (embedding, ad context), re-throw
    console.error(`❌ [RAG] RAG pipeline failed: ${error.message}`);
    throw new Error(`Failed to get relevant candidates: ${error.message}`);
  }
}

/**
 * Fallback to Phase 1 parallel scoring when Pinecone is unavailable
 *
 * Uses existing suggestions.service.ts logic with filter-first and
 * parallel LLM scoring for zero downtime when Pinecone fails.
 *
 * @param targetAdId - The target ad ID
 * @param metric - Optimization metric
 * @param limit - Number of results to return
 * @returns Array of ranked asset candidates from Phase 1 flow
 */
export async function fallbackToPhase1(
  targetAdId: string,
  metric: OptimizationMetric,
  limit: number
): Promise<AggregatedAsset[]> {
  console.log(`🔄 [RAG] Falling back to Phase 1 parallel scoring`);
  console.log(`🔄 [RAG] Using filter-first + parallel LLM scoring from suggestions.service.ts`);

  try {
    const { suggestions } = await getSuggestions(targetAdId, metric, limit);
    console.log(`✓ [RAG] Phase 1 fallback returned ${suggestions.length} suggestions`);
    return suggestions;
  } catch (error: any) {
    console.error(`❌ [RAG] Phase 1 fallback also failed: ${error.message}`);
    throw new Error(`Both RAG and Phase 1 fallback failed: ${error.message}`);
  }
}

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

import type { AggregatedAsset, OptimizationMetric } from '../../../types/models.js';
import { generateEmbedding } from './embedding.service.js';
import { queryRelevantAssets, AssetMetadata } from './pinecone.service.js';
import { getSuggestions } from './suggestions.service.js';
import { getAdContext } from './ads.service.js';
import { getAssets } from './assets.service.js';
import { aggregateAssets } from '../utils/aggregate-assets.js';

/**
 * Configuration constants for RAG service
 */
const PINECONE_TOP_K = 50; // Retrieve top 50 candidates from Pinecone
const BASELINE_CLICKS = 100; // Minimum clicks required for statistical validity
const MIN_VECTOR_SIMILARITY = 0.60; // Minimum 60% cosine similarity - ensures relevance
const ROAS_WEIGHT = 0.4; // Weight for ROAS in composite score (40%)
const SIMILARITY_WEIGHT = 0.6; // Weight for similarity in composite score (60%)

/**
 * Build Pinecone metadata filter with baseline quality threshold
 *
 * Uses a simple baseline: clicks >= 100 for statistical validity.
 * Re-ranking by performance metric happens after vector search.
 *
 * @returns Pinecone filter object with baseline quality filter
 *
 * @example
 * const filter = buildMetadataFilter();
 * // Returns: { clicks: { $gte: 100 } }
 */
export function buildMetadataFilter(): Record<string, any> {
  return { clicks: { $gte: BASELINE_CLICKS } };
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
 * @param targetAssetText - The specific asset text to find replacements for (NOT all ad assets)
 * @param metric - Optimization metric (CTR, ROAS, Conversions, etc.)
 * @param customFilters - Optional custom metadata filters
 * @param limit - Number of results to return (default: 10)
 * @returns Array of ranked asset candidates
 *
 * @example
 * const results = await getRelevantCandidates("100404", "Durable Sport Watches", "ROAS", {}, 10);
 * // Returns: AggregatedAsset[] with finalScore property
 */
export async function getRelevantCandidates(
  targetAdId: string,
  targetAssetText: string,
  metric: OptimizationMetric,
  customFilters?: Record<string, any>,
  limit: number = 10
): Promise<AggregatedAsset[]> {
  const startTime = Date.now();

  console.log(`\n🔍 [RAG] Starting RAG pipeline for adId=${targetAdId}, metric=${metric}, limit=${limit}`);

  try {
    // Step 0: Get aggregated assets for true cross-ad performance ranking
    console.log(`🔍 [RAG] Step 0: Computing aggregated metrics for anti-cherry-picking`);
    const allAssets = await getAssets();
    const aggregatedAssets = aggregateAssets(allAssets);
    console.log(`✓ [RAG] Computed ${aggregatedAssets.length} aggregated assets`);

    // Step 1: Build metadata filter (baseline quality only)
    console.log(`🔍 [RAG] Step 1: Building baseline quality filter (clicks >= ${BASELINE_CLICKS})`);
    const metadataFilter = buildMetadataFilter();
    console.log(`✓ [RAG] Filter built: ${JSON.stringify(metadataFilter)}`);

    // Step 2: Generate embedding for target asset (NOT all ad assets)
    console.log(`🔍 [RAG] Step 2: Generating embedding for target asset: "${targetAssetText}"`);

    if (!targetAssetText || targetAssetText.trim().length === 0) {
      throw new Error(`Target asset text is empty`);
    }

    const { embedding, latency_ms: embeddingLatency } = await generateEmbedding(targetAssetText);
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

    // Convert Pinecone results and deduplicate by assetText
    // Look up aggregated metrics for each result
    // NOTE: Deduplication removed in Story 1.9 - Pinecone now stores only unique headlines
    console.log(`🔍 [RAG] Step 3.5: Looking up aggregated metrics for ${pineconeResults.length} results`);

    const candidates: Array<AggregatedAsset & { vectorScore: number }> = [];

    for (const result of pineconeResults) {
      const assetText = result.metadata.assetText || '';
      const vectorScore = result.score || 0;

      // Look up aggregated metrics for this asset text
      const aggregatedMetrics = aggregatedAssets.find(agg => agg.assetText === assetText);

      if (!aggregatedMetrics) {
        console.warn(`⚠️  [RAG] No aggregated metrics found for "${assetText}", skipping`);
        continue;
      }

      // Use aggregated metrics (true cross-ad performance) with vector score
      candidates.push({
        ...aggregatedMetrics, // Use aggregated metrics for ranking
        vectorScore, // Attach vector score for filtering
      });
    }

    console.log(`✓ [RAG] Retrieved ${candidates.length} unique candidates from Pinecone (no deduplication needed)`);

    // Step 4: Re-rank by AGGREGATED performance metric (not vector similarity, not individual metrics)
    console.log(`🔍 [RAG] Step 4: Re-ranking ${candidates.length} candidates by AGGREGATED ${metric}`);

    const scoredCandidates = candidates.map(candidate => {
      // Vector score already stored in candidate (0.0 - 1.0)
      // Get performance metric value from AGGREGATED metrics (cross-ad performance)
      const performanceValue = (() => {
        if (metric === 'CTR') return candidate.ctr;
        if (metric === 'ROAS') return candidate.roas;
        if (metric === 'CVR') return candidate.cvr;
        if (metric === 'Conversions') return candidate.conversions;
        if (metric === 'Revenue') return candidate.revenue;
        if (metric === 'CPC') return candidate.cpc;
        if (metric === 'CPA') return candidate.cpa;
        if (metric === 'Clicks') return candidate.clicks;
        if (metric === 'Impressions') return candidate.impressions;
        if (metric === 'Cost') return candidate.cost;
        return candidate.roas; // Default to ROAS
      })();

      return {
        ...candidate,
        vectorScore: candidate.vectorScore * 100, // Convert to 0-100 scale for display
        performanceValue,
        finalScore: performanceValue, // Rank by AGGREGATED performance, not vector similarity
      };
    });

    // Step 5: Filter by minimum similarity threshold (ensures relevance)
    console.log(`🔍 [RAG] Step 5: Filtering by ${MIN_VECTOR_SIMILARITY * 100}%+ similarity`);

    // DEBUG: Show top 10 candidates by ROAS with their similarity scores
    console.log(`📊 [RAG] Top 10 candidates by ROAS (before similarity filter):`);
    scoredCandidates.slice(0, 10).forEach((c, idx) => {
      console.log(`     ${idx + 1}. \"${c.assetText.substring(0, 35)}...\" | ROAS=${c.performanceValue.toFixed(2)} | Sim=${c.vectorScore.toFixed(1)}%`);
    });

    const relevantCandidates = scoredCandidates.filter(
      c => c.assetText !== targetAssetText && // Exclude exact same text
           c.vectorScore < 98 && // Exclude near-duplicates (>98% similarity)
           c.vectorScore >= MIN_VECTOR_SIMILARITY * 100 // Minimum similarity threshold
    );

    console.log(`✓ [RAG] Filtered to ${relevantCandidates.length} candidates above ${MIN_VECTOR_SIMILARITY * 100}% similarity`);

    if (relevantCandidates.length === 0) {
      console.warn(`⚠️  [RAG] No candidates met ${MIN_VECTOR_SIMILARITY * 100}% similarity threshold - returning empty results`);
      const totalLatency = Date.now() - startTime;
      console.log(`✓ [RAG] RAG pipeline completed in ${totalLatency}ms (no results)`);
      return [];
    }

    // Step 6: Calculate weighted composite score (balances similarity + ROAS)
    console.log(`🔍 [RAG] Step 6: Calculating weighted scores (${SIMILARITY_WEIGHT * 100}% similarity + ${ROAS_WEIGHT * 100}% ROAS)`);

    // Find min/max ROAS for normalization
    const roasValues = relevantCandidates.map(c => c.performanceValue);
    const minROAS = Math.min(...roasValues);
    const maxROAS = Math.max(...roasValues);
    const roasRange = maxROAS - minROAS || 1; // Avoid division by zero

    const weightedCandidates = relevantCandidates.map(c => {
      // Normalize ROAS to 0-1 scale
      const normalizedROAS = (c.performanceValue - minROAS) / roasRange;

      // Normalize similarity to 0-1 scale (already 0-100, divide by 100)
      const normalizedSimilarity = c.vectorScore / 100;

      // Calculate weighted composite score
      const compositeScore = (normalizedROAS * ROAS_WEIGHT) + (normalizedSimilarity * SIMILARITY_WEIGHT);

      return {
        ...c,
        compositeScore,
        normalizedROAS,
        normalizedSimilarity
      };
    });

    // Step 7: Sort by composite score and return top N
    const topResults = weightedCandidates
      .sort((a, b) => b.compositeScore - a.compositeScore)
      .slice(0, limit);

    console.log(`✓ [RAG] Top ${topResults.length} results by weighted score:`);
    topResults.forEach((r, idx) => {
      console.log(`     ${idx + 1}. "${r.assetText.substring(0, 35)}..." | Score=${(r.compositeScore * 100).toFixed(1)} | ${metric}=${r.performanceValue.toFixed(2)} | Sim=${r.vectorScore.toFixed(1)}%`);
    });

    const totalLatency = Date.now() - startTime;
    console.log(`✓ [RAG] RAG pipeline completed in ${totalLatency}ms`);
    console.log(`✓ [RAG] Returning ${topResults.length} ranked candidates`);

    // Return as AggregatedAsset[] (removing extra scoring properties)
    return topResults as AggregatedAsset[];

  } catch (error: any) {
    // No fallback - let errors surface to see what's failing
    console.error(`❌ [RAG] RAG pipeline failed: ${error.message}`);
    throw new Error(`RAG pipeline failed: ${error.message}`);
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

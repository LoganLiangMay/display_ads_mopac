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
import { getSuggestions } from './suggestions.service';
import { getAdContext } from './ads.service';
import { getAssets } from './assets.service';

// Load environment variables from project root
dotenv.config({ path: path.join(__dirname, '../../..', '.env') });

/**
 * Configuration constants for RAG service
 */
const PINECONE_TOP_K = 50; // Retrieve top 50 candidates from Pinecone
const BASELINE_CLICKS = 100; // Minimum clicks required for statistical validity
const MIN_VECTOR_SIMILARITY = 0.50; // Minimum 50% cosine similarity to be considered relevant
const PREFERRED_VECTOR_SIMILARITY = 0.70; // Preferred 70% similarity (log warning if below)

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

    // Convert Pinecone results to AggregatedAsset format with null-safe mapping
    // Store vector score directly to avoid index mismatch bugs
    const candidatesWithNull = pineconeResults.map(result => {
      // Validate and convert assetTextId
      const assetTextId = Number(result.metadata.assetTextId);
      if (isNaN(assetTextId)) {
        console.warn(`⚠️  [RAG] Invalid assetTextId: ${result.metadata.assetTextId}, skipping candidate`);
        return null;
      }

      return {
        assetTextId,
        assetText: result.metadata.assetText || '',
        assetType: result.metadata.assetType === 'Headline' ? 'Headline' : 'Description',
        impressions: result.metadata.impressions || 0,
        clicks: result.metadata.clicks || 0,
        ctr: (result.metadata.ctr || 0) * 100, // Convert from decimal to percentage (0.052 → 5.2)
        conversions: result.metadata.conversions || 0,
        cvr: (result.metadata.cvr !== undefined ? result.metadata.cvr : 0) * 100, // Convert from decimal to percentage
        cpc: result.metadata.cpc || 0,
        cpa: result.metadata.cpa || 0,
        cost: result.metadata.cost || 0,
        revenue: result.metadata.revenue || 0,
        roas: result.metadata.roas || 0,
        adsAffected: 1, // Pinecone stores individual ad instances (not aggregated)
        adIds: [] as number[], // Don't include adId - this is aggregated data
        campaign: '', // Not stored in Pinecone
        adGroup: '', // Not stored in Pinecone
        vectorScore: result.score || 0, // Store vector score directly (0.0 - 1.0)
      };
    });

    const candidates = candidatesWithNull.filter((c): c is NonNullable<typeof c> => c !== null);

    // Step 4: Re-rank by performance metric (not vector similarity)
    console.log(`🔍 [RAG] Step 4: Re-ranking ${candidates.length} candidates by ${metric}`);

    const scoredCandidates = candidates.map(candidate => {
      // Vector score already stored in candidate (0.0 - 1.0)
      // Get performance metric value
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
        if (metric === 'Spend') return candidate.cost;
        return candidate.roas; // Default to ROAS
      })();

      return {
        ...candidate,
        vectorScore: candidate.vectorScore * 100, // Convert to 0-100 scale for display
        performanceValue,
        finalScore: performanceValue, // Rank by performance, not vector similarity
      };
    });

    // Step 5: Filter by minimum vector similarity AND exclude exact duplicates
    const relevantCandidates = scoredCandidates.filter(
      c => (c.vectorScore / 100) >= MIN_VECTOR_SIMILARITY &&
           c.assetText !== targetAssetText // Exclude exact same text
    );

    console.log(`✓ [RAG] Filtered to ${relevantCandidates.length} candidates above ${MIN_VECTOR_SIMILARITY * 100}% similarity (excluding original asset)`);

    if (relevantCandidates.length === 0) {
      console.warn(`⚠️  [RAG] No candidates met ${MIN_VECTOR_SIMILARITY * 100}% similarity threshold - returning empty results`);
      const totalLatency = Date.now() - startTime;
      console.log(`✓ [RAG] RAG pipeline completed in ${totalLatency}ms (no results)`);
      return [];
    }

    // Check if results are below preferred threshold
    const belowPreferred = relevantCandidates.filter(c => (c.vectorScore / 100) < PREFERRED_VECTOR_SIMILARITY);
    if (belowPreferred.length === relevantCandidates.length) {
      console.warn(`⚠️  [RAG] All candidates are below preferred ${PREFERRED_VECTOR_SIMILARITY * 100}% similarity threshold (range: ${MIN_VECTOR_SIMILARITY * 100}%-${PREFERRED_VECTOR_SIMILARITY * 100}%)`);
    }

    // Step 6: Sort by performance metric descending and return top limit
    const rankedResults = relevantCandidates.sort((a, b) => b.performanceValue - a.performanceValue);
    const topResults = rankedResults.slice(0, limit);

    console.log(`✓ [RAG] Top ${topResults.length} results by ${metric}:`)
    topResults.forEach((r, idx) => {
      console.log(`     ${idx + 1}. "${r.assetText.substring(0, 50)}..." | ${metric}=${r.performanceValue.toFixed(2)} | Vector=${r.vectorScore.toFixed(1)}%`);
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

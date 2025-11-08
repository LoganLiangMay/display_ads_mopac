/**
 * API Routes
 * Defines all API endpoints for the application
 */

import { Router, Request, Response } from 'express';
import { getHeadlines, getHeadlinesCount, isDataLoaded } from '../services/headlines.service';
import { generateSuggestion, generateVariants } from '../services/openai.service';
import { generateVariants as generateAssetVariants } from '../services/variants.service';
import { getAssets, isAssetsDataLoaded } from '../services/assets.service';
import { applyFilters, AssetFilters } from '../utils/filters';
import { applySorting, SortableField, SortDirection } from '../utils/sorting';
import { applyPagination } from '../utils/pagination';
import { getAdContext } from '../services/ads.service';
import { getSuggestions } from '../services/suggestions.service';
import { scoreSemanticRelevance, scoreSemanticRelevanceParallel } from '../services/semantic.service';
import { scoreBatchSemanticRelevance } from '../services/batch-scoring.service';
import { getRelevantCandidates } from '../services/rag.service';

const router = Router();

/**
 * GET /api/headlines
 * Returns all headlines data
 */
router.get('/headlines', (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Check if data is loaded
    if (!isDataLoaded()) {
      console.error('[API] Headlines data not loaded');
      res.status(500).json({
        error: 'Failed to load headlines data'
      });
      return;
    }

    // Get all headlines
    const headlines = getHeadlines();
    const count = getHeadlinesCount();

    // Send response
    res.json({
      headlines,
      count
    });

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] GET /api/headlines 200 ${latency}ms`);

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] GET /api/headlines 500 ${latency}ms`);
    console.error('Error:', error);

    res.status(500).json({
      error: 'Failed to load headlines data'
    });
  }
});

/**
 * GET /api/assets
 * Returns assets with filtering, sorting, and pagination
 */
router.get('/assets', (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Check if data is loaded
    if (!isAssetsDataLoaded()) {
      console.error('[API] Assets data not loaded');
      res.status(500).json({
        error: 'Failed to load assets data'
      });
      return;
    }

    // Extract and parse query parameters
    const {
      page,
      limit,
      sortBy,
      sortDirection,
      assetText,
      assetType,
      campaign,
      adGroup,
      impressionsMin,
      impressionsMax,
      clicksMin,
      clicksMax,
      ctrMin,
      ctrMax,
      conversionsMin,
      conversionsMax,
      cvrMin,
      cvrMax,
      cpcMin,
      cpcMax,
      costMin,
      costMax,
      revenueMin,
      revenueMax,
      roasMin,
      roasMax,
    } = req.query;

    // Parse and validate numeric parameters
    const parsedPage = page ? parseInt(page as string, 10) : 1;
    const parsedLimit = limit ? parseInt(limit as string, 10) : 50;

    if (parsedPage < 1) {
      res.status(400).json({
        error: 'page must be >= 1',
        code: 'INVALID_PAGE'
      });
      return;
    }

    if (parsedLimit < 1 || parsedLimit > 2000) {
      res.status(400).json({
        error: 'limit must be between 1 and 2000',
        code: 'INVALID_LIMIT'
      });
      return;
    }

    // Validate sortDirection
    const parsedSortDirection = (sortDirection as SortDirection) || 'asc';
    if (parsedSortDirection !== 'asc' && parsedSortDirection !== 'desc') {
      res.status(400).json({
        error: 'sortDirection must be "asc" or "desc"',
        code: 'INVALID_SORT_DIRECTION'
      });
      return;
    }

    // Validate sortBy field name if provided
    const validSortFields = [
      'id', 'assetText', 'assetTextId', 'assetType', 'impressions', 'clicks', 'ctr',
      'conversions', 'cvr', 'cpc', 'cpa', 'costPerConversion',
      'revenuePerConversion', 'revenue', 'cost', 'roas',
      'pinPosition', 'campaign', 'adGroup', 'adId'
    ];
    const parsedSortBy = sortBy as SortableField | undefined;
    if (parsedSortBy && !validSortFields.includes(parsedSortBy)) {
      res.status(400).json({
        error: `Invalid sortBy field: "${parsedSortBy}". Valid fields: ${validSortFields.join(', ')}`,
        code: 'INVALID_SORT_FIELD'
      });
      return;
    }

    // Helper function to safely parse float (returns undefined if NaN)
    const parseFloatSafe = (value: string | undefined): number | undefined => {
      if (!value) return undefined;
      const parsed = parseFloat(value);
      return isNaN(parsed) ? undefined : parsed;
    };

    // Build filters object with validated numeric values
    const filters: AssetFilters = {
      assetText: assetText as string | undefined,
      assetType: assetType as 'Headline' | 'Description' | undefined,
      campaign: campaign as string | undefined,
      adGroup: adGroup as string | undefined,
      impressionsMin: parseFloatSafe(impressionsMin as string),
      impressionsMax: parseFloatSafe(impressionsMax as string),
      clicksMin: parseFloatSafe(clicksMin as string),
      clicksMax: parseFloatSafe(clicksMax as string),
      ctrMin: parseFloatSafe(ctrMin as string),
      ctrMax: parseFloatSafe(ctrMax as string),
      conversionsMin: parseFloatSafe(conversionsMin as string),
      conversionsMax: parseFloatSafe(conversionsMax as string),
      cvrMin: parseFloatSafe(cvrMin as string),
      cvrMax: parseFloatSafe(cvrMax as string),
      cpcMin: parseFloatSafe(cpcMin as string),
      cpcMax: parseFloatSafe(cpcMax as string),
      costMin: parseFloatSafe(costMin as string),
      costMax: parseFloatSafe(costMax as string),
      revenueMin: parseFloatSafe(revenueMin as string),
      revenueMax: parseFloatSafe(revenueMax as string),
      roasMin: parseFloatSafe(roasMin as string),
      roasMax: parseFloatSafe(roasMax as string),
    };

    // Get all assets
    let assets = getAssets();

    // Apply filters
    assets = applyFilters(assets, filters);

    // Apply sorting
    assets = applySorting(assets, parsedSortBy, parsedSortDirection);

    // Apply pagination
    const result = applyPagination(assets, parsedPage, parsedLimit);

    // Send response
    res.json(result);

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] GET /api/assets 200 ${latency}ms`);

    // Warn if latency exceeds target (NFR1: <2s)
    if (latency >= 2000) {
      console.warn(`⚠️  Assets API latency (${latency}ms) exceeds target of <2000ms`);
    }

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] GET /api/assets 500 ${latency}ms`);
    console.error('Error:', error);

    res.status(500).json({
      error: 'Failed to load assets data'
    });
  }
});

/**
 * POST /api/suggestions
 * Story 9.1: Generates replacement suggestions for multiple assets based on optimization metric
 * OR (legacy): Generates a single AI-powered headline replacement
 */
router.post('/suggestions', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract request body fields
    const { original_headline, context, assetIds, optimizationMetric } = req.body;

    // Story 9.1: Bulk suggestions with optimization metric
    if (assetIds && optimizationMetric) {
      // Validate assetIds
      if (!Array.isArray(assetIds) || assetIds.length === 0) {
        res.status(400).json({
          error: 'assetIds must be a non-empty array',
          code: 'INVALID_ASSET_IDS'
        });
        return;
      }

      // Validate optimizationMetric
      const validMetrics = ['Impressions', 'Clicks', 'Conversions', 'CTR', 'ROAS', 'CVR', 'CPC', 'CPA', 'Revenue', 'Spend'];
      if (!validMetrics.includes(optimizationMetric)) {
        res.status(400).json({
          error: `Invalid optimization metric: ${optimizationMetric}. Valid options: ${validMetrics.join(', ')}`,
          code: 'INVALID_METRIC'
        });
        return;
      }

      // Get all assets to look up each asset's adId
      const allAssets = getAssets();

      // Read feature flags once (avoid duplication)
      const filterFirstEnabled = process.env.FILTER_FIRST_ENABLED === 'true';
      const enableBatchScoring = process.env.ENABLE_BATCH_SCORING === 'true';
      const enableParallelScoring = process.env.ENABLE_PARALLEL_SCORING === 'true';
      const useRagPipeline = process.env.USE_RAG_PIPELINE === 'true';

      // Map each selected assetId to a suggestion deduplicated against its own ad
      const results = [];
      const usedSuggestions = new Set<string>(); // Track used suggestions globally to avoid duplicates

      for (let i = 0; i < assetIds.length; i++) {
        const assetId = assetIds[i];
        let pipelineUsed: 'rag' | 'phase1' | 'original' = 'phase1';
        let fallbackOccurred = false;
        let fallbackReason: string | undefined;

        // Find the asset to get its adId
        const asset = allAssets.find(a => a.id.toString() === assetId);

        if (!asset) {
          results.push({
            assetId: assetId,
            suggestion: 'No suggestions available',
            metrics: null
          });
          continue;
        }

        const assetStartTime = Date.now();

        // RAG Pipeline Path
        if (useRagPipeline) {
          try {
            console.log(`\n🔍 [RAG] Processing assetId=${assetId} (adId=${asset.adId}, text="${asset.assetText}") using RAG pipeline`);

            const ragCandidates = await getRelevantCandidates(
              asset.adId.toString(),
              asset.assetText, // Use ONLY this specific asset's text for semantic matching
              optimizationMetric,
              {}, // No custom filters for now
              10  // Get top 10 candidates
            );

            // Filter out already-used suggestions
            const unusedCandidates = ragCandidates.filter(
              c => !usedSuggestions.has(c.assetText)
            );

            if (unusedCandidates.length === 0) {
              console.log(`⚠️  [RAG] No unused candidates available`);
              results.push({
                assetId: assetId,
                suggestion: 'No suggestions available',
                metrics: null,
                relevanceScore: null,
                reasoning: null
              });
              pipelineUsed = 'rag';
              const assetLatency = Date.now() - assetStartTime;
              console.log(`✓ [RAG] Asset processed in ${assetLatency}ms (pipeline: ${pipelineUsed})`);
              continue;
            }

            // Pick the top unused candidate (already ranked by RAG)
            const bestCandidate = unusedCandidates[0];

            console.log(`✅ [RAG] Selected: "${bestCandidate.assetText}" (Score: ${bestCandidate.finalScore?.toFixed(1) || 'N/A'})`);

            usedSuggestions.add(bestCandidate.assetText);

            // Check if this is a true RAG result (has vectorScore) or a fallback result
            const hasVectorScore = 'vectorScore' in bestCandidate && bestCandidate.vectorScore !== undefined;
            const scoreValue = hasVectorScore ? Math.round(bestCandidate.vectorScore) : 100; // Fallback results get 100 (passed filter)

            results.push({
              assetId: assetId,
              suggestion: bestCandidate.assetText,
              metrics: {
                impressions: bestCandidate.impressions,
                clicks: bestCandidate.clicks,
                ctr: bestCandidate.ctr,
                conversions: bestCandidate.conversions,
                cvr: bestCandidate.cvr,
                revenue: bestCandidate.revenue,
                roas: bestCandidate.roas,
              },
              relevanceScore: scoreValue,
              reasoning: hasVectorScore
                ? 'Selected via RAG pipeline (Pinecone vector similarity)'
                : 'Selected via Phase 1 fallback (performance-based)',
              combinedScore: scoreValue
            });

            pipelineUsed = 'rag';
            const assetLatency = Date.now() - assetStartTime;
            console.log(`✓ [RAG] Asset processed in ${assetLatency}ms (pipeline: ${pipelineUsed})`);
            continue;

          } catch (error: any) {
            console.error(`❌ [RAG] RAG pipeline failed for assetId=${assetId}: ${error.message}`);
            console.log(`🔄 [RAG] Falling back to Phase 1 for assetId=${assetId}`);
            fallbackOccurred = true;
            fallbackReason = error.message;
            // Fall through to Phase 1 below
          }
        }

        // Phase 1 Pipeline Path (fallback or default)
        // Get more suggestions than needed for semantic filtering
        const suggestionsResponse = await getSuggestions(
          asset.adId.toString(),
          optimizationMetric,
          20 // Get top 20 candidates for semantic filtering
        );

        // Filter out already-used suggestions
        const unusedSuggestions = suggestionsResponse.suggestions.filter(
          s => !usedSuggestions.has(s.assetText)
        );

        if (unusedSuggestions.length === 0) {
          results.push({
            assetId: assetId,
            suggestion: 'No suggestions available',
            metrics: null,
            relevanceScore: null,
            reasoning: null
          });
          pipelineUsed = fallbackOccurred ? 'phase1' : 'phase1';
          const assetLatency = Date.now() - assetStartTime;
          console.log(`✓ [PHASE1] Asset processed in ${assetLatency}ms (pipeline: ${pipelineUsed}, fallback: ${fallbackOccurred})`);
          continue;
        }

        // Apply semantic filtering to rank by relevance
        console.log(`\n📊 [PHASE1] Processing assetId=${assetId} (adId=${asset.adId})`);
        console.log(`📊 [PHASE1] Feature flags: filter_first=${filterFirstEnabled}, batch_scoring=${enableBatchScoring}, parallel_scoring=${enableParallelScoring}`);
        console.log(`📊 [PHASE1] Candidate counts: unused=${unusedSuggestions.length}, scoring=${Math.min(unusedSuggestions.length, 10)}`);
        if (fallbackOccurred) {
          console.log(`📊 [PHASE1] Fallback from RAG: ${fallbackReason}`);
        }

        // Scoring priority: batch > parallel > sequential
        const scoringStartTime = Date.now();
        let semanticScores;
        let scoringMode: string;

        if (enableBatchScoring) {
          // Batch scoring: score all candidates in single LLM call
          semanticScores = await scoreBatchSemanticRelevance(
            asset.adId.toString(),
            unusedSuggestions.slice(0, 10) // Score top 10 candidates
          );
          scoringMode = 'batch';
        } else if (enableParallelScoring) {
          // Parallel scoring: score candidates with batched parallel calls
          semanticScores = await scoreSemanticRelevanceParallel(
            asset.adId.toString(),
            unusedSuggestions.slice(0, 10) // Score top 10 candidates
          );
          scoringMode = 'parallel';
        } else {
          // Sequential scoring: score candidates one by one
          semanticScores = await scoreSemanticRelevance(
            asset.adId.toString(),
            unusedSuggestions.slice(0, 10) // Score top 10 candidates
          );
          scoringMode = 'sequential';
        }

        const scoringTime = Date.now() - scoringStartTime;
        console.log(`📊 [PHASE1] Semantic scoring completed in ${scoringTime}ms (${scoringMode} mode)`);

        // Combine performance score (normalized) with relevance score
        // Performance weight: 40%, Relevance weight: 60%
        const maxMetric = Math.max(...unusedSuggestions.slice(0, 10).map(s => {
          if (optimizationMetric === 'CTR') return s.ctr;
          if (optimizationMetric === 'ROAS') return s.roas;
          if (optimizationMetric === 'CVR') return s.cvr;
          if (optimizationMetric === 'Conversions') return s.conversions;
          if (optimizationMetric === 'Revenue') return s.revenue;
          return s.roas;
        }));

        const scoredCandidates = unusedSuggestions.slice(0, 10).map((sug, idx) => {
          const performanceMetric = (() => {
            if (optimizationMetric === 'CTR') return sug.ctr;
            if (optimizationMetric === 'ROAS') return sug.roas;
            if (optimizationMetric === 'CVR') return sug.cvr;
            if (optimizationMetric === 'Conversions') return sug.conversions;
            if (optimizationMetric === 'Revenue') return sug.revenue;
            return sug.roas;
          })();

          const normalizedPerformance = maxMetric > 0 ? (performanceMetric / maxMetric) * 100 : 0;
          const relevance = semanticScores.results[idx]?.relevanceScore || 0;
          const combinedScore = (normalizedPerformance * 0.4) + (relevance * 0.6);

          return {
            suggestion: sug,
            semanticScore: semanticScores.results[idx],
            combinedScore
          };
        });

        console.log(`📊 [PHASE1] Combined scores (Performance 40% + Relevance 60%):`);
        scoredCandidates.forEach((c, idx) => {
          const perfMetric = (() => {
            if (optimizationMetric === 'CTR') return c.suggestion.ctr;
            if (optimizationMetric === 'ROAS') return c.suggestion.roas;
            if (optimizationMetric === 'CVR') return c.suggestion.cvr;
            return c.suggestion.roas;
          })();
          console.log(`     ${idx + 1}. "${c.suggestion.assetText}"`);
          console.log(`        Performance: ${perfMetric.toFixed(2)} | Relevance: ${c.semanticScore.relevanceScore} | Combined: ${c.combinedScore.toFixed(1)}`);
        });

        // Filter out low-relevance suggestions (< 50)
        const relevantCandidates = scoredCandidates.filter(
          c => c.semanticScore.relevanceScore >= 50
        );

        console.log(`📊 [PHASE1] Filtered to ${relevantCandidates.length} candidates with relevance >= 50`);

        if (relevantCandidates.length === 0) {
          // No relevant suggestions found
          results.push({
            assetId: assetId,
            suggestion: 'No relevant suggestions available',
            metrics: null,
            relevanceScore: null,
            reasoning: 'All candidates scored below relevance threshold (50)'
          });
          pipelineUsed = 'phase1';
          const assetLatency = Date.now() - assetStartTime;
          console.log(`✓ [PHASE1] Asset processed in ${assetLatency}ms (pipeline: ${pipelineUsed}, fallback: ${fallbackOccurred})`);
          continue;
        }

        // Sort by combined score and pick the best
        relevantCandidates.sort((a, b) => b.combinedScore - a.combinedScore);
        const bestCandidate = relevantCandidates[0];

        console.log(`✅ [PHASE1] Selected: "${bestCandidate.suggestion.assetText}" (Score: ${bestCandidate.combinedScore.toFixed(1)})`);

        usedSuggestions.add(bestCandidate.suggestion.assetText);
        results.push({
          assetId: assetId,
          suggestion: bestCandidate.suggestion.assetText,
          metrics: {
            impressions: bestCandidate.suggestion.impressions,
            clicks: bestCandidate.suggestion.clicks,
            ctr: bestCandidate.suggestion.ctr,
            conversions: bestCandidate.suggestion.conversions,
            cvr: bestCandidate.suggestion.cvr,
            revenue: bestCandidate.suggestion.revenue,
            roas: bestCandidate.suggestion.roas,
          },
          relevanceScore: bestCandidate.semanticScore.relevanceScore,
          reasoning: bestCandidate.semanticScore.reasoning,
          combinedScore: Math.round(bestCandidate.combinedScore)
        });

        pipelineUsed = 'phase1';
        const assetLatency = Date.now() - assetStartTime;
        console.log(`✓ [PHASE1] Asset processed in ${assetLatency}ms (pipeline: ${pipelineUsed}, fallback: ${fallbackOccurred})`);
      }

      // Send response
      res.json(results);

      // Log request performance with breakdown
      const latency = Date.now() - startTime;
      const timestamp = new Date().toISOString();

      console.log(`\n[${timestamp}] POST /api/suggestions (bulk) 200 ${latency}ms - ${results.length} suggestions`);
      console.log(`📊 [PERFORMANCE] Feature flags: rag_pipeline=${useRagPipeline}, filter_first=${filterFirstEnabled}, batch_scoring=${enableBatchScoring}, parallel_scoring=${enableParallelScoring}`);
      console.log(`📊 [PERFORMANCE] Pipeline: ${useRagPipeline ? 'RAG' : 'Phase 1'}`);
      console.log(`📊 [PERFORMANCE] Total assets processed: ${assetIds.length}`);
      console.log(`📊 [PERFORMANCE] Average time per asset: ${Math.round(latency / assetIds.length)}ms`);

      // Warn if latency exceeds target
      if (latency >= 5000) {
        console.warn(`⚠️  Request latency (${latency}ms) exceeds 5s target (NFR3)`);
      }

      return;
    }

    // Legacy: Single headline suggestion via AI
    if (!original_headline) {
      res.status(400).json({
        error: 'original_headline or assetIds+optimizationMetric is required',
        code: 'MISSING_FIELD'
      });
      return;
    }

    // Call OpenAI service to generate suggestion
    const result = await generateSuggestion(original_headline, context);

    // Send response
    res.json(result);

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] POST /api/suggestions 200 ${latency}ms`);

    // Warn if latency exceeds target
    if (latency >= 5000) {
      console.warn(`⚠️  Suggestion latency (${latency}ms) exceeds target of <5s`);
    }

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    // Determine status code based on error type
    let statusCode = 500;
    if (errorMessage.includes('rate limit')) {
      statusCode = 503;
    }

    console.error(`[${timestamp}] POST /api/suggestions ${statusCode} ${latency}ms`);
    console.error('Error:', errorMessage);

    res.status(statusCode).json({
      error: errorMessage
    });
  }
});

/**
 * POST /api/variants
 * Generates 5 alternative headlines for the given original
 */
router.post('/variants', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract request body fields with default value
    const { original_headline, variants_count = 5 } = req.body;

    // Validate required fields
    if (!original_headline) {
      res.status(400).json({
        error: 'original_headline is required',
        code: 'MISSING_FIELD'
      });
      return;
    }

    // Validate variants_count (service only supports 5)
    if (variants_count !== 5) {
      res.status(400).json({
        error: 'variants_count must be 5 (only 5 variants supported)',
        code: 'INVALID_VARIANTS_COUNT'
      });
      return;
    }

    // Call OpenAI service to generate variants
    const result = await generateVariants(original_headline, variants_count);

    // Send response
    res.json(result);

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] POST /api/variants 200 ${latency}ms`);

    // Warn if latency exceeds target
    if (latency >= 5000) {
      console.warn(`⚠️  Variants latency (${latency}ms) exceeds target of <5s`);
    }

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    // Determine status code based on error type
    let statusCode = 500;
    if (errorMessage.includes('rate limit')) {
      statusCode = 503;
    }

    console.error(`[${timestamp}] POST /api/brainstorm ${statusCode} ${latency}ms`);
    console.error('Error:', errorMessage);

    // Send error event (if headers already sent, we're streaming)
    if (!res.headersSent) {
      res.status(statusCode).json({
        error: errorMessage
      });
    } else {
      res.write(`event: error\n`);
      res.write(`data: ${JSON.stringify({ error: errorMessage })}\n\n`);
      res.end();
    }
  }
});

/**
 * POST /api/generate-variants
 * Generates 3 variants for each selected asset (marginal-tweak, emotional, benefit-focused)
 */
router.post('/generate-variants', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract request body fields with default value
    const { assetIds, count = 3 } = req.body;

    // Validate required fields
    if (!assetIds || !Array.isArray(assetIds) || assetIds.length === 0) {
      res.status(400).json({
        error: 'assetIds is required and must be a non-empty array',
        code: 'MISSING_FIELD'
      });
      return;
    }

    // Validate count (service only supports 3)
    if (count !== 3) {
      res.status(400).json({
        error: 'count must be 3 (only 3 variants supported)',
        code: 'INVALID_COUNT'
      });
      return;
    }

    // Call variants service to generate variants
    const variantsMap = await generateAssetVariants(assetIds, count);

    // Convert variantsMap to object for JSON response
    // Frontend expects: { assetId: Variant[], assetId2: Variant[], ... }
    const result: Record<number, any[]> = {};
    variantsMap.forEach((variants, assetId) => {
      result[assetId] = variants;
    });

    // Send response
    res.json(result);

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] POST /api/generate-variants 200 ${latency}ms`);

    // Warn if latency exceeds target (10s per NFR4)
    if (latency >= 10000) {
      console.warn(`⚠️  Generate-variants latency (${latency}ms) exceeds target of <10s`);
    }

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    // Determine status code based on error type
    let statusCode = 500;
    if (errorMessage.includes('rate limit')) {
      statusCode = 503;
    } else if (errorMessage.includes('Invalid asset IDs')) {
      statusCode = 400;
    }

    console.error(`[${timestamp}] POST /api/generate-variants ${statusCode} ${latency}ms`);
    console.error('Error:', errorMessage);

    res.status(statusCode).json({
      error: errorMessage
    });
  }
});

/**
 * POST /api/categorize-ai
 * Mocked AI categorization endpoint that returns pre-assigned categories from mock data
 */
router.post('/categorize-ai', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Load mock data
    const headlinesData = require('../data/headlines.json');

    // Extract unique categories from mock data
    const categories = [...new Set(headlinesData.headlines.map((h: any) => h.category))];

    // Create assignments object
    const assignments = headlinesData.headlines.reduce((acc: any, h: any) => {
      acc[h.id] = h.category;
      return acc;
    }, {});

    // Add artificial delay for demo realism
    await new Promise(resolve => setTimeout(resolve, 500));

    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();

    // Log success
    console.log(`[${timestamp}] POST /api/categorize-ai 200 ${latency}ms`);

    // Return response
    res.json({
      categories,
      assignments,
      latency_ms: latency
    });

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    console.error(`[${timestamp}] POST /api/categorize-ai 500 ${latency}ms`);
    console.error('Error:', errorMessage);

    res.status(500).json({
      error: errorMessage
    });
  }
});

/**
 * DELETE /api/assets
 * Deletes selected headlines/assets (MVP: mock deletion)
 */
router.delete('/assets', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract request body fields
    const { assetIds } = req.body;

    // Validate required fields
    if (!assetIds) {
      res.status(400).json({
        success: false,
        error: 'assetIds is required',
        code: 'MISSING_FIELD'
      });
      return;
    }

    // Validate assetIds is an array
    if (!Array.isArray(assetIds)) {
      res.status(400).json({
        success: false,
        error: 'assetIds must be an array',
        code: 'INVALID_TYPE'
      });
      return;
    }

    // Validate assetIds is not empty
    if (assetIds.length === 0) {
      res.status(400).json({
        success: false,
        error: 'assetIds array cannot be empty',
        code: 'EMPTY_ARRAY'
      });
      return;
    }

    // MVP: Mock deletion - just return success without modifying data
    const deletedCount = assetIds.length;

    // Send response
    res.json({
      success: true,
      deletedCount,
      message: `${deletedCount} headline${deletedCount !== 1 ? 's' : ''} deleted`
    });

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] DELETE /api/assets 200 ${latency}ms - Deleted ${deletedCount} assets (mock)`);

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    console.error(`[${timestamp}] DELETE /api/assets 500 ${latency}ms`);
    console.error('Error:', errorMessage);

    res.status(500).json({
      success: false,
      error: 'Failed to delete assets'
    });
  }
});

/**
 * GET /api/ads/:adId
 * Returns ad context (all assets in the specified ad)
 * Used for de-duplication to prevent suggesting assets already in an ad
 */
router.get('/ads/:adId', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract adId from URL parameters
    const { adId } = req.params;

    // Validate adId is provided
    if (!adId) {
      res.status(400).json({
        error: 'adId is required',
        code: 'MISSING_AD_ID'
      });
      return;
    }

    // Fetch ad context from service
    const adContext = await getAdContext(adId);

    // Handle 404 case
    if (!adContext) {
      const latency = Date.now() - startTime;
      const timestamp = new Date().toISOString();
      console.log(`[${timestamp}] GET /api/ads/${adId} 404 ${latency}ms`);

      res.status(404).json({
        error: `Ad not found: ${adId}`,
        code: 'AD_NOT_FOUND'
      });
      return;
    }

    // Send response
    res.json(adContext);

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] GET /api/ads/${adId} 200 ${latency}ms`);

    // Warn if latency exceeds target (NFR1: <2s)
    if (latency >= 2000) {
      console.warn(`⚠️  Ad context API latency (${latency}ms) exceeds target of <2000ms`);
    }

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    console.error(`[${timestamp}] GET /api/ads/:adId 500 ${latency}ms`);
    console.error('Error:', errorMessage);

    res.status(500).json({
      error: 'Failed to load ad context'
    });
  }
});

/**
 * GET /api/debug/asset-ids
 * Returns asset ID range for debugging
 */
router.get('/debug/asset-ids', (req: Request, res: Response) => {
  try {
    const assets = getAssets();
    const ids = assets.map(a => a.id);
    const minId = Math.min(...ids);
    const maxId = Math.max(...ids);

    res.json({
      total: assets.length,
      minId,
      maxId,
      firstFive: ids.slice(0, 5),
      lastFive: ids.slice(-5),
      sample: assets.slice(0, 3).map(a => ({ id: a.id, text: a.assetText }))
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get asset IDs' });
  }
});

/**
 * POST /api/variations
 * Create ad variation using find-and-replace (Story 9.6 - mock endpoint)
 */
router.post('/variations', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract request body fields
    const {
      campaigns,
      findText,
      replaceWith,
      targetFields,
      matchCase,
      matchWholeWords,
      variationName,
      startDate,
      endDate,
      experimentSplit
    } = req.body;

    // Validate required fields
    if (!campaigns || !findText || !replaceWith || !variationName || !startDate || !endDate) {
      res.status(400).json({
        success: false,
        error: 'Missing required fields: campaigns, findText, replaceWith, variationName, startDate, endDate',
        code: 'MISSING_FIELDS'
      });
      return;
    }

    // Log request for debugging
    console.log('[API] POST /api/variations - Creating ad variation:');
    console.log('  Campaigns:', campaigns);
    console.log('  Find:', findText);
    console.log('  Replace:', replaceWith);
    console.log('  Target:', targetFields);
    console.log('  Match case:', matchCase);
    console.log('  Match whole words:', matchWholeWords);
    console.log('  Variation name:', variationName);
    console.log('  Start date:', startDate);
    console.log('  End date:', endDate);
    console.log('  Experiment split:', experimentSplit);

    // Generate mock UUID for variation ID
    const variationId = `var-${Math.random().toString(36).substring(2, 15)}-${Date.now()}`;

    // Mock success response
    const response = {
      success: true,
      variationId,
      message: 'Variation created successfully'
    };

    // Send response
    res.json(response);

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] POST /api/variations 200 ${latency}ms`);

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] POST /api/variations 500 ${latency}ms`);
    console.error('Error:', error);

    res.status(500).json({
      success: false,
      error: 'Failed to create ad variation'
    });
  }
});

/**
 * GET /api/google-ads/assets
 * Fetches real asset performance data from Google Ads account
 * Query params: startDate, endDate (optional, defaults to last 30 days)
 */
router.get('/google-ads/assets', async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Import the service dynamically to handle initialization errors gracefully
    const { getGoogleAdsService } = await import('../services/google-ads.service');

    // Extract date range from query params
    const { startDate, endDate } = req.query;

    console.log(`[API] Fetching Google Ads data from ${startDate || 'default'} to ${endDate || 'default'}`);

    // Fetch data from Google Ads
    const googleAdsService = getGoogleAdsService();
    const assets = await googleAdsService.fetchAssetPerformance(
      startDate as string | undefined,
      endDate as string | undefined
    );

    // Send response
    res.json({
      source: 'google-ads',
      count: assets.length,
      assets,
      dateRange: {
        start: startDate || 'last 30 days',
        end: endDate || 'today'
      }
    });

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] GET /api/google-ads/assets 200 ${latency}ms - Fetched ${assets.length} assets`);

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    console.error(`[${timestamp}] GET /api/google-ads/assets 500 ${latency}ms`);
    console.error('Error:', errorMessage);

    // Provide helpful error messages
    let statusCode = 500;
    let userMessage = 'Failed to fetch Google Ads data';

    if (errorMessage.includes('Missing Google Ads API credentials')) {
      statusCode = 503;
      userMessage = 'Google Ads API not configured. Please add credentials to .env file.';
    } else if (errorMessage.includes('UNAUTHENTICATED') || errorMessage.includes('authentication')) {
      statusCode = 401;
      userMessage = 'Google Ads authentication failed. Please check your credentials.';
    } else if (errorMessage.includes('PERMISSION_DENIED')) {
      statusCode = 403;
      userMessage = 'Access denied. Please check your Google Ads API permissions and developer token.';
    }

    res.status(statusCode).json({
      error: userMessage,
      details: errorMessage,
      code: 'GOOGLE_ADS_ERROR'
    });
  }
});

export default router;

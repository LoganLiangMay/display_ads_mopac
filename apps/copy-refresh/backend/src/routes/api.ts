/**
 * API Routes
 * Defines all API endpoints for the application
 */

import { Router, Request, Response } from "express";
import type { Asset, AggregatedAsset } from "../../../types/models.js";
import {
  getHeadlines,
  getHeadlinesCount,
  isDataLoaded,
} from "../services/headlines.service.js";
import {
  generateSuggestion,
  generateVariants,
} from "../services/openai.service.js";
import { generateVariants as generateAssetVariants } from "../services/variants.service.js";
import { getAssets, isAssetsDataLoaded, getCacheMetadata } from "../services/assets.service.js";
import { applyFilters, AssetFilters } from "../utils/filters.js";
import { applySorting, SortableField, SortDirection } from "../utils/sorting.js";
import { applyPagination } from "../utils/pagination.js";
import { getAdContext } from "../services/ads.service.js";
import { getSuggestions } from "../services/suggestions.service.js";
import {
  scoreSemanticRelevance,
  scoreSemanticRelevanceParallel,
} from "../services/semantic.service.js";
import { scoreBatchSemanticRelevance } from "../services/batch-scoring.service.js";
import { getRelevantCandidates } from "../services/rag.service.js";
import { parseFloatSafe } from "../utils/parsing.js";
import { getDispatcherService } from "../services/dispatcher.service.js";
import { config } from "../config.js";
import { CacheService, getSyncStatusKey } from "../services/cache.service.js";
import { syncAllAccounts } from "../workers/embedding-sync.js";

const router = Router();

/**
 * GET /api/health
 * Returns Redis connection health status with cache metadata
 */
router.get("/health", async (req: Request, res: Response) => {
  try {
    const healthStatus = CacheService.getHealthStatus();
    const cacheMetadata = await getCacheMetadata();
    res.json({
      ...healthStatus,
      cache: cacheMetadata,
    });
  } catch (error) {
    console.error('[API] Health check error:', error);
    res.status(500).json({
      status: 'error',
      mode: 'unknown',
      error: 'Health check failed',
      timestamp: Date.now(),
    });
  }
});

/**
 * GET /api/headlines
 * Returns all headlines data
 */
router.get("/headlines", (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Check if data is loaded
    if (!isDataLoaded()) {
      console.error("[API] Headlines data not loaded");
      res.status(500).json({
        error: "Failed to load headlines data",
      });
      return;
    }

    // Get all headlines
    const headlines = getHeadlines();
    const count = getHeadlinesCount();

    // Send response
    res.json({
      headlines,
      count,
    });

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] GET /api/headlines 200 ${latency}ms`);
  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] GET /api/headlines 500 ${latency}ms`);
    console.error("Error:", error);

    res.status(500).json({
      error: "Failed to load headlines data",
    });
  }
});

/**
 * GET /api/assets
 * Returns assets with filtering, sorting, and pagination
 * Story 2.2: Conditionally fetches from Google Ads via Dispatcher when USE_REAL_GOOGLE_ADS_DATA=true
 */
router.get("/assets", async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract and parse query parameters
    const {
      page,
      limit,
      sortBy,
      sortDirection,
      start,
      end,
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

    // Validate date range parameters (YYYY-MM-DD format)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    let startDate: string | undefined;
    let endDate: string | undefined;

    if (start && typeof start === 'string') {
      if (!dateRegex.test(start)) {
        res.status(400).json({
          error: 'Invalid start date format. Expected YYYY-MM-DD',
          code: 'INVALID_START_DATE',
        });
        return;
      }
      startDate = start;
    }

    if (end && typeof end === 'string') {
      if (!dateRegex.test(end)) {
        res.status(400).json({
          error: 'Invalid end date format. Expected YYYY-MM-DD',
          code: 'INVALID_END_DATE',
        });
        return;
      }
      endDate = end;
    }

    // Parse and validate numeric parameters
    const parsedPage = page ? parseInt(page as string, 10) : 1;
    const parsedLimit = limit ? parseInt(limit as string, 10) : 50;

    if (parsedPage < 1) {
      res.status(400).json({
        error: "page must be >= 1",
        code: "INVALID_PAGE",
      });
      return;
    }

    if (parsedLimit < 1 || parsedLimit > 2000) {
      res.status(400).json({
        error: "limit must be between 1 and 2000",
        code: "INVALID_LIMIT",
      });
      return;
    }

    // Validate sortDirection
    const parsedSortDirection = (sortDirection as SortDirection) || "asc";
    if (parsedSortDirection !== "asc" && parsedSortDirection !== "desc") {
      res.status(400).json({
        error: 'sortDirection must be "asc" or "desc"',
        code: "INVALID_SORT_DIRECTION",
      });
      return;
    }

    // Validate sortBy field name if provided
    const validSortFields = [
      "id",
      "assetText",
      "assetTextId",
      "assetType",
      "impressions",
      "clicks",
      "ctr",
      "conversions",
      "cvr",
      "cpc",
      "cpa",
      "costPerConversion",
      "revenuePerConversion",
      "revenue",
      "cost",
      "roas",
      "pinPosition",
      "campaign",
      "adGroup",
      "adId",
    ];
    const parsedSortBy = sortBy as SortableField | undefined;
    if (parsedSortBy && !validSortFields.includes(String(parsedSortBy))) {
      res.status(400).json({
        error: `Invalid sortBy field: "${String(parsedSortBy)}". Valid fields: ${validSortFields.join(
          ", "
        )}`,
        code: "INVALID_SORT_FIELD",
      });
      return;
    }

    // Build filters object with validated numeric values
    const filters: AssetFilters = {
      assetText: assetText as string | undefined,
      assetType: assetType as "Headline" | "Description" | undefined,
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

    // Get all assets - conditionally from Dispatcher or mock data
    // Story 5.3: Support date-range caching
    let assets: Asset[];

    if (config.dispatcher.useRealData) {
      // Story 2.2: Fetch real data from Google Ads via Dispatcher
      // Story 5.3: Pass date range for date-range-aware caching
      console.log('🔄 Fetching real Google Ads data via Dispatcher...');
      try {
        const dispatcher = getDispatcherService();
        assets = await dispatcher.fetchAssetPerformance(startDate, endDate);
        console.log(`✅ Fetched ${assets.length} assets from Google Ads`);
      } catch (error) {
        console.error('❌ Error fetching from Dispatcher, falling back to mock data:', error);
        // Fallback to mock data on error
        if (!(await isAssetsDataLoaded())) {
          res.status(500).json({
            error: "Failed to load assets data from both Dispatcher and mock source",
          });
          return;
        }
        assets = await getAssets(config.dispatcher.customerId, startDate, endDate);
      }
    } else {
      // Use mock data
      if (!(await isAssetsDataLoaded())) {
        console.error("[API] Assets data not loaded");
        res.status(500).json({
          error: "Failed to load assets data",
        });
        return;
      }
      assets = await getAssets(config.dispatcher.customerId, startDate, endDate);
    }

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
      console.warn(
        `⚠️  Assets API latency (${latency}ms) exceeds target of <2000ms`
      );
    }
  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] GET /api/assets 500 ${latency}ms`);
    console.error("Error:", error);

    res.status(500).json({
      error: "Failed to load assets data",
    });
  }
});

/**
 * POST /api/suggestions
 * Story 9.1: Generates replacement suggestions for multiple assets based on optimization metric
 * OR (legacy): Generates a single AI-powered headline replacement
 */
router.post("/suggestions", async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract request body fields
    const { original_headline, context, assetIds, optimizationMetric } =
      req.body;

    // Story 9.1: Bulk suggestions with optimization metric
    if (assetIds && optimizationMetric) {
      // Validate assetIds
      if (!Array.isArray(assetIds) || assetIds.length === 0) {
        res.status(400).json({
          error: "assetIds must be a non-empty array",
          code: "INVALID_ASSET_IDS",
        });
        return;
      }

      // Validate optimizationMetric
      const validMetrics = [
        "Impressions",
        "Clicks",
        "Conversions",
        "CTR",
        "ROAS",
        "CVR",
        "CPC",
        "CPA",
        "Revenue",
        "Cost",
      ];
      if (!validMetrics.includes(optimizationMetric)) {
        res.status(400).json({
          error: `Invalid optimization metric: ${optimizationMetric}. Valid options: ${validMetrics.join(
            ", "
          )}`,
          code: "INVALID_METRIC",
        });
        return;
      }

      // Get all assets to look up each asset's adId
      const allAssets = await getAssets();

      // Get aggregated assets for accurate metrics
      const { aggregateAssets } = await import("../utils/aggregate-assets.js");
      const aggregatedAssets = aggregateAssets(allAssets);

      // Check if RAG pipeline is enabled (required)
      const useRagPipeline = process.env.USE_RAG_PIPELINE === "true";

      // RAG Pipeline (required) - Call individually for each asset with parallel embedding
      if (!useRagPipeline) {
        console.error(
          `❌ RAG pipeline is disabled - cannot process suggestions`
        );
        res.status(400).json({
          error: "RAG pipeline is required for suggestions",
          code: "RAG_DISABLED",
        });
        return;
      }

      console.log(
        `\n🔍 [RAG] Calling RAG pipeline individually for ${assetIds.length} assets (with parallel embedding)`
      );

      // Process each asset in parallel
      const ragStartTime = Date.now();
      const results = await Promise.all(
        assetIds.map(async (assetId: string) => {
          const asset = allAssets.find((a: Asset) => a.id.toString() === assetId);

          if (!asset) {
            return {
              assetId: assetId,
              suggestion: "No suggestions available",
              metrics: null,
              relevanceScore: null,
              reasoning: "Asset not found",
            };
          }

          const assetStartTime = Date.now();

          console.log(
            `\n🔍 [RAG] Processing assetId=${assetId} (adId=${asset.adId}, text="${asset.assetText}")`
          );

          // Call RAG pipeline for THIS specific asset
          const ragCandidates = await getRelevantCandidates(
            asset.adId.toString(),
            asset.assetText, // Use this asset's specific text for semantic matching
            optimizationMetric,
            {}, // No custom filters for now
            10 // Get top 10 candidates
          );

          if (ragCandidates.length === 0) {
            console.log(
              `⚠️  [RAG] No candidates met minimum 60% similarity threshold`
            );
            return {
              assetId: assetId,
              suggestion: "No relevant suggestions available",
              metrics: null,
              relevanceScore: null,
              reasoning: "No candidates met minimum 60% similarity threshold",
            };
          }

          // Get ad context to filter candidates against THIS asset's ad only
          const adContext = await getAdContext(asset.adId.toString());

          // Get the asset texts already in this ad
          const existingAssetTexts = new Set<string>();
          if (adContext) {
            const assetsInAd = allAssets.filter((a: Asset) => a.adId === asset.adId);
            assetsInAd.forEach((a: Asset) => existingAssetTexts.add(a.assetText));
          }

          // Filter candidates against THIS asset's ad context by assetText
          const availableCandidates = ragCandidates.filter(
            (c: AggregatedAsset) => !existingAssetTexts.has(c.assetText)
          );

          if (availableCandidates.length === 0) {
            console.log(
              `⚠️  [RAG] All candidates already exist in this asset's ad (adId=${asset.adId})`
            );
            return {
              assetId: assetId,
              suggestion: "No relevant suggestions available",
              metrics: null,
              relevanceScore: null,
              reasoning: "All candidates already exist in this ad",
            };
          }

          // Pick the top available candidate for this asset (already ranked by RAG)
          const bestCandidate = availableCandidates[0];

          console.log(
            `✅ [RAG] Selected: "${bestCandidate.assetText}" (assetTextId=${
              bestCandidate.assetTextId
            }, Score: ${
              "vectorScore" in bestCandidate &&
              typeof bestCandidate.vectorScore === "number"
                ? bestCandidate.vectorScore.toFixed(1)
                : "N/A"
            })`
          );
          console.log(
            `   → Not in ad context (${existingAssetTexts.size} existing unique asset texts in ad ${asset.adId})`
          );

          // Check if this is a true RAG result (has vectorScore)
          const hasVectorScore =
            "vectorScore" in bestCandidate &&
            typeof bestCandidate.vectorScore === "number";
          const scoreValue = hasVectorScore
            ? Math.round(bestCandidate.vectorScore as number)
            : 100;

          // Look up aggregated metrics for this suggestion using assetText
          console.log(
            `🔍 [LOOKUP] Searching for "${bestCandidate.assetText}" in ${aggregatedAssets.length} aggregated assets`
          );

          const aggregatedSuggestion = aggregatedAssets.find(
            (agg: AggregatedAsset) => agg.assetText === bestCandidate.assetText
          );

          if (!aggregatedSuggestion) {
            console.warn(
              `⚠️  [RAG] Could not find aggregated metrics for suggestion: "${bestCandidate.assetText}"`
            );
            return {
              assetId: assetId,
              suggestion: bestCandidate.assetText,
              metrics: null,
              relevanceScore: scoreValue,
              reasoning: "Suggestion found but no aggregated metrics available",
              combinedScore: scoreValue,
            };
          }

          // Use aggregated metrics (not Pinecone metadata)
          console.log(`✅ [AGGREGATION] Found! "${bestCandidate.assetText}"`);
          console.log(
            `   → Aggregated across ${
              aggregatedSuggestion.adsAffected
            } ads (IDs: ${aggregatedSuggestion.adIds.slice(0, 5).join(", ")}${
              aggregatedSuggestion.adIds.length > 5 ? "..." : ""
            })`
          );
          console.log(
            `   → TOTALS: ${aggregatedSuggestion.impressions} impressions, ${aggregatedSuggestion.clicks} clicks, ${aggregatedSuggestion.conversions} conversions`
          );
          console.log(
            `   → RATES: CTR ${aggregatedSuggestion.ctr}%, CVR ${aggregatedSuggestion.cvr}%, ROAS ${aggregatedSuggestion.roas}x`
          );
          console.log(
            `   → FINANCIALS: $${aggregatedSuggestion.cost} cost, $${aggregatedSuggestion.revenue} revenue`
          );

          const assetLatency = Date.now() - assetStartTime;
          console.log(
            `✓ [RAG] Asset processed in ${assetLatency}ms (pipeline: rag)`
          );

          return {
            assetId: assetId,
            suggestion: bestCandidate.assetText,
            metrics: {
              impressions: aggregatedSuggestion.impressions,
              clicks: aggregatedSuggestion.clicks,
              ctr: aggregatedSuggestion.ctr,
              conversions: aggregatedSuggestion.conversions,
              cvr: aggregatedSuggestion.cvr,
              cost: aggregatedSuggestion.cost,
              revenue: aggregatedSuggestion.revenue,
              roas: aggregatedSuggestion.roas,
              adsAffected: aggregatedSuggestion.adsAffected,
            },
            relevanceScore: scoreValue,
            reasoning: "Selected via RAG pipeline (Pinecone vector similarity)",
            combinedScore: scoreValue,
          };
        })
      );

      const ragDuration = Date.now() - ragStartTime;

      // Send response
      res.json(results);

      // Log request performance with breakdown
      const latency = Date.now() - startTime;
      const timestamp = new Date().toISOString();

      console.log(
        `\n[${timestamp}] POST /api/suggestions (bulk) 200 ${latency}ms - ${results.length} suggestions`
      );
      console.log(
        `📊 [PERFORMANCE] Pipeline: ${
          useRagPipeline ? "RAG (enabled)" : "RAG (disabled)"
        }`
      );
      console.log(
        `📊 [PERFORMANCE] Total assets processed: ${assetIds.length}`
      );
      console.log(
        `📊 [PERFORMANCE] Average time per asset: ${Math.round(
          latency / assetIds.length
        )}ms`
      );

      // Warn if latency exceeds target
      if (latency >= 5000) {
        console.warn(
          `⚠️  Request latency (${latency}ms) exceeds 5s target (NFR3)`
        );
      }

      return;
    }

    // Legacy: Single headline suggestion via AI
    if (!original_headline) {
      res.status(400).json({
        error: "original_headline or assetIds+optimizationMetric is required",
        code: "MISSING_FIELD",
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
      console.warn(
        `⚠️  Suggestion latency (${latency}ms) exceeds target of <5s`
      );
    }
  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    // Determine status code based on error type
    let statusCode = 500;
    if (errorMessage.includes("rate limit")) {
      statusCode = 503;
    }

    console.error(
      `[${timestamp}] POST /api/suggestions ${statusCode} ${latency}ms`
    );
    console.error("Error:", errorMessage);

    res.status(statusCode).json({
      error: errorMessage,
    });
  }
});

/**
 * POST /api/variants
 * Generates 5 alternative headlines for the given original
 */
router.post("/variants", async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract request body fields with default value
    const { original_headline, variants_count = 5 } = req.body;

    // Validate required fields
    if (!original_headline) {
      res.status(400).json({
        error: "original_headline is required",
        code: "MISSING_FIELD",
      });
      return;
    }

    // Validate variants_count (service only supports 5)
    if (variants_count !== 5) {
      res.status(400).json({
        error: "variants_count must be 5 (only 5 variants supported)",
        code: "INVALID_VARIANTS_COUNT",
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
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    // Determine status code based on error type
    let statusCode = 500;
    if (errorMessage.includes("rate limit")) {
      statusCode = 503;
    }

    console.error(
      `[${timestamp}] POST /api/brainstorm ${statusCode} ${latency}ms`
    );
    console.error("Error:", errorMessage);

    // Send error event (if headers already sent, we're streaming)
    if (!res.headersSent) {
      res.status(statusCode).json({
        error: errorMessage,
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
router.post("/generate-variants", async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract request body fields with default value
    const { assetIds, count = 3 } = req.body;

    // Validate required fields
    if (!assetIds || !Array.isArray(assetIds) || assetIds.length === 0) {
      res.status(400).json({
        error: "assetIds is required and must be a non-empty array",
        code: "MISSING_FIELD",
      });
      return;
    }

    // Validate count (service only supports 3)
    if (count !== 3) {
      res.status(400).json({
        error: "count must be 3 (only 3 variants supported)",
        code: "INVALID_COUNT",
      });
      return;
    }

    // Call variants service to generate variants
    const variantsMap = await generateAssetVariants(assetIds, count);

    // Convert variantsMap to object for JSON response
    // Frontend expects: { assetId: Variant[], assetId2: Variant[], ... }
    const result: Record<number, any[]> = {};
    variantsMap.forEach((variants: any[], assetId: number) => {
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
      console.warn(
        `⚠️  Generate-variants latency (${latency}ms) exceeds target of <10s`
      );
    }
  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    // Determine status code based on error type
    let statusCode = 500;
    if (errorMessage.includes("rate limit")) {
      statusCode = 503;
    } else if (errorMessage.includes("Invalid asset IDs")) {
      statusCode = 400;
    }

    console.error(
      `[${timestamp}] POST /api/generate-variants ${statusCode} ${latency}ms`
    );
    console.error("Error:", errorMessage);

    res.status(statusCode).json({
      error: errorMessage,
    });
  }
});

/**
 * POST /api/categorize-ai
 * Mocked AI categorization endpoint that returns pre-assigned categories from mock data
 */
router.post("/categorize-ai", async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Load mock data
    const headlinesData = require("../data/headlines.json");

    // Extract unique categories from mock data
    const categories = [
      ...new Set(headlinesData.headlines.map((h: any) => h.category)),
    ];

    // Create assignments object
    const assignments = headlinesData.headlines.reduce((acc: any, h: any) => {
      acc[h.id] = h.category;
      return acc;
    }, {});

    // Add artificial delay for demo realism
    await new Promise((resolve) => setTimeout(resolve, 500));

    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();

    // Log success
    console.log(`[${timestamp}] POST /api/categorize-ai 200 ${latency}ms`);

    // Return response
    res.json({
      categories,
      assignments,
      latency_ms: latency,
    });
  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    console.error(`[${timestamp}] POST /api/categorize-ai 500 ${latency}ms`);
    console.error("Error:", errorMessage);

    res.status(500).json({
      error: errorMessage,
    });
  }
});

/**
 * DELETE /api/assets
 * Deletes selected headlines/assets (MVP: mock deletion)
 */
router.delete("/assets", async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract request body fields
    const { assetIds } = req.body;

    // Validate required fields
    if (!assetIds) {
      res.status(400).json({
        success: false,
        error: "assetIds is required",
        code: "MISSING_FIELD",
      });
      return;
    }

    // Validate assetIds is an array
    if (!Array.isArray(assetIds)) {
      res.status(400).json({
        success: false,
        error: "assetIds must be an array",
        code: "INVALID_TYPE",
      });
      return;
    }

    // Validate assetIds is not empty
    if (assetIds.length === 0) {
      res.status(400).json({
        success: false,
        error: "assetIds array cannot be empty",
        code: "EMPTY_ARRAY",
      });
      return;
    }

    // MVP: Mock deletion - just return success without modifying data
    const deletedCount = assetIds.length;

    // Send response
    res.json({
      success: true,
      deletedCount,
      message: `${deletedCount} headline${
        deletedCount !== 1 ? "s" : ""
      } deleted`,
    });

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(
      `[${timestamp}] DELETE /api/assets 200 ${latency}ms - Deleted ${deletedCount} assets (mock)`
    );
  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    console.error(`[${timestamp}] DELETE /api/assets 500 ${latency}ms`);
    console.error("Error:", errorMessage);

    res.status(500).json({
      success: false,
      error: "Failed to delete assets",
    });
  }
});

/**
 * GET /api/ads/:adId
 * Returns ad context (all assets in the specified ad)
 * Used for de-duplication to prevent suggesting assets already in an ad
 */
router.get("/ads/:adId", async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Extract adId from URL parameters
    const { adId } = req.params;

    // Validate adId is provided
    if (!adId) {
      res.status(400).json({
        error: "adId is required",
        code: "MISSING_AD_ID",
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
        code: "AD_NOT_FOUND",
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
      console.warn(
        `⚠️  Ad context API latency (${latency}ms) exceeds target of <2000ms`
      );
    }
  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    console.error(`[${timestamp}] GET /api/ads/:adId 500 ${latency}ms`);
    console.error("Error:", errorMessage);

    res.status(500).json({
      error: "Failed to load ad context",
    });
  }
});

/**
 * GET /api/debug/asset-ids
 * Returns asset ID range for debugging
 */
router.get("/debug/asset-ids", async (req: Request, res: Response) => {
  try {
    const assets = await getAssets();
    const ids = assets.map((a: Asset) => a.id);
    const minId = Math.min(...ids);
    const maxId = Math.max(...ids);

    res.json({
      total: assets.length,
      minId,
      maxId,
      firstFive: ids.slice(0, 5),
      lastFive: ids.slice(-5),
      sample: assets.slice(0, 3).map((a: Asset) => ({ id: a.id, text: a.assetText })),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to get asset IDs" });
  }
});

/**
 * POST /api/variations
 * Create ad variation using find-and-replace (Story 9.6 - mock endpoint)
 */
router.post("/variations", async (req: Request, res: Response) => {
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
      experimentSplit,
    } = req.body;

    // This endpoint is a mock for demo purposes – normalize anything missing so the UI flow always succeeds
    const normalizedCampaigns =
      typeof campaigns === "string" && campaigns.length > 0 ? campaigns : "all";
    const normalizedVariationName =
      typeof variationName === "string" && variationName.length > 0
        ? variationName
        : `Variation ${new Date().toISOString()}`;
    const normalizedStartDate =
      typeof startDate === "string" && startDate.length > 0
        ? startDate
        : new Date().toISOString().split("T")[0];
    const normalizedEndDate =
      typeof endDate === "string" && endDate.length > 0
        ? endDate
        : normalizedStartDate;
    const normalizedExperimentSplit =
      typeof experimentSplit === "number" && !Number.isNaN(experimentSplit)
        ? Math.min(90, Math.max(10, experimentSplit))
        : 50;
    const normalizedFindText = typeof findText === "string" ? findText : "";
    const normalizedReplaceWith =
      typeof replaceWith === "string" ? replaceWith : "";
    const normalizedTargetFields =
      typeof targetFields === "string" && targetFields.length > 0
        ? targetFields
        : "headlines";
    const normalizedMatchCase = Boolean(matchCase);
    const normalizedMatchWholeWords = Boolean(matchWholeWords);

    if (!variationName || !startDate || !endDate) {
      console.warn(
        "[API] POST /api/variations - missing core fields, using mock defaults"
      );
    }
    if (!normalizedFindText || !normalizedReplaceWith) {
      console.warn(
        "[API] POST /api/variations - find/replace text not provided, returning mock success for UI flow"
      );
    }

    // Log request for debugging
    console.log("[API] POST /api/variations - Creating ad variation:");
    console.log("  Campaigns:", normalizedCampaigns);
    console.log("  Find:", normalizedFindText || "(not provided)");
    console.log("  Replace:", normalizedReplaceWith || "(not provided)");
    console.log("  Target:", normalizedTargetFields);
    console.log("  Match case:", normalizedMatchCase);
    console.log("  Match whole words:", normalizedMatchWholeWords);
    console.log("  Variation name:", normalizedVariationName);
    console.log("  Start date:", normalizedStartDate);
    console.log("  End date:", normalizedEndDate);
    console.log("  Experiment split:", normalizedExperimentSplit);

    // Generate mock UUID for variation ID
    const variationId = `var-${Math.random()
      .toString(36)
      .substring(2, 15)}-${Date.now()}`;

    // Mock success response
    const response = {
      success: true,
      variationId,
      message: "Variation created successfully",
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
    console.error("Error:", error);

    res.status(500).json({
      success: false,
      error: "Failed to create ad variation",
    });
  }
});

/**
 * GET /api/google-ads/assets
 * Fetches real asset performance data from Google Ads account
 * Query params: startDate, endDate (optional, defaults to last 30 days)
 */
router.get("/google-ads/assets", async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Import the service dynamically to handle initialization errors gracefully
    const { getGoogleAdsService } = await import(
      "../services/google-ads.service.js"
    );

    // Extract date range from query params
    const { startDate, endDate } = req.query;

    console.log(
      `[API] Fetching Google Ads data from ${startDate || "default"} to ${
        endDate || "default"
      }`
    );

    // Fetch data from Google Ads
    const googleAdsService = getGoogleAdsService();
    const assets = await googleAdsService.fetchAssetPerformance(
      startDate as string | undefined,
      endDate as string | undefined
    );

    // Send response
    res.json({
      source: "google-ads",
      count: assets.length,
      assets,
      dateRange: {
        start: startDate || "last 30 days",
        end: endDate || "today",
      },
    });

    // Log request performance
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(
      `[${timestamp}] GET /api/google-ads/assets 200 ${latency}ms - Fetched ${assets.length} assets`
    );
  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    console.error(`[${timestamp}] GET /api/google-ads/assets 500 ${latency}ms`);
    console.error("Error:", errorMessage);

    // Provide helpful error messages
    let statusCode = 500;
    let userMessage = "Failed to fetch Google Ads data";

    if (errorMessage.includes("Missing Google Ads API credentials")) {
      statusCode = 503;
      userMessage =
        "Google Ads API not configured. Please add credentials to .env file.";
    } else if (
      errorMessage.includes("UNAUTHENTICATED") ||
      errorMessage.includes("authentication")
    ) {
      statusCode = 401;
      userMessage =
        "Google Ads authentication failed. Please check your credentials.";
    } else if (errorMessage.includes("PERMISSION_DENIED")) {
      statusCode = 403;
      userMessage =
        "Access denied. Please check your Google Ads API permissions and developer token.";
    }

    res.status(statusCode).json({
      error: userMessage,
      details: errorMessage,
      code: "GOOGLE_ADS_ERROR",
    });
  }
});

/**
 * POST /api/sync/embeddings
 * Story 5.3: Manual trigger for embedding sync
 * Triggers immediate sync (non-blocking, returns 202 Accepted)
 */
router.post("/sync/embeddings", async (req: Request, res: Response) => {
  try {
    console.log('[API] Manual embedding sync triggered');

    // Trigger sync asynchronously (non-blocking)
    syncAllAccounts().catch(error => {
      console.error('[API] Background sync failed:', error);
    });

    res.status(202).json({
      message: 'Embedding sync started',
      status: 'in-progress',
    });
  } catch (error) {
    console.error('[API] Error triggering sync:', error);
    res.status(500).json({
      error: 'Failed to trigger embedding sync',
      code: 'SYNC_ERROR',
    });
  }
});

/**
 * GET /api/sync/status
 * Story 5.3: Get sync status from Redis
 * Returns current sync status, last sync time, next sync time, progress, and errors
 */
router.get("/sync/status", async (req: Request, res: Response) => {
  try {
    const statusKey = getSyncStatusKey();
    const status = await CacheService.get(statusKey);

    if (!status) {
      res.json({
        status: 'idle',
        message: 'No sync has been performed yet',
        lastSync: null,
        nextSync: null,
        progress: 0,
        errors: [],
      });
      return;
    }

    res.json(status);
  } catch (error) {
    console.error('[API] Error fetching sync status:', error);
    res.status(500).json({
      error: 'Failed to fetch sync status',
      code: 'STATUS_ERROR',
    });
  }
});

/**
 * GET /api/copy-refresh/list
 * Adapter endpoint for unified client app
 * Returns campaigns with copy performance data
 */
router.get("/copy-refresh/list", async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Get account ID from header (if provided)
    const accountId = req.headers['x-account-id'] || '1';

    // Get all assets
    const assets = await getAssets();

    // Group assets by campaign
    const campaignsMap = new Map<string, any>();
    
    assets.forEach(asset => {
      const campaignName = asset.campaign || 'Unnamed Campaign';
      if (!campaignsMap.has(campaignName)) {
        campaignsMap.set(campaignName, {
          id: campaignName,
          name: campaignName,
          status: 'active',
          accountId: accountId,
          spend: 0,
          roas: 0,
          ctr: 0,
          assets: []
        });
      }
      const campaign = campaignsMap.get(campaignName);
      campaign.assets.push(asset);
      campaign.spend += asset.cost || 0;
      campaign.roas = Math.max(campaign.roas, asset.roas || 0);
    });

    // Calculate copy performance for each campaign
    const campaigns = Array.from(campaignsMap.values()).map(campaign => {
      const headlineAssets = campaign.assets.filter((a: Asset) => a.assetType === 'Headline');
      const avgCTR = headlineAssets.length > 0
        ? headlineAssets.reduce((sum: number, a: Asset) => sum + (a.ctr || 0), 0) / headlineAssets.length
        : 0;
      
      return {
        id: campaign.id,
        name: campaign.name,
        status: campaign.status,
        accountId: campaign.accountId,
        spend: campaign.spend,
        roas: campaign.roas,
        ctr: avgCTR,
        copyPerformance: {
          currentCTR: avgCTR,
          averageCTR: 3.0, // Industry average
          needsOptimization: avgCTR < 2.8
        }
      };
    });

    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] GET /api/copy-refresh/list 200 ${latency}ms - ${campaigns.length} campaigns`);

    res.json({ campaigns });
  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] GET /api/copy-refresh/list 500 ${latency}ms`);
    console.error('Error:', error);
    res.status(500).json({ error: 'Failed to load campaigns' });
  }
});

/**
 * POST /api/copy-refresh/optimize
 * Adapter endpoint for unified client app
 * Generates optimized copy variants for a campaign
 */
router.post("/copy-refresh/optimize", async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    const { campaignId } = req.body;

    if (!campaignId) {
      res.status(400).json({ error: 'campaignId is required', code: 'MISSING_CAMPAIGN_ID' });
      return;
    }

    // Get assets for this campaign
    const assets = await getAssets();
    const campaignAssets = assets.filter(a => a.campaign === campaignId);

    if (campaignAssets.length === 0) {
      res.status(404).json({ error: 'Campaign not found', code: 'CAMPAIGN_NOT_FOUND' });
      return;
    }

    // Get headlines from campaign assets
    const headlineAssets = campaignAssets.filter(a => a.assetType === 'Headline');
    
    if (headlineAssets.length === 0) {
      res.status(400).json({ error: 'No headlines found in campaign', code: 'NO_HEADLINES' });
      return;
    }

    // Generate variants for up to 3 headlines (for performance)
    const assetIds = headlineAssets
      .slice(0, 3)
      .map(a => a.id.toString());

    const variantsMap = await generateAssetVariants(assetIds, 3);

    // Convert to client-expected format
    const variants: any[] = [];
    let variantIndex = 0;
    
    variantsMap.forEach((variantList, assetId) => {
      variantList.forEach((variant) => {
        variants.push({
          id: `variant-${variantIndex++}`,
          copy: variant.variantText,
          score: Math.floor(Math.random() * 20) + 80 // Mock score 80-100
        });
      });
    });

    // Get current copy (first headline)
    const currentCopy = headlineAssets[0]?.assetText || 'No copy available';

    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] POST /api/copy-refresh/optimize 200 ${latency}ms - ${variants.length} variants`);

    res.json({
      campaignId,
      currentCopy,
      variants: variants.slice(0, 5) // Return top 5 variants
    });
  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] POST /api/copy-refresh/optimize 500 ${latency}ms`);
    console.error('Error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    res.status(500).json({ 
      error: 'Failed to optimize copy',
      details: errorMessage
    });
  }
});

export default router;

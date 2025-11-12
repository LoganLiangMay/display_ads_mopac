/**
 * Assets Service Module
 * Handles loading and caching of assets data from JSON file
 */

import fs from 'fs';
import path from 'path';
import { Asset } from '../../../types/models.js';
// Note: This creates a safe circular dependency with suggestions.service.ts
// It's safe because: (1) ES modules handle this gracefully, (2) only runtime function calls cross services
import { clearAggregatedCache } from './suggestions.service.js';
import { getDirname } from '../utils/dirname.js';
import { cacheGet, cacheSet, getCacheKey } from './cache.service.js';
import { config } from '../config.js';
import { getDispatcherService } from './dispatcher.service.js';

const __dirname = getDirname(import.meta.url);

const DATA_FILE_PATH = path.join(__dirname, '../data/assets.json');
const CACHE_KEY = 'assets:raw';
const METADATA_CACHE_KEY = 'assets:metadata';

/**
 * Cache metadata interface
 */
interface CacheMetadata {
  lastRefreshed: number;        // Unix timestamp (ms)
  totalAssets: number;          // Count of raw assets
  totalUniqueHeadlines: number; // Count of unique aggregated assets
  nextRefresh: number;          // Unix timestamp (ms) - lastRefreshed + TTL
}

/**
 * Format a number with commas for thousands separator
 */
function formatNumber(value: number): string {
  return value.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

/**
 * Format a currency value with dollar sign and commas
 */
function formatCurrency(value: number): string {
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Format a percentage value
 */
function formatPercentage(value: number): string {
  return `${value.toFixed(2)}%`;
}

/**
 * Format ROAS as percentage (e.g., 0.55 = 55%)
 */
function formatRoas(value: number): string {
  return `${(value * 100).toFixed(0)}%`;
}

/**
 * Format an asset's numeric fields for display
 */
function formatAsset(asset: Asset): Asset {
  return {
    ...asset,
    impressions: formatNumber(asset.impressions) as any,
    clicks: formatNumber(asset.clicks) as any,
    conversions: formatNumber(asset.conversions) as any,
    ctr: formatPercentage(asset.ctr) as any,
    cvr: formatPercentage(asset.cvr) as any,
    cpc: formatCurrency(asset.cpc) as any,
    cpa: formatCurrency(asset.cpa) as any,
    costPerConversion: formatCurrency(asset.costPerConversion) as any,
    revenuePerConversion: formatCurrency(asset.revenuePerConversion) as any,
    revenue: formatCurrency(asset.revenue) as any,
    cost: formatCurrency(asset.cost) as any,
    roas: formatRoas(asset.roas) as any,
  };
}

/**
 * Loads assets data from JSON file and stores in Redis cache
 * Should be called once during server startup
 * @throws Error if file not found, invalid JSON, or schema mismatch
 */
export async function loadAssets(): Promise<void> {
  const startTime = Date.now();

  try {
    console.log('🔄 Loading assets data...');

    // Check if file exists
    if (!fs.existsSync(DATA_FILE_PATH)) {
      throw new Error('assets.json not found');
    }

    // Read and parse JSON file
    const fileContent = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
    let data: Asset[];

    try {
      data = JSON.parse(fileContent) as Asset[];
    } catch (error) {
      throw new Error('Invalid JSON in assets.json');
    }

    // Validate basic schema
    if (!Array.isArray(data)) {
      throw new Error('Data schema validation failed: expected array of assets');
    }

    if (data.length === 0) {
      throw new Error('Data schema validation failed: assets array is empty');
    }

    // Validate first asset has required fields
    const firstAsset = data[0];
    const requiredFields = ['id', 'assetText', 'assetTextId', 'assetType', 'impressions', 'clicks', 'ctr',
                            'conversions', 'cvr', 'cpc', 'cpa', 'costPerConversion',
                            'revenuePerConversion', 'revenue', 'cost', 'roas',
                            'campaign', 'adGroup', 'adId'];

    for (const field of requiredFields) {
      if (!(field in firstAsset)) {
        throw new Error(`Data schema validation failed: missing required field '${field}'`);
      }
    }

    // Store in Redis cache with TTL
    await cacheSet(CACHE_KEY, data, config.redis.ttl);

    // Clear aggregated assets cache to ensure suggestions use fresh data
    await clearAggregatedCache();

    // Update cache metadata (note: totalUniqueHeadlines will be updated when aggregated cache is generated)
    const now = Date.now();
    const metadata: CacheMetadata = {
      lastRefreshed: now,
      totalAssets: data.length,
      totalUniqueHeadlines: 0, // Will be updated by suggestions service
      nextRefresh: now + config.redis.ttl * 1000, // TTL is in seconds, convert to ms
    };
    await cacheSet(METADATA_CACHE_KEY, metadata, config.redis.ttl);

    // Calculate and log performance
    const loadTime = Date.now() - startTime;
    const recordCount = data.length;

    console.log(`✅ Loaded ${recordCount} assets in ${loadTime}ms`);

    // Warn if load time exceeds target
    if (loadTime >= 100) {
      console.warn(`⚠️  Load time (${loadTime}ms) exceeds target of <100ms`);
    }

  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to load assets: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Returns all cached assets with raw numeric values from Redis cache
 * Story 5.3: Supports date-range-aware caching
 *
 * @param customerId - Google Ads customer ID
 * @param startDate - Start date in YYYY-MM-DD format (optional)
 * @param endDate - End date in YYYY-MM-DD format (optional)
 * @returns Array of all assets with raw numeric values
 * @throws Error if data not loaded
 */
export async function getAssets(
  customerId?: string,
  startDate?: string,
  endDate?: string
): Promise<Asset[]> {
  // If no date range specified, fall back to legacy behavior (mock data from file)
  if (!startDate || !endDate || !customerId) {
    const cachedAssets = await cacheGet(CACHE_KEY) as Asset[] | null;

    if (!cachedAssets) {
      throw new Error('Assets data not loaded. Call loadAssets() first.');
    }

    return cachedAssets;
  }

  // Story 5.3: Date-range-aware caching
  // Check cache for this specific date range
  const cacheKey = getCacheKey(customerId, startDate, endDate, 'raw');
  const cachedAssets = await cacheGet(cacheKey) as Asset[] | null;

  if (cachedAssets) {
    console.log(`✅ Cache HIT for assets (${cacheKey})`);
    return cachedAssets;
  }

  // Cache MISS: Check if we should use real data or mock data
  if (config.dispatcher.useRealData) {
    // Fetch from Dispatcher (Google Ads API)
    console.log(`⚠️  Cache MISS for assets (${cacheKey}), fetching from Dispatcher...`);
    const dispatcher = getDispatcherService();
    const assets = await dispatcher.fetchAssetPerformance(startDate, endDate);

    // Cache the result with 24h TTL
    await cacheSet(cacheKey, assets, config.redis.ttl);
    console.log(`✅ Cached assets (${cacheKey}) with TTL ${config.redis.ttl}s`);

    return assets;
  } else {
    // Use mock data from assets.json (ignore date range for mock data)
    console.log(`⚠️  Cache MISS for assets (${cacheKey}), using mock data (USE_REAL_GOOGLE_ADS_DATA=false)`);
    const cachedAssets = await cacheGet(CACHE_KEY) as Asset[] | null;

    if (!cachedAssets) {
      throw new Error('Mock assets data not loaded. Call loadAssets() first.');
    }

    return cachedAssets;
  }
}

/**
 * Returns count of loaded assets from Redis cache
 * @returns Number of assets loaded, or 0 if not loaded
 */
export async function getAssetsCount(): Promise<number> {
  const cachedAssets = await cacheGet(CACHE_KEY) as Asset[] | null;
  return cachedAssets?.length || 0;
}

/**
 * Checks if assets data is loaded in Redis cache
 * @returns true if data is loaded, false otherwise
 */
export async function isAssetsDataLoaded(): Promise<boolean> {
  const cachedAssets = await cacheGet(CACHE_KEY) as Asset[] | null;
  return cachedAssets !== null;
}

/**
 * Get cache metadata
 * @returns Cache metadata object or null if not available
 */
export async function getCacheMetadata(): Promise<CacheMetadata | null> {
  const metadata = await cacheGet(METADATA_CACHE_KEY) as CacheMetadata | null;
  return metadata;
}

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

const __dirname = getDirname(import.meta.url);

// Module-scoped cache for assets data
let cachedAssets: Asset[] | null = null;

const DATA_FILE_PATH = path.join(__dirname, '../data/assets.json');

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
 * Loads assets data from JSON file into memory
 * Should be called once during server startup
 * @throws Error if file not found, invalid JSON, or schema mismatch
 */
export function loadAssets(): void {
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

    // Cache the data
    cachedAssets = data;

    // Clear aggregated assets cache to ensure suggestions use fresh data
    clearAggregatedCache();

    // Calculate and log performance
    const loadTime = Date.now() - startTime;
    const recordCount = cachedAssets.length;

    console.log(`✅ Loaded ${recordCount} assets in ${loadTime}ms`);

    // Warn if load time exceeds target
    if (loadTime >= 100) {
      console.warn(`⚠️  Load time (${loadTime}ms) exceeds target of <100ms`);
    }

  } catch (error) {
    // Clear cache on error
    cachedAssets = null;

    if (error instanceof Error) {
      throw new Error(`Failed to load assets: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Returns all cached assets with raw numeric values
 * Formatting should be done on the frontend at display time
 * @returns Array of all assets with raw numeric values
 * @throws Error if data not loaded
 */
export function getAssets(): Asset[] {
  if (!cachedAssets) {
    throw new Error('Assets data not loaded. Call loadAssets() first.');
  }
  return cachedAssets;
}

/**
 * Returns count of loaded assets
 * @returns Number of assets loaded, or 0 if not loaded
 */
export function getAssetsCount(): number {
  return cachedAssets?.length || 0;
}

/**
 * Checks if assets data is loaded
 * @returns true if data is loaded, false otherwise
 */
export function isAssetsDataLoaded(): boolean {
  return cachedAssets !== null;
}

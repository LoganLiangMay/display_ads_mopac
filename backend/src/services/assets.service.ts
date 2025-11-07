/**
 * Assets Service Module
 * Handles loading and caching of assets data from JSON file
 */

import fs from 'fs';
import path from 'path';
import { Asset } from '../../../types/models';

// Module-scoped cache for assets data
let cachedAssets: Asset[] | null = null;

const DATA_FILE_PATH = path.join(__dirname, '../data/assets.json');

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
 * Returns all cached assets
 * @returns Array of all assets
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

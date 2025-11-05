/**
 * Headlines Service Module
 * Handles loading and caching of headlines data from JSON file
 */

import fs from 'fs';
import path from 'path';
import { Headline, HeadlinesData } from '../types/index';

// Module-scoped cache for headlines data
let cachedHeadlines: Headline[] | null = null;
let cachedMetadata: HeadlinesData['metadata'] | null = null;

const DATA_FILE_PATH = path.join(__dirname, '../data/headlines.json');

/**
 * Loads headlines data from JSON file into memory
 * Should be called once during server startup
 * @throws Error if file not found, invalid JSON, or schema mismatch
 */
export function loadHeadlines(): void {
  const startTime = Date.now();

  try {
    console.log('🔄 Loading headlines data...');

    // Check if file exists
    if (!fs.existsSync(DATA_FILE_PATH)) {
      throw new Error('headlines.json not found');
    }

    // Read and parse JSON file
    const fileContent = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
    let data: HeadlinesData;

    try {
      data = JSON.parse(fileContent) as HeadlinesData;
    } catch (error) {
      throw new Error('Invalid JSON in headlines.json');
    }

    // Validate basic schema
    if (!data.headlines || !Array.isArray(data.headlines)) {
      throw new Error('Data schema validation failed: missing headlines array');
    }

    if (!data.metadata || typeof data.metadata !== 'object') {
      throw new Error('Data schema validation failed: missing metadata object');
    }

    // Cache the data
    cachedHeadlines = data.headlines;
    cachedMetadata = data.metadata;

    // Calculate and log performance
    const loadTime = Date.now() - startTime;
    const recordCount = cachedHeadlines.length;

    console.log(`✅ Loaded ${recordCount} headlines in ${loadTime}ms`);

    // Warn if load time exceeds target
    if (loadTime >= 100) {
      console.warn(`⚠️  Load time (${loadTime}ms) exceeds target of <100ms`);
    }

  } catch (error) {
    // Clear cache on error
    cachedHeadlines = null;
    cachedMetadata = null;

    if (error instanceof Error) {
      throw new Error(`Failed to load headlines: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Returns all cached headlines
 * @returns Array of all headlines
 * @throws Error if data not loaded
 */
export function getHeadlines(): Headline[] {
  if (!cachedHeadlines) {
    throw new Error('Headlines data not loaded. Call loadHeadlines() first.');
  }
  return cachedHeadlines;
}

/**
 * Returns headlines filtered by category
 * @param category - Category to filter by
 * @returns Array of headlines matching the category
 * @throws Error if data not loaded
 */
export function getHeadlinesByCategory(category: string): Headline[] {
  if (!cachedHeadlines) {
    throw new Error('Headlines data not loaded. Call loadHeadlines() first.');
  }
  return cachedHeadlines.filter(h => h.category === category);
}

/**
 * Returns metadata about the loaded headlines
 * @returns Metadata object
 * @throws Error if data not loaded
 */
export function getMetadata(): HeadlinesData['metadata'] {
  if (!cachedMetadata) {
    throw new Error('Headlines data not loaded. Call loadHeadlines() first.');
  }
  return cachedMetadata;
}

/**
 * Returns headlines filtered by efficiency and rich metrics thresholds
 * Helper function for future API use
 * @param options - Filtering options
 * @returns Filtered headlines array
 */
export interface FilterOptions {
  minEfficiency?: number;
  maxEfficiency?: number;
  hasRichMetrics?: boolean;
  category?: string;
}

export function filterHeadlinesByThresholds(options: FilterOptions): Headline[] {
  if (!cachedHeadlines) {
    throw new Error('Headlines data not loaded. Call loadHeadlines() first.');
  }

  let filtered = cachedHeadlines;

  if (options.minEfficiency !== undefined) {
    filtered = filtered.filter(h => h.efficiency_metric >= options.minEfficiency!);
  }

  if (options.maxEfficiency !== undefined) {
    filtered = filtered.filter(h => h.efficiency_metric <= options.maxEfficiency!);
  }

  if (options.hasRichMetrics !== undefined) {
    filtered = filtered.filter(h => h.hasRichMetrics === options.hasRichMetrics);
  }

  if (options.category) {
    filtered = filtered.filter(h => h.category === options.category);
  }

  return filtered;
}

/**
 * Returns count of loaded headlines
 * @returns Number of headlines loaded, or 0 if not loaded
 */
export function getHeadlinesCount(): number {
  return cachedHeadlines?.length || 0;
}

/**
 * Checks if headlines data is loaded
 * @returns true if data is loaded, false otherwise
 */
export function isDataLoaded(): boolean {
  return cachedHeadlines !== null && cachedMetadata !== null;
}

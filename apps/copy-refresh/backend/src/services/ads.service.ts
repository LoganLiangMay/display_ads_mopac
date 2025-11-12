/**
 * Ads Service
 *
 * Service layer for ad context operations. Loads and serves ad context data
 * used for de-duplication logic.
 *
 * Responsibilities:
 * - Load ad context data from JSON file
 * - Retrieve ad context by adId
 * - Handle 404 cases for non-existent ads
 */

import fs from 'fs';
import path from 'path';
import type { AdContext } from '../../../types/models.js';
import { getDirname } from '../utils/dirname.js';

const __dirname = getDirname(import.meta.url);
const AD_CONTEXTS_PATH = path.join(__dirname, '../data/ad-contexts.json');

let adContextsCache: AdContext[] | null = null;

/**
 * Load ad contexts from JSON file
 * Uses in-memory cache after first load
 */
function loadAdContexts(): AdContext[] {
  if (adContextsCache) {
    return adContextsCache;
  }

  const fileContent = fs.readFileSync(AD_CONTEXTS_PATH, 'utf-8');

  // Remove comments from JSON (lines starting with /** and ending with */)
  const jsonStart = fileContent.indexOf('[');
  const jsonContent = fileContent.substring(jsonStart);

  adContextsCache = JSON.parse(jsonContent);
  return adContextsCache!;
}

/**
 * Get ad context by adId
 *
 * @param adId - Ad identifier (string)
 * @returns AdContext if found, null if not found
 */
export async function getAdContext(adId: string): Promise<AdContext | null> {
  const startTime = Date.now();

  const adContexts = loadAdContexts();
  const context = adContexts.find(ctx => ctx.adId === adId);

  const duration = Date.now() - startTime;

  if (context) {
    console.log(`✓ Retrieved ad context for adId=${adId} (${duration}ms, ${context.assetIds.length} assets)`);
  } else {
    console.log(`✗ Ad context not found for adId=${adId} (${duration}ms)`);
  }

  return context || null;
}

/**
 * Get all ad contexts (for testing/debugging)
 */
export async function getAllAdContexts(): Promise<AdContext[]> {
  return loadAdContexts();
}

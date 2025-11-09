/**
 * Variants Service Module
 * Handles variant generation for assets/headlines
 */

import { Variant, VariantType, Headline } from '../types/index';
import { generateAssetVariants } from './openai.service';
import { getAssets } from './assets.service';
import { Asset } from '../../../types/models';
import { config } from '../config.js';

// Global counter for generating unique 10-digit IDs
let variantIdCounter = 1000000000;

/**
 * Generate variants for multiple assets
 *
 * @param assetIds - Array of asset IDs to generate variants for
 * @param count - Number of variants per asset (default: 3, must be 3)
 * @returns Map of asset ID to array of variants
 * @throws Error if asset IDs are invalid or generation fails
 */
export async function generateVariants(
  assetIds: number[],
  count: number = 3
): Promise<Map<number, Variant[]>> {
  // Validate input
  if (!assetIds || assetIds.length === 0) {
    throw new Error('assetIds is required and cannot be empty');
  }

  if (count !== 3) {
    throw new Error('count must be 3 (only 3 variants supported currently)');
  }

  // Get all assets to validate asset IDs
  const assets = getAssets();
  const assetMap = new Map<number, Asset>();
  assets.forEach((a) => assetMap.set(a.id, a));

  // Validate all asset IDs exist
  const invalidIds = assetIds.filter((id) => !assetMap.has(id));
  if (invalidIds.length > 0) {
    console.error(`[ERROR] Invalid asset IDs found: ${invalidIds.slice(0, 10).join(', ')}${invalidIds.length > 10 ? ` (and ${invalidIds.length - 10} more)` : ''}`);
    throw new Error(`Invalid asset IDs: ${invalidIds.join(', ')}`);
  }

  // Generate variants for each asset in parallel with concurrency limit
  const result = new Map<number, Variant[]>();
  const concurrencyLimit = config.variants.concurrencyLimit;

  console.log(`⚡ Starting parallel variant generation for ${assetIds.length} assets (concurrency: ${concurrencyLimit})`);
  const startTime = Date.now();

  // Process assets in batches
  for (let i = 0; i < assetIds.length; i += concurrencyLimit) {
    const batch = assetIds.slice(i, i + concurrencyLimit);
    const batchStartTime = Date.now();

    // Process batch in parallel
    const batchPromises = batch.map(async (assetId) => {
      const asset = assetMap.get(assetId)!;
      const variants = await generateVariantsForAsset(asset);
      return { assetId, variants };
    });

    const batchResults = await Promise.all(batchPromises);

    // Store results
    batchResults.forEach(({ assetId, variants }) => {
      result.set(assetId, variants);
    });

    const batchTime = Date.now() - batchStartTime;
    const progress = Math.round(((i + batch.length) / assetIds.length) * 100);
    console.log(`  📊 Progress: ${progress}% (${i + batch.length}/${assetIds.length} assets, batch took ${batchTime}ms)`);
  }

  const totalTime = Date.now() - startTime;
  console.log(`✅ Generated variants for ${assetIds.length} assets in ${totalTime}ms (avg ${Math.round(totalTime / assetIds.length)}ms per asset)`);

  return result;
}

/**
 * Generate 3 marginal-tweak variants for a single asset
 *
 * @param asset - The asset to generate variants for
 * @returns Array of 3 marginal-tweak variants
 * @throws Error if generation fails
 */
export async function generateVariantsForAsset(asset: Asset): Promise<Variant[]> {
  const assetText = asset.assetText;

  // Generate 3 marginal-tweak variant texts using OpenAI
  const variantTexts = await generateAssetVariants(assetText);

  // All variants use the marginal-tweak strategy
  const variants: Variant[] = variantTexts.map((text) => {
    return {
      id: variantIdCounter++,
      originalAssetId: asset.id,
      variantText: text,
      variantType: 'marginal-tweak',
      characterCount: text.length,
      createdAt: new Date().toISOString(),
    };
  });

  return variants;
}

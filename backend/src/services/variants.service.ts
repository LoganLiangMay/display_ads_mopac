/**
 * Variants Service Module
 * Handles variant generation for assets/headlines
 */

import { Variant, VariantType, Headline } from '../types/index';
import { generateAssetVariants } from './openai.service';
import { getHeadlines } from './headlines.service';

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

  // Get all headlines to validate asset IDs
  const headlines = getHeadlines();
  const headlineMap = new Map<number, Headline>();
  headlines.forEach((h) => headlineMap.set(h.id, h));

  // Validate all asset IDs exist
  const invalidIds = assetIds.filter((id) => !headlineMap.has(id));
  if (invalidIds.length > 0) {
    throw new Error(`Invalid asset IDs: ${invalidIds.join(', ')}`);
  }

  // Generate variants for each asset
  const result = new Map<number, Variant[]>();

  for (const assetId of assetIds) {
    const headline = headlineMap.get(assetId)!;
    const variants = await generateVariantsForAsset(headline);
    result.set(assetId, variants);
  }

  return result;
}

/**
 * Generate 3 variants for a single asset
 *
 * @param headline - The headline to generate variants for
 * @returns Array of 3 variants (same-length, emotional, benefit-focused)
 * @throws Error if generation fails
 */
async function generateVariantsForAsset(headline: Headline): Promise<Variant[]> {
  const assetText = headline.text;

  // Generate 3 variant texts using OpenAI
  const variantTexts = await generateAssetVariants(assetText);

  // Strategy order matches the OpenAI service implementation
  const strategies: VariantType[] = ['same-length', 'emotional', 'benefit-focused'];

  // Create Variant objects
  const variants: Variant[] = variantTexts.map((text, index) => {
    return {
      id: variantIdCounter++,
      originalAssetId: headline.id,
      variantText: text,
      variantType: strategies[index],
      characterCount: text.length,
      createdAt: new Date().toISOString(),
    };
  });

  return variants;
}

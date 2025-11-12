/**
 * Format Variants Utility
 * Standardizes variant output format across the system
 */

import { Variant } from '../types/index.js';

/**
 * Standardized variant output format
 */
export interface VariantOutput {
  original: string;
  variant_1?: string;
  variant_2?: string;
  variant_3?: string;
  variant_4?: string;
  variant_5?: string;
  [key: string]: string | undefined;
}

/**
 * Format variants into standardized output format
 * 
 * @param originalText - The original text/headline
 * @param variants - Array of variant objects
 * @returns Object with original and numbered variants
 */
export function formatVariantsOutput(
  originalText: string,
  variants: Variant[] | string[]
): VariantOutput {
  const output: VariantOutput = {
    original: originalText
  };

  // Handle both Variant objects and plain strings
  const variantTexts = variants.map(v => 
    typeof v === 'string' ? v : v.variantText
  );

  // Add variants with numbered keys
  variantTexts.forEach((text, index) => {
    output[`variant_${index + 1}`] = text;
  });

  return output;
}

/**
 * Format multiple assets with their variants
 *
 * @param variantsMap - Map of asset ID to variants
 * @param originalsMap - Map of asset ID to original text
 * @returns Array of formatted variant outputs
 */
export function formatMultipleVariants(
  variantsMap: Map<number, Variant[]>,
  originalsMap: Map<number, string>
): VariantOutput[] {
  const results: VariantOutput[] = [];

  variantsMap.forEach((variants, assetId) => {
    const originalText = originalsMap.get(assetId);
    if (originalText) {
      results.push(formatVariantsOutput(originalText, variants));
    }
  });

  return results;
}


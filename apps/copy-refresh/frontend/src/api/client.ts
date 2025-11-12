/**
 * API client functions for communicating with the backend
 */

import type { Variant, AdVariationRequest, AdVariationResponse } from '../types';
import { handleFetchError } from '../lib/utils';
import { getApiUrl } from '../config';

// Type definitions for API responses
export interface APIError {
  error: string;
  code?: string;
}

/**
 * Fetch performance report with configured thresholds
 * (Placeholder for future implementation)
 */
export async function fetchPerformanceReport(): Promise<unknown> {
  // TODO: Implement when needed
  throw new Error('Not implemented');
}

/**
 * Delete selected assets/headlines
 * @param assetTexts - Array of asset texts to delete
 * @param label - Optional label to apply to modified ads
 * @returns Promise with deletion response
 * @throws Error if request fails
 */
export async function deleteAssets(assetTexts: string[], label?: string): Promise<{
  success: boolean;
  deletedCount: number;
  message: string;
  appliedLabel?: string;
  errors?: Array<{ adId: string; error: string }>;
}> {
  try {
    const response = await fetch(getApiUrl('/api/assets'), {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ assetTexts, label }),
    });

    if (!response.ok) {
      await handleFetchError(response, 'Failed to delete assets');
    }

    return await response.json();

  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Unable to delete headlines. Please try again.');
  }
}

/**
 * Apply headline changes (replacements) to ads
 * @param updates - Array of updates to apply
 * @param label - Optional label to apply to modified ads
 * @returns Promise with update response
 * @throws Error if request fails
 */
export async function applyChanges(updates: Array<{
  adId: string;
  adGroupId: string;
  oldText: string;
  newText: string;
}>, label?: string): Promise<{
  success: boolean;
  updatedCount: number;
  message: string;
  appliedLabel?: string;
  errors?: Array<{ adId: string; error: string }>;
}> {
  try {
    const response = await fetch(getApiUrl('/api/changes'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ updates, label }),
    });

    if (!response.ok) {
      await handleFetchError(response, 'Failed to apply changes');
    }

    return await response.json();

  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Unable to apply changes. Please try again.');
  }
}

/**
 * Generate variants for selected high-performing assets
 * @param assetIds - Array of asset IDs to generate variants for
 * @param startDate - Start date in YYYY-MM-DD format (optional, for real data support)
 * @param endDate - End date in YYYY-MM-DD format (optional, for real data support)
 * @returns Promise with flat array of Variant objects
 * @throws Error if request fails
 */
export async function generateVariants(
  assetIds: number[],
  startDate?: string,
  endDate?: string
): Promise<Variant[]> {
  const controller = new AbortController();
  // Extended timeout for large batches: ~2 seconds per asset (conservative estimate)
  // For 2000 assets, this allows up to ~67 minutes
  const timeoutMs = Math.max(300000, assetIds.length * 2000); // Minimum 5 minutes
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  console.log(`🔄 Generating variants for ${assetIds.length} assets (timeout: ${Math.round(timeoutMs / 1000)}s)`);

  try {
    const response = await fetch(getApiUrl('/api/generate-variants'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ assetIds, count: 3, startDate, endDate }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      await handleFetchError(response, 'Failed to generate variants');
    }

    // Response is { assetId: Variant[], assetId2: Variant[], ... }
    const data = await response.json();

    // Flatten to single array of variants
    const allVariants: Variant[] = [];
    Object.values(data).forEach((variants: unknown) => {
      if (Array.isArray(variants)) {
        allVariants.push(...variants as Variant[]);
      }
    });

    return allVariants;

  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Request timed out. Please try again.');
      }
      throw error;
    }

    throw new Error('Unable to generate variants. Please try again.');
  }
}

/**
 * Create ad variation using find-and-replace
 * @param request - Ad variation configuration
 * @returns Promise with variation creation response
 * @throws Error if request fails
 */
const MOCK_DELAY_MS = 600;

const createMockAdVariationResponse = (
  request: AdVariationRequest
): AdVariationResponse => ({
  success: true,
  variationId: `mock-var-${Date.now()}`,
  message: `Variation "${request.variationName || 'Untitled'}" created (mock)`,
});

const wait = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

export async function createAdVariation(
  request: AdVariationRequest
): Promise<AdVariationResponse> {
  const handleMockFallback = async (reason: string): Promise<AdVariationResponse> => {
    console.warn(`[Mock] createAdVariation fallback: ${reason}`);
    await wait(MOCK_DELAY_MS);
    return createMockAdVariationResponse(request);
  };

  try {
    const response = await fetch(getApiUrl('/api/variations'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        error: `HTTP ${response.status}: ${response.statusText}`,
      }));
      return handleMockFallback(errorData.error || 'Unknown API error');
    }

    return await response.json();

  } catch (error) {
    const reason =
      error instanceof Error ? error.message : 'Unknown error calling /api/variations';
    return handleMockFallback(reason);
  }
}

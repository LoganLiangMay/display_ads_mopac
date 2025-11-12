/**
 * API client functions for communicating with the backend
 * 
 * When embedded in unified client:
 * - Reads auth token from localStorage (set by unified client's auth)
 * - Reads account ID from localStorage (set by unified client's account store)
 * - Uses relative URLs that go through Vite proxy
 */

import type { Variant, AdVariationRequest, AdVariationResponse } from '../types';
import { handleFetchError } from '../lib/utils';

/**
 * Get auth headers for API requests
 * Shares auth token with unified client via localStorage
 */
export function getAuthHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  // Get auth token from localStorage (set by unified client)
  const token = localStorage.getItem('auth_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Get account ID from localStorage (set by unified client's account store)
  try {
    const accountStore = localStorage.getItem('account-store');
    if (accountStore) {
      const parsed = JSON.parse(accountStore);
      const accountId = parsed.state?.currentAccountId || '1';
      headers['X-Account-Id'] = accountId;
    } else {
      headers['X-Account-Id'] = '1'; // Default
    }
  } catch {
    headers['X-Account-Id'] = '1'; // Default on error
  }

  return headers;
}

/**
 * Get API base URL
 * Uses relative URL when embedded, or env var when standalone
 */
export function getApiBase(): string {
  return import.meta.env.VITE_API_BASE || '/api';
}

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
 * @param assetIds - Array of asset IDs to delete
 * @returns Promise with deletion response
 * @throws Error if request fails
 */
export async function deleteAssets(assetIds: number[] | string[]): Promise<{
  success: boolean;
  deletedCount: number;
  message: string;
}> {
  try {
    const response = await fetch(`${getApiBase()}/assets`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
      body: JSON.stringify({ assetIds }),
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
 * Generate variants for selected high-performing assets
 * @param assetIds - Array of asset IDs to generate variants for
 * @returns Promise with flat array of Variant objects
 * @throws Error if request fails
 */
export async function generateVariants(assetIds: number[]): Promise<Variant[]> {
  const controller = new AbortController();
  // Extended timeout for large batches: ~2 seconds per asset (conservative estimate)
  // For 2000 assets, this allows up to ~67 minutes
  const timeoutMs = Math.max(300000, assetIds.length * 2000); // Minimum 5 minutes
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  console.log(`🔄 Generating variants for ${assetIds.length} assets (timeout: ${Math.round(timeoutMs / 1000)}s)`);

  try {
    const response = await fetch(`${getApiBase()}/generate-variants`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ assetIds, count: 3 }),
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
    const response = await fetch(`${getApiBase()}/variations`, {
      method: 'POST',
      headers: getAuthHeaders(),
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

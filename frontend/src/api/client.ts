/**
 * API client functions for communicating with the backend
 */

// Type definitions for API responses
export interface CategoryAssignments {
  assignments: Record<string, string>; // assetId -> categoryName
}

export interface APIError {
  error: string;
  code?: string;
}

/**
 * Categorize assets using custom user-defined categories
 * @param categories - Array of custom category names
 * @param assetIds - Array of asset IDs to categorize
 * @returns Promise with category assignments
 * @throws Error if request fails
 */
export async function categorizeCustom(
  categories: string[],
  assetIds: string[]
): Promise<CategoryAssignments> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

  try {
    const response = await fetch('/api/categorize-custom', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        categories,
        assetIds,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData: APIError = await response.json().catch(() => ({
        error: `HTTP ${response.status}: ${response.statusText}`,
      }));
      throw new Error(errorData.error || 'Failed to categorize assets');
    }

    const data: CategoryAssignments = await response.json();
    return data;

  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Request timed out. Please try again.');
      }
      throw error;
    }

    throw new Error('Unable to categorize assets. Please try again.');
  }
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
 * Generate variants for selected high-performing assets
 * @param assetIds - Array of asset IDs to generate variants for
 * @returns Promise with flat array of Variant objects
 * @throws Error if request fails
 */
export async function generateVariants(assetIds: string[]): Promise<unknown[]> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

  try {
    const response = await fetch('/api/generate-variants', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ assetIds, count: 3 }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData: APIError = await response.json().catch(() => ({
        error: `HTTP ${response.status}: ${response.statusText}`,
      }));
      throw new Error(errorData.error || 'Failed to generate variants');
    }

    // Response is { assetId: Variant[], assetId2: Variant[], ... }
    const data = await response.json();

    // Flatten to single array of variants
    const allVariants: unknown[] = [];
    Object.values(data).forEach((variants: unknown) => {
      if (Array.isArray(variants)) {
        allVariants.push(...variants);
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

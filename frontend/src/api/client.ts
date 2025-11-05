import type { ThresholdConfig, PerformanceReport } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Generate a report with the given thresholds
 * @param thresholds - Threshold configuration for low and high performers
 * @throws Error if the API call fails
 */
export async function generateReport(thresholds: ThresholdConfig): Promise<void> {
  const response = await fetch(`${API_URL}/api/generate-report`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ thresholds }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `Failed to generate report: ${response.status} ${response.statusText}`
    );
  }

  await response.json();
}

/**
 * Fetch the performance report data
 * @returns Performance report with low and high performers
 * @throws Error if the API call fails
 */
export async function fetchPerformanceReport(): Promise<PerformanceReport> {
  const response = await fetch(`${API_URL}/api/performance-report`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `Failed to fetch performance report: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

/**
 * Fetch a suggestion for a headline
 * @param originalHeadline - The original headline text
 * @param category - The category of the headline
 * @param context - Optional context for the suggestion
 * @returns The suggested replacement text
 * @throws Error if the API call fails
 */
export async function fetchSuggestion(
  originalHeadline: string,
  category: string,
  context?: string
): Promise<string> {
  const response = await fetch(`${API_URL}/api/suggestions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      original_headline: originalHeadline,
      category,
      context,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `Failed to fetch suggestion: ${response.status} ${response.statusText}`
    );
  }

  const data = await response.json();
  return data.suggestion;
}

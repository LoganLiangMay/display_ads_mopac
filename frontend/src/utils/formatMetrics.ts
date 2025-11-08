/**
 * Unified Metric Formatting Utilities
 *
 * Provides consistent formatting for all metrics across the application.
 * All metrics are stored as raw numbers in the backend and formatted
 * only at display time on the frontend.
 */

import type { Asset, HeadlineData } from "@/types";

/**
 * Format a number with commas for thousands separator
 */
export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return "--";
  return value.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

/**
 * Format a currency value with dollar sign and commas
 */
export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return "--";
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format a percentage value (e.g., 2.5 -> "2.50%")
 */
export function formatPercentage(value: number | null | undefined): string {
  if (value === null || value === undefined) return "--";
  return `${value.toFixed(2)}%`;
}

/**
 * Format ROAS as percentage (e.g., 2.5 -> "250%")
 */
export function formatRoas(value: number | null | undefined): string {
  if (value === null || value === undefined) return "--";
  return `${(value * 100).toFixed(0)}%`;
}

/**
 * Generic formatter that automatically detects the metric type and applies
 * the appropriate formatting.
 *
 * @param value - The numeric value to format
 * @param column - The column/field name to determine formatting type
 * @returns Formatted string
 */
export function formatMetricValue(
  value: number | null | undefined,
  column: keyof Asset | keyof HeadlineData
): string {
  if (value === null || value === undefined) return "--";

  // Percentages (rates)
  if (column === "ctr" || column === "cvr" || column === "efficiency") {
    return formatPercentage(value);
  }

  // Currency values
  if (
    column === "cpc" ||
    column === "cpa" ||
    column === "revenue" ||
    column === "cost" ||
    column === "spend" ||
    column === "costPerConversion" ||
    column === "revenuePerConversion"
  ) {
    return formatCurrency(value);
  }

  // ROAS (special percentage format)
  if (column === "roas") {
    return formatRoas(value);
  }

  // Numbers (impressions, clicks, conversions, opportunities)
  if (
    column === "impressions" ||
    column === "clicks" ||
    column === "conversions" ||
    column === "opportunities"
  ) {
    return formatNumber(value);
  }

  // Pin position - just return the number as-is
  if (column === "pinPosition") {
    return value === null ? "--" : value.toString();
  }

  // Default: return value as string
  return String(value);
}

/**
 * Format an entire Asset object for display
 * Returns a new object with all numeric fields formatted as strings
 */
export function formatAssetForDisplay(asset: Asset): Record<string, string> {
  return {
    assetText: asset.assetText,
    pinPosition: asset.pinPosition === null ? "--" : asset.pinPosition.toString(),
    campaign: asset.campaign,
    adGroup: asset.adGroup,
    adId: asset.adId.toString(),
    impressions: formatNumber(asset.impressions),
    clicks: formatNumber(asset.clicks),
    conversions: formatNumber(asset.conversions),
    ctr: formatPercentage(asset.ctr),
    cvr: formatPercentage(asset.cvr),
    cpc: formatCurrency(asset.cpc),
    cpa: formatCurrency(asset.cpa),
    revenuePerConversion: formatCurrency(asset.revenuePerConversion),
    revenue: formatCurrency(asset.revenue),
    cost: formatCurrency(asset.cost),
    roas: formatRoas(asset.roas),
  };
}

/**
 * Format a HeadlineData object for display
 * Returns a new object with all numeric fields formatted as strings
 */
export function formatHeadlineForDisplay(headline: HeadlineData): Record<string, string> {
  return {
    text: headline.text,
    campaign: headline.campaign,
    adGroup: headline.adGroup,
    adId: headline.adId,
    impressions: formatNumber(headline.impressions),
    clicks: formatNumber(headline.clicks ?? null),
    conversions: formatNumber(headline.conversions ?? null),
    ctr: formatPercentage(headline.ctr ?? null),
    cvr: formatPercentage(headline.cvr ?? null),
    cpc: formatCurrency(headline.cpc ?? null),
    cpa: formatCurrency(headline.cpa ?? null),
    revenue: formatCurrency(headline.revenue ?? null),
    spend: formatCurrency(headline.spend ?? null),
    roas: formatRoas(headline.roas ?? null),
  };
}

import { GoogleAdsApi, Customer } from "google-ads-api";
import type { Asset } from "../../../types/models.js";

/**
 * Google Ads API Service
 * Fetches real asset performance data from Google Ads account
 */

export class GoogleAdsService {
  private client: GoogleAdsApi;
  private customer: Customer;
  private customerId: string;

  constructor() {
    const developerToken = process.env.GOOGLE_ADS_DEVELOPER_TOKEN;
    const clientId = process.env.GOOGLE_ADS_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_ADS_CLIENT_SECRET;
    const refreshToken = process.env.GOOGLE_ADS_REFRESH_TOKEN;
    this.customerId = process.env.GOOGLE_ADS_CUSTOMER_ID || "";

    if (!developerToken || !clientId || !clientSecret || !refreshToken) {
      throw new Error(
        "Missing Google Ads API credentials. Please check your .env file."
      );
    }

    if (!this.customerId) {
      throw new Error("Missing GOOGLE_ADS_CUSTOMER_ID in .env file");
    }

    // Initialize Google Ads API client
    this.client = new GoogleAdsApi({
      client_id: clientId,
      client_secret: clientSecret,
      developer_token: developerToken,
    });

    // Get customer instance
    this.customer = this.client.Customer({
      customer_id: this.customerId,
      refresh_token: refreshToken,
      login_customer_id: process.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID || undefined,
    });
  }

  /**
   * Fetch asset performance data from Google Ads
   * Returns data in the same format as our Asset interface
   */
  async fetchAssetPerformance(
    startDate?: string,
    endDate?: string
  ): Promise<Asset[]> {
    try {
      // Default to last 30 days if no dates provided
      const dateRange = this.getDateRange(startDate, endDate);

      // GAQL query to fetch asset performance
      // This queries the asset_performance_report to get headline/description metrics
      const query = `
        SELECT
          ad_group_ad.ad.responsive_search_ad.headlines,
          ad_group_ad.ad.responsive_search_ad.descriptions,
          ad_group_ad.ad.id,
          ad_group.id,
          ad_group.name,
          campaign.id,
          campaign.name,
          metrics.impressions,
          metrics.clicks,
          metrics.ctr,
          metrics.conversions,
          metrics.conversions_value,
          metrics.cost_micros,
          segments.asset_interaction_target.asset
        FROM ad_group_ad
        WHERE
          ad_group_ad.status = 'ENABLED'
          AND ad_group.status = 'ENABLED'
          AND campaign.status = 'ENABLED'
          AND segments.date BETWEEN '${dateRange.start}' AND '${dateRange.end}'
        ORDER BY metrics.impressions DESC
        LIMIT 2000
      `;

      console.log("Fetching Google Ads data with query:", query);

      const response = await this.customer.query(query);

      console.log(`Fetched ${response.length} ad group ads from Google Ads`);

      // Transform Google Ads data to our Asset format
      const assets = this.transformToAssets(response);

      console.log(`Transformed to ${assets.length} assets`);

      return assets;
    } catch (error) {
      console.error("Error fetching Google Ads data:", error);
      throw new Error(
        `Failed to fetch Google Ads data: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Transform Google Ads API response to our Asset interface
   */
  private transformToAssets(data: any[]): Asset[] {
    const assets: Asset[] = [];
    let assetIdCounter = 1000000000;
    let assetTextIdCounter = 1000000;

    // Map to track unique asset texts
    const assetTextMap = new Map<string, number>();

    for (const row of data) {
      try {
        const ad = row.ad_group_ad?.ad;
        const adGroup = row.ad_group;
        const campaign = row.campaign;
        const metrics = row.metrics;

        if (!ad || !adGroup || !campaign || !metrics) {
          continue;
        }

        // Process headlines
        if (ad.responsive_search_ad?.headlines) {
          for (const headline of ad.responsive_search_ad.headlines) {
            const assetText = headline.text;
            const pinPosition = headline.pinned_field
              ? this.getPinPosition(headline.pinned_field)
              : null;

            // Get or create assetTextId for this unique text
            let assetTextId = assetTextMap.get(assetText);
            if (!assetTextId) {
              assetTextId = assetTextIdCounter++;
              assetTextMap.set(assetText, assetTextId);
            }

            const asset = this.createAsset({
              id: assetIdCounter++,
              assetText,
              assetTextId,
              assetType: "Headline",
              adId: parseInt(ad.id),
              campaign: campaign.name,
              adGroup: adGroup.name,
              metrics,
              pinPosition,
            });

            assets.push(asset);
          }
        }

        // Process descriptions
        if (ad.responsive_search_ad?.descriptions) {
          for (const description of ad.responsive_search_ad.descriptions) {
            const assetText = description.text;
            const pinPosition = description.pinned_field
              ? this.getPinPosition(description.pinned_field)
              : null;

            // Get or create assetTextId for this unique text
            let assetTextId = assetTextMap.get(assetText);
            if (!assetTextId) {
              assetTextId = assetTextIdCounter++;
              assetTextMap.set(assetText, assetTextId);
            }

            const asset = this.createAsset({
              id: assetIdCounter++,
              assetText,
              assetTextId,
              assetType: "Description",
              adId: parseInt(ad.id),
              campaign: campaign.name,
              adGroup: adGroup.name,
              metrics,
              pinPosition,
            });

            assets.push(asset);
          }
        }
      } catch (error) {
        console.error("Error processing row:", error);
        continue;
      }
    }

    return assets;
  }

  /**
   * Create an Asset object from Google Ads data
   */
  private createAsset(params: {
    id: number;
    assetText: string;
    assetTextId: number;
    assetType: "Headline" | "Description";
    adId: number;
    campaign: string;
    adGroup: string;
    metrics: any;
    pinPosition: number | null;
  }): Asset {
    const { id, assetText, assetTextId, assetType, adId, campaign, adGroup, metrics, pinPosition } = params;

    // Extract metrics from Google Ads response
    const impressions = parseInt(metrics.impressions || "0");
    const clicks = parseInt(metrics.clicks || "0");
    const conversions = parseFloat(metrics.conversions || "0");
    const cost = parseInt(metrics.cost_micros || "0") / 1_000_000; // Convert micros to currency
    const revenue = parseFloat(metrics.conversions_value || "0");

    // Calculate derived metrics
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
    const cvr = clicks > 0 ? (conversions / clicks) * 100 : 0;
    const cpc = clicks > 0 ? cost / clicks : 0;
    const cpa = conversions > 0 ? cost / conversions : 0;
    const costPerConversion = cpa;
    const revenuePerConversion = conversions > 0 ? revenue / conversions : 0;
    const roas = cost > 0 ? revenue / cost : 0;

    return {
      id,
      assetText,
      assetTextId,
      assetType,
      impressions,
      clicks,
      ctr: parseFloat(ctr.toFixed(2)),
      conversions: parseFloat(conversions.toFixed(2)),
      cvr: parseFloat(cvr.toFixed(2)),
      cpc: parseFloat(cpc.toFixed(2)),
      cpa: parseFloat(cpa.toFixed(2)),
      costPerConversion: parseFloat(costPerConversion.toFixed(2)),
      revenuePerConversion: parseFloat(revenuePerConversion.toFixed(2)),
      revenue: parseFloat(revenue.toFixed(2)),
      cost: parseFloat(cost.toFixed(2)),
      roas: parseFloat(roas.toFixed(2)),
      pinPosition,
      campaign,
      adGroup,
      adId,
    };
  }

  /**
   * Convert Google Ads pin field to position number
   */
  private getPinPosition(pinnedField: string): number | null {
    if (pinnedField.includes("HEADLINE_1")) return 1;
    if (pinnedField.includes("HEADLINE_2")) return 2;
    if (pinnedField.includes("HEADLINE_3")) return 3;
    if (pinnedField.includes("DESCRIPTION_1")) return 1;
    if (pinnedField.includes("DESCRIPTION_2")) return 2;
    return null;
  }

  /**
   * Get date range for query (default to last 30 days)
   */
  private getDateRange(
    startDate?: string,
    endDate?: string
  ): { start: string; end: string } {
    const end = endDate || this.formatDate(new Date());
    const start =
      startDate ||
      this.formatDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));

    return { start, end };
  }

  /**
   * Format date as YYYY-MM-DD for Google Ads API
   */
  private formatDate(date: Date): string {
    return date.toISOString().split("T")[0];
  }
}

// Export singleton instance
let googleAdsService: GoogleAdsService | null = null;

export function getGoogleAdsService(): GoogleAdsService {
  if (!googleAdsService) {
    googleAdsService = new GoogleAdsService();
  }
  return googleAdsService;
}

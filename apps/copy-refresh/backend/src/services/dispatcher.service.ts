import { config } from '../config.js';
import type { Asset } from '../../../types/models.js';

/**
 * Dispatcher Service
 * Communicates with PubGateway Dispatcher API to access Google Ads data
 *
 * API Documentation: http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com/api-docs/
 */

interface DispatcherHealthResponse {
  status: 'UP' | 'DOWN';
  components: {
    services: string;
  };
}

interface DispatcherSearchRequest {
  customerId: string;
  query: string;
  pageSize?: number;
  pageToken?: string;
}

interface DispatcherSearchResponse {
  results: any[];
  nextPageToken?: string;
  totalResults?: number;
}

interface BatchJobResponse {
  resourceName: string;
  id: string;
  status: 'PENDING' | 'RUNNING' | 'DONE' | 'FAILED';
  metadata?: any;
}

interface BatchJobOperation {
  operationType: 'CREATE' | 'UPDATE';
  resourceType: 'CAMPAIGN' | 'ADGROUP' | 'AD' | 'KEYWORD' | 'ASSET';
  resourceId?: string;
  data: any;
}

export class DispatcherService {
  private baseUrl: string;
  private customerId: string;

  constructor() {
    this.baseUrl = config.dispatcher.baseUrl;
    this.customerId = config.dispatcher.customerId;

    if (!this.baseUrl) {
      throw new Error('DISPATCHER_BASE_URL is not configured in .env');
    }

    if (!this.customerId) {
      throw new Error('GOOGLE_ADS_CUSTOMER_ID is not configured in .env');
    }
  }

  /**
   * Test connection to Dispatcher API
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.request<DispatcherHealthResponse>(
        '/api/v2/dispatcher/health',
        'GET'
      );

      console.log('✅ Dispatcher connection successful');
      console.log(`   Status: ${response.status}`);
      console.log(`   Services: ${response.components?.services}`);

      return response.status === 'UP';
    } catch (error) {
      console.error('❌ Dispatcher connection failed:', error);
      return false;
    }
  }

  /**
   * Fetch asset performance data from Google Ads via Dispatcher
   * Uses paginated GAQL search endpoint
   */
  async fetchAssetPerformance(
    startDate?: string,
    endDate?: string
  ): Promise<Asset[]> {
    try {
      // GAQL query to fetch asset performance from ad_group_ad_asset_view
      // NO date filtering - test account has mostly REMOVED campaigns with limited recent data
      // Only volume metrics - derive rates/ratios in transformToAssets()
      const query = `
        SELECT
          ad_group_ad_asset_view.field_type,
          ad_group_ad_asset_view.performance_label,
          ad_group_ad_asset_view.pinned_field,
          asset.id,
          asset.text_asset.text,
          ad_group.id,
          ad_group.name,
          campaign.id,
          campaign.name,
          ad_group_ad.ad.id,
          metrics.impressions,
          metrics.clicks,
          metrics.conversions,
          metrics.cost_micros,
          metrics.conversions_value
        FROM ad_group_ad_asset_view
        WHERE
          ad_group_ad_asset_view.field_type = 'HEADLINE'
      `;

      console.log('Fetching Google Ads data via Dispatcher with pagination...');

      // Pagination loop to fetch all assets
      let allResults: any[] = [];
      let nextPageToken: string | undefined = undefined;
      let pageCount = 0;

      do {
        pageCount++;
        const response = await this.search({
          customerId: this.customerId,
          query,
          pageSize: 10000,
          pageToken: nextPageToken,
        });

        allResults = allResults.concat(response.results);
        nextPageToken = response.nextPageToken;

        console.log(`Page ${pageCount}: Fetched ${response.results.length} assets, total so far: ${allResults.length}`);
      } while (nextPageToken);

      console.log(`✅ Fetched ${allResults.length} total assets across ${pageCount} pages`);

      // Transform to Asset format
      const assets = this.transformToAssets(allResults);

      console.log(`✅ Transformed to ${assets.length} unique assets`);

      return assets;
    } catch (error) {
      console.error('❌ Error fetching Google Ads data via Dispatcher:', error);
      throw new Error(
        `Failed to fetch Google Ads data: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Execute a GAQL search query via Dispatcher (paginated)
   */
  async search(request: DispatcherSearchRequest): Promise<DispatcherSearchResponse> {
    return this.request<DispatcherSearchResponse>(
      '/api/v2/dispatcher/google/search',
      'POST',
      request
    );
  }

  /**
   * Execute a GAQL search query via Dispatcher (streaming - all results)
   * Better for queries with < 10,000 expected results
   */
  async searchStream(customerId: string, query: string): Promise<{ results: any[] }> {
    return this.request<{ results: any[] }>(
      '/api/v2/dispatcher/google/search-stream',
      'POST',
      { customerId, query }
    );
  }

  /**
   * Create a batch job for bulk operations
   */
  async createBatchJob(accountId?: string): Promise<BatchJobResponse> {
    const body = { accountId: accountId || this.customerId };
    console.log('DEBUG: Creating batch job with body:', JSON.stringify(body, null, 2));
    return this.request<BatchJobResponse>(
      '/api/v2/dispatcher/google/batch-jobs',
      'POST',
      body
    );
  }

  /**
   * Add operations to a batch job
   */
  async addBatchOperations(
    batchJobId: string,
    operations: BatchJobOperation[]
  ): Promise<void> {
    console.log('DEBUG: Adding batch operations:', JSON.stringify({ operations }, null, 2));
    await this.request(
      `/api/v2/dispatcher/google/batch-jobs/${batchJobId}/operations`,
      'POST',
      { operations }
    );
  }

  /**
   * Run a batch job
   */
  async runBatchJob(batchJobId: string): Promise<void> {
    await this.request(
      `/api/v2/dispatcher/google/batch-jobs/${batchJobId}:run`,
      'POST'
    );
  }

  /**
   * Get batch job status
   */
  async getBatchJobStatus(batchJobId: string): Promise<BatchJobResponse> {
    return this.request<BatchJobResponse>(
      `/api/v2/dispatcher/google/batch-jobs/${batchJobId}`,
      'GET'
    );
  }

  /**
   * Get batch job results
   */
  async getBatchJobResults(batchJobId: string): Promise<any> {
    return this.request(
      `/api/v2/dispatcher/google/batch-jobs/${batchJobId}/results`,
      'GET'
    );
  }

  /**
   * Apply changes to assets using batch jobs
   */
  async applyChanges(assetUpdates: Array<{
    assetId: string;
    newText: string;
  }>): Promise<any> {
    try {
      // 1. Create batch job
      const batchJob = await this.createBatchJob();
      console.log(`✅ Created batch job: ${batchJob.id}`);

      // 2. Add operations
      const operations: BatchJobOperation[] = assetUpdates.map(update => ({
        operationType: 'UPDATE',
        resourceType: 'ASSET',
        resourceId: update.assetId,
        data: {
          text_asset: {
            text: update.newText,
          },
        },
      }));

      await this.addBatchOperations(batchJob.id, operations);
      console.log(`✅ Added ${operations.length} operations to batch job`);

      // 3. Run batch job
      await this.runBatchJob(batchJob.id);
      console.log(`✅ Started batch job execution`);

      // 4. Poll for completion
      let status: BatchJobResponse['status'] = 'PENDING';
      let attempts = 0;
      const maxAttempts = 30; // 60 seconds max (2s intervals)

      while ((status === 'PENDING' || status === 'RUNNING') && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s
        const jobStatus = await this.getBatchJobStatus(batchJob.id);
        status = jobStatus.status;
        attempts++;
        console.log(`   Batch job status: ${status} (attempt ${attempts}/${maxAttempts})`);
      }

      if (status === 'FAILED') {
        throw new Error('Batch job failed');
      }

      if (status !== 'DONE') {
        throw new Error('Batch job timed out');
      }

      // 5. Get results
      const results = await this.getBatchJobResults(batchJob.id);
      console.log(`✅ Batch job completed successfully`);

      return results;
    } catch (error) {
      console.error('❌ Error applying changes:', error);
      throw error;
    }
  }

  /**
   * Make HTTP request to Dispatcher API
   */
  private async request<T>(
    path: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    body?: any
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Dispatcher API error (${response.status}): ${errorText}`
      );
    }

    return response.json();
  }

  /**
   * Transform Dispatcher API response to Asset format
   * CRITICAL: Dispatcher returns camelCase field names (NOT snake_case)
   */
  private transformToAssets(data: any[]): Asset[] {
    const assets: Asset[] = [];
    let assetIdCounter = 1000000000;

    // Map to track unique asset texts and aggregate metrics
    const assetTextMap = new Map<string, {
      assetTextId: number;
      assetType: 'Headline' | 'Description';
      impressions: number;
      clicks: number;
      conversions: number;
      cost: number;
      revenue: number;
      campaign: string;
      adGroup: string;
      adId: number;
      pinPosition: number | null;
    }>();

    let assetTextIdCounter = 1000000;

    for (const row of data) {
      try {
        // CRITICAL: Dispatcher returns camelCase field names
        const assetView = row.adGroupAdAssetView;
        const asset = row.asset;
        const adGroup = row.adGroup;
        const campaign = row.campaign;
        const adGroupAd = row.adGroupAd;
        const metrics = row.metrics;

        if (!assetView || !asset || !adGroup || !campaign || !metrics) {
          continue;
        }

        const assetText = asset.textAsset?.text;
        if (!assetText) continue;

        const assetType = assetView.fieldType === 'HEADLINE' ? 'Headline' : 'Description';
        const adId = adGroupAd?.ad?.id ? parseInt(adGroupAd.ad.id) : 0;
        const pinPosition = assetView.pinnedField ? parseInt(assetView.pinnedField) : null;

        // Check if we've seen this asset text before
        let assetData = assetTextMap.get(assetText);
        if (!assetData) {
          // New asset text
          assetData = {
            assetTextId: assetTextIdCounter++,
            assetType,
            impressions: 0,
            clicks: 0,
            conversions: 0,
            cost: 0,
            revenue: 0,
            campaign: campaign.name,
            adGroup: adGroup.name,
            adId,
            pinPosition,
          };
          assetTextMap.set(assetText, assetData);
        }

        // Aggregate metrics (CRITICAL: camelCase field names)
        assetData.impressions += parseInt(metrics.impressions || '0');
        assetData.clicks += parseInt(metrics.clicks || '0');
        assetData.conversions += parseFloat(metrics.conversions || '0');
        assetData.cost += parseInt(metrics.costMicros || '0') / 1_000_000;
        assetData.revenue += parseFloat(metrics.conversionsValue || '0');

      } catch (error) {
        console.error('Error processing row:', error);
        continue;
      }
    }

    // Convert aggregated data to Asset objects
    for (const [assetText, data] of assetTextMap.entries()) {
      const ctr = data.impressions > 0 ? (data.clicks / data.impressions) * 100 : 0;
      const cvr = data.clicks > 0 ? (data.conversions / data.clicks) * 100 : 0;
      const cpc = data.clicks > 0 ? data.cost / data.clicks : 0;
      const cpa = data.conversions > 0 ? data.cost / data.conversions : 0;
      const roas = data.cost > 0 ? data.revenue / data.cost : 0;

      assets.push({
        id: assetIdCounter++,
        assetText,
        assetTextId: data.assetTextId,
        assetType: data.assetType,
        impressions: data.impressions,
        clicks: data.clicks,
        ctr: parseFloat(ctr.toFixed(2)),
        conversions: parseFloat(data.conversions.toFixed(2)),
        cvr: parseFloat(cvr.toFixed(2)),
        cpc: parseFloat(cpc.toFixed(2)),
        cpa: parseFloat(cpa.toFixed(2)),
        costPerConversion: parseFloat(cpa.toFixed(2)),
        revenuePerConversion: data.conversions > 0 ? parseFloat((data.revenue / data.conversions).toFixed(2)) : 0,
        revenue: parseFloat(data.revenue.toFixed(2)),
        cost: parseFloat(data.cost.toFixed(2)),
        roas: parseFloat(roas.toFixed(2)),
        pinPosition: data.pinPosition,
        campaign: data.campaign,
        adGroup: data.adGroup,
        adId: data.adId,
      });
    }

    return assets;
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
    return date.toISOString().split('T')[0];
  }
}

// Export singleton instance
let dispatcherService: DispatcherService | null = null;

export function getDispatcherService(): DispatcherService {
  if (!dispatcherService) {
    dispatcherService = new DispatcherService();
  }
  return dispatcherService;
}

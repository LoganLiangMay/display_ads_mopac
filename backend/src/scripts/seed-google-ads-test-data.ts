#!/usr/bin/env tsx

/**
 * Seed Google Ads Test Data
 *
 * Creates test campaign structure with ~2,000 headlines across 45 ad groups
 * for testing read/write operations with the Dispatcher API.
 *
 * Usage:
 *   npx tsx src/scripts/seed-google-ads-test-data.ts --create
 *   npx tsx src/scripts/seed-google-ads-test-data.ts --cleanup
 *   npx tsx src/scripts/seed-google-ads-test-data.ts --dry-run
 *
 * Test Data Structure:
 *   - 1 Campaign: CopyRefresh_Test_Campaign_{timestamp}
 *   - 45 Ad Groups: Test_AdGroup_01 through Test_AdGroup_45
 *   - 135 RSAs (3 per ad group): Each with 15 headlines
 *   - Total: ~2,025 headlines (all <30 characters)
 */

import { getDispatcherService } from '../services/dispatcher.service.js';
import { config } from '../config.js';

// CLI flags
const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const isCreate = args.includes('--create');
const isCleanup = args.includes('--cleanup');

const CAMPAIGN_PREFIX = 'CopyRefresh_Test_Campaign';
const AD_GROUP_COUNT = 45;
const RSAS_PER_AD_GROUP = 3;
const HEADLINES_PER_RSA = 15;

/**
 * Generate headline text (< 30 characters)
 * Creates variety for testing purposes
 */
function generateHeadline(index: number): string {
  const templates = [
    'Luxury Watch Sale',
    'Premium Timepieces',
    'Free Shipping Today',
    'Shop Watches Online',
    'Swiss Made Quality',
    'Buy Now Save Big',
    'Limited Edition',
    'Expert Craftsmen',
    'Affordable Luxury',
    'Best Watch Deals',
    '30 Day Guarantee',
    'Top Rated Watches',
    'Fashion Timepieces',
    'Gift Ideas',
    'Since 1995',
  ];

  // Use template and add number suffix for uniqueness
  const template = templates[index % templates.length];
  const suffix = Math.floor(index / templates.length);

  if (suffix === 0) {
    return template;
  }

  return `${template} ${suffix}`;
}

/**
 * Generate description text (< 90 characters)
 */
function generateDescription(index: number): string {
  const descriptions = [
    'Find your perfect timepiece from our curated collection.',
    'Quality watches at unbeatable prices. Shop now.',
  ];

  return descriptions[index % descriptions.length];
}

/**
 * Check if test campaign already exists
 */
async function checkExistingCampaign(dispatcher: any): Promise<string | null> {
  try {
    console.log('🔍 Checking for existing test campaigns...\n');

    const response = await dispatcher.search({
      customerId: config.dispatcher.customerId,
      query: `
        SELECT
          campaign.id,
          campaign.name,
          campaign.status
        FROM campaign
        WHERE campaign.name LIKE '${CAMPAIGN_PREFIX}%'
        LIMIT 1
      `,
      pageSize: 1,
    });

    if (response.results && response.results.length > 0) {
      const campaign = response.results[0].campaign;
      console.log(`✅ Found existing test campaign: ${campaign.name} (ID: ${campaign.id})`);
      return campaign.id;
    }

    console.log('No existing test campaign found.\n');
    return null;
  } catch (error) {
    console.error('❌ Error checking for existing campaign:', error);
    throw error;
  }
}

/**
 * Create test campaign with budget
 */
async function createCampaign(dispatcher: any, timestamp: string): Promise<string> {
  const campaignName = `${CAMPAIGN_PREFIX}_${timestamp}`;
  const budgetName = `CopyRefresh_Test_Budget_${timestamp}`;
  const customerId = config.dispatcher.customerId;

  console.log(`📝 Creating campaign: ${campaignName}`);

  if (isDryRun) {
    console.log('   [DRY RUN] Campaign creation skipped\n');
    return 'dry-run-campaign-id';
  }

  // Create batch job for budget and campaign together
  const batchJob = await dispatcher.createBatchJob();
  console.log(`   Created batch job: ${batchJob.id}`);

  // Use Dispatcher's operation format (not Google Ads API format)
  const operations = [
    // Budget
    {
      operationType: 'CREATE',
      resourceType: 'CAMPAIGN_BUDGET',
      data: {
        name: budgetName,
        amountMicros: '10000000', // $10
        deliveryMethod: 'STANDARD',
      },
    },
    // Campaign (will reference budget by temp ID -1)
    {
      operationType: 'CREATE',
      resourceType: 'CAMPAIGN',
      data: {
        name: campaignName,
        advertisingChannelType: 'SEARCH',
        status: 'PAUSED',
        campaignBudget: `customers/${customerId}/campaignBudgets/-1`,
        manualCpc: {},
        networkSettings: {
          targetGoogleSearch: true,
          targetSearchNetwork: true,
        },
      },
    },
  ];

  await dispatcher.addBatchOperations(batchJob.id, operations);
  console.log('   Added budget + campaign operations');

  // Run batch job
  await dispatcher.runBatchJob(batchJob.id);
  console.log('   Running batch job...');

  // Poll for completion
  const results = await pollBatchJob(dispatcher, batchJob.id);

  // Extract campaign ID from results
  const campaignResult = results.results?.find((r: any) => r.campaign || r.mutateOperationResponse?.campaignResult);
  const campaignResourceName = campaignResult?.campaign?.resourceName || campaignResult?.mutateOperationResponse?.campaignResult?.resourceName;
  const campaignId = campaignResourceName?.split('/').pop();

  console.log(`✅ Campaign created: ${campaignId}\n`);

  return campaignId;
}

/**
 * Create ad groups for campaign
 */
async function createAdGroups(
  dispatcher: any,
  campaignResourceName: string
): Promise<string[]> {
  console.log(`📝 Creating ${AD_GROUP_COUNT} ad groups...`);

  if (isDryRun) {
    console.log('   [DRY RUN] Ad group creation skipped\n');
    return Array(AD_GROUP_COUNT).fill('').map((_, i) => `dry-run-adgroup-${i}`);
  }

  // Create batch job
  const batchJob = await dispatcher.createBatchJob();
  console.log(`   Created batch job: ${batchJob.id}`);

  // Add ad group creation operations (Dispatcher format)
  const operations = [];
  for (let i = 1; i <= AD_GROUP_COUNT; i++) {
    operations.push({
      operationType: 'CREATE',
      resourceType: 'ADGROUP',
      data: {
        name: `Test_AdGroup_${String(i).padStart(2, '0')}`,
        campaign: campaignResourceName,
        status: 'ENABLED',
        type: 'SEARCH_STANDARD',
        cpcBidMicros: '1000000', // $1 CPC
      },
    });
  }

  await dispatcher.addBatchOperations(batchJob.id, operations);
  console.log(`   Added ${operations.length} ad group creation operations`);

  // Run batch job
  await dispatcher.runBatchJob(batchJob.id);
  console.log('   Running batch job...');

  // Poll for completion and get results
  const results = await pollBatchJob(dispatcher, batchJob.id);

  // Extract ad group IDs from results
  const adGroupIds = results.results?.map((r: any) => {
    const resourceName = r.adGroup?.resourceName || r.mutateOperationResponse?.adGroupResult?.resourceName;
    return resourceName?.split('/').pop();
  }).filter(Boolean);

  console.log(`✅ Created ${adGroupIds?.length || AD_GROUP_COUNT} ad groups\n`);

  return adGroupIds || [];
}

/**
 * Create RSAs for all ad groups
 */
async function createRSAs(
  dispatcher: any,
  adGroupResourceNames: string[]
): Promise<void> {
  const totalRSAs = adGroupResourceNames.length * RSAS_PER_AD_GROUP;
  console.log(`📝 Creating ${totalRSAs} RSAs (${RSAS_PER_AD_GROUP} per ad group)...`);

  if (isDryRun) {
    console.log('   [DRY RUN] RSA creation skipped\n');
    return;
  }

  // Process in batches to avoid overwhelming the API
  const BATCH_SIZE = 50;
  let headlineIndex = 0;

  for (let batchStart = 0; batchStart < adGroupResourceNames.length; batchStart += BATCH_SIZE) {
    const batchAdGroups = adGroupResourceNames.slice(batchStart, batchStart + BATCH_SIZE);

    console.log(`   Processing ad groups ${batchStart + 1} to ${batchStart + batchAdGroups.length}...`);

    // Create batch job
    const batchJob = await dispatcher.createBatchJob();

    // Add RSA creation operations (Dispatcher format)
    const operations = [];
    for (const adGroupResourceName of batchAdGroups) {
      for (let rsaNum = 0; rsaNum < RSAS_PER_AD_GROUP; rsaNum++) {
        // Generate headlines for this RSA
        const headlines = [];
        for (let h = 0; h < HEADLINES_PER_RSA; h++) {
          headlines.push({
            text: generateHeadline(headlineIndex++),
          });
        }

        // Generate descriptions
        const descriptions = [
          { text: generateDescription(0) },
          { text: generateDescription(1) },
        ];

        operations.push({
          operationType: 'CREATE',
          resourceType: 'AD',
          data: {
            adGroup: adGroupResourceName,
            status: 'ENABLED',
            ad: {
              finalUrls: ['https://example.com'],
              responsiveSearchAd: {
                headlines,
                descriptions,
                path1: '',
                path2: '',
              },
            },
          },
        });
      }
    }

    await dispatcher.addBatchOperations(batchJob.id, operations);

    // Run batch job
    await dispatcher.runBatchJob(batchJob.id);

    // Poll for completion
    await pollBatchJob(dispatcher, batchJob.id);

    console.log(`   ✅ Created RSAs for batch (${operations.length} ads)`);
  }

  const totalHeadlines = headlineIndex;
  console.log(`✅ Created ${totalRSAs} RSAs with ${totalHeadlines} total headlines\n`);
}

/**
 * Poll batch job until completion
 */
async function pollBatchJob(dispatcher: any, batchJobId: string): Promise<any> {
  let status = 'PENDING';
  let attempts = 0;
  const maxAttempts = 60; // 120 seconds max (2s intervals)

  while ((status === 'PENDING' || status === 'RUNNING') && attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s
    const jobStatus = await dispatcher.getBatchJobStatus(batchJobId);
    status = jobStatus.status;
    attempts++;

    if (attempts % 5 === 0) {
      console.log(`   Batch job status: ${status} (${attempts * 2}s elapsed)`);
    }
  }

  if (status === 'FAILED') {
    const results = await dispatcher.getBatchJobResults(batchJobId);
    console.error('❌ Batch job failed:', results);
    throw new Error('Batch job failed');
  }

  if (status !== 'DONE') {
    throw new Error('Batch job timed out');
  }

  // Get results
  const results = await dispatcher.getBatchJobResults(batchJobId);
  return results;
}

/**
 * Cleanup test campaigns
 */
async function cleanup(dispatcher: any): Promise<void> {
  console.log('🧹 Cleaning up test campaigns...\n');

  // Find all test campaigns
  const response = await dispatcher.search({
    customerId: config.dispatcher.customerId,
    query: `
      SELECT
        campaign.id,
        campaign.name,
        campaign.resource_name
      FROM campaign
      WHERE campaign.name LIKE '${CAMPAIGN_PREFIX}%'
    `,
    pageSize: 100,
  });

  if (!response.results || response.results.length === 0) {
    console.log('No test campaigns found to clean up.\n');
    return;
  }

  console.log(`Found ${response.results.length} test campaign(s) to remove:`);
  response.results.forEach((result: any, i: number) => {
    console.log(`  ${i + 1}. ${result.campaign.name} (ID: ${result.campaign.id})`);
  });
  console.log('');

  if (isDryRun) {
    console.log('[DRY RUN] Cleanup skipped\n');
    return;
  }

  // Remove campaigns (this cascades to ad groups and ads)
  const batchJob = await dispatcher.createBatchJob();
  console.log(`Created batch job: ${batchJob.id}`);

  const operations = response.results.map((result: any) => ({
    operationType: 'UPDATE',
    resourceType: 'CAMPAIGN',
    resourceId: result.campaign.id,
    data: {
      status: 'REMOVED',
    },
  }));

  await dispatcher.addBatchOperations(batchJob.id, operations);
  console.log(`Added ${operations.length} campaign removal operations`);

  await dispatcher.runBatchJob(batchJob.id);
  console.log('Running batch job...');

  await pollBatchJob(dispatcher, batchJob.id);
  console.log(`✅ Removed ${operations.length} test campaign(s)\n`);
}

/**
 * Verify seeded data
 */
async function verify(dispatcher: any): Promise<void> {
  console.log('🔍 Verifying seeded data...\n');

  // Check campaigns
  const campaignResponse = await dispatcher.search({
    customerId: config.dispatcher.customerId,
    query: `
      SELECT
        campaign.id,
        campaign.name,
        campaign.status
      FROM campaign
      WHERE campaign.name LIKE '${CAMPAIGN_PREFIX}%'
    `,
    pageSize: 10,
  });

  console.log(`Campaigns: ${campaignResponse.results?.length || 0}`);
  if (campaignResponse.results?.length > 0) {
    campaignResponse.results.forEach((r: any) => {
      console.log(`  - ${r.campaign.name} (${r.campaign.status})`);
    });
  }
  console.log('');

  // Check ad groups
  const adGroupResponse = await dispatcher.search({
    customerId: config.dispatcher.customerId,
    query: `
      SELECT
        ad_group.id,
        ad_group.name,
        campaign.name
      FROM ad_group
      WHERE campaign.name LIKE '${CAMPAIGN_PREFIX}%'
      LIMIT 5
    `,
    pageSize: 5,
  });

  console.log(`Ad Groups: Found (showing first 5):`);
  if (adGroupResponse.results?.length > 0) {
    adGroupResponse.results.forEach((r: any) => {
      console.log(`  - ${r.adGroup?.name || r.ad_group?.name}`);
    });
  }
  console.log('');

  // Check headlines
  const headlineResponse = await dispatcher.search({
    customerId: config.dispatcher.customerId,
    query: `
      SELECT
        ad_group_ad_asset_view.field_type,
        asset.text_asset.text,
        ad_group.name,
        campaign.name
      FROM ad_group_ad_asset_view
      WHERE
        campaign.name LIKE '${CAMPAIGN_PREFIX}%'
        AND ad_group_ad_asset_view.field_type = 'HEADLINE'
      LIMIT 10
    `,
    pageSize: 10,
  });

  console.log(`Headlines: Found (showing first 10):`);
  if (headlineResponse.results?.length > 0) {
    headlineResponse.results.forEach((r: any, i: number) => {
      const text = r.asset?.textAsset?.text || r.asset?.text_asset?.text;
      const adGroup = r.adGroup?.name || r.ad_group?.name;
      console.log(`  ${i + 1}. "${text}" (${adGroup})`);
    });
  }
  console.log('');
}

/**
 * Main execution
 */
async function main() {
  console.log('🚀 Google Ads Test Data Seeder\n');
  console.log(`Configuration:`);
  console.log(`  Customer ID: ${config.dispatcher.customerId}`);
  console.log(`  Dispatcher: ${config.dispatcher.baseUrl}`);
  console.log(`  Mode: ${isDryRun ? 'DRY RUN' : (isCreate ? 'CREATE' : (isCleanup ? 'CLEANUP' : 'INVALID'))}\n`);

  if (!isCreate && !isCleanup && !isDryRun) {
    console.log('❌ Invalid usage. Please specify one of:');
    console.log('   --create   Create test data');
    console.log('   --cleanup  Remove test data');
    console.log('   --dry-run  Preview actions without executing\n');
    process.exit(1);
  }

  try {
    const dispatcher = getDispatcherService();

    // Test connection
    console.log('Testing Dispatcher connection...');
    const isHealthy = await dispatcher.testConnection();
    console.log('');

    if (!isHealthy) {
      console.log('❌ Dispatcher connection failed. Cannot proceed.');
      process.exit(1);
    }

    if (isCleanup || isDryRun) {
      await cleanup(dispatcher);
      return;
    }

    // Create mode
    if (isCreate) {
      // Check for existing campaign
      const existingCampaignId = await checkExistingCampaign(dispatcher);

      if (existingCampaignId) {
        console.log('⚠️  Test campaign already exists. Run with --cleanup first, or skip creation.\n');

        // Verify existing data
        await verify(dispatcher);
        return;
      }

      // Create test data
      const timestamp = Date.now();

      // Step 1: Create campaign
      const campaignId = await createCampaign(dispatcher, String(timestamp));
      const campaignResourceName = `customers/${config.dispatcher.customerId}/campaigns/${campaignId}`;

      // Step 2: Create ad groups
      const adGroupIds = await createAdGroups(dispatcher, campaignResourceName);
      const adGroupResourceNames = adGroupIds.map((id: string) =>
        `customers/${config.dispatcher.customerId}/adGroups/${id}`
      );

      // Step 3: Create RSAs
      await createRSAs(dispatcher, adGroupResourceNames);

      // Step 4: Verify
      console.log('🎉 Test data seeded successfully!\n');
      await verify(dispatcher);
    }

  } catch (error) {
    console.error('\n❌ Error:', error);
    process.exit(1);
  }
}

// Run
main().catch(console.error);

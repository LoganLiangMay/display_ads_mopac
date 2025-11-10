#!/usr/bin/env tsx

/**
 * Test Fetching Assets from Ad Group
 *
 * Tests the search-stream endpoint to fetch actual asset data
 */

import { getDispatcherService } from '../services/dispatcher.service.js';

async function testFetchAssets() {
  console.log('🔍 Testing Asset Fetching via SearchStream...\n');

  try {
    const dispatcher = getDispatcherService();
    const customerId = process.env.GOOGLE_ADS_CUSTOMER_ID!;

    // First, find an ad group with assets
    console.log('Step 1: Finding ad groups...');
    const adGroupsResponse = await dispatcher.searchStream(
      customerId,
      `
        SELECT
          ad_group.id,
          ad_group.name,
          ad_group.status,
          campaign.id,
          campaign.name
        FROM ad_group
        LIMIT 10
      `
    );

    console.log(`✅ Found ${adGroupsResponse.results.length} ad groups\n`);

    if (adGroupsResponse.results.length === 0) {
      console.log('❌ No ad groups found. Cannot proceed.');
      return;
    }

    // Show ad groups
    console.log('Available ad groups:');
    adGroupsResponse.results.forEach((result: any, i: number) => {
      const adGroup = result.adGroup;  // camelCase from dispatcher
      const campaign = result.campaign;
      console.log(`  ${i + 1}. ${adGroup?.name} (ID: ${adGroup?.id}, Status: ${adGroup?.status})`);
      console.log(`     Campaign: ${campaign?.name}\n`);
    });

    // Pick the first ad group
    const firstAdGroup = adGroupsResponse.results[0].adGroup;  // camelCase from dispatcher
    const adGroupId = firstAdGroup.id;

    console.log(`\nStep 2: Fetching assets from ad group "${firstAdGroup.name}" (ID: ${adGroupId})...\n`);

    // Fetch assets for this ad group
    const assetsResponse = await dispatcher.searchStream(
      customerId,
      `
        SELECT
          ad_group_ad_asset_view.resource_name,
          ad_group_ad_asset_view.field_type,
          ad_group_ad_asset_view.enabled,
          ad_group_ad_asset_view.performance_label,
          asset.id,
          asset.resource_name,
          asset.text_asset.text,
          asset.type,
          ad_group.id,
          ad_group.name,
          campaign.id,
          campaign.name,
          metrics.impressions,
          metrics.clicks,
          metrics.ctr,
          metrics.conversions,
          metrics.cost_micros,
          metrics.conversions_value
        FROM ad_group_ad_asset_view
        WHERE
          ad_group.id = ${adGroupId}
          AND segments.date DURING LAST_30_DAYS
        LIMIT 10
      `
    );

    console.log(`✅ Found ${assetsResponse.results.length} assets in this ad group\n`);

    if (assetsResponse.results.length === 0) {
      console.log('No assets found in the last 30 days for this ad group.');
      console.log('Trying a longer date range (LAST_90_DAYS)...\n');

      const assetsResponse90 = await dispatcher.searchStream(
        customerId,
        `
          SELECT
            ad_group_ad_asset_view.resource_name,
            ad_group_ad_asset_view.field_type,
            ad_group_ad_asset_view.enabled,
            asset.id,
            asset.text_asset.text,
            ad_group.name,
            campaign.name
          FROM ad_group_ad_asset_view
          WHERE
            ad_group.id = ${adGroupId}
            AND segments.date DURING LAST_90_DAYS
          LIMIT 5
        `
      );

      console.log(`✅ Found ${assetsResponse90.results.length} assets (90 days)\n`);

      if (assetsResponse90.results.length > 0) {
        console.log('Sample assets:');
        assetsResponse90.results.forEach((result: any, i: number) => {
          const asset = result.asset;
          const assetView = result.adGroupAdAssetView;
          console.log(`\n${i + 1}. ${assetView?.fieldType}: "${asset?.textAsset?.text}"`);
        });
      }
    } else {
      // Show first asset in detail
      console.log('First asset details:');
      const firstAsset = assetsResponse.results[0];
      console.log(JSON.stringify(firstAsset, null, 2));

      console.log('\n\nSummary of all assets:');
      assetsResponse.results.forEach((result: any, i: number) => {
        const asset = result.asset;
        const assetView = result.adGroupAdAssetView;  // camelCase from dispatcher
        const metrics = result.metrics;

        console.log(`\n${i + 1}. ${assetView?.fieldType} Asset:`);
        console.log(`   Text: "${asset?.textAsset?.text}"`);
        console.log(`   Asset ID: ${asset?.id}`);
        console.log(`   Enabled: ${assetView?.enabled}`);
        console.log(`   Performance: ${assetView?.performanceLabel || 'N/A'}`);
        console.log(`   Metrics:`);
        console.log(`     Impressions: ${metrics?.impressions || 0}`);
        console.log(`     Clicks: ${metrics?.clicks || 0}`);
        console.log(`     CTR: ${metrics?.ctr ? (metrics.ctr * 100).toFixed(2) : 0}%`);
        console.log(`     Conversions: ${metrics?.conversions || 0}`);
      });
    }

    console.log('\n\n✅ Test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
    if (error instanceof Error) {
      console.error('Error details:', error.message);
    }
    process.exit(1);
  }
}

// Run test
testFetchAssets().catch(console.error);

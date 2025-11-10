#!/usr/bin/env tsx

/**
 * Test Asset Performance Query
 */

import { getDispatcherService } from '../services/dispatcher.service.js';

async function testAssetPerformance() {
  console.log('🔍 Testing Asset Performance Query...\n');

  try {
    const dispatcher = getDispatcherService();
    const customerId = process.env.GOOGLE_ADS_CUSTOMER_ID!;

    // First, get one asset ID
    console.log('Step 1: Getting asset IDs...');
    const assetsResponse = await dispatcher.searchStream(
      customerId,
      `
        SELECT asset.id, asset.text_asset.text
        FROM asset
        WHERE asset.type = 'TEXT'
        LIMIT 1
      `
    );

    if (assetsResponse.results.length === 0) {
      console.log('No assets found');
      return;
    }

    const assetId = assetsResponse.results[0].asset.id;
    const assetText = assetsResponse.results[0].asset.textAsset.text;
    console.log(`✅ Found asset ${assetId}: "${assetText}"\n`);

    // Now query for this asset's performance
    console.log('Step 2: Querying asset performance (last 365 days)...');
    const performanceResponse = await dispatcher.searchStream(
      customerId,
      `
        SELECT
          ad_group_ad_asset_view.resource_name,
          ad_group_ad_asset_view.field_type,
          ad_group_ad_asset_view.performance_label,
          asset.id,
          asset.text_asset.text,
          ad_group.name,
          campaign.name,
          metrics.impressions,
          metrics.clicks,
          metrics.ctr,
          metrics.conversions,
          metrics.cost_micros
        FROM ad_group_ad_asset_view
        WHERE
          asset.id = ${assetId}
          AND segments.date DURING LAST_365_DAYS
        LIMIT 10
      `
    );

    console.log(`✅ Found ${performanceResponse.results.length} performance records\n`);

    if (performanceResponse.results.length > 0) {
      console.log('Performance data:');
      console.log(JSON.stringify(performanceResponse.results[0], null, 2));

      console.log('\n\nSummary:');
      performanceResponse.results.forEach((result: any, i: number) => {
        const assetView = result.adGroupAdAssetView;
        const metrics = result.metrics;
        const campaign = result.campaign;
        const adGroup = result.adGroup;

        console.log(`\n${i + 1}. Field Type: ${assetView?.fieldType}`);
        console.log(`   Campaign: ${campaign?.name}`);
        console.log(`   Ad Group: ${adGroup?.name}`);
        console.log(`   Performance: ${assetView?.performanceLabel || 'N/A'}`);
        console.log(`   Metrics:`);
        console.log(`     Impressions: ${metrics?.impressions || 0}`);
        console.log(`     Clicks: ${metrics?.clicks || 0}`);
        console.log(`     CTR: ${metrics?.ctr ? (parseFloat(metrics.ctr) * 100).toFixed(2) : 0}%`);
        console.log(`     Cost: $${metrics?.costMicros ? (parseInt(metrics.costMicros) / 1000000).toFixed(2) : 0}`);
        console.log(`     Conversions: ${metrics?.conversions || 0}`);
      });
    } else {
      console.log('No performance data found for this asset (might be too old)');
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

testAssetPerformance().catch(console.error);

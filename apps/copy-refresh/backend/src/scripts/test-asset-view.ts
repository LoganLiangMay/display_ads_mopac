#!/usr/bin/env tsx

/**
 * Test Asset View Query (no date filter)
 */

import { getDispatcherService } from '../services/dispatcher.service.js';

async function testAssetView() {
  console.log('🔍 Testing Asset View Query...\n');

  try {
    const dispatcher = getDispatcherService();
    const customerId = process.env.GOOGLE_ADS_CUSTOMER_ID!;

    // Try the simplest possible ad_group_ad_asset_view query
    console.log('Querying ad_group_ad_asset_view (no filters)...\n');

    const response = await dispatcher.searchStream(
      customerId,
      `
        SELECT
          ad_group_ad_asset_view.field_type,
          asset.id,
          asset.text_asset.text,
          ad_group.name,
          campaign.name
        FROM ad_group_ad_asset_view
        LIMIT 5
      `
    );

    console.log(`✅ Found ${response.results.length} asset views\n`);

    if (response.results.length > 0) {
      console.log('First result (raw):');
      console.log(JSON.stringify(response.results[0], null, 2));

      console.log('\n\nAll results:');
      response.results.forEach((result: any, i: number) => {
        const asset = result.asset;
        const assetView = result.adGroupAdAssetView;
        const campaign = result.campaign;
        const adGroup = result.adGroup;

        console.log(`\n${i + 1}. Asset ID: ${asset?.id}`);
        console.log(`   Text: "${asset?.textAsset?.text}"`);
        console.log(`   Type: ${assetView?.fieldType}`);
        console.log(`   Campaign: ${campaign?.name}`);
        console.log(`   Ad Group: ${adGroup?.name}`);
      });
    } else {
      console.log('No asset views found');
    }

    console.log('\n\n✅ Test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
    if (error instanceof Error) {
      console.error('Error details:', error.message);
      console.error('Stack:', error.stack);
    }
    process.exit(1);
  }
}

testAssetView().catch(console.error);

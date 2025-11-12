#!/usr/bin/env tsx

/**
 * Simple Asset Query Test
 */

import { getDispatcherService } from '../services/dispatcher.service.js';

async function testSimpleAssets() {
  console.log('🔍 Testing Simple Asset Query...\n');

  try {
    const dispatcher = getDispatcherService();
    const customerId = process.env.GOOGLE_ADS_CUSTOMER_ID!;

    // Try querying assets directly
    console.log('Querying for any assets in the account (all time)...\n');

    const response = await dispatcher.searchStream(
      customerId,
      `
        SELECT
          asset.id,
          asset.name,
          asset.type,
          asset.text_asset.text
        FROM asset
        WHERE asset.type = 'TEXT'
        LIMIT 10
      `
    );

    console.log(`✅ Found ${response.results.length} text assets\n`);

    if (response.results.length > 0) {
      console.log('Assets:');
      response.results.forEach((result: any, i: number) => {
        const asset = result.asset;
        console.log(`\n${i + 1}. Asset ID: ${asset?.id}`);
        console.log(`   Name: ${asset?.name || 'N/A'}`);
        console.log(`   Type: ${asset?.type}`);
        console.log(`   Text: "${asset?.textAsset?.text}"`);
      });
    } else {
      console.log('No text assets found in this account.');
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

testSimpleAssets().catch(console.error);

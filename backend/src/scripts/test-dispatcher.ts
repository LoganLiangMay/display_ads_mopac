#!/usr/bin/env tsx

/**
 * Test Dispatcher Connection
 *
 * Quick test script to verify the Dispatcher API is accessible and working
 */

import { getDispatcherService } from '../services/dispatcher.service.js';

async function testDispatcher() {
  console.log('🔍 Testing Dispatcher Connection...\n');

  try {
    const dispatcher = getDispatcherService();

    console.log('Configuration:');
    console.log(`  Base URL: ${process.env.DISPATCHER_BASE_URL}`);
    console.log(`  Customer ID: ${process.env.GOOGLE_ADS_CUSTOMER_ID}\n`);

    // Test 1: Health check
    console.log('Test 1: Health Check');
    const isHealthy = await dispatcher.testConnection();
    console.log(`  Result: ${isHealthy ? '✅ PASS' : '❌ FAIL'}\n`);

    if (!isHealthy) {
      console.log('❌ Health check failed. Cannot proceed with further tests.');
      process.exit(1);
    }

    // Test 2: Simple GAQL query
    console.log('Test 2: Simple GAQL Query (customer info)');
    try {
      const response = await dispatcher.search({
        customerId: process.env.GOOGLE_ADS_CUSTOMER_ID!,
        query: 'SELECT customer.id, customer.descriptive_name FROM customer LIMIT 1',
        pageSize: 1,
      });

      console.log(`  Result: ✅ PASS`);
      console.log(`  Customer: ${response.results[0]?.customer?.descriptive_name || 'Unknown'}`);
      console.log(`  Customer ID: ${response.results[0]?.customer?.id || 'Unknown'}\n`);
    } catch (error) {
      console.log(`  Result: ❌ FAIL`);
      console.log(`  Error: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    // Test 3: Fetch campaigns
    console.log('Test 3: Fetch Campaigns');
    try {
      const response = await dispatcher.search({
        customerId: process.env.GOOGLE_ADS_CUSTOMER_ID!,
        query: `
          SELECT
            campaign.id,
            campaign.name,
            campaign.status
          FROM campaign
          LIMIT 5
        `,
        pageSize: 5,
      });

      console.log(`  Result: ✅ PASS`);
      console.log(`  Found ${response.results.length} campaigns:`);
      response.results.forEach((result: any, i: number) => {
        console.log(`    ${i + 1}. ${result.campaign?.name} (${result.campaign?.status})`);
      });
      console.log('');
    } catch (error) {
      console.log(`  Result: ❌ FAIL`);
      console.log(`  Error: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    // Test 4: Fetch asset performance (if any)
    console.log('Test 4: Fetch Asset Performance (last 7 days)');
    try {
      const endDate = new Date();
      const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

      const formatDate = (d: Date) => d.toISOString().split('T')[0];

      const response = await dispatcher.search({
        customerId: process.env.GOOGLE_ADS_CUSTOMER_ID!,
        query: `
          SELECT
            ad_group_ad_asset_view.field_type,
            asset.text_asset.text,
            metrics.impressions,
            metrics.clicks,
            metrics.ctr
          FROM ad_group_ad_asset_view
          WHERE
            segments.date BETWEEN '${formatDate(startDate)}' AND '${formatDate(endDate)}'
            AND ad_group_ad_asset_view.field_type IN ('HEADLINE', 'DESCRIPTION')
          LIMIT 10
        `,
        pageSize: 10,
      });

      console.log(`  Result: ✅ PASS`);
      console.log(`  Found ${response.results.length} asset views`);
      if (response.results.length > 0) {
        console.log(`  Sample assets:`);
        response.results.slice(0, 3).forEach((result: any, i: number) => {
          const assetType = result.ad_group_ad_asset_view?.field_type;
          const text = result.asset?.text_asset?.text;
          const impressions = result.metrics?.impressions || 0;
          console.log(`    ${i + 1}. [${assetType}] "${text}" - ${impressions} impressions`);
        });
      } else {
        console.log(`  No assets found in the last 7 days`);
      }
      console.log('');
    } catch (error) {
      console.log(`  Result: ❌ FAIL`);
      console.log(`  Error: ${error instanceof Error ? error.message : String(error)}\n`);
    }

    console.log('✅ All tests completed!\n');

  } catch (error) {
    console.error('❌ Test failed with error:', error);
    process.exit(1);
  }
}

// Run tests
testDispatcher().catch(console.error);

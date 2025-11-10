#!/usr/bin/env tsx

/**
 * Test Raw Response from SearchStream
 */

import { getDispatcherService } from '../services/dispatcher.service.js';

async function testRawResponse() {
  console.log('🔍 Testing Raw SearchStream Response...\n');

  try {
    const dispatcher = getDispatcherService();
    const customerId = process.env.GOOGLE_ADS_CUSTOMER_ID!;

    // Test 1: Simple campaign query
    console.log('Test 1: Campaign Query');
    const campaignResponse = await dispatcher.searchStream(
      customerId,
      'SELECT campaign.id, campaign.name, campaign.status FROM campaign LIMIT 1'
    );

    console.log('Raw response:');
    console.log(JSON.stringify(campaignResponse, null, 2));
    console.log('\n');

    // Test 2: Ad Group query
    console.log('Test 2: Ad Group Query');
    const adGroupResponse = await dispatcher.searchStream(
      customerId,
      'SELECT ad_group.id, ad_group.name, ad_group.status, campaign.name FROM ad_group LIMIT 1'
    );

    console.log('Raw response:');
    console.log(JSON.stringify(adGroupResponse, null, 2));
    console.log('\n');

  } catch (error) {
    console.error('❌ Test failed:', error);
    if (error instanceof Error) {
      console.error('Error details:', error.message);
    }
    process.exit(1);
  }
}

testRawResponse().catch(console.error);

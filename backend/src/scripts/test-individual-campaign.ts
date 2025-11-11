#!/usr/bin/env tsx

/**
 * Test individual campaign creation (not batch job)
 */

import { config } from '../config.js';

async function testCreateCampaign() {
  console.log('🧪 Testing Individual Campaign Creation\n');

  const timestamp = Date.now();
  const accountId = config.dispatcher.customerId;
  const baseUrl = config.dispatcher.baseUrl;

  // Use exact schema format provided
  const campaignData = {
    accountId: accountId,
    name: `CopyRefresh_Test_Campaign_${timestamp}`,
    status: 'PAUSED',  // Keep PAUSED to avoid spending money
    budget: {
      amount: 1000,  // $1000 campaign budget
      deliveryMethod: 'STANDARD'
    },
    biddingStrategy: 'MANUAL_CPC',
  };

  console.log('Request body:', JSON.stringify(campaignData, null, 2));

  try {
    const response = await fetch(`${baseUrl}/api/v2/dispatcher/google/campaigns`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(campaignData),
    });

    console.log(`\nResponse status: ${response.status}`);

    const result = await response.json();
    console.log('Response body:', JSON.stringify(result, null, 2));

    if (!response.ok) {
      console.error('❌ Failed');
      process.exit(1);
    }

    console.log('\n✅ Campaign created successfully!');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

testCreateCampaign();

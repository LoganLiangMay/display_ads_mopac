#!/usr/bin/env tsx

/**
 * Create ad groups under existing campaign
 * Usage: npx tsx src/scripts/create-ad-groups.ts <campaignId>
 */

import { getDispatcherService } from '../services/dispatcher.service.js';
import { config } from '../config.js';

const CAMPAIGN_NAME = 'CopyRefresh_Test_MATT';
const AD_GROUP_COUNT = 3; // Start with 3 for testing

async function createAdGroups() {
  console.log('🧪 Creating Ad Groups\n');

  const dispatcher = getDispatcherService();
  const customerId = config.dispatcher.customerId;

  // Get campaign ID from command line
  const campaignId = process.argv[2];

  if (!campaignId) {
    console.error('❌ Please provide campaign ID as argument:');
    console.error('   npx tsx src/scripts/create-ad-groups.ts <campaignId>');
    console.error('\nYou can find the campaign ID in Google Ads UI.');
    process.exit(1);
  }

  try {
    console.log(`Step 1: Using campaign ID: ${campaignId}\n`);

    // Step 2: Create ad groups using batch job
    console.log(`Step 2: Creating ${AD_GROUP_COUNT} ad groups...`);

    const batchJob = await dispatcher.createBatchJob(customerId);
    console.log(`✅ Created batch job: ${batchJob.id}`);

    // Create operations for all ad groups
    const operations = [];
    for (let i = 1; i <= AD_GROUP_COUNT; i++) {
      const adGroupNumber = String(i).padStart(2, '0');
      operations.push({
        operationType: 'CREATE',
        resourceType: 'ADGROUP',
        data: {
          accountId: customerId,
          campaignId: campaignId,
          name: `Test_AdGroup_${adGroupNumber}`,
          status: 'ENABLED',
          biddingStrategy: 'MANUAL_CPC',
          defaultBid: 1.0, // $1 default bid
        },
      });
    }

    console.log(`✅ Created ${operations.length} operations`);

    await dispatcher.addBatchOperations(batchJob.id, operations);
    console.log(`✅ Added operations to batch job`);

    await dispatcher.runBatchJob(batchJob.id);
    console.log(`✅ Started batch job execution`);

    // Step 3: Poll for completion
    console.log('\nStep 3: Waiting for batch job to complete...');
    let status = 'PENDING';
    let attempts = 0;
    const maxAttempts = 60; // 2 minutes max (2s intervals)

    while ((status === 'PENDING' || status === 'RUNNING') && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const jobStatus = await dispatcher.getBatchJobStatus(batchJob.id);
      status = jobStatus.status;
      attempts++;
      console.log(`   Status: ${status} (attempt ${attempts}/${maxAttempts})`);
    }

    if (status === 'FAILED') {
      const results = await dispatcher.getBatchJobResults(batchJob.id);
      console.error('❌ Batch job failed:');
      console.error(JSON.stringify(results, null, 2));
      process.exit(1);
    }

    if (status !== 'DONE') {
      console.error('❌ Batch job timed out');
      process.exit(1);
    }

    // Step 4: Get results
    const results = await dispatcher.getBatchJobResults(batchJob.id);
    console.log('\n✅ Batch job completed successfully!');
    console.log('Results:', JSON.stringify(results, null, 2));

  } catch (error) {
    console.error('\n❌ Error:', error);
    if (error instanceof Error) {
      console.error('Message:', error.message);
      console.error('Stack:', error.stack);
    }
    process.exit(1);
  }
}

createAdGroups();

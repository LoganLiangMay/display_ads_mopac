#!/usr/bin/env tsx

/**
 * Minimal test: Create single campaign via Dispatcher
 */

import { getDispatcherService } from '../services/dispatcher.service.js';
import { config } from '../config.js';

async function testCreateCampaign() {
  console.log('🧪 Testing Campaign Creation\n');

  const dispatcher = getDispatcherService();
  const timestamp = Date.now();
  const customerId = config.dispatcher.customerId;

  try {
    // Test connection
    const healthy = await dispatcher.testConnection();
    if (!healthy) {
      throw new Error('Dispatcher not healthy');
    }
    console.log('');

    // Step 1: Create budget only
    console.log('Step 1: Creating budget...');
    console.log(`  Customer ID: ${customerId}`);
    const budgetBatchJob = await dispatcher.createBatchJob(customerId);
    console.log(`  Batch job created:`, JSON.stringify(budgetBatchJob, null, 2));

    const budgetOp = {
      operationType: 'CREATE',
      resourceType: 'CAMPAIGN_BUDGET',
      data: {
        name: `Test_Budget_${timestamp}`,
        amountMicros: '10000000',
        deliveryMethod: 'STANDARD',
      },
    };

    console.log('  Operation:', JSON.stringify(budgetOp, null, 2));

    await dispatcher.addBatchOperations(budgetBatchJob.id, [budgetOp]);
    console.log('  Added operation');

    await dispatcher.runBatchJob(budgetBatchJob.id);
    console.log('  Running...');

    // Poll
    let status = 'PENDING';
    let attempts = 0;
    while ((status === 'PENDING' || status === 'RUNNING') && attempts < 30) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const jobStatus = await dispatcher.getBatchJobStatus(budgetBatchJob.id);
      status = jobStatus.status;
      attempts++;
      console.log(`  Status: ${status} (${attempts * 2}s)`);
    }

    if (status === 'FAILED') {
      const results = await dispatcher.getBatchJobResults(budgetBatchJob.id);
      console.error('❌ Budget creation failed:');
      console.error(JSON.stringify(results, null, 2));
      process.exit(1);
    }

    const budgetResults = await dispatcher.getBatchJobResults(budgetBatchJob.id);
    console.log('✅ Budget results:');
    console.log(JSON.stringify(budgetResults, null, 2));

  } catch (error) {
    console.error('\n❌ Error:', error);
    if (error instanceof Error) {
      console.error('Message:', error.message);
      console.error('Stack:', error.stack);
    }
    process.exit(1);
  }
}

testCreateCampaign();

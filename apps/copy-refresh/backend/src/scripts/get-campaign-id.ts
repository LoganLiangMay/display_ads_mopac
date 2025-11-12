#!/usr/bin/env tsx

/**
 * Get campaign ID by name using search-stream endpoint
 */

import { getDispatcherService } from '../services/dispatcher.service.js';
import { config } from '../config.js';

async function getCampaignId() {
  console.log('🔍 Finding CopyRefresh_Test_MATT campaign\n');

  const dispatcher = getDispatcherService();
  const customerId = config.dispatcher.customerId;

  try {
    const query = `
      SELECT
        campaign.id,
        campaign.name,
        campaign.status
      FROM campaign
      WHERE campaign.name = 'CopyRefresh_Test_MATT'
    `;

    const result = await dispatcher.searchStream(customerId, query);

    if (result.results && result.results.length > 0) {
      const campaign = result.results[0].campaign;
      console.log('✅ Campaign found:');
      console.log(`   ID: ${campaign.id}`);
      console.log(`   Name: ${campaign.name}`);
      console.log(`   Status: ${campaign.status}`);
      console.log(`\nUse this command to create ad groups:`);
      console.log(`   npx tsx src/scripts/create-ad-groups.ts ${campaign.id}`);
    } else {
      console.log('❌ Campaign not found');
    }

  } catch (error) {
    console.error('❌ Error:', error);
    if (error instanceof Error) {
      console.error('Message:', error.message);
    }
    process.exit(1);
  }
}

getCampaignId();

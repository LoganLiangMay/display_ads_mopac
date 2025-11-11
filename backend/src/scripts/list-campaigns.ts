#!/usr/bin/env tsx

/**
 * List all campaigns in the account
 */

import { config } from '../config.js';

async function listCampaigns() {
  console.log('📋 Listing Campaigns\n');

  const customerId = config.dispatcher.customerId;
  const baseUrl = config.dispatcher.baseUrl;

  try {
    // Use the working fetchAssetPerformance approach to get campaigns
    const query = `
      SELECT
        campaign.id,
        campaign.name,
        campaign.status
      FROM campaign
      ORDER BY campaign.name
    `;

    const response = await fetch(`${baseUrl}/api/v2/dispatcher/google/gaql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customerId,
        query,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API error (${response.status}): ${errorText}`);
    }

    const result = await response.json();

    console.log('Campaigns found:\n');

    if (result.results && result.results.length > 0) {
      for (const row of result.results) {
        const campaign = row.campaign;
        console.log(`ID: ${campaign.id}`);
        console.log(`Name: ${campaign.name}`);
        console.log(`Status: ${campaign.status}`);
        console.log('---');
      }
      console.log(`\nTotal: ${result.results.length} campaigns`);
    } else {
      console.log('No campaigns found');
    }

  } catch (error) {
    console.error('❌ Error:', error);
    if (error instanceof Error) {
      console.error('Message:', error.message);
    }
    process.exit(1);
  }
}

listCampaigns();

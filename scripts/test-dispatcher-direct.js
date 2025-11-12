#!/usr/bin/env node

/**
 * Direct Dispatcher API Test Script
 * 
 * Tests the Dispatcher API without AWS Secrets Manager or Lambda.
 * Just hits the endpoint directly with a GAQL query.
 */

const axios = require('axios');

// Configuration
const DISPATCHER_URL = 'http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com';
const CUSTOMER_ID = '553-311-0357';

// GAQL query for campaign performance (last 7 days)
const GAQL_QUERY = 
  'SELECT campaign.id, campaign.name, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions ' +
  'FROM campaign ' +
  'WHERE segments.date DURING LAST_7_DAYS';

// Request payload
const requestPayload = {
  customer_id: CUSTOMER_ID,
  query: GAQL_QUERY,
  page_size: 100,
  page_token: null
};

async function testDispatcher() {
  console.log('🚀 Testing Dispatcher API Directly\n');
  console.log('Configuration:');
  console.log(`  Dispatcher URL: ${DISPATCHER_URL}`);
  console.log(`  Customer ID: ${CUSTOMER_ID}`);
  console.log(`  GAQL Query: ${GAQL_QUERY}\n`);

  const endpoint = `${DISPATCHER_URL}/dispatcher/google/reports/search`;
  console.log(`📡 Calling: POST ${endpoint}\n`);

  try {
    const response = await axios.post(
      endpoint,
      requestPayload,
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000 // 30 second timeout
      }
    );

    console.log('✅ Success! Response received:\n');
    console.log('Status:', response.status, response.statusText);
    console.log('\nResponse Headers:', JSON.stringify(response.headers, null, 2));
    console.log('\nResponse Data:');
    console.log(JSON.stringify(response.data, null, 2));

    // Try to parse the response structure
    if (response.data) {
      console.log('\n📊 Response Analysis:');
      
      if (response.data.results) {
        console.log(`  - Results count: ${response.data.results.length}`);
        if (response.data.results.length > 0) {
          console.log(`  - First result keys:`, Object.keys(response.data.results[0]));
          console.log(`  - First result sample:`, JSON.stringify(response.data.results[0], null, 2));
        }
      }
      
      if (response.data.nextPageToken) {
        console.log(`  - Has next page: true (token: ${response.data.nextPageToken.substring(0, 20)}...)`);
      }
      
      if (response.data.totalResultsCount !== undefined) {
        console.log(`  - Total results: ${response.data.totalResultsCount}`);
      }
    }

  } catch (error) {
    console.error('❌ Error calling Dispatcher API:\n');
    
    if (error.response) {
      // HTTP error response
      console.error('Status:', error.response.status, error.response.statusText);
      console.error('Response Headers:', JSON.stringify(error.response.headers, null, 2));
      console.error('Response Data:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      // Request made but no response
      console.error('No response received');
      console.error('Request config:', {
        url: error.config?.url,
        method: error.config?.method,
        data: error.config?.data
      });
      console.error('Error message:', error.message);
    } else {
      // Error setting up request
      console.error('Error:', error.message);
      console.error('Stack:', error.stack);
    }
    
    process.exit(1);
  }
}

// Run the test
testDispatcher();


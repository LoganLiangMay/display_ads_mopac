#!/usr/bin/env node

/**
 * Debug Script for Campaign Query
 * 
 * This script tests the Campaign Performance query with detailed logging
 * to identify why metrics (clicks, impressions, etc.) are returning 0.
 * 
 * It tests:
 * 1. Different date ranges (LAST_7_DAYS, LAST_30_DAYS, custom ranges)
 * 2. Full response structure logging
 * 3. Metrics extraction verification
 * 4. Query structure validation
 */

const axios = require('axios');

// Configuration
const DISPATCHER_URL = 'http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com';
const CUSTOMER_ID = '5533110357'; // Without dashes

// Test queries with different date ranges
// NOTE: Google Ads API documentation states that REMOVED campaigns don't return metrics.
// We test both with and without the REMOVED filter to see the difference.
const TEST_QUERIES = {
  'LAST_7_DAYS': `SELECT 
  campaign.id, 
  campaign.name, 
  campaign.status,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr,
  metrics.cost_micros, 
  metrics.conversions, 
  metrics.cost_per_conversion
FROM campaign 
WHERE segments.date DURING LAST_7_DAYS`,
  
  'LAST_7_DAYS_NO_REMOVED': `SELECT 
  campaign.id, 
  campaign.name, 
  campaign.status,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr,
  metrics.cost_micros, 
  metrics.conversions, 
  metrics.cost_per_conversion
FROM campaign 
WHERE segments.date DURING LAST_7_DAYS
  AND campaign.status != 'REMOVED'`,
  
  'LAST_30_DAYS': `SELECT 
  campaign.id, 
  campaign.name, 
  campaign.status,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr,
  metrics.cost_micros, 
  metrics.conversions, 
  metrics.cost_per_conversion
FROM campaign 
WHERE segments.date DURING LAST_30_DAYS`,
  
  'LAST_30_DAYS_NO_REMOVED': `SELECT 
  campaign.id, 
  campaign.name, 
  campaign.status,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr,
  metrics.cost_micros, 
  metrics.conversions, 
  metrics.cost_per_conversion
FROM campaign 
WHERE segments.date DURING LAST_30_DAYS
  AND campaign.status != 'REMOVED'`,
  
  'CUSTOM_2021': `SELECT 
  campaign.id, 
  campaign.name, 
  campaign.status,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr,
  metrics.cost_micros, 
  metrics.conversions, 
  metrics.cost_per_conversion
FROM campaign 
WHERE segments.date BETWEEN '2021-01-01' AND '2021-01-07'`,
  
  'CUSTOM_2021_NO_REMOVED': `SELECT 
  campaign.id, 
  campaign.name, 
  campaign.status,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr,
  metrics.cost_micros, 
  metrics.conversions, 
  metrics.cost_per_conversion
FROM campaign 
WHERE segments.date BETWEEN '2021-01-01' AND '2021-01-07'
  AND campaign.status != 'REMOVED'`,
  
  'CUSTOM_2021_ENABLED_ONLY': `SELECT 
  campaign.id, 
  campaign.name, 
  campaign.status,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr,
  metrics.cost_micros, 
  metrics.conversions, 
  metrics.cost_per_conversion
FROM campaign 
WHERE segments.date BETWEEN '2021-01-01' AND '2021-01-07'
  AND campaign.status = 'ENABLED'`,
  
  // Test if REMOVED campaigns return data for recent dates
  'CUSTOM_RECENT_REMOVED': `SELECT 
  campaign.id, 
  campaign.name, 
  campaign.status,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr,
  metrics.cost_micros, 
  metrics.conversions, 
  metrics.cost_per_conversion
FROM campaign 
WHERE segments.date BETWEEN '2024-01-01' AND '2024-12-31'
  AND campaign.status = 'REMOVED'`,
  
  // Test if REMOVED campaigns return data when we DON'T filter by status
  // AND include segments.date in SELECT (required when using date filters)
  'CUSTOM_2021_ALL_STATUSES': `SELECT 
  campaign.id, 
  campaign.name, 
  campaign.status,
  segments.date,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr,
  metrics.cost_micros, 
  metrics.conversions, 
  metrics.cost_per_conversion
FROM campaign 
WHERE segments.date BETWEEN '2021-01-01' AND '2021-01-07'`,
  
  // Test querying WITHOUT status filter - just date range
  // This should return all campaigns that had data during that period
  'CUSTOM_2021_NO_STATUS_FILTER': `SELECT 
  campaign.id, 
  campaign.name, 
  campaign.status,
  segments.date,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr,
  metrics.cost_micros, 
  metrics.conversions, 
  metrics.cost_per_conversion
FROM campaign 
WHERE segments.date BETWEEN '2021-01-01' AND '2021-01-07'
  AND metrics.impressions > 0`
};

/**
 * Log response structure in detail
 */
function logResponseStructure(response, queryName) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`📊 RESPONSE STRUCTURE ANALYSIS: ${queryName}`);
  console.log('='.repeat(80));
  
  if (!response.data) {
    console.log('❌ No response data');
    return;
  }
  
  const data = response.data;
  
  // Top-level structure
  console.log('\n📋 Top-level keys:', Object.keys(data));
  console.log('   - results:', Array.isArray(data.results) ? `Array(${data.results.length})` : data.results);
  console.log('   - nextPageToken:', data.nextPageToken ? `${data.nextPageToken.substring(0, 30)}...` : 'null');
  console.log('   - totalResults:', data.totalResults);
  
  // Analyze first result
  if (data.results && data.results.length > 0) {
    const firstResult = data.results[0];
    console.log('\n🔍 First Result Structure:');
    console.log('   Keys:', Object.keys(firstResult));
    
    // Check campaign object
    if (firstResult.campaign) {
      console.log('\n   📦 Campaign Object:');
      console.log('      Keys:', Object.keys(firstResult.campaign));
      console.log('      Sample:', JSON.stringify(firstResult.campaign, null, 6));
    }
    
    // Check metrics object
    if (firstResult.metrics) {
      console.log('\n   📈 Metrics Object:');
      console.log('      Keys:', Object.keys(firstResult.metrics));
      console.log('      Values:', JSON.stringify(firstResult.metrics, null, 6));
      
      // Check each metric value
      console.log('\n   🔢 Metric Values Analysis:');
      for (const [key, value] of Object.entries(firstResult.metrics)) {
        const type = typeof value;
        const numValue = parseFloat(value);
        const isZero = numValue === 0 || value === '0' || value === 0;
        console.log(`      - ${key}: ${JSON.stringify(value)} (type: ${type}, parsed: ${numValue}, isZero: ${isZero})`);
      }
    } else {
      console.log('\n   ⚠️  NO METRICS OBJECT FOUND!');
    }
    
    // Check for other top-level fields
    const otherKeys = Object.keys(firstResult).filter(k => k !== 'campaign' && k !== 'metrics');
    if (otherKeys.length > 0) {
      console.log('\n   ⚠️  Other top-level keys found:', otherKeys);
      for (const key of otherKeys) {
        console.log(`      - ${key}:`, JSON.stringify(firstResult[key], null, 6));
      }
    }
  }
  
  // Analyze campaign status distribution
  if (data.results && data.results.length > 0) {
    console.log('\n📊 Campaign Status Distribution:');
    const statusCounts = {};
    for (let i = 0; i < Math.min(100, data.results.length); i++) {
      const result = data.results[i];
      if (result.campaign && result.campaign.status) {
        const status = result.campaign.status;
        statusCounts[status] = (statusCounts[status] || 0) + 1;
      }
    }
    for (const [status, count] of Object.entries(statusCounts)) {
      console.log(`   - ${status}: ${count} campaigns`);
    }
  }
  
  // Analyze multiple results for patterns
  if (data.results && data.results.length > 1) {
    console.log('\n📊 Metrics Analysis Across Results:');
    const metricsWithData = {};
    let totalWithMetrics = 0;
    
    for (let i = 0; i < Math.min(10, data.results.length); i++) {
      const result = data.results[i];
      if (result.metrics) {
        totalWithMetrics++;
        for (const [key, value] of Object.entries(result.metrics)) {
          const numValue = parseFloat(value);
          if (!metricsWithData[key]) {
            metricsWithData[key] = { total: 0, nonZero: 0, max: -Infinity, min: Infinity };
          }
          metricsWithData[key].total++;
          if (numValue > 0) {
            metricsWithData[key].nonZero++;
          }
          if (numValue > metricsWithData[key].max) {
            metricsWithData[key].max = numValue;
          }
          if (numValue < metricsWithData[key].min) {
            metricsWithData[key].min = numValue;
          }
        }
      }
    }
    
    console.log(`   Results with metrics: ${totalWithMetrics}/${Math.min(10, data.results.length)}`);
    for (const [metric, stats] of Object.entries(metricsWithData)) {
      console.log(`   ${metric}:`);
      console.log(`      - Non-zero values: ${stats.nonZero}/${stats.total}`);
      console.log(`      - Range: ${stats.min} to ${stats.max}`);
    }
  }
}

/**
 * Test a single query
 */
async function testQuery(queryName, gaqlQuery) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`🧪 TESTING: ${queryName}`);
  console.log('='.repeat(80));
  console.log('\n📝 Query:');
  console.log(gaqlQuery);
  
  const requestPayload = {
    customerId: CUSTOMER_ID,
    query: gaqlQuery,
    pageSize: 100,
    pageToken: null
  };
  
  const endpoint = `${DISPATCHER_URL}/api/v2/dispatcher/google/search`;
  console.log(`\n📡 Endpoint: POST ${endpoint}`);
  console.log(`📦 Request Payload:`, JSON.stringify(requestPayload, null, 2));
  
  try {
    const startTime = Date.now();
    const response = await axios.post(
      endpoint,
      requestPayload,
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
    
    console.log(`\n✅ Success! (${elapsed}s)`);
    console.log(`📈 Status: ${response.status} ${response.statusText}`);
    
    // Log full response structure
    logResponseStructure(response, queryName);
    
    // Show sample of first few results
    if (response.data.results && response.data.results.length > 0) {
      console.log(`\n📋 Sample Results (first 3):`);
      for (let i = 0; i < Math.min(3, response.data.results.length); i++) {
        console.log(`\n   Result ${i + 1}:`);
        console.log(JSON.stringify(response.data.results[i], null, 2));
      }
    }
    
    return response.data;
    
  } catch (error) {
    console.error(`\n❌ Error: ${error.message}`);
    
    if (error.response) {
      console.error(`   Status: ${error.response.status} ${error.response.statusText}`);
      console.error(`   Response:`, JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.error(`   No response received`);
    } else {
      console.error(`   Error:`, error.message);
    }
    
    return null;
  }
}

/**
 * Main test function
 */
async function runTests() {
  console.log('🔍 Campaign Query Debug Script');
  console.log('='.repeat(80));
  console.log(`\nConfiguration:`);
  console.log(`  Dispatcher URL: ${DISPATCHER_URL}`);
  console.log(`  Customer ID: ${CUSTOMER_ID}`);
  console.log(`  Testing ${Object.keys(TEST_QUERIES).length} different date ranges\n`);
  
  const results = {};
  
  // Test each query
  for (const [name, query] of Object.entries(TEST_QUERIES)) {
    const result = await testQuery(name, query);
    results[name] = result;
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  // Summary
  console.log(`\n${'='.repeat(80)}`);
  console.log('📊 SUMMARY');
  console.log('='.repeat(80));
  
  for (const [name, result] of Object.entries(results)) {
    if (result) {
      const hasMetrics = result.results && result.results.length > 0 && result.results[0].metrics;
      const sampleMetrics = hasMetrics ? result.results[0].metrics : null;
      const hasNonZeroMetrics = sampleMetrics && Object.values(sampleMetrics).some(v => {
        const num = parseFloat(v);
        return !isNaN(num) && num > 0;
      });
      
      console.log(`\n${name}:`);
      console.log(`  ✅ Success`);
      console.log(`  Results: ${result.results?.length || 0}`);
      console.log(`  Has Metrics Object: ${hasMetrics ? '✅' : '❌'}`);
      if (hasMetrics) {
        console.log(`  Has Non-Zero Metrics: ${hasNonZeroMetrics ? '✅' : '❌ (all zeros)'}`);
        if (sampleMetrics) {
          console.log(`  Sample Metrics:`, JSON.stringify(sampleMetrics));
        }
      }
    } else {
      console.log(`\n${name}:`);
      console.log(`  ❌ Failed`);
    }
  }
  
  console.log(`\n${'='.repeat(80)}`);
  console.log('💡 Recommendations:');
  console.log('='.repeat(80));
  
  // Find which query has non-zero metrics
  let bestQuery = null;
  for (const [name, result] of Object.entries(results)) {
    if (result && result.results && result.results.length > 0) {
      const firstResult = result.results[0];
      if (firstResult.metrics) {
        const hasNonZero = Object.values(firstResult.metrics).some(v => {
          const num = parseFloat(v);
          return !isNaN(num) && num > 0;
        });
        if (hasNonZero) {
          bestQuery = name;
          break;
        }
      }
    }
  }
  
  if (bestQuery) {
    console.log(`\n✅ Found query with non-zero metrics: ${bestQuery}`);
    console.log(`   Use this date range in your queries.`);
  } else {
    console.log(`\n⚠️  All queries returned zero metrics.`);
    console.log(`   Possible reasons:`);
    console.log(`   1. No activity in any of the tested date ranges`);
    console.log(`   2. Campaigns exist but have no performance data`);
    console.log(`   3. Account might need different date range`);
    console.log(`   4. Check if campaigns are active (status: ENABLED)`);
  }
}

// Run the tests
runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});


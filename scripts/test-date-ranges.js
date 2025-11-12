/* eslint-disable no-console */
/**
 * Date Range Functionality Tests
 *
 * Tests the queryBuilder.js date range functionality with:
 *  - Multiple preset ranges (LAST_7_DAYS, LAST_30_DAYS, LAST_90_DAYS)
 *  - Custom date ranges
 *  - Default behavior (no date_range provided)
 *  - Validates queries are correctly built and return data from Dispatcher
 *
 * Environment:
 *   DISPATCHER_URL   - e.g., http://pubgateway-dispatcher-alb-...us-east-1.elb.amazonaws.com
 *   CUSTOMER_ID      - e.g., 5533110357 (without dashes)
 *
 * Usage:
 *   DISPATCHER_URL=... CUSTOMER_ID=... npm run test:date-ranges
 */
const axios = require('axios');
const path = require('path');

// Import queryBuilder (need to resolve path correctly)
const queryBuilderPath = path.join(__dirname, '../src/reports-service/queryBuilder.js');
const { injectDateFilter } = require(queryBuilderPath);

const DISPATCHER_URL = process.env.DISPATCHER_URL;
const CUSTOMER_ID = process.env.CUSTOMER_ID;
const PAGE_SIZE = 100;

if (!DISPATCHER_URL || !CUSTOMER_ID) {
  console.error('Missing DISPATCHER_URL or CUSTOMER_ID environment variables.');
  process.exit(2);
}

// Base query template (matches campaign_performance template)
const BASE_QUERY = `SELECT campaign.id, campaign.name, segments.date, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions
FROM campaign`;

// Test scenarios
const TEST_SCENARIOS = [
  {
    name: 'No date_range (default)',
    dateRange: undefined,
    description: 'Should use default: last 7 days as finite range'
  },
  {
    name: 'Preset: LAST_7_DAYS',
    dateRange: { preset: 'LAST_7_DAYS' },
    description: 'Should convert to finite range (BETWEEN)'
  },
  {
    name: 'Preset: LAST_30_DAYS',
    dateRange: { preset: 'LAST_30_DAYS' },
    description: 'Should convert to finite range (BETWEEN)'
  },
  {
    name: 'Preset: LAST_90_DAYS',
    dateRange: { preset: 'LAST_90_DAYS' },
    description: 'Should convert to finite range (BETWEEN)'
  },
  {
    name: 'Custom: Historical range',
    dateRange: { start_date: '2021-01-01', end_date: '2021-01-07' },
    description: 'Should use BETWEEN with provided dates'
  },
  {
    name: 'Custom: Recent range',
    dateRange: { 
      start_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      end_date: new Date().toISOString().split('T')[0]
    },
    description: 'Should use BETWEEN with recent dates'
  }
];

async function runQuery(query) {
  const url = `${DISPATCHER_URL}/api/v2/dispatcher/google/search`;
  const payload = {
    customerId: CUSTOMER_ID,
    query,
    pageSize: PAGE_SIZE,
    pageToken: null
  };
  const res = await axios.post(url, payload, {
    headers: { 'Content-Type': 'application/json' },
    timeout: 30000
  });
  return res.data;
}

function hasNonZeroMetrics(results) {
  const pickNumeric = (v) => {
    if (v === null || v === undefined) return 0;
    const n = typeof v === 'string' ? parseFloat(v) : Number(v);
    return Number.isFinite(n) ? n : 0;
  };
  for (const row of results || []) {
    const m = row.metrics || {};
    const clicks = pickNumeric(m.clicks);
    const imps = pickNumeric(m.impressions);
    const cost = pickNumeric(m.costMicros);
    const conv = pickNumeric(m.conversions);
    if (clicks > 0 || imps > 0 || cost > 0 || conv > 0) return true;
  }
  return false;
}

function extractDateRange(query) {
  const betweenMatch = query.match(/BETWEEN\s+'([^']+)'\s+AND\s+'([^']+)'/i);
  if (betweenMatch) {
    return { type: 'BETWEEN', start: betweenMatch[1], end: betweenMatch[2] };
  }
  const duringMatch = query.match(/DURING\s+(\w+)/i);
  if (duringMatch) {
    return { type: 'DURING', value: duringMatch[1] };
  }
  return { type: 'UNKNOWN' };
}

(async () => {
  const testResults = [];
  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;

  console.log('\n📊 Date Range Functionality Test Suite');
  console.log('='.repeat(80));
  console.log(`Endpoint: ${DISPATCHER_URL}`);
  console.log(`Customer: ${CUSTOMER_ID}`);
  console.log(`Base Query: campaign_performance template`);
  console.log('='.repeat(80));
  console.log('');

  for (const scenario of TEST_SCENARIOS) {
    totalTests++;
    const testResult = {
      scenario: scenario.name,
      description: scenario.description,
      dateRange: scenario.dateRange,
      query: null,
      dateFilter: null,
      rows: 0,
      hasNonZeroMetrics: false,
      httpStatus: null,
      error: null,
      passed: false
    };

    try {
      // Build query using queryBuilder
      const builtQuery = injectDateFilter(BASE_QUERY, scenario.dateRange);
      testResult.query = builtQuery;
      testResult.dateFilter = extractDateRange(builtQuery);

      // Validate query structure
      if (!builtQuery.includes('WHERE')) {
        throw new Error('Query missing WHERE clause');
      }

      // Check if it uses BETWEEN (required when segments.date is in SELECT)
      if (!builtQuery.includes('BETWEEN')) {
        throw new Error('Query should use BETWEEN (not DURING) when segments.date is in SELECT');
      }

      // Execute query against Dispatcher
      process.stdout.write(`🧪 Testing: ${scenario.name} ... `);
      const data = await runQuery(builtQuery);
      
      testResult.rows = (data.results || []).length;
      testResult.hasNonZeroMetrics = hasNonZeroMetrics(data.results);
      testResult.httpStatus = 200;
      
      // Pass if query structure is correct (uses BETWEEN) AND either:
      // 1. Returns data with non-zero metrics, OR
      // 2. Returns 0 rows (valid - no data in range, but query structure is correct)
      const queryStructureValid = testResult.dateFilter?.type === 'BETWEEN';
      testResult.passed = queryStructureValid && (testResult.rows > 0 ? testResult.hasNonZeroMetrics : true);

      if (testResult.passed) {
        passedTests++;
        console.log(`✅ PASS (${testResult.rows} rows, non-zero metrics: ${testResult.hasNonZeroMetrics})`);
      } else {
        failedTests++;
        console.log(`❌ FAIL (${testResult.rows} rows, non-zero metrics: ${testResult.hasNonZeroMetrics})`);
      }

    } catch (error) {
      failedTests++;
      testResult.error = error.message;
      testResult.httpStatus = error?.response?.status || 'ERR';
      testResult.passed = false;
      console.log(`❌ FAIL (${error.message})`);
    }

    testResults.push(testResult);
  }

  // Generate Report
  console.log('\n' + '='.repeat(80));
  console.log('📋 TEST REPORT');
  console.log('='.repeat(80));
  console.log(`Total Tests: ${totalTests}`);
  console.log(`Passed: ${passedTests} ✅`);
  console.log(`Failed: ${failedTests} ${failedTests > 0 ? '❌' : ''}`);
  console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
  console.log('');

  console.log('Detailed Results:');
  console.log('-'.repeat(80));
  for (const result of testResults) {
    console.log(`\n${result.passed ? '✅' : '❌'} ${result.scenario}`);
    console.log(`   Description: ${result.description}`);
    if (result.dateRange) {
      console.log(`   Input: ${JSON.stringify(result.dateRange)}`);
    } else {
      console.log(`   Input: undefined (default)`);
    }
    if (result.dateFilter) {
      if (result.dateFilter.type === 'BETWEEN') {
        console.log(`   Date Filter: BETWEEN '${result.dateFilter.start}' AND '${result.dateFilter.end}'`);
      } else {
        console.log(`   Date Filter: ${result.dateFilter.type} ${result.dateFilter.value || ''}`);
      }
    }
    console.log(`   Rows Returned: ${result.rows}`);
    console.log(`   Non-Zero Metrics: ${result.hasNonZeroMetrics ? 'Yes' : 'No'}`);
    console.log(`   HTTP Status: ${result.httpStatus}`);
    if (result.error) {
      console.log(`   Error: ${result.error}`);
    }
    if (result.query) {
      const queryPreview = result.query.substring(0, 120) + (result.query.length > 120 ? '...' : '');
      console.log(`   Query Preview: ${queryPreview.replace(/\n/g, ' ')}`);
    }
  }

  console.log('\n' + '='.repeat(80));
  console.log('Key Findings:');
  console.log('-'.repeat(80));
  
  // Analyze results
  const presetTests = testResults.filter(r => r.dateRange?.preset);
  const customTests = testResults.filter(r => r.dateRange?.start_date);
  const defaultTest = testResults.find(r => !r.dateRange);

  if (defaultTest) {
    console.log(`\n📌 Default Behavior (no date_range):`);
    console.log(`   ${defaultTest.passed ? '✅' : '❌'} ${defaultTest.passed ? 'Working correctly' : 'Failed'}`);
    if (defaultTest.dateFilter?.type === 'BETWEEN') {
      console.log(`   ✅ Correctly uses finite range (BETWEEN)`);
    }
  }

  if (presetTests.length > 0) {
    console.log(`\n📌 Preset Ranges (${presetTests.length} tests):`);
    const presetPassed = presetTests.filter(t => t.passed).length;
    console.log(`   Passed: ${presetPassed}/${presetTests.length}`);
    presetTests.forEach(t => {
      console.log(`   ${t.passed ? '✅' : '❌'} ${t.scenario}: ${t.dateFilter?.type === 'BETWEEN' ? '✅ Converted to finite range' : '❌ Not converted'}`);
    });
  }

  if (customTests.length > 0) {
    console.log(`\n📌 Custom Ranges (${customTests.length} tests):`);
    const customPassed = customTests.filter(t => t.passed).length;
    console.log(`   Passed: ${customPassed}/${customTests.length}`);
    customTests.forEach(t => {
      console.log(`   ${t.passed ? '✅' : '❌'} ${t.scenario}: ${t.dateFilter?.type === 'BETWEEN' ? '✅ Using BETWEEN' : '❌ Not using BETWEEN'}`);
    });
  }

  // Query structure validation
  const allUseBetween = testResults.every(r => r.dateFilter?.type === 'BETWEEN');
  console.log(`\n📌 Query Structure Validation:`);
  console.log(`   ${allUseBetween ? '✅' : '❌'} All queries use BETWEEN (required when segments.date in SELECT)`);

  console.log('\n' + '='.repeat(80));

  // Exit with appropriate code
  if (failedTests > 0) {
    console.log('\n❌ Test suite completed with failures.');
    process.exit(1);
  } else {
    console.log('\n✅ All tests passed!');
    process.exit(0);
  }
})().catch((e) => {
  console.error('\n💥 Fatal error:', e);
  process.exit(1);
});


/* eslint-disable no-console */
/**
 * Dispatcher GAQL Template Tests
 *
 * Tests all 8 basic template queries against the Dispatcher API using the actual
 * queryBuilder module with multiple date ranges (presets and custom).
 *
 * Tests each template with:
 *  - Custom historical range (2021-01-01 to 2021-01-07) - ensures data exists
 *  - Preset: LAST_7_DAYS
 *  - Preset: LAST_30_DAYS
 *  - Preset: LAST_90_DAYS
 *
 * Asserts:
 *  - Query structure is correct (uses BETWEEN when segments.date in SELECT)
 *  - > 0 rows returned (for historical range)
 *  - Presence of non-zero metrics (for historical range)
 *
 * Environment:
 *   DISPATCHER_URL   - e.g., http://pubgateway-dispatcher-alb-...us-east-1.elb.amazonaws.com
 *   CUSTOMER_ID      - e.g., 5533110357 (without dashes)
 *
 * Usage:
 *   DISPATCHER_URL=... CUSTOMER_ID=... npm run test:dispatcher
 */
const axios = require('axios');
const path = require('path');

// Import actual production modules
const queryBuilderPath = path.join(__dirname, '../src/reports-service/queryBuilder.js');
const { injectDateFilter } = require(queryBuilderPath);

const DISPATCHER_URL = process.env.DISPATCHER_URL;
const CUSTOMER_ID = process.env.CUSTOMER_ID;
const PAGE_SIZE = 100;

if (!DISPATCHER_URL || !CUSTOMER_ID) {
  console.error('Missing DISPATCHER_URL or CUSTOMER_ID environment variables.');
  process.exit(2);
}

// Base queries (SELECT + FROM only). These match the templates that would be in templates.js
// Date filter will be injected using the actual queryBuilder module
const TEMPLATE_QUERIES = {
  '1_account': {
    name: 'Account (Customer)',
    query: `SELECT 
  customer.id, 
  customer.descriptive_name,
  segments.date,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr,
  metrics.average_cpc, 
  metrics.cost_micros,
  metrics.conversions, 
  metrics.cost_per_conversion
FROM customer`
  },
  '2_campaign': {
    name: 'Campaign Performance',
    query: `SELECT 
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
FROM campaign`
  },
  '3_ad_group': {
    name: 'Ad Group Performance',
    query: `SELECT 
  ad_group.id, 
  ad_group.name, 
  ad_group.status, 
  campaign.id, 
  campaign.name,
  segments.date,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr, 
  metrics.cost_micros,
  metrics.conversions,
  metrics.cost_per_conversion
FROM ad_group`
  },
  '4_ad_final_urls': {
    name: 'Ad / Final URLs',
    query: `SELECT 
  ad_group_ad.ad.id, 
  ad_group_ad.status, 
  ad_group_ad.ad.final_urls,
  ad_group.id, 
  ad_group.name, 
  campaign.id, 
  campaign.name,
  segments.date,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr, 
  metrics.cost_micros,
  metrics.conversions,
  metrics.cost_per_conversion
FROM ad_group_ad`
  },
  '5_search_keywords': {
    name: 'Search Keywords',
    query: `SELECT 
  ad_group_criterion.criterion_id,
  ad_group_criterion.keyword.text,
  ad_group_criterion.keyword.match_type,
  ad_group.id, 
  ad_group.name, 
  campaign.id, 
  campaign.name,
  segments.date,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr, 
  metrics.cost_micros,
  metrics.conversions, 
  metrics.cost_per_conversion
FROM keyword_view`
  },
  '6_search_terms': {
    name: 'Search Terms',
    query: `SELECT 
  search_term_view.search_term,
  ad_group.id, 
  ad_group.name, 
  campaign.id, 
  campaign.name,
  segments.date,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr, 
  metrics.cost_micros,
  metrics.conversions, 
  metrics.cost_per_conversion
FROM search_term_view`
  },
  '7_landing_page': {
    name: 'Landing Page',
    query: `SELECT 
  landing_page_view.unexpanded_final_url,
  segments.date,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr,
  metrics.conversions, 
  metrics.cost_micros,
  metrics.cost_per_conversion
FROM landing_page_view`
  },
  '8_expanded_landing_page': {
    name: 'Expanded Landing Page',
    query: `SELECT 
  expanded_landing_page_view.expanded_final_url,
  segments.date,
  metrics.impressions, 
  metrics.clicks, 
  metrics.ctr,
  metrics.conversions, 
  metrics.cost_micros,
  metrics.cost_per_conversion
FROM expanded_landing_page_view`
  }
};

// Date range test scenarios
const DATE_RANGE_SCENARIOS = [
  {
    name: 'Historical (2021-01-01 to 2021-01-07)',
    dateRange: { start_date: '2021-01-01', end_date: '2021-01-07' },
    requiresData: true // This one should have data
  },
  {
    name: 'Preset: LAST_7_DAYS',
    dateRange: { preset: 'LAST_7_DAYS' },
    requiresData: false // May or may not have data
  },
  {
    name: 'Preset: LAST_30_DAYS',
    dateRange: { preset: 'LAST_30_DAYS' },
    requiresData: false
  },
  {
    name: 'Preset: LAST_90_DAYS',
    dateRange: { preset: 'LAST_90_DAYS' },
    requiresData: false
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

function extractDateFilter(query) {
  const betweenMatch = query.match(/BETWEEN\s+'([^']+)'\s+AND\s+'([^']+)'/i);
  if (betweenMatch) {
    return { type: 'BETWEEN', start: betweenMatch[1], end: betweenMatch[2] };
  }
  return { type: 'UNKNOWN' };
}

(async () => {
  const allResults = [];
  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;

  console.log('\n📊 Dispatcher GAQL Template Tests (with Date Ranges)');
  console.log('='.repeat(80));
  console.log(`Endpoint: ${DISPATCHER_URL}`);
  console.log(`Customer: ${CUSTOMER_ID}`);
  console.log(`Templates: ${Object.keys(TEMPLATE_QUERIES).length}`);
  console.log(`Date Ranges per Template: ${DATE_RANGE_SCENARIOS.length}`);
  console.log(`Total Tests: ${Object.keys(TEMPLATE_QUERIES).length * DATE_RANGE_SCENARIOS.length}`);
  console.log('='.repeat(80));
  console.log('');

  // Test each template with each date range
  for (const [templateKey, template] of Object.entries(TEMPLATE_QUERIES)) {
    console.log(`\n📋 Template: ${template.name} [${templateKey}]`);
    console.log('-'.repeat(80));

    for (const dateScenario of DATE_RANGE_SCENARIOS) {
      totalTests++;
      const testResult = {
        templateKey,
        templateName: template.name,
        dateRangeName: dateScenario.name,
        dateRange: dateScenario.dateRange,
        requiresData: dateScenario.requiresData,
        query: null,
        dateFilter: null,
        rows: 0,
        hasNonZeroMetrics: false,
        httpStatus: null,
        error: null,
        passed: false
      };

      try {
        // Use actual queryBuilder to inject date filter (production code path)
        const builtQuery = injectDateFilter(template.query, dateScenario.dateRange);
        testResult.query = builtQuery;
        testResult.dateFilter = extractDateFilter(builtQuery);

        // Validate query structure
        if (!builtQuery.includes('WHERE')) {
          throw new Error('Query missing WHERE clause');
        }
        if (!builtQuery.includes('BETWEEN')) {
          throw new Error('Query should use BETWEEN (not DURING) when segments.date is in SELECT');
        }

        // Execute query
        process.stdout.write(`  🧪 ${dateScenario.name} ... `);
        const data = await runQuery(builtQuery);
        
        testResult.rows = (data.results || []).length;
        testResult.hasNonZeroMetrics = hasNonZeroMetrics(data.results);
        testResult.httpStatus = 200;

        // Determine if test passed
        // For historical range, require data. For presets, query structure is enough
        if (dateScenario.requiresData) {
          testResult.passed = testResult.rows > 0 && testResult.hasNonZeroMetrics;
        } else {
          // For presets, pass if query structure is correct (data may or may not exist)
          testResult.passed = testResult.dateFilter?.type === 'BETWEEN';
        }

        if (testResult.passed) {
          passedTests++;
          const dataInfo = testResult.rows > 0 
            ? `${testResult.rows} rows, non-zero: ${testResult.hasNonZeroMetrics}`
            : '0 rows (query structure valid)';
          console.log(`✅ PASS (${dataInfo})`);
        } else {
          failedTests++;
          console.log(`❌ FAIL (${testResult.rows} rows, non-zero: ${testResult.hasNonZeroMetrics})`);
        }

      } catch (error) {
        failedTests++;
        testResult.error = error.message;
        testResult.httpStatus = error?.response?.status || 'ERR';
        testResult.passed = false;
        console.log(`❌ FAIL (${error.message})`);
      }

      allResults.push(testResult);
    }
  }

  // Generate Summary Report
  console.log('\n' + '='.repeat(80));
  console.log('📋 TEST SUMMARY');
  console.log('='.repeat(80));
  console.log(`Total Tests: ${totalTests}`);
  console.log(`Passed: ${passedTests} ✅`);
  console.log(`Failed: ${failedTests} ${failedTests > 0 ? '❌' : ''}`);
  console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
  console.log('');

  // Template Summary
  console.log('Template Results:');
  console.log('-'.repeat(80));
  for (const [templateKey, template] of Object.entries(TEMPLATE_QUERIES)) {
    const templateResults = allResults.filter(r => r.templateKey === templateKey);
    const templatePassed = templateResults.filter(r => r.passed).length;
    const templateTotal = templateResults.length;
    const status = templatePassed === templateTotal ? '✅' : '❌';
    console.log(`${status} ${template.name} [${templateKey}]: ${templatePassed}/${templateTotal} passed`);
    
    // Show date range results for this template
    for (const result of templateResults) {
      const dateStatus = result.passed ? '✅' : '❌';
      const dataInfo = result.rows > 0 
        ? `${result.rows} rows${result.hasNonZeroMetrics ? ', has metrics' : ''}`
        : '0 rows';
      console.log(`   ${dateStatus} ${result.dateRangeName}: ${dataInfo}`);
    }
  }

  // Date Range Summary
  console.log('\nDate Range Results:');
  console.log('-'.repeat(80));
  for (const dateScenario of DATE_RANGE_SCENARIOS) {
    const dateResults = allResults.filter(r => r.dateRangeName === dateScenario.name);
    const datePassed = dateResults.filter(r => r.passed).length;
    const dateTotal = dateResults.length;
    const status = datePassed === dateTotal ? '✅' : '❌';
    console.log(`${status} ${dateScenario.name}: ${datePassed}/${dateTotal} templates passed`);
  }

  // Query Structure Validation
  console.log('\nQuery Structure Validation:');
  console.log('-'.repeat(80));
  const allUseBetween = allResults.every(r => r.dateFilter?.type === 'BETWEEN');
  console.log(`${allUseBetween ? '✅' : '❌'} All queries use BETWEEN (required when segments.date in SELECT)`);
  
  const allHaveWhere = allResults.every(r => r.query && r.query.includes('WHERE'));
  console.log(`${allHaveWhere ? '✅' : '❌'} All queries have WHERE clause`);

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

/* eslint-disable no-console */
/**
 * Dispatcher GAQL Template Tests
 *
 * Runs the 8 basic template queries against the Dispatcher API for the date range
 * 2021-01-01..2021-01-07 and asserts:
 *  - > 0 rows returned
 *  - presence of non-zero metrics across results (clicks/impressions/costMicros/conversions)
 *
 * Environment:
 *   DISPATCHER_URL   - e.g., http://pubgateway-dispatcher-alb-...us-east-1.elb.amazonaws.com
 *   CUSTOMER_ID      - e.g., 5533110357 (without dashes)
 *
 * Usage:
 *   DISPATCHER_URL=... CUSTOMER_ID=... npm run test:dispatcher
 */
const axios = require('axios');

const DISPATCHER_URL = process.env.DISPATCHER_URL;
const CUSTOMER_ID = process.env.CUSTOMER_ID;
const PAGE_SIZE = 100;
const DATE_RANGE = { start: '2021-01-01', end: '2021-01-07' };

if (!DISPATCHER_URL || !CUSTOMER_ID) {
  console.error('Missing DISPATCHER_URL or CUSTOMER_ID environment variables.');
  process.exit(2);
}

// Base queries (SELECT + FROM only). Date filter appended dynamically.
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

function withDateRange(query) {
  // Append WHERE segments.date BETWEEN ...
  const filter = `WHERE segments.date BETWEEN '${DATE_RANGE.start}' AND '${DATE_RANGE.end}'`;
  // If query already contains WHERE (shouldn't), place before; otherwise append newline + filter
  if (/where\s+/i.test(query)) return query;
  return `${query}\n${filter}`;
}

async function runQuery(name, query) {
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

(async () => {
  const resultsSummary = [];
  let hardFailures = 0;

  console.log('Dispatcher GAQL Template Tests');
  console.log('='.repeat(80));
  console.log(`Endpoint: ${DISPATCHER_URL}`);
  console.log(`Customer: ${CUSTOMER_ID}`);
  console.log(`Date Range: ${DATE_RANGE.start}..${DATE_RANGE.end}`);
  console.log('='.repeat(80));

  for (const [key, t] of Object.entries(TEMPLATE_QUERIES)) {
    const q = withDateRange(t.query);
    process.stdout.write(`🧪 ${t.name} (${key}) ... `);
    try {
      const data = await runQuery(t.name, q);
      const rows = (data.results || []).length;
      const nonZero = hasNonZeroMetrics(data.results);
      const ok = rows > 0 && nonZero;
      resultsSummary.push({ key, name: t.name, rows, nonZero, ok, http: 200 });
      console.log(ok ? `OK (${rows} rows, non-zero: ${nonZero})` : `FAIL (${rows} rows, non-zero: ${nonZero})`);
      if (!ok) hardFailures++;
    } catch (err) {
      const status = err?.response?.status || 'ERR';
      resultsSummary.push({ key, name: t.name, rows: 0, nonZero: false, ok: false, http: status });
      console.log(`FAIL (status ${status})`);
      hardFailures++;
    }
  }

  console.log('\nSummary');
  console.log('='.repeat(80));
  for (const r of resultsSummary) {
    console.log(`${r.ok ? '✅' : '❌'} ${r.name} [${r.key}] - rows=${r.rows} nonZero=${r.nonZero} http=${r.http}`);
  }

  if (hardFailures > 0) {
    console.log('\n❌ Test run failed.');
    process.exit(1);
  } else {
    console.log('\n✅ All required templates passed.');
    process.exit(0);
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});



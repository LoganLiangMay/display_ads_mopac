Here’s a tight, implementation-ready PRD for a **serverless “Reports Service”** that runs on AWS Lambda and returns Google Ads reporting data via opinionated templates (the “basic 9” + the most-used marketer presets). It assumes **single-account** usage (no MCC rollups) and **no export feature**.

---

# 1) Product Overview

**What it is**
A stateless AWS Lambda API that serves **predefined Google Ads reports** as JSON. It exposes a small catalog of high-value templates mapped to GAQL under the hood, with optional filters, segments, sort, and pagination. It mirrors the Google Ads UI’s “predefined reports” and adds a handful of **opinionated presets** most performance marketers actually use.

**Why**
Marketers need fast, consistent, reviewable reporting primitives they can call from your app. GAQL is powerful but fussy; this service hides GAQL complexity and compatibility rules behind a clean API and a safe template schema.

---

# 2) Goals & Non-Goals

**Goals**

* Provide **reliable, low-latency** JSON reports for a **single Google Ads customer account** per request.
* Ship the **9 basic UI templates** plus a curated set of **most-used presets** (devices, geo, hour, audience, assets, PMax, brand vs non-brand).
* Enforce **safe query composition** (only valid fields/segments/metrics per resource).
* Support **date ranges, filters, segmentation, sorting, and pagination**.
* Work entirely on **AWS** (auth, storage, configs, logs).

**Non-Goals**

* Exports (CSV/TSV), scheduled emails, or long-term warehousing.
* MCC rollups/cross-account aggregation.
* Non-Google channels.
* Advanced modeling (attribution/LTV/etc).

---

# 3) Personas & Primary Use Cases

**Performance Marketer / Account Operator**

* Pull campaign/ad group/keyword/search term performance for last 7/30 days.
* Slice by **device**, **country/region**, **hour of day**, **audience**, **assets (RSA/PMax)**.
* Get **landing page** and **paid & organic** blends to diagnose funnel issues.
* Quick brand vs non-brand views.

**Analyst / PM**

* Programmatically request JSON to power app widgets/dashboards.
* Add custom filters and sorts without learning GAQL.

---

# 4) Functional Scope

## 4.1 Templates (Catalog v1)

### “Basic 9” (Google UI ↔ GAQL FROM)

1. **Account** → `FROM customer`
2. **Campaign** / “Campaign details” → `FROM campaign`
3. **Ad group** / “Ad group details” → `FROM ad_group`
4. **Ad / Final URLs** → `FROM ad_group_ad`
5. **Search keywords** → `FROM keyword_view`
6. **Search terms** → `FROM search_term_view`
7. **Paid & organic** → `FROM paid_organic_search_term_view`
8. **Landing page** → `FROM landing_page_view`
9. **Expanded landing page** → `FROM expanded_landing_page_view`

### Opinionated “Most-Used” Presets (v1)

10. **Device breakdown** → base resource + `segments.device`
11. **Geo performance** → `geographic_view` (country/region)
12. **Hour-of-day** → base resource + `segments.hour` (or `segments.ad_schedule` where applicable)
13. **Audience performance** → audience segments on campaign/ad group reports (e.g., `segments.user_list`, `segments.interest_category`, where allowed)
14. **Asset (RSA) performance** → `ad_group_ad_asset_view` (headline/description asset metrics)
15. **PMax asset group performance** → `asset_group`, `asset_group_asset` views for Performance Max
16. **Brand vs Non-Brand (keywords)** → `keyword_view` + filter presets on keyword text (simple regex or brand set)
17. **Network split** → base resource + `segments.ad_network_type`
18. **Conversion action split** → base resource + `segments.conversion_action`

> Note: All opinionated templates are just **field/segment presets** over valid resources. The service should reject incompatible segment/resource combos.

## 4.2 Query Controls (per request)

* **Date range**: absolute (`YYYY-MM-DD`..`YYYY-MM-DD`) or relative (`LAST_7_DAYS`, `LAST_30_DAYS`, `THIS_MONTH`, etc.).
* **Filters**: simple predicates on fields/metrics (e.g., `campaign.status != REMOVED`, `metrics.cost_micros > 0`).
* **Segments**: limited to allowed `segments.*` for the selected resource/template.
* **Sort**: one or more fields (`ORDER BY … ASC|DESC`).
* **Pagination**: page size + page token (backed by `Search`), or optional stream mode (see 6.3).

## 4.3 Responses

* **JSON** only.
* Envelope: `{ request_id, template_id, columns, rows, page_info }`
* `columns`: ordered list of returned fields (resource/metric/segment).
* `rows`: array of objects with normalized field names (snake_case).
* `page_info`: `{ next_page_token, total_estimated_rows? }` (if available).

## 4.4 Validation

* Reject if:

  * Field/metric not available on resource.
  * Segment incompatible with resource or with other segments.
  * Too many columns (configurable cap).
  * Invalid date range or filters.
* Return structured errors: `{ code, message, hint, offending_fields }`.

---

# 5) API Design (AWS API Gateway → Lambda)

**Auth to our API**: Bearer token (your platform’s auth).
**Auth to Google**: account-scoped OAuth access/refresh tokens stored in AWS Secrets Manager.

### Endpoints

1. `GET /templates`
   **Purpose:** List available templates and their default columns/segments and allowed options.
   **Response:**

```json
{
  "templates": [
    {
      "id": "campaign_basic",
      "label": "Campaign Performance",
      "resource": "campaign",
      "default_columns": ["campaign.id","campaign.name","metrics.impressions","metrics.clicks","metrics.ctr","metrics.cost_micros","metrics.conversions","metrics.cost_per_conversion"],
      "default_date_range": "LAST_7_DAYS",
      "allowed_segments": ["date","device","ad_network_type","hour","geo_country","conversion_action"],
      "allowed_filters": ["campaign.status","metrics.cost_micros", "..."]
    },
    ...
  ]
}
```

2. `POST /reports:run`
   **Purpose:** Execute a template with optional overrides.
   **Body:**

```json
{
  "customer_id": "1234567890",
  "template_id": "campaign_basic",
  "date_range": { "preset": "LAST_30_DAYS" },
  "filters": [
    {"field":"campaign.status","op":"!=","value":"REMOVED"},
    {"field":"metrics.cost_micros","op":">","value":0}
  ],
  "segments": ["device"],
  "columns": ["campaign.id","campaign.name","metrics.clicks","metrics.impressions","metrics.ctr","metrics.cost_micros"],
  "order_by": [{"field":"metrics.clicks","desc":true}],
  "page_size": 100,
  "page_token": null,
  "mode": "paged"   // "paged" | "stream"
}
```

**Response:** JSON envelope described in §4.3.

3. (Optional) `POST /reports:validate`
   **Purpose:** Dry-run validation; returns resolved GAQL and any warnings.

---

# 6) System Design (AWS-only)

## 6.1 Components

* **API Gateway (REST)** → **AWS Lambda** (`reports-handler`)
* **AWS Secrets Manager**: per-account Google OAuth credentials (encrypted with KMS).
* **AWS Systems Manager Parameter Store**: config flags, template catalog version pin.
* **Amazon DynamoDB**:

  * `accounts` (customer_id → secret id, metadata)
  * `template_catalog` (id → JSON, versioned)
  * `report_cache` (optional, small TTL cache keyed by normalized request hash for recent queries)
* **Amazon CloudWatch**: logs, metrics, alarms.
* **AWS X-Ray**: tracing.

> No S3/Glue/warehouse required (no exports), unless you later add caching snapshots.

## 6.2 Lambda Handler Flow

1. **AuthN/Z** (our bearer token), rate-limit (API Gateway usage plan).
2. **Load template** (DynamoDB or embedded JSON in code, version-gated).
3. **Merge overrides → build field list**; expand segmentation chips to concrete `segments.*` fields.
4. **Validate** (resource schema, compatibility matrix).
5. **Render GAQL** string (SELECT / FROM / WHERE / ORDER BY / LIMIT).
6. **Execute** via Google Ads API:

   * **Paged**: `GoogleAdsService.Search` with page size + token.
   * **Stream**: `GoogleAdsService.SearchStream` (see 6.3).
7. **Normalize rows** to JSON (snake_case keys).
8. **Return** envelope.
9. **Metrics** & logging with request hash and GAQL fingerprint.

## 6.3 Paged vs Stream

* **Default:** `paged` (best for UI tables).
* **Stream mode:** cap response size (e.g., 5–20k rows) and chunk into multiple Lambda writes if needed. Because Lambda is stateless and we’re not exporting, prefer **paged**; keep stream mode behind a feature flag for “large table” widgets.

## 6.4 Google OAuth

* Store refresh tokens in Secrets Manager (`google/customer/{customer_id}`), encrypt with KMS.
* Refresh access token on demand; never persist access tokens.

## 6.5 Performance Targets

* **p50 < 1.5s**, **p95 < 3.5s** for common templates, 100 rows/page.
* Cold starts mitigated by **provisioned concurrency** (small), Python or Node runtime with Ads client prewarmed.

---

# 7) Data Model (DynamoDB)

* **accounts**

  * PK: `customer_id`
  * attrs: `secret_arn`, `display_name`, `status`, `last_success_ts`

* **template_catalog**

  * PK: `template_id`
  * attrs: `version`, `resource`, `default_columns[]`, `allowed_segments[]`, `allowed_filters[]`, `gaql_overrides?`, `notes`

* **report_cache** (optional)

  * PK: `request_hash`
  * attrs: `customer_id`, `template_id`, `resolved_gaql`, `columns[]`, `rows[]`, `expires_at`

---

# 8) Template Catalog (v1) – Concrete Starters

### 8.1 Basic 9

**A) Account (customer)**

* Default columns: `customer.id, customer.descriptive_name, metrics.impressions, metrics.clicks, metrics.ctr, metrics.average_cpc, metrics.cost_micros, metrics.conversions, metrics.cost_per_conversion`
* Default filters: none
* Allowed segments: `date, device, ad_network_type, geo_country, hour, conversion_action`

**B) Campaign (campaign)**

* Default columns: `campaign.id, campaign.name, campaign.status, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions, metrics.cost_per_conversion`
* Default filters: `campaign.status != REMOVED`
* Allowed segments: `date, device, ad_network_type, geo_country, hour, conversion_action`

**C) Ad group (ad_group)**
Columns similar to Campaign + `ad_group.status`; same segment allowances.

**D) Ad / Final URLs (ad_group_ad)**
Columns: `ad_group_ad.ad.id, ad_group_ad.status, ad_group_ad.ad.final_urls, ad_group.id, ad_group.name, campaign.id, campaign.name, metrics.*`

**E) Search keywords (keyword_view)**
Columns include: `ad_group_criterion.criterion_id, ad_group_criterion.keyword.text, ad_group_criterion.keyword.match_type, metrics.*` (+ campaign/ad_group identifiers)

**F) Search terms (search_term_view)**
Columns: `search_term_view.search_term`, identifiers, `metrics.*`

**G) Paid & organic (paid_organic_search_term_view)**
Columns: `paid_organic_search_term_view.search_term, paid_organic_search_term_view.organics_count, paid_organic_search_term_view.query_volume, metrics.*`

**H) Landing page (landing_page_view)**
Columns: `landing_page_view.unexpanded_final_url, metrics.*`

**I) Expanded landing page (expanded_landing_page_view)**
Columns: `expanded_landing_page_view.expanded_final_url, metrics.*`

### 8.2 Opinionated Presets

**J) Device breakdown**

* Base: `campaign` (or `ad_group`)
* Segments: `segments.device`
* Columns: base IDs + `device` + `metrics.*`

**K) Geo performance**

* Resource: `geographic_view`
* Columns: `segments.country_criterion_id` (and/or region), `metrics.*` + campaign/ad_group where available
* Filters: optional country allowlist

**L) Hour-of-day**

* Base: `campaign` (or `ad_group`) + `segments.hour`
* Columns: base IDs + `hour` + `metrics.*`

**M) Audience performance**

* Base: `ad_group`/`campaign` with `segments.user_list` / `segments.interest_category` where valid
* Columns: base IDs + audience identifier + `metrics.*`
* Note: expose only combos validated by the compatibility table.

**N) RSA Asset performance**

* Resource: `ad_group_ad_asset_view`
* Columns: `asset.id, asset.name, asset.type, ad_group_ad.ad.id, metrics.clicks, metrics.impressions, metrics.ctr, metrics.conversions, metrics.cost_micros`

**O) PMax asset group performance**

* Resources: `asset_group`, `asset_group_asset` (select based on “by group” vs “by asset”)
* Columns: asset group id/name, asset id/type, `metrics.*`
* Filter: `campaign.advertising_channel_type = PERFORMANCE_MAX`

**P) Brand vs Non-Brand (keywords)**

* Resource: `keyword_view`
* Preset adds two filters:

  * **Brand**: `REGEXP_CONTAINS(ad_group_criterion.keyword.text, '(?i)yourbrand|your brand|misspellings')`
  * **Non-Brand**: negate the above
* Columns: keyword text/match type + `metrics.*`

**Q) Network split**

* Base: `campaign` + `segments.ad_network_type`

**R) Conversion action split**

* Base: `campaign` + `segments.conversion_action`

> Each template record carries the **default GAQL field list** and the **allowlist of segments** it supports.

---

# 9) Validation & Compatibility

* Maintain a **field dictionary** per resource with:

  * allowed resource fields
  * allowed metrics
  * allowed segments (and mutual exclusivity rules)
* For any request, build the candidate GAQL then run a **validator** step:

  * Field existence
  * Segment/resource compatibility
  * Disallow known invalid mixes (e.g., certain views don’t support specific segments).
* Return helpful hints in 400 errors.

---

# 10) Security

* **Secrets Manager + KMS** for Google refresh tokens (per customer).
* Lambda role scoped least-privilege; VPC optional (not required for Google APIs).
* API Gateway auth (JWT), usage plans, throttling.
* PII: none stored besides OAuth secret; no ad content persisted.
* Full request/response logging **without** ad creative text (sanitize or hash as needed).

---

# 11) Observability & Ops

* CloudWatch metrics:

  * `latency_ms` (p50/p95), `errors_4xx`, `errors_5xx`, `google_api_errors`, `cache_hit_rate`, `rows_returned`.
* Alarms on p95 spikes, 5xx rate, and Google quota errors.
* X-Ray trace segments: validate, gaql_build, google_search/searchstream, normalize.

---

# 12) Performance & Limits

* Default `page_size`: 100 (configurable up to 5,000; cap to keep Lambda memory safe).
* Hard response cap (e.g., 2 MB) to avoid payload bloat.
* Timeouts: Lambda 10s default, 30s max; retry on **transient** Google errors with jittered backoff.
* Consider small **in-memory LRU** or **DynamoDB TTL cache** for identical requests within 60s.

---

# 13) Testing

* **Contract tests** for each template → known GAQL snapshot.
* **Compatibility tests**: try illegal segment combos; assert 400 with hints.
* **Golden data tests**: stubbed Google responses (fixtures) to verify normalization.
* **Latency tests** on large accounts with `Search` vs `SearchStream`.

---

# 14) Rollout Plan

1. **Beta (internal)**: Basic 9 + Device/Geo/Hour.
2. **v1**: Add Audience, RSA Assets, PMax Groups, Network, Conversion action, Brand/Non-Brand.
3. **Hardening**: expand compatibility tables, add more metrics packs.

---

# 15) Success Metrics

* **p95 latency < 3.5s** for 100-row pages.
* **<1% 5xx** and **<3% GAQL 4xx** after first month.
* **Template coverage**: ≥80% of queries from app widgets use built-in templates with no custom GAQL edits.
* **User satisfaction** (internal score) ≥ 8/10 on “speed to insight.”

---

# 16) Appendix: GAQL Starters (for implementation)

> These are **starting SELECTs**; the service will add WHERE (date/filters), segments, ORDER BY, LIMIT.

**Account**

```sql
SELECT customer.id, customer.descriptive_name,
       metrics.impressions, metrics.clicks, metrics.ctr,
       metrics.average_cpc, metrics.cost_micros,
       metrics.conversions, metrics.cost_per_conversion
FROM customer
```

**Campaign**

```sql
SELECT campaign.id, campaign.name, campaign.status,
       metrics.impressions, metrics.clicks, metrics.ctr,
       metrics.cost_micros, metrics.conversions, metrics.cost_per_conversion
FROM campaign
```

**Ad group**

```sql
SELECT ad_group.id, ad_group.name, ad_group.status, campaign.id, campaign.name,
       metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros
FROM ad_group
```

**Ad / Final URLs**

```sql
SELECT ad_group_ad.ad.id, ad_group_ad.status, ad_group_ad.ad.final_urls,
       ad_group.id, ad_group.name, campaign.id, campaign.name,
       metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros
FROM ad_group_ad
```

**Search keywords**

```sql
SELECT ad_group_criterion.criterion_id,
       ad_group_criterion.keyword.text,
       ad_group_criterion.keyword.match_type,
       ad_group.id, ad_group.name, campaign.id, campaign.name,
       metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros,
       metrics.conversions, metrics.cost_per_conversion
FROM keyword_view
```

**Search terms**

```sql
SELECT search_term_view.search_term,
       ad_group.id, ad_group.name, campaign.id, campaign.name,
       metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros,
       metrics.conversions, metrics.cost_per_conversion
FROM search_term_view
```

**Paid & Organic**

```sql
SELECT paid_organic_search_term_view.search_term,
       paid_organic_search_term_view.organics_count,
       paid_organic_search_term_view.query_volume,
       metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros
FROM paid_organic_search_term_view
```

**Landing page**

```sql
SELECT landing_page_view.unexpanded_final_url,
       metrics.impressions, metrics.clicks, metrics.ctr,
       metrics.conversions, metrics.cost_micros
FROM landing_page_view
```

**Expanded landing page**

```sql
SELECT expanded_landing_page_view.expanded_final_url,
       metrics.impressions, metrics.clicks, metrics.ctr,
       metrics.conversions, metrics.cost_micros
FROM expanded_landing_page_view
```

**Device breakdown (campaign + device)**

```sql
SELECT campaign.id, campaign.name, segments.device,
       metrics.impressions, metrics.clicks, metrics.ctr,
       metrics.cost_micros, metrics.conversions, metrics.cost_per_conversion
FROM campaign
```

**Geo performance (geographic_view)**

```sql
SELECT segments.country_criterion_id,
       metrics.impressions, metrics.clicks, metrics.ctr,
       metrics.cost_micros, metrics.conversions, metrics.cost_per_conversion
FROM geographic_view
```

**Hour-of-day (campaign + hour)**

```sql
SELECT campaign.id, campaign.name, segments.hour,
       metrics.impressions, metrics.clicks, metrics.ctr,
       metrics.cost_micros, metrics.conversions, metrics.cost_per_conversion
FROM campaign
```

**Audience (campaign + user_list or interest_category)**

```sql
SELECT campaign.id, campaign.name,
       segments.user_list,  -- or segments.interest_category (where supported)
       metrics.impressions, metrics.clicks, metrics.ctr,
       metrics.cost_micros, metrics.conversions, metrics.cost_per_conversion
FROM campaign
```

**RSA Asset performance**

```sql
SELECT asset.id, asset.name, asset.type,
       ad_group_ad.ad.id,
       metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros
FROM ad_group_ad_asset_view
```

**PMax asset group performance**

```sql
SELECT campaign.id, campaign.name, asset_group.id, asset_group.name,
       metrics.impressions, metrics.clicks, metrics.ctr,
       metrics.cost_micros, metrics.conversions, metrics.cost_per_conversion
FROM asset_group
```

**Network split (campaign + ad_network_type)**

```sql
SELECT campaign.id, campaign.name, segments.ad_network_type,
       metrics.impressions, metrics.clicks, metrics.ctr,
       metrics.cost_micros, metrics.conversions, metrics.cost_per_conversion
FROM campaign
```

**Conversion action split (campaign + conversion_action)**

```sql
SELECT campaign.id, campaign.name, segments.conversion_action,
       metrics.impressions, metrics.clicks, metrics.ctr,
       metrics.cost_micros, metrics.conversions, metrics.cost_per_conversion
FROM campaign
```

**Brand vs Non-Brand (keyword_view)**

```sql
SELECT ad_group_criterion.keyword.text,
       ad_group_criterion.keyword.match_type,
       campaign.id, campaign.name,
       metrics.impressions, metrics.clicks, metrics.ctr,
       metrics.cost_micros, metrics.conversions, metrics.cost_per_conversion
FROM keyword_view
```

(Add brand regex filter in the WHERE clause at runtime.)

---

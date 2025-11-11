# Marketing Copilot Reporting Service - PRD

## 1. Product Overview

### What It Is
A serverless AWS Lambda API service that provides **predefined Google Ads reports** as JSON. The service exposes a catalog of high-value report templates mapped to Google Ads Query Language (GAQL) under the hood, with optional filters, segments, sorting, and pagination. It mirrors Google Ads UI's "predefined reports" and adds opinionated presets that performance marketers actually use.

### Problem It Solves
Marketers need fast, consistent, reviewable reporting primitives they can call from applications. GAQL is powerful but complex; this service hides GAQL complexity and compatibility rules behind a clean API and safe template schema.

### Who It's For
- **Performance Marketers / Account Operators**: Pull campaign/ad group/keyword performance, slice by device/geo/hour
- **Analysts / PMs**: Programmatically request JSON to power app widgets/dashboards without learning GAQL

### Why It's Valuable
Provides reliable, low-latency JSON reports for a **single Google Ads customer account** per request, with safe query composition and support for common marketing analysis patterns.

---

## 2. Goals & Non-Goals

### Goals
- ✅ Provide **reliable, low-latency** JSON reports for a **single Google Ads customer account** per request
- ✅ Ship the **9 basic UI templates** plus a curated set of **most-used presets** (devices, geo, hour-of-day)
- ✅ Enforce **safe query composition** (only valid fields/segments/metrics per resource)
- ✅ Support **date ranges, filters, segmentation, sorting, and pagination**
- ✅ Work entirely on **AWS** (Lambda, DynamoDB, Secrets Manager, CloudWatch)
- ✅ Integrate with **Meridian infrastructure** (Dispatcher service, shared VPC, monitoring)

### Non-Goals (MVP)
- ❌ Exports (CSV/TSV), scheduled emails, or long-term warehousing
- ❌ MCC rollups/cross-account aggregation
- ❌ Non-Google channels (Meta Ads, etc.)
- ❌ Advanced analytics (attribution/LTV/modeling)
- ❌ Response caching (deferred to post-MVP)
- ❌ Write operations (read-only reports)

---

## 3. Architecture & Integration

### Development Phases

**Phase 1 (MVP)**: Basic report pulling with hardcoded templates
- Hardcoded template definitions in Lambda code
- No DynamoDB persistence
- Fixed date range (LAST_7_DAYS) initially, then support all basic templates
- Basic validation and error handling

**Phase 2**: Dynamic query building and persistence
- GAQL query builder for dynamic query generation
- DynamoDB template catalog
- Advanced query controls (filters, segments, custom date ranges)
- Response caching

### System Components

**API Layer**
- **AWS API Gateway (REST)**: Entry point with authentication (Bearer token from platform auth) - **Part of shared Meridian infrastructure**
- **Main API Lambda**: Routes requests to Orchestrator
- **Orchestrator Lambda**: Routes to appropriate service Lambda based on action
- **AWS Lambda (`reports-service`)**: Stateless serverless function handling all report requests
- **Request Flow**: API Gateway → Main API → Orchestrator → Reports Service Lambda → Dispatcher → Google Ads API → Reports Service Lambda → Orchestrator → Main API → API Gateway → Client

**Data Storage**

**Phase 1:**
- **AWS Secrets Manager**: Stores per-account Google OAuth refresh tokens (encrypted with KMS)
- **Hardcoded Templates**: Template definitions embedded in Lambda code (no database)

**Phase 2:**
- **AWS Secrets Manager**: Stores per-account Google OAuth refresh tokens (encrypted with KMS)
- **AWS Systems Manager Parameter Store**: Config flags, template catalog version pin
- **Amazon DynamoDB**:
  - `meridian-template-catalog` table: `template_id` → JSON definition (versioned)
  - `meridian-report-cache` table (optional): Request hash → cached response (small TTL)

**External Integration**
- **Dispatcher Service** (ECS Fargate): Rate-limited gateway to Google Ads API
  - Accessible via `DISPATCHER_URL` environment variable
  - Handles OAuth token refresh and rate limiting
  - Fallback: Direct Google Ads API calls for testing/development
- **Google Ads API**: Primary data source via GAQL queries

**Monitoring & Observability**
- **Amazon CloudWatch**: Logs, metrics, alarms
- **Metrics**: `latency_ms` (p50/p95), `errors_4xx`, `errors_5xx`, `google_api_errors`, `rows_returned`

### Infrastructure Integration

This service follows the **Meridian split deployment pattern**:
- Uses `template-service.yaml` from infrastructure docs as the base template (source of truth)
- Deploys as independent Lambda function with stack name: `meridian-reports-service-{Environment}`
- Accesses shared infrastructure via CloudFormation exports from the infrastructure stack (deployed separately)
- All infrastructure values are imported using the pattern: `Meridian{Resource}-{Environment}`

**Infrastructure Exports** (imported via `!ImportValue` in template-service.yaml):
- VPC, subnets, security groups: `MeridianLambdaSG-{Environment}`, `MeridianPrivateSubnet1-{Environment}`, `MeridianPrivateSubnet2-{Environment}`
- PostgreSQL database (RDS): `MeridianPostgresHost-{Environment}`, `MeridianPostgresPort-{Environment}` (or hardcoded 5432 if not exported)
- Redis cache (ElastiCache): `MeridianRedisHost-{Environment}`, `MeridianRedisPort-{Environment}` (or hardcoded 6379 if not exported)
- DynamoDB tables (shared): `MeridianClickEventsTable-{Environment}`, `MeridianJobStatusTable-{Environment}`
- S3 buckets (content storage): `MeridianContentBucket-{Environment}`
- Dispatcher URL: `MeridianDispatcherUrl-{Environment}`

**Environment Variables** (automatically configured from template-service.yaml via CloudFormation imports):

See `template-service.yaml` in the infrastructure docs for the complete, authoritative list. All values are imported from the infrastructure stack using the export pattern above. Key variables include:

- `ENVIRONMENT` - dev/staging/prod (from parameter)
- `DISPATCHER_URL` - **Primary integration point** (Dispatcher service internal ALB URL, imported from infrastructure stack)
- `POSTGRES_HOST` - PostgreSQL database host (imported from infrastructure stack)
- `POSTGRES_PORT` - PostgreSQL database port (imported from infrastructure stack, or hardcoded as 5432)
- `POSTGRES_DB` - Database name (hardcoded as "meridian" in template)
- `POSTGRES_USER` - Database user (hardcoded as "meridian_admin" in template)
- `REDIS_HOST` - Redis cache host (imported from infrastructure stack)
- `REDIS_PORT` - Redis cache port (imported from infrastructure stack, or hardcoded as 6379)
- `DYNAMODB_CLICK_EVENTS` - DynamoDB table name for click events (imported from infrastructure stack)
- `DYNAMODB_JOB_STATUS` - DynamoDB table name for job status (imported from infrastructure stack)
- `CONTENT_BUCKET` - S3 bucket name for content storage (imported from infrastructure stack)

**Note**: While all environment variables are available from template-service.yaml, Phase 1 primarily uses `DISPATCHER_URL` and `ENVIRONMENT`. Other variables are available for future use. Database password must be retrieved from AWS Secrets Manager (secret name: `meridian/db/password`). If infrastructure exports are not yet available, standard ports (PostgreSQL: 5432, Redis: 6379) can be hardcoded in the template.

---

## 4. Functional Scope

### Phase 1: Basic Report Pulling

**Goal**: Get basic reports working with hardcoded templates and fixed queries.

#### 4.1.1 Initial Implementation (Week 1)
- **Single hardcoded query**: Campaign performance for LAST_7_DAYS
- Fixed GAQL query: `SELECT campaign.id, campaign.name, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions FROM campaign WHERE segments.date DURING LAST_7_DAYS`
- Test API endpoint and Dispatcher integration
- Basic error handling

#### 4.1.2 Basic 9 Templates (Phase 1)
Hardcode all 9 basic templates in Lambda code:

1. **Account** → `FROM customer`
2. **Campaign** / "Campaign details" → `FROM campaign`
3. **Ad group** / "Ad group details" → `FROM ad_group`
4. **Ad / Final URLs** → `FROM ad_group_ad`
5. **Search keywords** → `FROM keyword_view`
6. **Search terms** → `FROM search_term_view`
7. **Paid & organic** → `FROM paid_organic_search_term_view`
8. **Landing page** → `FROM landing_page_view`
9. **Expanded landing page** → `FROM expanded_landing_page_view`

**Phase 1 Query Controls:**
- **Date range**: Fixed to `LAST_7_DAYS` (hardcoded in query)
- **No filters**: Basic queries only
- **No segments**: Standard reports only
- **No sorting**: Default ordering
- **No pagination**: Return all results (or first page only)

### Phase 2: Dynamic Query Building

#### 4.2.1 Query Builder
- **Date range**: absolute (`YYYY-MM-DD`..`YYYY-MM-DD`) or relative (`LAST_7_DAYS`, `LAST_30_DAYS`, `THIS_MONTH`, etc.)
- **Filters**: simple predicates on fields/metrics (e.g., `campaign.status != REMOVED`, `metrics.cost_micros > 0`)
- **Segments**: limited to allowed `segments.*` for the selected resource/template
- **Sort**: one or more fields (`ORDER BY … ASC|DESC`)
- **Pagination**: page size + page token (backed by Google Ads `Search` API), default 100 rows, max 5,000

#### 4.2.2 Opinionated Presets (Phase 2)
10. **Device breakdown** → base resource + `segments.device`
11. **Geo performance** → `geographic_view` (country/region)
12. **Hour-of-day** → base resource + `segments.hour`

### 4.3 Responses

- **JSON** only
- Envelope: `{ request_id, template_id, columns, rows, page_info }`
- `columns`: ordered list of returned fields (resource/metric/segment)
- `rows`: array of objects with normalized field names (snake_case)
- `page_info`: `{ next_page_token, total_estimated_rows? }` (if available)

### 4.4 Validation

Reject if:
- Field/metric not available on resource
- Segment incompatible with resource or with other segments
- Too many columns (configurable cap, default 50)
- Invalid date range or filters

Return structured errors: `{ code, message, hint, offending_fields }`

---

## 5. API Design

**Auth to our API**: Bearer token (platform's auth - Cognito JWT) - **Handled by shared API Gateway**
**Auth to Google**: account-scoped OAuth access/refresh tokens stored in AWS Secrets Manager

**Note**: This service is invoked by the Orchestrator Lambda, not directly via API Gateway. The Orchestrator receives API Gateway requests and routes them to this service based on the `action` field.

### Service Actions

The service responds to actions from the Orchestrator:

#### 1. `list_templates`
**Purpose:** List available templates and their default columns/segments and allowed options.

**Orchestrator Action**: `"action": "list_templates"`

**Response:**
```json
{
  "templates": [
    {
      "id": "campaign_basic",
      "label": "Campaign Performance",
      "resource": "campaign",
      "default_columns": [
        "campaign.id",
        "campaign.name",
        "metrics.impressions",
        "metrics.clicks",
        "metrics.ctr",
        "metrics.cost_micros",
        "metrics.conversions",
        "metrics.cost_per_conversion"
      ],
      "default_date_range": "LAST_7_DAYS",
      "allowed_segments": [
        "date",
        "device",
        "ad_network_type",
        "geo_country",
        "hour",
        "conversion_action"
      ],
      "allowed_filters": [
        "campaign.status",
        "metrics.cost_micros",
        "..."
      ]
    }
  ]
}
```

#### 2. `get_report`
**Purpose:** Execute a template (hardcoded queries in Phase 1, dynamic in Phase 2).

**Orchestrator Action**: `"action": "get_report"`

**Phase 1 Request Data** (from Orchestrator event.data):
```json
{
  "customer_id": "1234567890",
  "template_id": "campaign_basic"
}
```

**Phase 2 Request Data** (from Orchestrator event.data, with optional overrides):
```json
{
  "customer_id": "1234567890",
  "template_id": "campaign_basic",
  "date_range": { "preset": "LAST_30_DAYS" },
  "filters": [
    {"field": "campaign.status", "op": "!=", "value": "REMOVED"},
    {"field": "metrics.cost_micros", "op": ">", "value": 0}
  ],
  "segments": ["device"],
  "columns": [
    "campaign.id",
    "campaign.name",
    "metrics.clicks",
    "metrics.impressions",
    "metrics.ctr",
    "metrics.cost_micros"
  ],
  "order_by": [{"field": "metrics.clicks", "desc": true}],
  "page_size": 100,
  "page_token": null,
  "mode": "paged"
}
```

**Response:** JSON envelope described in §4.3

#### 3. `validate_report` (Optional, MVP)
**Purpose:** Dry-run validation; returns resolved GAQL and any warnings.

**Orchestrator Action**: `"action": "validate_report"`

---

## 6. Lambda Handler Flow

### Phase 1: Simple Request Processing

1. **Receive event from Orchestrator** (event contains: `action`, `data`, `user`, `mode`)
2. **Route by action** (`list_templates` or `get_report`)
3. **For `get_report` action**:
   - **Load hardcoded template** (from embedded JavaScript object/constant in code)
   - **Select hardcoded GAQL query** based on `template_id` from `event.data`
   - **Execute via Dispatcher**:
     - **Fixed query**: `POST {DISPATCHER_URL}/dispatcher/google/reports/search` with hardcoded GAQL query
     - Dispatcher handles OAuth refresh and rate limiting
     - Returns Google Ads API response
   - **Normalize rows** to JSON (snake_case keys)
   - **Return** envelope in format: `{ success: true, result: { columns, rows, page_info } }`
4. **For `list_templates` action**:
   - Return list of hardcoded templates with metadata
5. **Basic error handling** (try/catch, structured error responses)
6. **Metrics** & logging

### Phase 2: Dynamic Request Processing

1. **Receive event from Orchestrator** (event contains: `action`, `data`, `user`, `mode`)
2. **Route by action** (`list_templates`, `get_report`, or `validate_report`)
3. **For `get_report` action**:
   - **Load template** (DynamoDB `template_catalog` table or embedded JSON in code, version-gated)
   - **Merge overrides → build field list**; expand segmentation chips to concrete `segments.*` fields
   - **Validate** (resource schema, compatibility matrix)
   - **Render GAQL** string dynamically (SELECT / FROM / WHERE / ORDER BY / LIMIT)
   - **Execute via Dispatcher**:
     - **Paged**: `POST {DISPATCHER_URL}/dispatcher/google/reports/search` with GAQL query
     - Dispatcher handles OAuth refresh and rate limiting
     - Returns Google Ads API response
   - **Normalize rows** to JSON (snake_case keys)
   - **Return** envelope
4. **Metrics** & logging with request hash and GAQL fingerprint

### Dispatcher Integration

**Dispatcher Endpoint** (assumed):
```
POST {DISPATCHER_URL}/dispatcher/google/reports/search
```

**Request:**
```json
{
  "customer_id": "1234567890",
  "query": "SELECT campaign.id, campaign.name, metrics.clicks FROM campaign WHERE ...",
  "page_size": 100,
  "page_token": null
}
```

**Response:**
```json
{
  "success": true,
  "results": [...],
  "next_page_token": "...",
  "total_estimated_rows": 5000
}
```

**Fallback for Testing:**
If `DISPATCHER_URL` is not available or for local testing, Lambda can call Google Ads API directly using OAuth tokens from Secrets Manager.

---

## 7. Data Models

### Phase 1: Hardcoded Templates

**Template Definition** (JavaScript object in Lambda code):
```javascript
const TEMPLATES = {
  campaign_basic: {
    id: "campaign_basic",
    label: "Campaign Performance",
    resource: "campaign",
    query: "SELECT campaign.id, campaign.name, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions FROM campaign WHERE segments.date DURING LAST_7_DAYS",
    columns: ["campaign_id", "campaign_name", "impressions", "clicks", "ctr", "cost_micros", "conversions"]
  },
  // ... other 8 templates
};
```

### Phase 2: DynamoDB Tables

**Note**: These tables are **service-specific** and will be created as part of the service deployment (in `template.yaml`), not in the shared infrastructure stack. They are separate from the shared `meridian-click-events-{Environment}` and `meridian-job-status-{Environment}` tables.

**meridian-template-catalog**
- PK: `template_id` (String)
- Attributes: 
  - `version` (Number)
  - `resource` (String) - GAQL resource name
  - `default_columns` (List) - Array of field paths
  - `allowed_segments` (List) - Array of segment names
  - `allowed_filters` (List) - Array of filterable fields
  - `gaql_overrides` (Map, optional) - Custom GAQL modifications
  - `notes` (String) - Template description

**meridian-report-cache** (optional)
- PK: `request_hash` (String) - SHA256 hash of normalized request
- Attributes:
  - `customer_id` (String)
  - `template_id` (String)
  - `resolved_gaql` (String)
  - `columns` (List)
  - `rows` (List) - Cached response data
  - `expires_at` (Number) - TTL timestamp

### API Request/Response Models

**POST /reports:run Request**
```json
{
  "customer_id": "1234567890",
  "template_id": "campaign_basic",
  "date_range": { "preset": "LAST_30_DAYS" },
  "filters": [
    {"field": "campaign.status", "op": "!=", "value": "REMOVED"},
    {"field": "metrics.cost_micros", "op": ">", "value": 0}
  ],
  "segments": ["device"],
  "columns": ["campaign.id", "campaign.name", "metrics.clicks"],
  "order_by": [{"field": "metrics.clicks", "desc": true}],
  "page_size": 100,
  "page_token": null,
  "mode": "paged"
}
```

**Response Envelope**
```json
{
  "request_id": "uuid-v4",
  "template_id": "campaign_basic",
  "columns": ["campaign_id", "campaign_name", "clicks", "impressions", "ctr"],
  "rows": [
    {
      "campaign_id": "123",
      "campaign_name": "Summer Sale",
      "clicks": 1500,
      "impressions": 50000,
      "ctr": 0.03
    }
  ],
  "page_info": {
    "next_page_token": "token_string",
    "total_estimated_rows": 5000
  }
}
```

**Error Response**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_SEGMENT",
    "message": "Segment 'device' is not compatible with resource 'keyword_view'",
    "hint": "Use segments.date, segments.ad_network_type, or segments.conversion_action instead",
    "offending_fields": ["segments.device"]
  }
}
```

---

## 8. Template Catalog v1 - Concrete Definitions

### 8.1 Basic 9 Templates

**A) Account (customer)**
- Resource: `customer`
- Default columns: `customer.id`, `customer.descriptive_name`, `metrics.impressions`, `metrics.clicks`, `metrics.ctr`, `metrics.average_cpc`, `metrics.cost_micros`, `metrics.conversions`, `metrics.cost_per_conversion`
- Default filters: none
- Allowed segments: `date`, `device`, `ad_network_type`, `geo_country`, `hour`, `conversion_action`

**B) Campaign (campaign)**
- Resource: `campaign`
- Default columns: `campaign.id`, `campaign.name`, `campaign.status`, `metrics.impressions`, `metrics.clicks`, `metrics.ctr`, `metrics.cost_micros`, `metrics.conversions`, `metrics.cost_per_conversion`
- Default filters: `campaign.status != REMOVED`
- Allowed segments: `date`, `device`, `ad_network_type`, `geo_country`, `hour`, `conversion_action`

**C) Ad group (ad_group)**
- Resource: `ad_group`
- Default columns: Similar to Campaign + `ad_group.status`
- Allowed segments: Same as Campaign

**D) Ad / Final URLs (ad_group_ad)**
- Resource: `ad_group_ad`
- Default columns: `ad_group_ad.ad.id`, `ad_group_ad.status`, `ad_group_ad.ad.final_urls`, `ad_group.id`, `ad_group.name`, `campaign.id`, `campaign.name`, `metrics.*`

**E) Search keywords (keyword_view)**
- Resource: `keyword_view`
- Default columns: `ad_group_criterion.criterion_id`, `ad_group_criterion.keyword.text`, `ad_group_criterion.keyword.match_type`, `ad_group.id`, `ad_group.name`, `campaign.id`, `campaign.name`, `metrics.*`

**F) Search terms (search_term_view)**
- Resource: `search_term_view`
- Default columns: `search_term_view.search_term`, identifiers, `metrics.*`

**G) Paid & organic (paid_organic_search_term_view)**
- Resource: `paid_organic_search_term_view`
- Default columns: `paid_organic_search_term_view.search_term`, `paid_organic_search_term_view.organics_count`, `paid_organic_search_term_view.query_volume`, `metrics.*`

**H) Landing page (landing_page_view)**
- Resource: `landing_page_view`
- Default columns: `landing_page_view.unexpanded_final_url`, `metrics.*`

**I) Expanded landing page (expanded_landing_page_view)**
- Resource: `expanded_landing_page_view`
- Default columns: `expanded_landing_page_view.expanded_final_url`, `metrics.*`

### 8.2 Opinionated Presets (MVP)

**J) Device breakdown**
- Base: `campaign` (or `ad_group`)
- Segments: `segments.device`
- Columns: base IDs + `device` + `metrics.*`

**K) Geo performance**
- Resource: `geographic_view`
- Columns: `segments.country_criterion_id` (and/or region), `metrics.*` + campaign/ad_group where available
- Filters: optional country allowlist

**L) Hour-of-day**
- Base: `campaign` (or `ad_group`) + `segments.hour`
- Columns: base IDs + `hour` + `metrics.*`

---

## 9. Lambda Implementation Details

### Service Contract (Meridian Pattern)

**Input Event Format** (from Orchestrator):
```javascript
{
  "action": "get_report",  // or "list_templates" or "validate_report"
  "data": {
    "customer_id": "1234567890",
    "template_id": "campaign_basic",
    "date_range": { "preset": "LAST_30_DAYS" },
    // ... other query parameters
  },
  "user": {
    "sub": "user-id",
    "email": "user@example.com"
  },
  "mode": "direct"  // Always direct for MVP (no AI enhancement)
}
```

**Note**: The Orchestrator receives authenticated requests from API Gateway (shared Meridian infrastructure) and routes them to this service based on the `action` field. Authentication is handled at the API Gateway level via Cognito JWT validation. The Orchestrator invokes this Lambda function directly via AWS Lambda `invoke` API, passing the event structure shown above.

**Output Format**:
```javascript
{
  "success": true,
  "result": {
    // Report envelope (columns, rows, page_info)
  }
}
```

### Lambda Configuration

**Configuration Source**: All Lambda configuration follows `template-service.yaml` from the infrastructure docs. See that file for the authoritative configuration.

**Runtime**: Node.js 20.x (configured in template-service.yaml Globals section)
**Memory**: 512 MB (configured in template-service.yaml Globals section)
**Timeout**: 30 seconds (configured in template-service.yaml Globals section)

**VPC Configuration** (from template-service.yaml): 
- Security Group: Imported via `!ImportValue MeridianLambdaSG-{Environment}` from infrastructure stack
- Subnets: Imported via `!ImportValue MeridianPrivateSubnet1-{Environment}` and `MeridianPrivateSubnet2-{Environment}` from infrastructure stack
- Required for: Accessing Dispatcher via private ALB, PostgreSQL RDS, Redis ElastiCache

**IAM Permissions** (configured in template-service.yaml Policies section):

See `template-service.yaml` for complete IAM policy configuration. Key permissions include:

- **VPC Access**: `AWSLambdaVPCAccessExecutionRole` (managed policy for VPC networking)
- **DynamoDB**: 
  - `GetItem`, `PutItem`, `UpdateItem`, `Query`, `Scan` on ClickEventsTable and JobStatusTable (imported from infrastructure)
  - Access to table indexes (`/index/*`)
- **S3**: 
  - `GetObject`, `PutObject`, `DeleteObject` on ContentBucket (imported from infrastructure)
- **Bedrock**: 
  - `InvokeModel` (for AI services, if needed in future)
- **Secrets Manager**: 
  - `GetSecretValue` on `arn:aws:secretsmanager:${AWS::Region}:${AWS::AccountId}:secret:meridian/*`
  - Used for: Google OAuth tokens, database password

**Note**: While all permissions are available from template-service.yaml, Phase 1 primarily uses Secrets Manager (OAuth tokens) and VPC access (Dispatcher). Other permissions are available for future use. The Lambda function name follows the pattern: `meridian-reports-service-{Environment}`.

### Dependencies

```json
{
  "dependencies": {
    "aws-sdk": "^2.1467.0",
    "axios": "^1.6.0"
  }
}
```

---

## 10. Security

- **Secrets Manager + KMS**: Google refresh tokens encrypted at rest
- **Lambda role**: IAM permissions from template-service.yaml (includes DynamoDB, S3, Bedrock, Secrets Manager, VPC)
- **API Gateway auth**: Bearer token (JWT) validation handled by shared API Gateway infrastructure (before Orchestrator invocation)
- **No PII storage**: Only OAuth secrets stored, no ad content persisted
- **Request/Response logging**: Sanitized (no ad creative text in logs)
- **VPC isolation**: Lambda runs in private subnets with security group restrictions

---

## 11. Performance Targets

- **p50 latency**: < 1.5s for common templates, 100 rows/page
- **p95 latency**: < 3.5s for common templates, 100 rows/page
- **Error rate**: < 1% 5xx errors, < 3% GAQL 4xx errors after first month
- **Cold starts**: Mitigated by provisioned concurrency (small amount)

---

## 12. Development Roadmap

### Phase 1: Basic Report Pulling (MVP)

**Goal**: Get basic reports working with hardcoded templates and test the API.

**Week 1: Foundation & Initial Report**
- [ ] Copy `template-service.yaml` from infrastructure docs as base template
- [ ] AWS Lambda function setup using `template-service.yaml` with ServiceName parameter set to `reports-service`
- [ ] Verify infrastructure stack exports are available (or hardcode ports if needed: PostgreSQL 5432, Redis 6379)
- [ ] Deploy Lambda function to dev environment using SAM CLI (`sam deploy --stack-name meridian-reports-service-dev --parameter-overrides Environment=dev ServiceName=reports-service`)
- [ ] Secrets Manager integration for Google OAuth tokens (secret naming: `meridian/google/oauth/{customer_id}`)
- [ ] Basic error handling and logging infrastructure
- [ ] **Single hardcoded query**: Campaign performance for LAST_7_DAYS
- [ ] Test Orchestrator → Reports Service → Dispatcher integration flow
- [ ] Basic error handling and structured error responses

**Week 2: All Basic 9 Templates**
- [ ] Hardcode all 9 basic templates in Lambda code
- [ ] Account template (FROM customer)
- [ ] Campaign template (FROM campaign)
- [ ] Ad Group template (FROM ad_group)
- [ ] Ad/Final URLs template (FROM ad_group_ad)
- [ ] Search Keywords template (FROM keyword_view)
- [ ] Search Terms template (FROM search_term_view)
- [ ] Paid & Organic template (FROM paid_organic_search_term_view)
- [ ] Landing Page template (FROM landing_page_view)
- [ ] Expanded Landing Page template (FROM expanded_landing_page_view)
- [ ] `list_templates` action handler (returns hardcoded template list)
- [ ] `get_report` action handler (selects hardcoded query by template_id)
- [ ] Response normalization and envelope creation
- [ ] Basic validation (template_id exists, customer_id valid)

**Phase 1 Deliverables:**
- ✅ Working Lambda function deployed as `meridian-reports-service-dev`
- ✅ Orchestrator integration functional (service invoked via Orchestrator Lambda)
- ✅ All 9 basic templates return data
- ✅ Basic error handling with structured error responses
- ✅ Tested with Dispatcher service (via `DISPATCHER_URL` environment variable)
- ✅ CloudWatch logs visible and metrics configured

### Phase 2: Dynamic Query Building

**Goal**: Add query builder, DynamoDB persistence, and advanced features.

**Foundation**
- [ ] Add DynamoDB table definitions to service `template.yaml` for `meridian-template-catalog` (service-specific, not in shared infrastructure)
- [ ] DynamoDB tables creation (`meridian-template-catalog`, optionally `meridian-report-cache`)
- [ ] Template loading from DynamoDB
- [ ] GAQL query builder (dynamic query generation from template + overrides)

**Advanced Query Controls**
- [ ] Date range support (absolute and relative)
- [ ] Filter support
- [ ] Segment support
- [ ] Sort support
- [ ] Pagination support (page_size, page_token)

**Validation**
- [ ] Field/metric availability checking
- [ ] Segment/resource compatibility validation
- [ ] Date range validation
- [ ] Filter validation

**Opinionated Presets**
- [ ] Device breakdown (campaign + segments.device)
- [ ] Geo performance (geographic_view)
- [ ] Hour-of-day (campaign + segments.hour)

**Post-Phase 2 Enhancements**
- [ ] Additional templates (Audience, RSA Assets, PMax, Brand/Non-Brand, Network, Conversion action)
- [ ] POST /reports:validate endpoint (dry-run)
- [ ] Response caching (DynamoDB TTL cache)
- [ ] Stream mode support (SearchStream)
- [ ] Template versioning and rollback

---

## 13. Success Metrics

- **Latency**: p95 < 3.5s for 100-row pages
- **Reliability**: <1% 5xx errors, <3% GAQL 4xx errors after first month
- **Template coverage**: ≥80% of queries use built-in templates (post-MVP)
- **User satisfaction**: ≥8/10 on "speed to insight" (internal score, post-MVP)

---

## 14. Appendix: GAQL Starters

See PRD-starter.md §16 for complete GAQL query examples for each template.

---

## 15. Integration Notes

### Dispatcher Service Integration

The Dispatcher service (ECS Fargate) handles:
- OAuth token refresh and management
- Rate limiting (Google Ads API quotas)
- Request retry logic
- Circuit breaker pattern for API failures

**For MVP**: 
- If Dispatcher is not yet available, Lambda can call Google Ads API directly using OAuth tokens from Secrets Manager
- This allows independent development and testing
- Dispatcher integration can be added once the service is deployed

### Testing Strategy

**Local Testing**:
- Use SAM CLI `sam local invoke` with test events
- Mock Dispatcher responses or use direct Google Ads API calls
- Test template loading, GAQL building, and response normalization

**Integration Testing**:
- Deploy Lambda to dev environment
- Test with real Dispatcher service (if available)
- Verify end-to-end flow: API Gateway → Lambda → Dispatcher → Google Ads API

---

**Questions?** Reach out to the platform team (Jason) for infrastructure questions or service team for Lambda implementation details.


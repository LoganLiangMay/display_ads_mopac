# System Patterns

## System Architecture
**Meridian Split Deployment Pattern**:
- **Base Infrastructure** (deployed separately): VPC, databases, queues, S3, API Gateway, ECS cluster
- **Service Lambda** (this service): Independent deployment using template-service.yaml
- **Access Pattern**: Service imports shared infrastructure via CloudFormation exports

**Request Flow**:
```
API Gateway (Cognito Auth) 
  → Main API Lambda 
  → Orchestrator Lambda 
  → Reports Service Lambda (this service)
  → Dispatcher Service (ECS Fargate)
  → Google Ads API
  → Reports Service Lambda
  → Orchestrator Lambda
  → Main API Lambda
  → API Gateway
  → Client
```

## Key Technical Decisions
- ✅ **Architecture**: Serverless Lambda function (stateless)
- ✅ **Deployment**: AWS SAM CLI using template-service.yaml pattern
- ✅ **Infrastructure Access**: CloudFormation exports (`Meridian{Resource}-{Environment}`)
- ✅ **VPC Configuration**: Lambda in private subnets, accesses Dispatcher via internal ALB
- ✅ **Data Storage**: 
  - Phase 1: Hardcoded templates in Lambda code
  - Phase 2: DynamoDB tables (service-specific, not shared infrastructure)
- ✅ **Authentication**: Handled by API Gateway (Cognito JWT) before Orchestrator
- ✅ **OAuth Management**: Dispatcher service handles Google OAuth token refresh

## Design Patterns in Use
- **Service Contract Pattern**: Standard event format from Orchestrator
  ```javascript
  { action: "get_report", data: {...}, user: {...}, mode: "direct" }
  ```
- **Template Pattern**: Hardcoded templates in Phase 1, DynamoDB catalog in Phase 2
  - Implemented: `templates.js` module with template lookup functions
  - Current: Single template (campaign_performance) with GAQL query
- **Import Pattern**: All infrastructure values imported via `!ImportValue` in CloudFormation
- **Error Response Pattern**: Structured errors following Google Ads API patterns
  ```javascript
  {
    success: false,
    error: {
      code: "QUERY_ERROR" | "AUTHENTICATION_ERROR" | "RESOURCE_NOT_FOUND" | "RATE_LIMIT_ERROR" | "TIMEOUT_ERROR" | "NETWORK_ERROR",
      message: "Human-readable error message",
      hint: "Actionable guidance for resolving the error",
      offending_fields: ["field1", "field2"]
    }
  }
  ```
  - Implemented: `errorHandler.js` module with specialized error handlers
- **Response Envelope Pattern**: `{ success: true, result: { columns, rows, page_info } }`
  - Implemented: `responseNormalizer.js` converts Google Ads API responses
- **HTTP Client Pattern**: Use `axios` with timeout (25s), circuit breaker for failures
  - Implemented: `dispatcherClient.js` with circuit breaker pattern
- **Dispatcher API Pattern**: Verified endpoint and format
  - Endpoint: `/api/v2/dispatcher/{publisher}/search` (e.g., `/api/v2/dispatcher/google/search`)
  - Request: camelCase format (`customerId`, `pageSize`, `pageToken`)
  - Response: `{ results: [{ campaign: {...}, metrics: {...}, segments: {...} }], nextPageToken, totalResults }`
  - OAuth: Handled internally by Dispatcher (no token in request headers)
  - Implemented: Updated `dispatcherClient.js` and `responseNormalizer.js` to match actual API
- **GAQL Query Pattern**: Critical requirements for historical data retrieval
  - **Rule 1**: When using `segments.date` in WHERE clause, MUST also include `segments.date` in SELECT clause
  - **Rule 2**: When `segments.date` is in SELECT clause, WHERE clause MUST use finite date ranges (BETWEEN 'date1' AND 'date2'), NOT relative ranges (DURING LAST_7_DAYS)
  - **Why**: Without `segments.date` in SELECT, API may aggregate incorrectly or return zero metrics for historical queries. Relative date ranges are invalid when segments.date is selected.
  - **Impact**: Enables retrieval of historical metrics for REMOVED campaigns when querying dates when they were active
  - **Implementation**: 
    - All queries with date filters must include `segments.date` in SELECT
    - All date filters must use finite ranges (BETWEEN) when segments.date is in SELECT
    - Base queries should not have hardcoded WHERE clauses - rebuild dynamically with proper date filters
  - **Applied**: 
    - ✅ Updated `templates.js` campaign performance query
    - ✅ Updated all 8 template queries in Jupyter notebook (removed Paid & Organic)
    - ✅ Removed hardcoded WHERE clauses, queries rebuilt dynamically
    - ✅ Tested and verified - all 8 templates returning data successfully with non-zero metrics
- **Logging Pattern**: Structured JSON logs with request context (customer_id, template_id, request_id)
  - Implemented: Structured JSON logging throughout with request duration tracking
- **AWS SDK Pattern**: Use AWS SDK v2 (`aws-sdk: ^2.1467.0`) per Meridian architecture standards
  - Implemented: All AWS service calls use SDK v2
- **Secret Caching Pattern**: Cache secrets in Lambda execution context to reduce API calls
  - Implemented: `secretsManager.js` caches OAuth tokens within execution context
- **Testing Pattern**: Jupyter notebook for interactive API testing and query validation
  - All function definitions consolidated at top to prevent execution order issues
  - Reusable test functions for consistent testing across all templates
  - Date range configuration separated from query definitions for flexibility
  - Template queries defined as base SELECT/FROM clauses, rebuilt with date filters dynamically
  - Implemented: `test-ui/dispatcher-test.ipynb` with comprehensive testing capabilities
  - Automated test suite: `scripts/test-dispatcher-templates.js` validates all 8 templates with multiple date ranges
  - All 8 templates tested and passing: Account, Campaign, Ad Group, Ad/Final URLs, Search Keywords, Search Terms, Landing Page, Expanded Landing Page
  - Date range test suite: `scripts/test-date-ranges.js` validates queryBuilder functionality
  - Production code path validated: Tests use actual `queryBuilder.injectDateFilter()` module
- **Date Range Pattern**: Dynamic date filter injection using queryBuilder module
  - Base templates have no WHERE clauses - date filters injected dynamically
  - `queryBuilder.injectDateFilter()` builds date filters based on input
  - Preset ranges (LAST_7_DAYS, LAST_30_DAYS, LAST_90_DAYS) automatically converted to finite ranges
  - Custom ranges (start_date/end_date) used directly as finite ranges
  - When `segments.date` is in SELECT, MUST use finite ranges (BETWEEN), not relative ranges (DURING)
  - Implemented: `src/reports-service/queryBuilder.js` with `injectDateFilter()` function
  - Applied: All templates updated to work with dynamic date filters
  - Tested: All 32 template tests passing (8 templates × 4 date ranges)

## Component Relationships
- **Reports Service Lambda** ← Invoked by → **Orchestrator Lambda**
- **Reports Service Lambda** → Calls → **Dispatcher Service** (via DISPATCHER_URL)
- **Dispatcher Service** → Calls → **Google Ads API**
- **Reports Service Lambda** → Reads → **AWS Secrets Manager** (OAuth tokens)
- **Reports Service Lambda** → Writes → **CloudWatch Logs** (logging)
- **Reports Service Lambda** → (Phase 2) → **DynamoDB** (template catalog, cache)

## Data Flow
**Phase 1 (Hardcoded Templates)**:
1. Orchestrator sends event with `action: "get_report"` and `data: { customer_id, template_id }`
2. Lambda selects hardcoded GAQL query based on `template_id`
3. Lambda calls Dispatcher service at `/api/v2/dispatcher/google/search` with camelCase payload
4. Dispatcher handles OAuth refresh and rate limiting internally
5. Dispatcher executes query against Google Ads API
6. Lambda receives nested response: `{ results: [{ campaign: {...}, metrics: {...} }], nextPageToken, totalResults }`
7. Lambda normalizes response to JSON (snake_case keys, flattened structure)
8. Lambda returns envelope: `{ success: true, result: { columns, rows, page_info } }`

**Phase 2 (Dynamic Queries)**:
1. Orchestrator sends event with `action: "get_report"` and query parameters
2. Lambda loads template from DynamoDB `meridian-template-catalog`
3. Lambda builds GAQL query dynamically from template + overrides
4. Lambda validates query (fields, segments, filters)
5. Lambda calls Dispatcher service with dynamic GAQL query
6. Lambda normalizes and optionally caches response
7. Lambda returns envelope

## Integration Points
- **Orchestrator Lambda**: Routes requests to this service based on `action` field
- **Dispatcher Service**: Rate-limited gateway to Google Ads API (ECS Fargate, ALB)
  - Endpoint: `http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com/api/v2/dispatcher/google/search`
  - Handles OAuth token refresh internally
  - Returns nested response structure with `campaign` and `metrics` objects
- **Google Ads API**: Primary data source via GAQL queries (accessed through Dispatcher)
- **AWS Secrets Manager**: Stores OAuth tokens per customer account (format: `meridian/google/oauth/{customer_id}`)
- **Shared Infrastructure**: VPC, PostgreSQL, Redis, DynamoDB (click events, job status), S3 (via exports)

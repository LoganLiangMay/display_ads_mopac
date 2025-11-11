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
- **Logging Pattern**: Structured JSON logs with request context (customer_id, template_id, request_id)
  - Implemented: Structured JSON logging throughout with request duration tracking
- **AWS SDK Pattern**: Use AWS SDK v2 (`aws-sdk: ^2.1467.0`) per Meridian architecture standards
  - Implemented: All AWS service calls use SDK v2
- **Secret Caching Pattern**: Cache secrets in Lambda execution context to reduce API calls
  - Implemented: `secretsManager.js` caches OAuth tokens within execution context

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
3. Lambda calls Dispatcher service with GAQL query
4. Dispatcher handles OAuth refresh and rate limiting
5. Dispatcher executes query against Google Ads API
6. Lambda normalizes response to JSON (snake_case keys)
7. Lambda returns envelope: `{ success: true, result: { columns, rows, page_info } }`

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
- **Dispatcher Service**: Rate-limited gateway to Google Ads API (ECS Fargate, internal ALB)
- **Google Ads API**: Primary data source via GAQL queries
- **AWS Secrets Manager**: Stores OAuth tokens per customer account
- **Shared Infrastructure**: VPC, PostgreSQL, Redis, DynamoDB (click events, job status), S3 (via exports)

# Product Context

## Why This Project Exists
Marketers need fast, consistent, reviewable reporting primitives they can call from applications. GAQL is powerful but complex; this service hides GAQL complexity and compatibility rules behind a clean API and safe template schema.

## Problems It Solves
- **GAQL Complexity**: Google Ads Query Language is powerful but complex with many compatibility rules
- **Inconsistent Reporting**: Different applications implement GAQL queries differently, leading to inconsistencies
- **Time to Insight**: Marketers spend too much time learning GAQL instead of analyzing data
- **Query Safety**: No validation layer to prevent invalid queries before execution
- **Template Management**: No centralized catalog of proven, high-value report templates

## How It Should Work
- **API Layer**: Service is invoked by Orchestrator Lambda (not directly via API Gateway)
- **Template Catalog**: Provides predefined report templates mapped to GAQL queries
- **Dispatcher Integration**: Uses Dispatcher service (ECS Fargate) for rate-limited Google Ads API access
- **Response Format**: Returns normalized JSON with snake_case keys, columns, rows, and page_info
- **Validation**: Enforces safe query composition (only valid fields/segments/metrics per resource)

## User Experience Goals
- **Fast Response**: p50 < 1.5s, p95 < 3.5s for common templates
- **Simple API**: Clean action-based interface (`list_templates`, `get_report`)
- **Reliable**: <1% 5xx errors, <3% GAQL 4xx errors
- **Consistent**: Normalized JSON responses with predictable structure
- **Safe**: Validation prevents invalid queries before execution

## Target Users
- **Performance Marketers / Account Operators**: Pull campaign/ad group/keyword performance, slice by device/geo/hour
- **Analysts / PMs**: Programmatically request JSON to power app widgets/dashboards without learning GAQL
- **Applications**: Other services consuming marketing data via the Orchestrator

## Integration Points
- **Orchestrator Lambda**: Receives authenticated requests from API Gateway and routes to this service
- **Dispatcher Service**: ECS Fargate service handling OAuth token refresh and rate limiting
- **Google Ads API**: Primary data source via GAQL queries
- **AWS Secrets Manager**: Stores per-account Google OAuth refresh tokens
- **Shared Meridian Infrastructure**: VPC, PostgreSQL, Redis, DynamoDB, S3 (via CloudFormation exports)

# Active Context

## Current Work Focus
- **Core Implementation Complete**: Tasks 1, 2, 3, and 5 are complete
- **Lambda Function**: Fully functional with error handling, Secrets Manager integration, and Dispatcher client
- **Single Query Implementation**: Hardcoded GAQL query for campaign performance implemented and integrated
- **Ready for Deployment**: Code is ready for AWS deployment and integration testing

## Recent Changes
- ✅ **Task 1 Complete**: Lambda function setup and configuration
  - Template.yaml configured with VPC, IAM, environment variables
  - Local testing setup with Docker
  - Deployment scripts and documentation created

- ✅ **Task 2 Complete**: AWS Secrets Manager integration
  - Created `secretsManager.js` module with OAuth token retrieval
  - Secret caching in Lambda execution context
  - Comprehensive error handling for AWS Secrets Manager errors
  - Integrated into `get_report` action handler

- ✅ **Task 3 Complete**: Error handling and logging infrastructure
  - Created `errorHandler.js` module with structured error responses
  - 8 error types following Google Ads API patterns
  - Structured JSON logging with CloudWatch format
  - Request duration tracking and context logging

- ✅ **Task 5 Complete**: Single hardcoded GAQL query implementation
  - Created `templates.js` module with campaign performance query
  - Created `dispatcherClient.js` with HTTP client and circuit breaker
  - Created `responseNormalizer.js` for Google Ads API response conversion
  - Full integration flow: template → OAuth → Dispatcher → normalize → response

## Next Steps
1. **Deploy to AWS**: Deploy Lambda function to dev environment for integration testing
2. **Create OAuth Secrets**: Set up test OAuth tokens in AWS Secrets Manager (Task 2.1)
3. **Test Dispatcher Integration**: Test end-to-end flow with deployed Dispatcher service (Task 6)
4. **Implement 9 Templates**: Add remaining 8 templates to complete Phase 1 (Task 7)
5. **List Templates Handler**: Implement `list_templates` action handler (Task 8)

## Active Decisions and Considerations
- ✅ **Infrastructure Pattern**: Following Meridian split deployment pattern
  - Service deploys independently using template-service.yaml
  - Accesses shared infrastructure via CloudFormation exports
  - Stack name: `meridian-reports-service-{Environment}`

- ✅ **Template Source**: template-service.yaml from infrastructure docs is authoritative
  - All configuration follows this template
  - Environment variables imported via !ImportValue pattern
  - Ports can be hardcoded (5432, 6379) if exports unavailable

- ✅ **Service Contract**: Follows Meridian service contract pattern
  - Receives events from Orchestrator: `{ action, data, user, mode }`
  - Returns: `{ success: true, result: {...} }` or `{ success: false, error: "..." }`
  - Actions: `list_templates`, `get_report`, `validate_report` (optional)

- ✅ **AWS SDK Version**: Using AWS SDK v2 (`aws-sdk: ^2.1467.0`) per infra-docs
  - This is a deliberate architectural decision for Meridian services
  - TEAM_README.md and LAMBDA_CODE_GUIDE.md specify v2 as standard
  - v3 only used for specific services like Bedrock (`@aws-sdk/client-bedrock-runtime`)

- ✅ **Error Handling Patterns**: Structured error responses following Google Ads API patterns
  - Error types: QUERY_ERROR, AUTHENTICATION_ERROR, RESOURCE_NOT_FOUND, RATE_LIMIT_ERROR, TIMEOUT_ERROR, NETWORK_ERROR
  - Error format: `{ success: false, error: { code, message, hint, offending_fields } }`
  - Structured logging with request context (customer_id, template_id, request_id)

- ✅ **Dispatcher Integration**: HTTP client best practices
  - Use `axios` with 25s timeout (for 30s Lambda timeout)
  - Retry logic with exponential backoff for transient errors
  - Circuit breaker pattern for repeated failures
  - Map HTTP status codes to error types (400→QUERY_ERROR, 401→AUTHENTICATION_ERROR, 429→RATE_LIMIT_ERROR)

- ⏳ **Phase 2 Planning**: DynamoDB tables will be service-specific
  - `meridian-template-catalog`: Created in service template.yaml
  - `meridian-report-cache`: Created in service template.yaml (optional)
  - Not part of shared infrastructure stack

## Current Questions
- ✅ Resolved: Infrastructure export pattern and template alignment
- ✅ Resolved: Service-specific vs shared infrastructure resources
- ✅ Resolved: AWS SDK version (v2 confirmed correct per infra-docs)
- ✅ Resolved: Task dependency ordering (Task 5 now depends on Task 3)
- ⏳ Pending: Infrastructure stack deployment status and export availability
- ⏳ Pending: Dispatcher service deployment and URL availability

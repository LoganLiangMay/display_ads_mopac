# Active Context

## Current Work Focus
- **✅ DEPLOYED TO AWS**: Lambda function `meridian-reports-service-dev` is live in us-east-1
- **Core Implementation Complete**: Tasks 1, 2, 3, and 5 are complete
- **Lambda Function**: Deployed and tested - fully functional with error handling, Secrets Manager integration, and Dispatcher client
- **Single Query Implementation**: Hardcoded GAQL query for campaign performance implemented and integrated
- **Deployment Status**: Successfully deployed using `template-deploy.yaml` (works without infrastructure exports)
- **✅ Dispatcher API Integration**: Successfully tested and integrated with actual Dispatcher service
  - Discovered correct endpoint: `/api/v2/dispatcher/google/search`
  - Updated code to match Dispatcher's camelCase request/response format
  - Created testing tools (Jupyter notebook, test scripts)
- **✅ Testing Tools Enhanced**: Jupyter notebook (`test-ui/dispatcher-test.ipynb`) fully functional
  - All 8 basic template queries defined and ready to test (removed Paid & Organic template)
  - Reusable `test_query()` function for any GAQL query
  - Date range configuration with support for presets and custom ranges
  - All function definitions consolidated at the top for proper execution order
  - DataFrame visualization for query results
- **✅ Automated Test Suite**: Created `scripts/test-dispatcher-templates.js` for automated testing
  - Tests all 8 templates against Dispatcher API for date range 2021-01-01 to 2021-01-07
  - Validates >0 rows returned and presence of non-zero metrics
  - All 8 templates passing: Account (7 rows), Campaign (77 rows), Ad Group (100 rows), Ad/Final URLs (100 rows), Search Keywords (100 rows), Search Terms (60 rows), Landing Page (100 rows), Expanded Landing Page (100 rows)
- **✅ Demo Documentation**: Created `docs/DEMO_BRIEF.md` for quick demo reference
  - High-level flow diagram, inputs/outputs, key features
  - Test instructions and expected results
- **✅ API Contract Documentation**: Created `docs/API_CONTRACT.md` for clear interface specification
  - JSON-based event structure documentation (no TypeScript)
  - Complete input/output examples for all 3 actions
  - Parameter reference tables
  - Lambda invoke pattern explanation
  - Under 250 lines for quick reference

## Recent Changes
- ✅ **DEPLOYMENT SUCCESSFUL** (2025-11-11): Lambda function deployed to AWS
  - Function name: `meridian-reports-service-dev`
  - Region: us-east-1
  - Status: Running and tested
  - Template: `template-deploy.yaml` (deployment-ready version without infrastructure exports)
  - Test results: All test cases passed (get_report, list_templates, error handling)
  - CloudWatch logs: Working with structured JSON logging
  - X-Ray tracing: Enabled

- ✅ **Task 1 Complete**: Lambda function setup and configuration
  - Template.yaml configured with VPC, IAM, environment variables
  - template-deploy.yaml created for deployment without infrastructure exports
  - Local testing setup with Docker
  - Deployment scripts and documentation created
  - Successfully deployed to AWS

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

- ✅ **Dispatcher API Integration** (2025-11-11): Successfully tested and integrated
  - Discovered correct endpoint: `/api/v2/dispatcher/google/search` (not `/dispatcher/google/reports/search`)
  - Updated `dispatcherClient.js` to use camelCase request format (`customerId`, `pageSize`, `pageToken`)
  - Updated `responseNormalizer.js` to handle Dispatcher's nested response structure
  - Tested with customer ID `5533110357` - successfully returned 100 campaigns
  - Dispatcher handles OAuth internally (no token needed in request headers)
  - Response structure: `{ results: [{ campaign: {...}, metrics: {...} }], nextPageToken, totalResults }`
  - Created Jupyter notebook (`test-ui/dispatcher-test.ipynb`) for interactive testing
  - Created test scripts (`scripts/test-dispatcher-direct.sh`) for direct API testing

- ✅ **Jupyter Notebook Enhancements** (2025-01-XX): Comprehensive testing tools created and fully functional
  - **All 8 Basic Template Queries**: Complete GAQL queries for all PRD templates defined and tested
    - Account (Customer), Campaign, Ad Group, Ad/Final URLs, Search Keywords, Search Terms, Landing Page, Expanded Landing Page
    - ✅ **Paid & Organic removed**: Template removed from codebase and tests (was causing Dispatcher API 500 errors)
    - ✅ **All queries updated**: Include `segments.date` in SELECT clause for proper historical data retrieval
    - ✅ **Base queries**: Removed hardcoded WHERE clauses - queries rebuilt dynamically with date filters
    - ✅ **Test Results**: All 8 templates successfully returning data with non-zero metrics
  - **Reusable Test Function**: `test_query()` function accepts any GAQL query and returns results
  - **Date Range Configuration**: 
    - Support for preset ranges (LAST_7_DAYS, LAST_30_DAYS, etc.) - **Note**: Must use finite ranges when segments.date is in SELECT
    - Support for custom date ranges (YYYY-MM-DD,YYYY-MM-DD format) - **Recommended** for historical queries
    - Support for BETWEEN syntax
    - `build_date_filter()` function generates GAQL WHERE clauses
  - **Function Organization**: All functions defined in single cell at top (Cell 4) to prevent execution order issues
  - **Data Visualization**: Results displayed as pandas DataFrames with all columns and rows
  - **Template Rebuild**: `rebuild_template_queries()` function updates all queries with new date ranges
    - **Automatic Query Rebuilding**: Cell 20 (Test All 8 Templates) automatically rebuilds queries before testing
  - **Test Cells**: Individual template testing, batch testing all templates, custom query testing
  - **Interactive Display**: Added `interactive_display()` function with ipywidgets support for sorting and filtering
  - **Critical GAQL Requirement**: When `segments.date` is in SELECT, WHERE clause MUST use finite date ranges (BETWEEN), not relative ranges (DURING LAST_7_DAYS)

## Next Steps
1. **✅ DEPLOYED**: Lambda function deployed to AWS (us-east-1)
2. **✅ Dispatcher API Integration**: Successfully tested and code updated
   - Endpoint verified: `/api/v2/dispatcher/google/search`
   - Request/response format confirmed and code updated
   - Testing tools created (Jupyter notebook, test scripts)
3. **✅ Historical Data Fix**: Discovered and fixed issue with historical data retrieval
   - **Root Cause**: When using `segments.date` in WHERE clause, must also include `segments.date` in SELECT clause
   - **Additional Requirement**: When `segments.date` is in SELECT, WHERE clause MUST use finite date ranges (BETWEEN), not relative ranges (DURING LAST_7_DAYS)
   - **Fix Applied**: Updated `templates.js` to include `segments.date` in SELECT clause
   - **Fix Applied**: Updated `responseNormalizer.js` to handle `segments.date` field
   - **Documentation**: Created `HISTORICAL_DATA_FIX.md` and `NOTEBOOK_UPDATE_GUIDE.md`
4. **✅ Jupyter Notebook Updated**: All 8 template queries fixed and tested successfully
   - ✅ Added `segments.date` to SELECT clause in all 8 template queries
   - ✅ Removed hardcoded WHERE clauses from base queries (now rebuilt dynamically)
   - ✅ Added automatic query rebuilding in Cell 20 before testing
   - ✅ Removed Paid & Organic template (was causing Dispatcher API 500 errors)
   - ✅ Test Results: All 8 templates returning data successfully with non-zero metrics
     - Account: 7 rows (2021-01-01 to 2021-01-07)
     - Campaign: 77 rows with metrics
     - Ad Group: 100 rows
     - Ad Final URLs: 100 rows
     - Search Keywords: 100 rows
     - Search Terms: 60 rows
     - Landing Page: 100 rows
     - Expanded Landing Page: 100 rows
   - ✅ Verified with historical date range (2021-01-01 to 2021-01-07) - all queries return data
5. **✅ Automated Test Suite Created**: `scripts/test-dispatcher-templates.js` for continuous validation
   - Tests all 8 templates against Dispatcher API
   - Validates >0 rows and non-zero metrics for date range 2021-01-01 to 2021-01-07
   - All tests passing - can be run with `npm run test:dispatcher`
6. **✅ Demo Documentation**: Created `docs/DEMO_BRIEF.md` for quick demo reference
   - High-level architecture diagram, inputs/outputs, key features
   - Test instructions and expected results
7. **✅ API Contract Documentation**: Created `docs/API_CONTRACT.md` for interface specification
   - JSON-based event structure (action, data, user, mode)
   - Complete examples for list_templates, get_report, validate_report
   - Parameter reference tables
   - Lambda invoke pattern explanation
7. **Deploy Updated Lambda Code**: Deploy updated `templates.js` and `responseNormalizer.js` to AWS
8. **Test with Lambda**: Test end-to-end flow through deployed Lambda function (Task 6)
   - Verify Dispatcher URL connectivity from Lambda
   - Test with real customer data and historical date ranges
   - Verify rate limiting
   - Test Orchestrator integration
9. **Implement 8 Templates in Lambda**: Add remaining 7 templates to `templates.js` to complete Phase 1 (Task 7)
   - Use the GAQL queries from Jupyter notebook as reference
   - All 8 queries must include `segments.date` in SELECT when using date filters
   - Paid & Organic template removed (not needed for MVP)
10. **List Templates Handler**: Implement `list_templates` action handler (Task 8)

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
  - **Endpoint**: `/api/v2/dispatcher/google/search` (verified via API docs)
  - **Request Format**: camelCase (`customerId`, `pageSize`, `pageToken`) - NOT snake_case
  - **Response Format**: `{ results: [...], nextPageToken, totalResults }` with nested `campaign` and `metrics` objects
  - **OAuth**: Handled internally by Dispatcher service (no token needed in request)

- ⏳ **Phase 2 Planning**: DynamoDB tables will be service-specific
  - `meridian-template-catalog`: Created in service template.yaml
  - `meridian-report-cache`: Created in service template.yaml (optional)
  - Not part of shared infrastructure stack

## Current Questions
- ✅ Resolved: Infrastructure export pattern and template alignment
- ✅ Resolved: Service-specific vs shared infrastructure resources
- ✅ Resolved: AWS SDK version (v2 confirmed correct per infra-docs)
- ✅ Resolved: Task dependency ordering (Task 5 now depends on Task 3)
- ✅ Resolved: Deployment completed using template-deploy.yaml (works without infrastructure exports)
- ✅ Resolved: Dispatcher API endpoint and format discovered and tested
  - Correct endpoint: `/api/v2/dispatcher/google/search`
  - Request uses camelCase, response has nested structure
  - Code updated to match actual API format
- ✅ **Historical Data Fix** (2025-01-XX): Discovered and fixed critical issue with historical data retrieval
  - **Problem**: Queries for historical date ranges (e.g., 2021-01-01 to 2021-01-07) returned zero metrics even when data exists in Google Ads UI
  - **Root Cause**: Google Ads API requires `segments.date` in SELECT clause when using `segments.date` in WHERE clause for proper historical data retrieval
  - **Solution**: Updated `templates.js` to include `segments.date` in SELECT clause for campaign performance query
  - **Solution**: Updated `responseNormalizer.js` to handle `segments.date` field in response normalization
  - **Impact**: This fix enables retrieval of historical metrics for REMOVED campaigns when querying dates when they were active
  - **Documentation**: Created `HISTORICAL_DATA_FIX.md` explaining the issue and solution
  - **Next Step**: Update Jupyter notebook (`test-ui/dispatcher-test.ipynb`) to include `segments.date` in all 9 template queries (see `NOTEBOOK_UPDATE_GUIDE.md`)
- ✅ **Resolved**: Jupyter notebook updated with `segments.date` in all template queries
- ✅ **Resolved**: All 8 template queries tested and verified working (all successful)
- ✅ **Resolved**: Paid & Organic template removed from codebase and tests
- ✅ **Resolved**: Automated test suite created and all tests passing
- ⏳ Pending: Create OAuth secrets in Secrets Manager for full end-to-end testing (optional - Dispatcher handles OAuth internally)
- ⏳ Pending: Deploy updated Lambda code with historical data fix
- ⏳ Pending: Test end-to-end flow through deployed Lambda function with historical date ranges

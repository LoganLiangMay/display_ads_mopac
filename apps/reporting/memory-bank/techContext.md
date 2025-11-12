# Tech Context

## Technologies Used
- **Runtime**: Node.js 20.x
- **Framework**: AWS Lambda (serverless)
- **Infrastructure as Code**: AWS SAM (Serverless Application Model)
- **Database**: 
  - Phase 1: None (hardcoded templates)
  - Phase 2: DynamoDB (service-specific tables: `meridian-template-catalog`, `meridian-report-cache`)
- **Shared Infrastructure**: 
  - PostgreSQL (RDS) - via CloudFormation exports
  - Redis (ElastiCache) - via CloudFormation exports
  - DynamoDB (shared tables: click events, job status) - via CloudFormation exports
  - S3 (content bucket) - via CloudFormation exports
- **Secrets Management**: AWS Secrets Manager (OAuth tokens, database password)
- **Monitoring**: CloudWatch Logs, CloudWatch Metrics, X-Ray tracing
- **API Integration**: Dispatcher service (ECS Fargate) for Google Ads API

## Development Setup
- **Project Structure**: 
  - `template.yaml`: SAM template based on template-service.yaml pattern
  - `src/reports-service/`: Lambda function code
  - `samconfig.toml`: SAM deployment configuration
  - `.taskmaster/`: Task management and PRD documentation
- **Task Management**: Taskmaster-ai configured with tasks aligned to PRD
- **Version Control**: Git repository initialized
- **IDE**: Cursor with AI assistance

## Technical Constraints
- **Lambda Configuration**:
  - Memory: 512 MB
  - Timeout: 30 seconds
  - VPC: Required (private subnets for Dispatcher, RDS, Redis access)
- **Infrastructure Dependencies**: 
  - Must import CloudFormation exports from infrastructure stack
  - Export pattern: `Meridian{Resource}-{Environment}`
  - Fallback: Hardcode standard ports (PostgreSQL: 5432, Redis: 6379) if exports unavailable
- **Service Contract**: Must follow Meridian service contract pattern
  - Input: `{ action, data, user, mode }`
  - Output: `{ success: true, result: {...} }` or `{ success: false, error: "..." }`

## Dependencies
**package.json**:
```json
{
  "dependencies": {
    "aws-sdk": "^2.1467.0",
    "axios": "^1.6.0"
  }
}
```

**Note on AWS SDK Version**: 
- Using AWS SDK v2 (`aws-sdk: ^2.1467.0`) per Meridian architecture standards
- This is a deliberate architectural decision specified in infra-docs (TEAM_README.md, LAMBDA_CODE_GUIDE.md)
- AWS SDK v3 is only used for specific services like Bedrock (`@aws-sdk/client-bedrock-runtime`)
- All AWS service integrations (Secrets Manager, DynamoDB, etc.) use v2 patterns

**Future Dependencies** (Phase 2):
- DynamoDB client for template catalog (using AWS SDK v2)
- Query builder library for GAQL generation

## Development Tools
- **AWS SAM CLI**: For building and deploying Lambda functions
- **Git**: Version control
- **Taskmaster-ai**: Task management and project tracking
- **Cursor IDE**: Development with AI assistance
- **CloudWatch**: Logging and monitoring
- **X-Ray**: Distributed tracing
- **Python Virtual Environment**: For testing tools (Jupyter notebook)
  - Location: `venv/` in project root
  - Packages: `jupyter`, `pandas`, `requests`
- **Jupyter Notebook**: Comprehensive interactive testing UI for Dispatcher API
  - Location: `test-ui/dispatcher-test.ipynb`
  - **Features**:
    - All 9 basic template queries pre-defined and ready to test
    - Reusable `test_query()` function for any GAQL query
    - Date range configuration (presets: LAST_7_DAYS, LAST_30_DAYS, etc.; custom ranges)
    - `build_date_filter()` function for GAQL WHERE clause generation
    - `rebuild_template_queries()` function to update queries with new date ranges
    - DataFrame visualization with pandas (all rows and columns displayed)
    - Individual template testing, batch testing all templates, custom query testing
    - All function definitions in single cell at top (Cell 4) for proper execution order
  - **Execution Order**: 
    1. Configuration (DISPATCHER_URL, CUSTOMER_ID)
    2. All Function Definitions (Cell 4) - must run first
    3. Date Range Configuration (updates DATE_RANGE variable)
    4. Template queries and test cells
- **Test Scripts**: Direct API testing without Lambda
  - `scripts/test-dispatcher-direct.sh`: Bash script for quick API tests
  - `scripts/test-dispatcher-direct.js`: Node.js script (requires axios)

## Environment Configuration
- **Development**: `dev` environment
  - Stack name: `meridian-reports-service-dev`
  - Region: us-east-1 (configurable)
  - Service name: `reports-service`
- **Staging**: `staging` environment (future)
- **Production**: `prod` environment (future)

## Infrastructure Access Pattern
All infrastructure values accessed via CloudFormation exports:
- **Environment Variables**: Imported via `!ImportValue Meridian{Resource}-{Environment}`
- **VPC Configuration**: Security groups and subnets imported
- **IAM Permissions**: Configured in template-service.yaml pattern
- **Secrets**: Retrieved from AWS Secrets Manager at runtime

## Dispatcher Service Configuration
- **URL**: `http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com`
- **API Docs**: Available at `/api-docs/` (Swagger UI) and `/api-docs.json` (OpenAPI spec)
- **Endpoint Pattern**: `/api/v2/dispatcher/{publisher}/search` (e.g., `/api/v2/dispatcher/google/search`)
- **Request Format**: camelCase JSON (`customerId`, `pageSize`, `pageToken`)
- **Response Format**: Nested structure with `results`, `nextPageToken`, `totalResults`
- **OAuth**: Handled internally by Dispatcher (no token needed in request)

## Deployment
- **Command**: `sam deploy --stack-name meridian-reports-service-dev --parameter-overrides Environment=dev ServiceName=reports-service`
- **Prerequisites**: 
  - Infrastructure stack must be deployed first
  - CloudFormation exports must be available (or ports hardcoded)
  - AWS credentials configured
  - SAM CLI installed

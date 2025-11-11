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

## Deployment
- **Command**: `sam deploy --stack-name meridian-reports-service-dev --parameter-overrides Environment=dev ServiceName=reports-service`
- **Prerequisites**: 
  - Infrastructure stack must be deployed first
  - CloudFormation exports must be available (or ports hardcoded)
  - AWS credentials configured
  - SAM CLI installed

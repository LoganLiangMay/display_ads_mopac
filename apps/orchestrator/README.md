# Mopac Orchestrator Service

Orchestrator service that routes API Gateway requests to backend services via SQS FIFO queues (async) or direct Lambda invocation (sync).

## Architecture

```
User Request
  ↓
API Gateway (validates JWT via Cognito)
  ↓
Orchestrator Lambda (Express)
  ↓
  ├─ GET requests → Direct Lambda Invoke (synchronous)
  └─ POST/PUT/DELETE → SQS FIFO Queue (asynchronous)
       ↓
    Service Lambda (processes from queue)
```

## Request Routing Strategy

- **GET requests**: Synchronous (direct Lambda invoke via AWS SDK)
- **POST/PUT/DELETE requests**: Asynchronous (SQS FIFO queue with MessageGroupId = tenant_id)

## Job Status Tracking

- DynamoDB table: `mopac-{env}-jobs`
- Schema: `tenant_id` (PK), `job_id` (SK), `service`, `status`, `created_at`, `result`, `error`
- Status flow: `queued` → `processing` → `completed`/`failed`
- Endpoint: `GET /api/jobs/:job_id/status`

## Service Routes

- `/api/campaigns/*` → Campaigns service
- `/api/copy-refresh/*` → Copy Refresh service
- `/api/reporting/*` → Reporting service
- `/api/fraudguard/*` → Fraudguard service

## Environment Variables

### Required
- `SQS_CAMPAIGNS_QUEUE_URL` - SQS FIFO queue URL for campaigns
- `SQS_COPYREFRESH_QUEUE_URL` - SQS FIFO queue URL for copy-refresh
- `SQS_REPORTING_QUEUE_URL` - SQS FIFO queue URL for reporting
- `SQS_FRAUDGUARD_QUEUE_URL` - SQS FIFO queue URL for fraudguard
- `DYNAMODB_JOBS_TABLE` - DynamoDB table name for job status
- `LAMBDA_CAMPAIGNS_FUNCTION` - Lambda function name for campaigns (GET requests)
- `LAMBDA_COPYREFRESH_FUNCTION` - Lambda function name for copy-refresh (GET requests)
- `LAMBDA_REPORTING_FUNCTION` - Lambda function name for reporting (GET requests)
- `LAMBDA_FRAUDGUARD_FUNCTION` - Lambda function name for fraudguard (GET requests)

### Optional
- `ENVIRONMENT` - Environment name (dev/stage/prod)
- `AWS_REGION` - AWS region (default: us-east-1)
- `LOG_LEVEL` - Logging level (default: INFO, set to DEBUG for verbose logs)

## Security

- **JWT Validation**: Handled by API Gateway Cognito Authorizer
- **Tenant Isolation**: tenant_id extracted from JWT claims (`custom:tenant_id`)
- **Security Check**: Rejects requests if body contains tenant_id that doesn't match JWT
- **SQS MessageGroupId**: Set to tenant_id for FIFO ordering per tenant

## Deployment

### Prerequisites

1. SQS FIFO queues created in Terraform:
   - `mopac-{env}-campaigns-queue.fifo`
   - `mopac-{env}-copy-refresh-queue.fifo`
   - `mopac-{env}-reporting-queue.fifo`
   - `mopac-{env}-fraudguard-queue.fifo`

2. DynamoDB table created:
   - `mopac-{env}-jobs` with composite key (tenant_id PK, job_id SK)

3. Service Lambda functions deployed (for GET requests)

### Deploy with SAM

```bash
# Build
sam build

# Deploy
sam deploy --guided
```

### SAM Template Parameters

- `Environment` - Environment name (dev/stage/prod)
- `ServiceRoleArn` - Shared SAM service role ARN from Terraform
- `SubnetId` - VPC Subnet ID
- `SecurityGroupId` - Security Group ID
- `CognitoUserPoolId` - Cognito User Pool ID (default: us-east-1_FA62iLyCN)
- `SqsCampaignsQueueUrl` - SQS queue URL for campaigns
- `SqsCopyRefreshQueueUrl` - SQS queue URL for copy-refresh
- `SqsReportingQueueUrl` - SQS queue URL for reporting
- `SqsFraudguardQueueUrl` - SQS queue URL for fraudguard
- `LambdaCampaignsFunction` - Lambda function name for campaigns
- `LambdaCopyRefreshFunction` - Lambda function name for copy-refresh
- `LambdaReportingFunction` - Lambda function name for reporting
- `LambdaFraudguardFunction` - Lambda function name for fraudguard
- `DynamoDbJobsTable` - DynamoDB table name for jobs

## Local Development

```bash
# Install dependencies
npm install

# Run locally
npm start

# Service runs on http://localhost:3000
```

## API Endpoints

### Health Check
```
GET /health
```

### Service Routes
```
GET    /api/campaigns/*      → Synchronous (direct Lambda)
POST   /api/campaigns/*      → Asynchronous (SQS queue)
PUT    /api/campaigns/*      → Asynchronous (SQS queue)
DELETE /api/campaigns/*      → Asynchronous (SQS queue)
```

Same pattern for `/api/copy-refresh/*`, `/api/reporting/*`, `/api/fraudguard/*`

### Job Status
```
GET /api/jobs/:job_id/status
```

Response:
```json
{
  "job_id": "uuid-v4",
  "status": "queued|processing|completed|failed",
  "service": "campaigns",
  "created_at": "2025-01-01T00:00:00Z",
  "updated_at": "2025-01-01T00:00:01Z",
  "result": { ... },  // if completed
  "error": { ... }    // if failed
}
```

## Response Format

### Synchronous (GET)
Returns service response directly:
```json
{
  "data": [ ... ],
  "status": "success"
}
```

### Asynchronous (POST/PUT/DELETE)
Returns job queued response:
```json
{
  "status": "queued",
  "job_id": "uuid-v4",
  "poll_url": "/api/jobs/{job_id}/status"
}
```

## Polling Configuration

Frontend should poll job status with exponential backoff:

- **Initial interval**: 1 second
- **Max interval**: 10 seconds
- **Service-specific timeout attempts**:
  - campaigns: 30 attempts (~1 min)
  - copy-refresh: 120 attempts (~10 min)
  - reporting: 60 attempts (~5 min)
  - fraudguard: 60 attempts (~5 min)

## Error Handling

- **401 Unauthorized**: Missing or invalid JWT
- **403 Forbidden**: Tenant ID mismatch
- **404 Not Found**: Job not found
- **500 Internal Server Error**: Service error
- **503 Service Unavailable**: SQS queue unavailable (includes retry_after)

## Logging

Structured JSON logging with tenant context:
- `request_id`: Unique request identifier
- `tenant_id`: Tenant ID from JWT
- `user_id`: User ID from JWT
- `timestamp`: ISO 8601 timestamp
- `service`: "orchestrator"

Logs are CloudWatch-optimized and include all request context.


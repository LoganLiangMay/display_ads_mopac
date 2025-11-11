# Marketing Copilot Reporting Analytics Service

AWS Lambda service for providing Google Ads reports via GAQL queries. Part of the Meridian platform.

## Architecture

- **Runtime**: Node.js 20.x
- **Framework**: AWS SAM (Serverless Application Model)
- **Infrastructure**: Uses shared Meridian infrastructure (VPC, security groups, Dispatcher service)

## Prerequisites

- AWS CLI configured with appropriate credentials
- AWS SAM CLI installed (`brew install aws-sam-cli` or see [AWS SAM docs](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html))
- Node.js 20.x installed
- Access to Meridian shared infrastructure (CloudFormation exports)

## Project Structure

```
.
├── template.yaml              # SAM template for deployment
├── samconfig.toml            # SAM deployment configuration
├── src/
│   └── reports-service/
│       ├── index.js          # Lambda handler
│       └── package.json      # Dependencies
└── .taskmaster/              # Task management
```

## Environment Variables

The Lambda function receives the following environment variables:

- `ENVIRONMENT`: Environment name (dev/staging/prod)
- `DISPATCHER_URL`: URL of the Dispatcher service (from shared infrastructure)

## Deployment

### First-time Setup

1. **Build the application:**
   ```bash
   sam build
   ```

2. **Deploy to dev environment:**
   ```bash
   sam deploy --guided
   ```
   
   This will prompt for:
   - Stack name (default: `meridian-reports-service-dev`)
   - AWS Region (default: `us-east-1`)
   - Confirm changes before deploy
   - Allow SAM CLI to create IAM roles

3. **Subsequent deployments:**
   ```bash
   sam build && sam deploy
   ```

### Deploy to Different Environments

```bash
# Staging
sam build && sam deploy --config-env staging

# Production
sam build && sam deploy --config-env prod
```

## Local Testing

### Invoke Locally

```bash
sam local invoke ReportsServiceFunction -e events/test-event.json
```

### Start Local API (if API Gateway is added)

```bash
sam local start-api
```

## Development

### Install Dependencies

```bash
cd src/reports-service
npm install
```

### Project Dependencies

- `aws-sdk`: AWS SDK for JavaScript v2
- `aws-xray-sdk-core`: AWS X-Ray SDK for distributed tracing

## Infrastructure Requirements

This service depends on shared Meridian infrastructure exports:

- `MeridianDispatcherUrl-${Environment}`: Dispatcher service URL
- `MeridianLambdaSG-${Environment}`: Security group for Lambda functions
- `MeridianPrivateSubnet1-${Environment}`: Private subnet 1
- `MeridianPrivateSubnet2-${Environment}`: Private subnet 2

Ensure these CloudFormation exports exist before deploying.

## IAM Permissions

The Lambda function requires:

- VPC access (for Dispatcher service communication)
- Secrets Manager read access (for OAuth tokens)
- X-Ray write access (for distributed tracing)

These are configured in `template.yaml`.

## Monitoring

- **CloudWatch Logs**: `/aws/lambda/meridian-reports-service-${Environment}`
- **X-Ray Tracing**: Enabled by default
- **Log Retention**: 7 days

## Next Steps

See `.taskmaster/tasks/tasks.json` for the full development roadmap.


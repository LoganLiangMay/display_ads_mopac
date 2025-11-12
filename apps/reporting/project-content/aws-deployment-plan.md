# AWS Deployment Plan - Marketing Copilot Reporting Service

## Overview

This document outlines the complete deployment plan for the Marketing Copilot Reporting & Analytics Service to AWS. The service is ready for deployment with core functionality implemented (Tasks 1, 2, 3, 5 complete).

## Current Status

### ✅ Completed
- Lambda function code (all core modules)
- Error handling and logging infrastructure
- Secrets Manager integration (code)
- Dispatcher client with circuit breaker
- Response normalization
- Template system (1 template implemented)
- SAM template configuration
- Deployment scripts

### ⏳ Pending
- AWS deployment
- Infrastructure verification
- OAuth secrets creation
- Integration testing

## Prerequisites Checklist

Before deploying, verify the following:

### 1. AWS Account & Credentials
- [ ] AWS CLI installed and configured (`aws configure`)
- [ ] AWS credentials have permissions for:
  - CloudFormation (create/update stacks)
  - Lambda (create/update functions)
  - IAM (create roles)
  - VPC (read security groups/subnets)
  - Secrets Manager (read secrets)
  - CloudWatch (create log groups)

### 2. AWS SAM CLI
- [ ] AWS SAM CLI installed (`brew install aws-sam-cli` or [AWS docs](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html))
- [ ] Verify installation: `sam --version`

### 3. Infrastructure Stack Dependencies
The service requires CloudFormation exports from the shared Meridian infrastructure stack. Verify these exports exist:

**Required Exports:**
- [ ] `MeridianDispatcherUrl-{Environment}` - Dispatcher service URL
- [ ] `MeridianLambdaSG-{Environment}` - Security group for Lambda functions
- [ ] `MeridianPrivateSubnet1-{Environment}` - Private subnet 1
- [ ] `MeridianPrivateSubnet2-{Environment}` - Private subnet 2

**Optional Exports (for future use):**
- `MeridianPostgresHost-{Environment}` - PostgreSQL host
- `MeridianPostgresPort-{Environment}` - PostgreSQL port
- `MeridianRedisHost-{Environment}` - Redis host
- `MeridianRedisPort-{Environment}` - Redis port
- `MeridianClickEventsTable-{Environment}` - DynamoDB table
- `MeridianJobStatusTable-{Environment}` - DynamoDB table
- `MeridianContentBucket-{Environment}` - S3 bucket

**Verification Command:**
```bash
# List all exports for your environment
aws cloudformation list-exports --query "Exports[?contains(Name, 'Meridian') && contains(Name, 'dev')]" --output table

# Or check specific exports
aws cloudformation list-exports --query "Exports[?Name=='MeridianDispatcherUrl-dev'].Value" --output text
```

**If Exports Are Missing:**
- The template.yaml will fail to deploy
- Contact infrastructure team to deploy/update the base infrastructure stack
- Or temporarily hardcode values in template.yaml (not recommended for production)

### 4. Dispatcher Service
- [ ] Dispatcher service is deployed and accessible
- [ ] Dispatcher URL is available via CloudFormation export
- [ ] Dispatcher service is accessible from Lambda's VPC (private subnets)
- [ ] Dispatcher service can reach Google Ads API

**Verification:**
```bash
# Get Dispatcher URL from export
DISPATCHER_URL=$(aws cloudformation list-exports \
  --query "Exports[?Name=='MeridianDispatcherUrl-dev'].Value" \
  --output text)

# Test connectivity (if accessible from your network)
curl -X POST "${DISPATCHER_URL}/dispatcher/google/reports/search" \
  -H "Content-Type: application/json" \
  -d '{"customer_id":"test","query":"SELECT campaign.id FROM campaign LIMIT 1"}'
```

### 5. Network Configuration
- [ ] VPC is configured with private subnets
- [ ] Security groups allow Lambda → Dispatcher communication
- [ ] NAT Gateway or VPC endpoints configured for Lambda internet access (if needed)
- [ ] Lambda can reach Secrets Manager (via VPC endpoint or internet)

## Deployment Steps

### Phase 1: Pre-Deployment Verification

#### Step 1.1: Verify Infrastructure Exports
```bash
# Set environment
ENVIRONMENT=dev

# Check all required exports
echo "Checking infrastructure exports..."
aws cloudformation list-exports \
  --query "Exports[?contains(Name, 'Meridian') && contains(Name, '${ENVIRONMENT}')]" \
  --output table

# Verify specific exports
for export in DispatcherUrl LambdaSG PrivateSubnet1 PrivateSubnet2; do
  value=$(aws cloudformation list-exports \
    --query "Exports[?Name=='Meridian${export}-${ENVIRONMENT}'].Value" \
    --output text)
  if [ -z "$value" ]; then
    echo "❌ Missing export: Meridian${export}-${ENVIRONMENT}"
  else
    echo "✅ Found: Meridian${export}-${ENVIRONMENT} = $value"
  fi
done
```

#### Step 1.2: Verify AWS Credentials
```bash
# Test AWS credentials
aws sts get-caller-identity

# Verify region
aws configure get region
```

#### Step 1.3: Build Application
```bash
# Navigate to project root
cd /path/to/marketing-copilot-reporting-analytics-service

# Build the application
sam build

# Verify build output
ls -la .aws-sam/build/
```

### Phase 2: Initial Deployment

#### Step 2.1: First-Time Deployment (Guided)
```bash
# Deploy with guided prompts
sam deploy --guided

# This will prompt for:
# - Stack name: meridian-reports-service-dev
# - AWS Region: us-east-1
# - Confirm changes before deploy: Yes
# - Allow SAM CLI to create IAM roles: Yes
# - Disable rollback: No
# - Save arguments to configuration file: Yes
```

**Expected Output:**
- CloudFormation stack created: `meridian-reports-service-dev`
- Lambda function created: `meridian-reports-service-dev`
- CloudWatch log group created: `/aws/lambda/meridian-reports-service-dev`
- IAM role created with necessary permissions

#### Step 2.2: Verify Deployment
```bash
# Check stack status
aws cloudformation describe-stacks \
  --stack-name meridian-reports-service-dev \
  --query 'Stacks[0].StackStatus' \
  --output text

# Get function name
FUNCTION_NAME=$(aws cloudformation describe-stacks \
  --stack-name meridian-reports-service-dev \
  --query 'Stacks[0].Outputs[?OutputKey==`FunctionName`].OutputValue' \
  --output text)

echo "Function Name: $FUNCTION_NAME"

# Verify function exists
aws lambda get-function --function-name "$FUNCTION_NAME"
```

#### Step 2.3: Test Basic Invocation
```bash
# Test with a simple event
aws lambda invoke \
  --function-name "$FUNCTION_NAME" \
  --payload '{"action":"list_templates","data":{},"user":{"sub":"test"},"mode":"direct"}' \
  response.json

# Check response
cat response.json | jq .
```

### Phase 3: Post-Deployment Configuration

#### Step 3.1: Create OAuth Secrets in Secrets Manager

**For each test customer account, create a secret:**

```bash
# Set variables
CUSTOMER_ID="1234567890"
SECRET_NAME="meridian/google/oauth/${CUSTOMER_ID}"

# Create secret
aws secretsmanager create-secret \
  --name "$SECRET_NAME" \
  --description "Google OAuth tokens for customer ${CUSTOMER_ID}" \
  --secret-string "{
    \"refresh_token\": \"1//your-refresh-token-here\",
    \"client_id\": \"your-client-id.apps.googleusercontent.com\",
    \"client_secret\": \"your-client-secret-here\"
  }" \
  --region us-east-1
```

**See `docs/secrets-manager-setup.md` for detailed instructions.**

**Verification:**
```bash
# Test secret retrieval (simulating Lambda access)
aws secretsmanager get-secret-value \
  --secret-id "$SECRET_NAME" \
  --region us-east-1 \
  --query 'SecretString' \
  --output text | jq .
```

#### Step 3.2: Verify Environment Variables
```bash
# Get function configuration
aws lambda get-function-configuration \
  --function-name "$FUNCTION_NAME" \
  --query 'Environment.Variables' \
  --output json | jq .

# Verify DISPATCHER_URL is set
aws lambda get-function-configuration \
  --function-name "$FUNCTION_NAME" \
  --query 'Environment.Variables.DISPATCHER_URL' \
  --output text
```

#### Step 3.3: Verify VPC Configuration
```bash
# Check VPC configuration
aws lambda get-function-configuration \
  --function-name "$FUNCTION_NAME" \
  --query 'VpcConfig' \
  --output json | jq .

# Should show:
# - SecurityGroupIds (from MeridianLambdaSG-dev)
# - SubnetIds (from MeridianPrivateSubnet1/2-dev)
```

### Phase 4: Integration Testing

#### Step 4.1: Test list_templates Action
```bash
# Create test event
cat > /tmp/test-list-templates.json <<EOF
{
  "action": "list_templates",
  "data": {},
  "user": {
    "sub": "test-user-123",
    "email": "test@example.com"
  },
  "mode": "direct"
}
EOF

# Invoke function
aws lambda invoke \
  --function-name "$FUNCTION_NAME" \
  --payload file:///tmp/test-list-templates.json \
  /tmp/response.json

# Check response
cat /tmp/response.json | jq .
```

#### Step 4.2: Test get_report Action
```bash
# Create test event (replace CUSTOMER_ID with actual test customer)
cat > /tmp/test-get-report.json <<EOF
{
  "action": "get_report",
  "data": {
    "customer_id": "1234567890",
    "template_id": "campaign_performance"
  },
  "user": {
    "sub": "test-user-123",
    "email": "test@example.com"
  },
  "mode": "direct"
}
EOF

# Invoke function
aws lambda invoke \
  --function-name "$FUNCTION_NAME" \
  --payload file:///tmp/test-get-report.json \
  /tmp/response.json

# Check response
cat /tmp/response.json | jq .

# Check CloudWatch logs
aws logs tail "/aws/lambda/$FUNCTION_NAME" --follow
```

#### Step 4.3: Test Error Scenarios
```bash
# Test invalid template
cat > /tmp/test-invalid-template.json <<EOF
{
  "action": "get_report",
  "data": {
    "customer_id": "1234567890",
    "template_id": "invalid_template"
  },
  "user": {"sub": "test"},
  "mode": "direct"
}
EOF

aws lambda invoke \
  --function-name "$FUNCTION_NAME" \
  --payload file:///tmp/test-invalid-template.json \
  /tmp/response.json

cat /tmp/response.json | jq .

# Test missing customer_id
cat > /tmp/test-missing-customer.json <<EOF
{
  "action": "get_report",
  "data": {
    "template_id": "campaign_performance"
  },
  "user": {"sub": "test"},
  "mode": "direct"
}
EOF

aws lambda invoke \
  --function-name "$FUNCTION_NAME" \
  --payload file:///tmp/test-missing-customer.json \
  /tmp/response.json

cat /tmp/response.json | jq .
```

### Phase 5: Monitoring & Verification

#### Step 5.1: CloudWatch Logs
```bash
# View recent logs
aws logs tail "/aws/lambda/$FUNCTION_NAME" --since 10m

# Search for errors
aws logs filter-log-events \
  --log-group-name "/aws/lambda/$FUNCTION_NAME" \
  --filter-pattern "ERROR" \
  --start-time $(date -u -d '1 hour ago' +%s)000

# View structured logs
aws logs tail "/aws/lambda/$FUNCTION_NAME" --since 10m | jq -r '.message' | jq .
```

#### Step 5.2: CloudWatch Metrics
```bash
# View function metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/Lambda \
  --metric-name Invocations \
  --dimensions Name=FunctionName,Value="$FUNCTION_NAME" \
  --start-time $(date -u -d '1 hour ago' +%I:%M:%S) \
  --end-time $(date -u +%I:%M:%S) \
  --period 300 \
  --statistics Sum

# View error metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/Lambda \
  --metric-name Errors \
  --dimensions Name=FunctionName,Value="$FUNCTION_NAME" \
  --start-time $(date -u -d '1 hour ago' +%I:%M:%S) \
  --end-time $(date -u +%I:%M:%S) \
  --period 300 \
  --statistics Sum
```

#### Step 5.3: X-Ray Tracing (if enabled)
```bash
# View X-Ray traces (requires AWS Console or X-Ray CLI)
# Or check in AWS Console: X-Ray → Service Map
```

## Subsequent Deployments

After initial deployment, use the deployment script:

```bash
# Deploy to dev
./scripts/deploy.sh dev

# Deploy to staging
./scripts/deploy.sh staging

# Deploy to production
./scripts/deploy.sh prod
```

Or manually:
```bash
sam build
sam deploy --config-env dev
```

## Troubleshooting

### Common Issues

#### 1. CloudFormation Export Not Found
**Error:** `Export MeridianDispatcherUrl-dev not found`

**Solution:**
- Verify infrastructure stack is deployed
- Check export name matches exactly (case-sensitive)
- Contact infrastructure team if exports are missing

#### 2. VPC Configuration Error
**Error:** `InvalidSubnetID` or `InvalidSecurityGroupID`

**Solution:**
- Verify subnet and security group IDs from exports
- Ensure subnets are in the same VPC
- Verify security group allows Lambda access

#### 3. Secrets Manager Access Denied
**Error:** `AccessDeniedException` when retrieving secrets

**Solution:**
- Verify IAM role has `secretsmanager:GetSecretValue` permission
- Check secret name matches pattern: `meridian/google/oauth/{customer_id}`
- Verify resource ARN in IAM policy: `arn:aws:secretsmanager:*:*:secret:meridian/*`

#### 4. Dispatcher Connection Timeout
**Error:** `NetworkError` or `TIMEOUT_ERROR`

**Solution:**
- Verify DISPATCHER_URL environment variable is set
- Check Lambda can reach Dispatcher (VPC configuration)
- Verify Dispatcher service is running and accessible
- Check security group rules allow Lambda → Dispatcher communication

#### 5. OAuth Token Not Found
**Error:** `AUTHENTICATION_ERROR` with message about missing secret

**Solution:**
- Verify secret exists: `aws secretsmanager describe-secret --secret-id meridian/google/oauth/{customer_id}`
- Check secret name matches exactly (case-sensitive)
- Verify secret contains `refresh_token` field

## Rollback Plan

If deployment fails or issues are discovered:

```bash
# Delete the stack (removes all resources)
aws cloudformation delete-stack \
  --stack-name meridian-reports-service-dev

# Wait for deletion
aws cloudformation wait stack-delete-complete \
  --stack-name meridian-reports-service-dev
```

**Note:** This will delete:
- Lambda function
- CloudWatch log group
- IAM role
- All associated resources

**Secrets in Secrets Manager are NOT deleted** (they're managed separately).

## Next Steps After Deployment

1. **Integration Testing** (Task 6)
   - Test end-to-end flow with Orchestrator
   - Verify Dispatcher integration
   - Test OAuth token refresh
   - Test rate limiting

2. **Complete Phase 1** (Tasks 7, 8)
   - Add remaining 8 templates
   - Implement `list_templates` handler
   - Complete Phase 1 MVP

3. **Monitoring Setup** (Task 12)
   - Configure CloudWatch dashboards
   - Set up alarms for errors
   - Monitor latency metrics

## Security Checklist

- [ ] IAM role follows least privilege principle
- [ ] Secrets Manager secrets encrypted at rest (default)
- [ ] VPC configuration restricts network access
- [ ] CloudWatch logs don't contain sensitive data
- [ ] Environment variables don't contain secrets
- [ ] Lambda function timeout is appropriate (30s)
- [ ] Memory allocation is appropriate (512 MB)

## Cost Considerations

**Estimated Monthly Costs (dev environment):**
- Lambda: ~$0.20 per million requests (first 1M free)
- CloudWatch Logs: ~$0.50 per GB ingested (first 5 GB free)
- Secrets Manager: $0.40 per secret per month
- VPC: NAT Gateway costs if used (~$32/month)
- Data Transfer: Minimal for internal VPC communication

**Optimization:**
- Log retention set to 7 days (reduces CloudWatch costs)
- Secret caching in Lambda execution context (reduces Secrets Manager API calls)

## Support & Documentation

- **Deployment Scripts**: `scripts/deploy.sh`
- **Secrets Setup**: `docs/secrets-manager-setup.md`
- **Task Management**: `.taskmaster/tasks/tasks.json`
- **Memory Bank**: `memory-bank/` directory
- **Implementation Status**: `IMPLEMENTATION_STATUS.md`

## Deployment Checklist Summary

**Pre-Deployment:**
- [ ] AWS CLI configured
- [ ] SAM CLI installed
- [ ] Infrastructure exports verified
- [ ] Dispatcher service accessible
- [ ] Network configuration verified

**Deployment:**
- [ ] Application built (`sam build`)
- [ ] Stack deployed (`sam deploy`)
- [ ] Function verified
- [ ] Environment variables verified
- [ ] VPC configuration verified

**Post-Deployment:**
- [ ] OAuth secrets created
- [ ] Basic invocation tested
- [ ] Integration testing completed
- [ ] CloudWatch logs verified
- [ ] Error scenarios tested

**Ready for Production:**
- [ ] All Phase 1 tasks complete
- [ ] Integration testing passed
- [ ] Monitoring configured
- [ ] Documentation updated
- [ ] Security review completed


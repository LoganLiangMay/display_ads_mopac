# Deployment Guide: Marketing Copilot Reporting Service

> **Integration Architect Guidance**: This guide follows the Meridian architecture patterns and INTEGRATOR_GUIDE.md specifications.

## Pre-Deployment Checklist

### 1. Infrastructure Verification

**Run the verification script:**
```bash
./scripts/verify-infrastructure.sh dev
```

**Or manually check exports:**
```bash
aws cloudformation list-exports --region us-east-1 \
  --query "Exports[?contains(Name, 'Meridian')].Name" \
  --output table
```

**Required Exports:**
- ✅ `MeridianDispatcherUrl-dev` - Dispatcher service URL
- ✅ `MeridianLambdaSG-dev` - Security group for Lambda
- ✅ `MeridianPrivateSubnet1-dev` - Private subnet 1
- ✅ `MeridianPrivateSubnet2-dev` - Private subnet 2
- ✅ `MeridianPostgresHost-dev` - PostgreSQL host (optional for MVP)
- ✅ `MeridianPostgresPort-dev` - PostgreSQL port (optional for MVP)
- ✅ `MeridianRedisHost-dev` - Redis host (optional for MVP)
- ✅ `MeridianRedisPort-dev` - Redis port (optional for MVP)
- ✅ `MeridianClickEventsTable-dev` - DynamoDB table (optional for MVP)
- ✅ `MeridianJobStatusTable-dev` - DynamoDB table (optional for MVP)
- ✅ `MeridianContentBucket-dev` - S3 bucket (optional for MVP)

**If exports are missing:**
- The template.yaml will fail during deployment
- You can temporarily hardcode ports (PostgreSQL: 5432, Redis: 6379) if needed
- Contact infrastructure team to deploy base infrastructure stack first

### 2. AWS Credentials

**Verify AWS credentials:**
```bash
aws sts get-caller-identity
```

**Expected output:**
```json
{
    "UserId": "...",
    "Account": "123456789012",
    "Arn": "arn:aws:iam::123456789012:user/your-username"
}
```

### 3. SAM CLI Installation

**Check if SAM CLI is installed:**
```bash
sam --version
```

**If not installed:**
```bash
# macOS
brew install aws-sam-cli

# Linux/Windows
# See: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html
```

### 4. Code Readiness

**Verify code structure:**
```bash
ls -la src/reports-service/
# Should show: index.js, package.json, and all modules
```

**Verify dependencies:**
```bash
cd src/reports-service
npm list
# Should show: aws-sdk, axios
```

---

## Deployment Steps

### Step 1: Build the Application

```bash
# From project root
sam build
```

**Expected output:**
```
Building codeuri: src/reports-service runtime: nodejs20.x metadata: {} architecture: x86_64 functions: ['ServiceFunction']
Running NodejsNpmBuilder:NpmPack
Running NodejsNpmBuilder:CopyNpmrcAndLockfile
Running NodejsNpmBuilder:NpmInstall
Running NodejsNpmBuilder:CleanUpNpmrcFile

Build Succeeded
```

### Step 2: Deploy to Dev Environment

**First-time deployment (guided):**
```bash
sam deploy --guided
```

**This will prompt for:**
- Stack Name: `meridian-reports-service-dev` (default)
- AWS Region: `us-east-1` (default)
- Parameter Environment: `dev` (default)
- Parameter ServiceName: `reports-service` (default)
- Confirm changes before deploy: `Y`
- Allow SAM CLI to create IAM roles: `Y`
- Disable rollback: `N` (default)
- Save arguments to configuration file: `Y` (saves to samconfig.toml)

**Subsequent deployments:**
```bash
sam build && sam deploy
```

**Or with explicit parameters:**
```bash
sam deploy \
  --stack-name meridian-reports-service-dev \
  --parameter-overrides Environment=dev ServiceName=reports-service \
  --capabilities CAPABILITY_IAM CAPABILITY_AUTO_EXPAND \
  --region us-east-1
```

### Step 3: Verify Deployment

**Check CloudFormation stack:**
```bash
aws cloudformation describe-stacks \
  --stack-name meridian-reports-service-dev \
  --region us-east-1 \
  --query 'Stacks[0].StackStatus' \
  --output text
```

**Expected:** `CREATE_COMPLETE` or `UPDATE_COMPLETE`

**Get Lambda function name:**
```bash
aws cloudformation describe-stack-resources \
  --stack-name meridian-reports-service-dev \
  --region us-east-1 \
  --query 'StackResources[?ResourceType==`AWS::Lambda::Function`].PhysicalResourceId' \
  --output text
```

**Expected:** `meridian-reports-service-dev`

**Check Lambda function exists:**
```bash
aws lambda get-function \
  --function-name meridian-reports-service-dev \
  --region us-east-1 \
  --query 'Configuration.FunctionName' \
  --output text
```

---

## Post-Deployment Configuration

### 1. Create OAuth Token Secret

**Create test OAuth token in Secrets Manager:**
```bash
aws secretsmanager create-secret \
  --name meridian/google/oauth/1234567890 \
  --secret-string '{"refresh_token":"your-refresh-token-here","client_id":"your-client-id","client_secret":"your-client-secret"}' \
  --region us-east-1 \
  --description "Test OAuth token for Google Ads customer 1234567890"
```

**Secret format:**
```json
{
  "refresh_token": "1//0...",
  "client_id": "1234567890-abc.apps.googleusercontent.com",
  "client_secret": "GOCSPX-..."
}
```

**Verify secret exists:**
```bash
aws secretsmanager describe-secret \
  --secret-id meridian/google/oauth/1234567890 \
  --region us-east-1
```

### 2. Test Lambda Invocation

**Create test event:**
```bash
cat > events/test-get-report.json << 'EOF'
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
```

**Invoke Lambda function:**
```bash
aws lambda invoke \
  --function-name meridian-reports-service-dev \
  --region us-east-1 \
  --payload file://events/test-get-report.json \
  --cli-binary-format raw-in-base64-out \
  response.json

cat response.json | jq
```

**Expected response:**
```json
{
  "success": true,
  "result": {
    "columns": ["campaign_id", "campaign_name", "impressions", "clicks", "ctr", "cost_micros", "conversions"],
    "rows": [...],
    "page_info": {
      "total_results": 10,
      "page_size": 100,
      "has_next_page": false,
      "next_page_token": null
    }
  }
}
```

### 3. Check CloudWatch Logs

**View recent logs:**
```bash
aws logs tail /aws/lambda/meridian-reports-service-dev \
  --region us-east-1 \
  --follow
```

**Or use SAM CLI:**
```bash
sam logs -n ServiceFunction --stack-name meridian-reports-service-dev --tail
```

---

## Troubleshooting

### Issue 1: CloudFormation Export Not Found

**Error:**
```
Export MeridianDispatcherUrl-dev cannot be found
```

**Solution:**
1. Verify infrastructure stack is deployed:
   ```bash
   aws cloudformation list-stacks --region us-east-1 \
     --query "StackSummaries[?contains(StackName, 'meridian')].StackName" \
     --output table
   ```

2. If infrastructure stack doesn't exist, deploy it first or contact infrastructure team

3. Temporarily hardcode Dispatcher URL in template.yaml (not recommended for production)

### Issue 2: VPC Configuration Error

**Error:**
```
InvalidParameterValueException: The security group does not exist
```

**Solution:**
1. Verify security group export exists:
   ```bash
   aws cloudformation list-exports --region us-east-1 \
     --query "Exports[?Name=='MeridianLambdaSG-dev']" \
     --output json
   ```

2. Verify security group ID is valid:
   ```bash
   aws ec2 describe-security-groups \
     --group-ids <security-group-id> \
     --region us-east-1
   ```

### Issue 3: Secrets Manager Access Denied

**Error:**
```
AccessDeniedException: User is not authorized to perform: secretsmanager:GetSecretValue
```

**Solution:**
1. Verify IAM role has Secrets Manager permissions:
   ```bash
   aws iam get-role-policy \
     --role-name meridian-reports-service-dev-ServiceFunctionRole-XXX \
     --policy-name SecretsManagerPolicy \
     --region us-east-1
   ```

2. Check template.yaml IAM policy includes:
   ```yaml
   - Effect: Allow
     Action:
       - secretsmanager:GetSecretValue
     Resource: !Sub 'arn:aws:secretsmanager:${AWS::Region}:${AWS::AccountId}:secret:meridian/*'
   ```

### Issue 4: Dispatcher Service Unreachable

**Error:**
```
Network Error: connect ETIMEDOUT
```

**Solution:**
1. Verify DISPATCHER_URL environment variable:
   ```bash
   aws lambda get-function-configuration \
     --function-name meridian-reports-service-dev \
     --region us-east-1 \
     --query 'Environment.Variables.DISPATCHER_URL' \
     --output text
   ```

2. Test Dispatcher connectivity from Lambda VPC:
   - Check security group allows outbound HTTPS (443)
   - Verify NAT Gateway is configured for private subnets
   - Test Dispatcher URL from EC2 instance in same VPC

---

## Next Steps After Deployment

### Immediate (Task 6)
1. ✅ **Verify Dispatcher URL Configuration** (Task 6.1)
   - Check environment variable is set correctly
   - Test connectivity to Dispatcher service

2. ✅ **Test OAuth Token Handling** (Task 6.2)
   - Create test OAuth token in Secrets Manager
   - Verify token retrieval works
   - Test token refresh (handled by Dispatcher)

3. ✅ **Verify Rate Limiting** (Task 6.3)
   - Send multiple requests to test rate limiting
   - Check CloudWatch metrics for rate limit events

4. ✅ **Verify Orchestrator Integration** (Task 6.4)
   - Test flow: Orchestrator → Reports Service → Dispatcher
   - Verify event format matches service contract

### Short-term (Tasks 7-8)
1. **Implement 9 Basic Templates** (Task 7)
   - Add remaining 8 templates to `templates.js`
   - Test each template execution

2. **Implement list_templates Handler** (Task 8)
   - Return catalog of available templates
   - Include template metadata (columns, options)

### Medium-term (Tasks 9-12)
1. **Complete get_report Handler** (Task 9)
   - Already implemented, but needs testing with all templates

2. **Response Normalization** (Task 10)
   - Already implemented, verify with all templates

3. **Basic Validation** (Task 11)
   - Already implemented, expand as needed

4. **CloudWatch Metrics** (Task 12)
   - Set up custom metrics for latency, error rates
   - Create CloudWatch dashboard

---

## Cost Estimates

Based on INTEGRATOR_GUIDE.md cost overview:

| Resource | Estimated Cost | Notes |
|----------|---------------|-------|
| Lambda Invocations | ~$0.20 per million | 30s timeout, 512MB memory |
| CloudWatch Logs | ~$0.50 per GB | 7-day retention |
| Secrets Manager | ~$0.40 per secret/month | OAuth tokens stored |
| VPC (shared) | Included | Uses shared infrastructure |
| **Total (MVP)** | **~$5-10/month** | Light usage, dev environment |

---

## Integration Architect Notes

**Following INTEGRATOR_APPENDIX_AGENT.md patterns:**

✅ **Multi-Tenant Safety**: 
- Tenant isolation handled by Orchestrator (JWT validation)
- Service receives `user` object with tenant context
- OAuth tokens stored per customer_id (tenant-scoped)

✅ **Error Handling**:
- Structured error responses following Google Ads API patterns
- Comprehensive error types: QUERY_ERROR, AUTHENTICATION_ERROR, etc.
- CloudWatch logging with request context

✅ **Dispatcher Integration**:
- HTTP client with timeout (25s for 30s Lambda timeout)
- Circuit breaker pattern for repeated failures
- Proper error mapping (HTTP status → error types)

✅ **Infrastructure Pattern**:
- Uses CloudFormation exports for shared infrastructure
- Follows Meridian split deployment pattern
- Independent service deployment

✅ **Production Readiness**:
- X-Ray tracing enabled
- CloudWatch logging configured
- IAM least-privilege permissions
- VPC configuration for Dispatcher access

---

## Quick Reference Commands

```bash
# Build
sam build

# Deploy
sam deploy

# Test locally
sam local invoke ServiceFunction -e events/test-get-report.json

# View logs
sam logs -n ServiceFunction --tail

# Check stack status
aws cloudformation describe-stacks --stack-name meridian-reports-service-dev

# Invoke function
aws lambda invoke --function-name meridian-reports-service-dev --payload file://events/test-get-report.json response.json
```

---

**Ready to deploy?** Start with Step 1: Build the Application.


# Deployment Quick Checklist

## Pre-Deployment Verification

### Infrastructure Dependencies
```bash
# Verify CloudFormation exports exist
ENVIRONMENT=dev
aws cloudformation list-exports \
  --query "Exports[?contains(Name, 'Meridian') && contains(Name, '${ENVIRONMENT}')]" \
  --output table
```

**Required Exports:**
- [ ] `MeridianDispatcherUrl-dev`
- [ ] `MeridianLambdaSG-dev`
- [ ] `MeridianPrivateSubnet1-dev`
- [ ] `MeridianPrivateSubnet2-dev`

### AWS Setup
- [ ] AWS CLI configured (`aws configure`)
- [ ] AWS SAM CLI installed (`sam --version`)
- [ ] AWS credentials have necessary permissions
- [ ] Region set to `us-east-1`

### Dispatcher Service
- [ ] Dispatcher service deployed
- [ ] Dispatcher URL available via export
- [ ] Dispatcher accessible from Lambda VPC

## Deployment Steps

### 1. Build
```bash
sam build
```

### 2. Deploy (First Time)
```bash
sam deploy --guided
```

**Or use script:**
```bash
./scripts/deploy.sh dev
```

### 3. Verify Deployment
```bash
# Get function name
FUNCTION_NAME=$(aws cloudformation describe-stacks \
  --stack-name meridian-reports-service-dev \
  --query 'Stacks[0].Outputs[?OutputKey==`FunctionName`].OutputValue' \
  --output text)

# Test invocation
aws lambda invoke \
  --function-name "$FUNCTION_NAME" \
  --payload '{"action":"list_templates","data":{},"user":{"sub":"test"},"mode":"direct"}' \
  response.json
```

## Post-Deployment Configuration

### Create OAuth Secrets
```bash
CUSTOMER_ID="1234567890"
aws secretsmanager create-secret \
  --name "meridian/google/oauth/${CUSTOMER_ID}" \
  --secret-string '{"refresh_token":"...","client_id":"...","client_secret":"..."}' \
  --region us-east-1
```

See `docs/secrets-manager-setup.md` for details.

### Test Integration
```bash
# Test get_report
aws lambda invoke \
  --function-name "$FUNCTION_NAME" \
  --payload '{
    "action": "get_report",
    "data": {
      "customer_id": "1234567890",
      "template_id": "campaign_performance"
    },
    "user": {"sub": "test"},
    "mode": "direct"
  }' \
  response.json

cat response.json | jq .
```

## Monitoring

### View Logs
```bash
aws logs tail "/aws/lambda/$FUNCTION_NAME" --follow
```

### Check Metrics
- AWS Console → CloudWatch → Metrics → Lambda
- Function: `meridian-reports-service-dev`

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Export not found | Verify infrastructure stack deployed |
| VPC error | Check subnet/security group IDs |
| Secrets access denied | Verify IAM permissions |
| Dispatcher timeout | Check VPC/network configuration |
| OAuth not found | Verify secret exists and name matches |

## Quick Commands

```bash
# Deploy
./scripts/deploy.sh dev

# View logs
aws logs tail "/aws/lambda/meridian-reports-service-dev" --follow

# Test function
aws lambda invoke --function-name meridian-reports-service-dev --payload file://events/test-event.json response.json

# Delete stack (rollback)
aws cloudformation delete-stack --stack-name meridian-reports-service-dev
```


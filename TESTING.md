# Testing Guide - Marketing Copilot Reporting Service

## Local Testing

### Prerequisites
- AWS SAM CLI installed
- Docker running (for local Lambda execution)

### Test Local Invocation

```bash
# Build the application
sam build

# Invoke locally with test event
sam local invoke ReportsServiceFunction --event events/test-event.json
```

Expected output:
```json
{
  "statusCode": 200,
  "body": "{\"success\":true,\"message\":\"Reporting service is operational\",\"environment\":\"dev\",\"timestamp\":\"2025-11-10T22:30:00.000Z\"}",
  "headers": {
    "Content-Type": "application/json"
  }
}
```

### Using Test Script

```bash
# Run the test script
bash scripts/test-local.sh
```

## Deployed Testing

### After Deployment

1. **Get Function Name:**
   ```bash
   aws cloudformation describe-stacks \
     --stack-name meridian-reports-service-dev \
     --query 'Stacks[0].Outputs[?OutputKey==`FunctionName`].OutputValue' \
     --output text
   ```

2. **Invoke via AWS CLI:**
   ```bash
   aws lambda invoke \
     --function-name meridian-reports-service-dev \
     --payload file://events/test-event.json \
     response.json
   
   cat response.json
   ```

3. **Test via AWS Console:**
   - Navigate to Lambda → Functions → `meridian-reports-service-dev`
   - Click "Test" tab
   - Create new test event or use existing
   - Click "Test" button
   - Review execution results and logs

## Verification Checklist

### ✅ Environment Variables
- [ ] `ENVIRONMENT` is set correctly (dev/staging/prod)
- [ ] `DISPATCHER_URL` is configured (from CloudFormation exports)

### ✅ Function Execution
- [ ] Function invokes without errors
- [ ] Returns 200 status code
- [ ] Response includes success: true
- [ ] Timestamp is included in response

### ✅ Logging
- [ ] CloudWatch logs show function invocation
- [ ] Environment configuration is logged
- [ ] Request ID is logged

### ✅ X-Ray Tracing
- [ ] Traces appear in X-Ray console
- [ ] Trace segments are created
- [ ] No errors in trace data

## Test Events

### Health Check Event
Located at: `events/test-event.json`

```json
{
  "httpMethod": "GET",
  "path": "/health",
  "headers": {
    "Content-Type": "application/json"
  },
  "requestContext": {
    "requestId": "test-request-id",
    "stage": "dev"
  },
  "body": null,
  "isBase64Encoded": false
}
```

## Troubleshooting

### Issue: SAM CLI not found
**Solution:** Install AWS SAM CLI
```bash
brew install aws-sam-cli
# or follow: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html
```

### Issue: Docker not running
**Solution:** Start Docker Desktop or Docker daemon

### Issue: Function not found after deployment
**Solution:** Verify stack name matches samconfig.toml and check CloudFormation stack status

### Issue: DISPATCHER_URL not set
**Solution:** Verify Meridian infrastructure is deployed and exports exist:
```bash
aws cloudformation list-exports --query "Exports[?Name=='MeridianDispatcherUrl-dev']"
```

### Issue: VPC configuration errors
**Solution:** Verify shared infrastructure exports exist:
- `MeridianLambdaSG-${Environment}`
- `MeridianPrivateSubnet1-${Environment}`
- `MeridianPrivateSubnet2-${Environment}`

## Next Steps

After successful testing:
1. ✅ Task 1 complete - Lambda function deployed and tested
2. Move to Task 2 - Integrate AWS Secrets Manager
3. Continue with remaining tasks in sequence


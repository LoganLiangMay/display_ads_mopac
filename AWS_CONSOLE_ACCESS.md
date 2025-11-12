# Accessing Your Lambda Function in AWS Console

## Direct Links

### Lambda Function
**Direct Link:**
```
https://us-east-1.console.aws.amazon.com/lambda/home?region=us-east-1#/functions/meridian-reports-service-dev
```

### CloudWatch Logs
**Direct Link:**
```
https://us-east-1.console.aws.amazon.com/cloudwatch/home?region=us-east-1#logsV2:log-groups/log-group/$252Faws$252Flambda$252Fmeridian-reports-service-dev
```

### CloudFormation Stack
**Direct Link:**
```
https://us-east-1.console.aws.amazon.com/cloudformation/home?region=us-east-1#/stacks/stackinfo?stackId=arn:aws:cloudformation:us-east-1:971422717446:stack/meridian-reports-service-dev
```

## Step-by-Step Navigation

### 1. Access Lambda Function

**Option A: Direct Navigation**
1. Go to: https://console.aws.amazon.com/lambda
2. Make sure region is set to **us-east-1** (top right)
3. Click on function name: **meridian-reports-service-dev**

**Option B: Search**
1. Go to AWS Console: https://console.aws.amazon.com
2. In the search bar (top), type: "Lambda"
3. Click "Lambda" service
4. Select region: **us-east-1**
5. Find function: **meridian-reports-service-dev**

### 2. What You'll See

**Function Overview Page:**
- **Configuration tab:**
  - Runtime: Node.js 20.x
  - Memory: 512 MB
  - Timeout: 30 seconds
  - Environment variables (DISPATCHER_URL, ENVIRONMENT, etc.)
  - IAM role
  - VPC configuration (currently none)

- **Code tab:**
  - View uploaded code
  - Edit code inline (not recommended for production)
  - Upload new code

- **Test tab:**
  - Create test events
  - Invoke function directly
  - View execution results

- **Monitor tab:**
  - Invocation metrics
  - Duration metrics
  - Error metrics
  - CloudWatch Logs link
  - X-Ray traces

- **Configuration tab:**
  - Environment variables
  - Tags
  - VPC settings
  - IAM role

### 3. Test the Function from Console

**Step 1: Create Test Event**
1. Go to Lambda function page
2. Click **"Test"** tab
3. Click **"Create new test event"**
4. Select **"Hello World"** template
5. Replace JSON with:
```json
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
```
6. Name it: `test-get-report`
7. Click **"Save"**

**Step 2: Run Test**
1. Click **"Test"** button
2. View results in:
   - **Execution result** section (response)
   - **Logs** section (CloudWatch logs)

**Step 3: View Logs**
1. Click **"Monitor"** tab
2. Click **"View CloudWatch logs"**
3. See all function invocations and logs

### 4. View CloudWatch Logs

**From Lambda Console:**
1. Go to function page
2. Click **"Monitor"** tab
3. Click **"View CloudWatch logs"** button
4. See log stream with all invocations

**Direct CloudWatch Access:**
1. Go to: https://console.aws.amazon.com/cloudwatch
2. Click **"Log groups"** (left sidebar)
3. Find: `/aws/lambda/meridian-reports-service-dev`
4. Click on log group
5. Click on latest log stream
6. View structured JSON logs

### 5. View CloudFormation Stack

**To see infrastructure:**
1. Go to: https://console.aws.amazon.com/cloudformation
2. Make sure region is **us-east-1**
3. Find stack: **meridian-reports-service-dev**
4. Click on stack name
5. View:
   - **Resources** tab: See Lambda, IAM role, Log group
   - **Outputs** tab: See function ARN, name, etc.
   - **Events** tab: See deployment history

## Quick Actions from Console

### Update Function Code
1. Go to function page
2. Click **"Code"** tab
3. Click **"Upload from"** → **".zip file"** or **"Amazon S3"**
4. Upload new code

### Update Environment Variables
1. Go to function page
2. Click **"Configuration"** tab
3. Click **"Environment variables"**
4. Click **"Edit"**
5. Add/modify variables
6. Click **"Save"**

### View Metrics
1. Go to function page
2. Click **"Monitor"** tab
3. See:
   - Invocations (count)
   - Duration (latency)
   - Errors (count)
   - Throttles
   - Concurrent executions

### View Recent Invocations
1. Go to function page
2. Click **"Monitor"** tab
3. Scroll down to **"Recent invocations"**
4. Click on any invocation to see details

## Useful Console Features

### 1. X-Ray Tracing
- Go to **"Monitor"** tab
- Click **"View X-Ray traces"**
- See distributed tracing (if X-Ray is enabled)

### 2. Function URL (if configured)
- Go to **"Configuration"** tab
- Click **"Function URL"**
- See public endpoint (if created)

### 3. Aliases and Versions
- Go to **"Aliases"** tab
- Manage function versions
- Create aliases for blue/green deployments

### 4. Concurrency
- Go to **"Configuration"** tab
- Click **"Concurrency"**
- Set reserved concurrency (if needed)

## Monitoring Dashboard

**Create Custom Dashboard:**
1. Go to CloudWatch: https://console.aws.amazon.com/cloudwatch
2. Click **"Dashboards"** → **"Create dashboard"**
3. Add widgets for:
   - Lambda invocations
   - Lambda errors
   - Lambda duration
   - Custom metrics

## Quick Test from Console

**Fastest way to test:**
1. Open Lambda function: https://us-east-1.console.aws.amazon.com/lambda/home?region=us-east-1#/functions/meridian-reports-service-dev
2. Click **"Test"** tab
3. Use existing test event or create new one
4. Click **"Test"** button
5. See response immediately

## Troubleshooting

### Can't Find Function
- **Check region:** Make sure you're in **us-east-1**
- **Check account:** Verify you're in correct AWS account
- **Search:** Use search bar in Lambda console

### Can't See Logs
- **Wait a few seconds:** Logs may take 10-30 seconds to appear
- **Check log group:** Verify `/aws/lambda/meridian-reports-service-dev` exists
- **Check permissions:** Verify IAM permissions for CloudWatch Logs

### Test Fails
- **Check logs:** View CloudWatch logs for error details
- **Check environment variables:** Verify DISPATCHER_URL is set
- **Check IAM role:** Verify permissions are correct

## Summary

**Main Console Links:**
- **Lambda Function:** https://us-east-1.console.aws.amazon.com/lambda/home?region=us-east-1#/functions/meridian-reports-service-dev
- **CloudWatch Logs:** https://us-east-1.console.aws.amazon.com/cloudwatch/home?region=us-east-1#logsV2:log-groups/log-group/$252Faws$252Flambda$252Fmeridian-reports-service-dev
- **CloudFormation:** https://us-east-1.console.aws.amazon.com/cloudformation/home?region=us-east-1

**Quick Access:**
1. AWS Console → Search "Lambda" → Find function
2. Or use direct links above

**Test Function:**
1. Lambda Console → Test tab → Create test event → Run test


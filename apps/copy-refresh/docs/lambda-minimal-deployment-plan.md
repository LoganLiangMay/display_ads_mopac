# Lambda Minimal Deployment Plan

**Created:** 2025-11-11
**Updated:** 2025-11-11
**Status:** In Progress - Frontend UX Complete ✅, Lambda Deployment Next
**Type:** Work Plan (Not an Epic - Simplified MVP)
**Purpose:** Deploy minimal Lambda functions for ASH Express integration while Dispatcher endpoints are being built

---

## Goal

Deploy 6 Lambda functions with HTTPS endpoints that ASH Express backend can call. Functions return mock data initially, will be connected to real services (Dispatcher, RAG) once endpoints are ready.

**Key Difference from Epic 4:**

- Epic 4 = Full production deployment (requires Epic 2 & 3 complete)
- This Plan = Minimal MVP deployment (unblocks ASH Express NOW)

---

### SAM Template (`template.yaml`)

```yaml
# Defines your Lambda functions and AWS resources (like package.json)
Resources:
  FetchAssetsFunction:
    Type: AWS::Serverless::Function
    Properties:
      Handler: lambda/fetch-assets/index.handler
      Runtime: nodejs20.x
      MemorySize: 512
      Timeout: 30
      FunctionUrlConfig:
        AuthType: NONE # Public HTTPS endpoint
      VpcConfig:
        SubnetIds: [subnet-009de94587aeac21b]
        SecurityGroupIds: [sg-0b180ca45f97047b6]
```

### SAM Commands

```bash
sam build              # Compile Lambda code (like npm run build)
sam deploy             # Deploy to AWS (like deploying to production)
sam local invoke       # Test locally (like running dev server)
sam delete             # Remove all resources (cleanup)
```

**SAM automatically:**

- Creates Lambda functions in AWS
- Sets up HTTPS endpoints (Function URLs)
- Configures VPC networking
- Sets environment variables
- Creates IAM roles

---

## Architecture

### Current State

```
Express Backend (localhost:3001)
  ├─ Mock data in memory
  └─ No external deployment
```

### Target State (This Plan)

```
ASH Express Backend
  ↓ HTTPS POST
5 Lambda Functions (with Function URLs):
  ├─ copy-refresh-fetch-assets        → Mock assets
  ├─ copy-refresh-top-performers      → Mock top performing assets
  ├─ copy-refresh-variants            → Mock variants
  ├─ copy-refresh-apply-changes       → Applies changes + labels, returns success
  └─ copy-refresh-delete-assets       → Deletes assets + optional labels, returns success
  ↓ (VPC access)
ElastiCache Redis (test connection, fallback to in-memory)
```

### Future State (Epic 4 - Later)

```
Same Lambdas, but with:
  ├─ Real Dispatcher integration (Google Ads API)
  ├─ Real RAG/Pinecone integration
  ├─ JWT validation
  └─ Full error handling
```

---

## Scope

### ✅ IN SCOPE (This Plan)

**Lambda Infrastructure:**

- [ ] 5 Lambda functions defined in SAM template
- [ ] Function URLs enabled (public HTTPS endpoints)
- [ ] VPC configuration (access to ElastiCache)
- [ ] Environment variables configured
- [ ] IAM role attached

**Lambda Handlers:**

- [ ] 5 minimal handlers that return mock data
- [ ] Basic request parsing (JSON body)
- [ ] Basic error handling (try/catch)
- [ ] Structured logging (console.log with context)
- [ ] apply-changes handler applies both changes AND labels in single operation
- [ ] delete-assets handler deletes assets with optional labels (audit trail)

**ElastiCache Integration:**

- [ ] Redis client in Lambda (with VPC access)
- [ ] Graceful fallback to in-memory if Redis unavailable
- [ ] Test connection from deployed Lambda

**Deployment:**

- [ ] SAM template written
- [ ] Lambda code packaged
- [ ] Deployed to AWS (staging/dev)
- [ ] Function URLs documented for ASH team

**Frontend UX (Complete):**

- [x] Delete flow modal updated with optional label field
- [x] Label field matches ApplyChangesModal style
- [x] Help text clarifies labels apply to ads (not assets)
- [x] Displays headlines with Ad IDs ("Text | Ad 1234")
- [x] Frontend ready to call Lambda endpoints

### ❌ OUT OF SCOPE (Defer to Later)

**NOT doing now:**

- Dispatcher integration (endpoints not ready)
- RAG/Pinecone integration (blocked by Dispatcher)
- JWT validation (ASH Express handles auth)
- Complex tenant middleware
- Monitoring/alarms (add in Epic 4)
- Production hardening
- Multiple environments (just dev for now)

---

## Lambda Functions

| Function Name                  | Method | Purpose                              | Memory | Timeout | Mock Response              |
| ------------------------------ | ------ | ------------------------------------ | ------ | ------- | -------------------------- |
| `copy-refresh-fetch-assets`    | POST   | Fetch assets with filters            | 512MB  | 30s     | Mock assets array          |
| `copy-refresh-top-performers`  | POST   | Get top performing assets            | 1024MB | 60s     | Mock top performers array  |
| `copy-refresh-variants`        | POST   | Generate AI variants                 | 512MB  | 30s     | Mock variants array        |
| `copy-refresh-apply-changes`   | POST   | Apply changes + labels to ads        | 512MB  | 120s    | `{ success: true }`        |
| `copy-refresh-delete-assets`   | POST   | Delete assets + optional labels      | 512MB  | 60s     | `{ success: true }`        |

**Total:** 5 Lambda functions

**Note:**
- Labels are applied in tandem with changes and deletes (optional for deletes)
- Delete labels can track deletion reasons (e.g., "removed-low-ctr", "removed-duplicate")
- A/B experiments removed from MVP scope

---

## Work Items

### 1. Create SAM Template

**File:** `template.yaml` (root of project)

**Effort:** 1 hour

**Content:**

- Define 5 Lambda functions (fetch-assets, top-performers, variants, apply-changes, delete-assets)
- Configure Function URLs
- Configure VPC (subnet, security group)
- Set environment variables (REDIS_URL, etc.)
- Configure IAM role (reference existing `newmarin-dev-sam-service-role`)

**Deliverable:**

- [ ] `template.yaml` with 5 Lambda functions
- [ ] VPC configuration (subnet-009de94587aeac21b, sg-0b180ca45f97047b6)
- [ ] Environment variables from env.allServicesAWS.env.md

---

### 2. Create Lambda Handlers

**Directory:** `lambda/` (new directory in project root)

**Structure:**

```
lambda/
├── fetch-assets/
│   └── index.js          # Returns mock assets
├── top-performers/
│   └── index.js          # Returns mock top performing assets
├── variants/
│   └── index.js          # Returns mock variants
├── apply-changes/
│   └── index.js          # Applies changes + labels, returns success
├── delete-assets/
│   └── index.js          # Deletes assets + optional labels, returns success
└── shared/
    ├── redis.js          # Redis client (with fallback)
    └── logger.js         # Structured logging
```

**Effort:** 2 hours

**Each Handler:**

```javascript
// lambda/fetch-assets/index.js
exports.handler = async (event) => {
  try {
    console.log("Event:", JSON.stringify(event));

    // Parse request
    const body = event.body ? JSON.parse(event.body) : {};

    // Mock response
    const mockAssets = [
      { id: 1, text: "Mock Asset 1", impressions: 1000, ctr: 5.2 },
      { id: 2, text: "Mock Asset 2", impressions: 2000, ctr: 6.1 },
    ];

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assets: mockAssets }),
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
```

**Deliverables:**

- [ ] 5 Lambda handler files with mock responses
- [ ] apply-changes handler applies both changes and labels
- [ ] delete-assets handler deletes assets with optional labels (for audit trail)
- [ ] Shared Redis client (with in-memory fallback)
- [ ] Shared logger utility

---

### 3. Test Locally with SAM CLI

**Effort:** 30 minutes

**Commands:**

```bash
# Install SAM CLI (if not already)
brew install aws-sam-cli

# Build Lambda code
sam build

# Test individual Lambda locally
sam local invoke FetchAssetsFunction -e test-events/fetch-assets.json

# Test with local API endpoint
sam local start-api  # Starts local HTTP server
curl -X POST http://localhost:3000/fetch-assets -d '{}'
```

**Deliverables:**

- [ ] SAM CLI installed
- [ ] `sam build` succeeds
- [ ] All 5 functions tested locally
- [ ] Test events created (`test-events/*.json`)

---

### 4. Deploy to AWS

**Effort:** 30 minutes

**Commands:**

```bash
# First deployment (guided)
sam deploy --guided
  # Follow prompts:
  # Stack Name: copy-refresh-lambdas
  # Region: us-east-1
  # Confirm changes: Y
  # Allow SAM CLI IAM role creation: Y
  # Save arguments to config: Y

# Subsequent deployments
sam deploy
```

**What Gets Created:**

- 5 Lambda functions in AWS
- 5 Function URLs (HTTPS endpoints)
- CloudWatch log groups
- IAM execution role (if not using existing)

**Deliverables:**

- [ ] All 5 Lambda functions deployed to AWS
- [ ] Function URLs generated and documented
- [ ] CloudWatch logs accessible

---

### 5. Test ElastiCache Connection

**Effort:** 30 minutes

**Test:**

1. Deploy Lambda with Redis client
2. Invoke Lambda via Function URL
3. Lambda attempts to connect to ElastiCache
4. Verify connection success OR graceful fallback

**Test Command:**

```bash
# Invoke deployed Lambda
curl -X POST https://<function-url>.lambda-url.us-east-1.on.aws/ \
  -H "Content-Type: application/json" \
  -d '{"test": "redis"}'
```

**Expected Results:**

- ✅ Lambda connects to ElastiCache (VPC access working)
- ✅ OR: Lambda logs "Redis unavailable, using in-memory cache"
- ✅ Function returns mock data successfully

**Deliverables:**

- [ ] ElastiCache connection tested from Lambda
- [ ] Logs show connection attempt
- [ ] Graceful fallback working

---

### 6. Document Function URLs

**Effort:** 15 minutes

**Create:** `docs/lambda-function-urls.md`

**Content:**

````markdown
# Copy Refresh Lambda Function URLs

**Environment:** Dev/Staging
**Region:** us-east-1
**Last Updated:** 2025-11-11

## Function URLs

| Function       | URL                                         | Purpose                        |
| -------------- | ------------------------------------------- | ------------------------------ |
| fetch-assets   | https://abc123.lambda-url.us-east-1.on.aws/ | Fetch assets                   |
| top-performers | https://def456.lambda-url.us-east-1.on.aws/ | Get top performing assets      |
| variants       | https://ghi789.lambda-url.us-east-1.on.aws/ | Generate variants              |
| apply-changes  | https://jkl012.lambda-url.us-east-1.on.aws/ | Apply changes + labels to ads  |
| delete-assets  | https://mno345.lambda-url.us-east-1.on.aws/ | Delete assets + optional labels|

## Testing

```bash
curl -X POST https://abc123.lambda-url.us-east-1.on.aws/ \
  -H "Content-Type: application/json" \
  -d '{"filters": {"status": "active"}}'
```
````

```

**Deliverables:**
- [ ] Function URLs documented
- [ ] Testing examples provided
- [ ] Shared with ASH Express team

---

## Timeline

**Total Effort:** 4-5 hours

```
✅ COMPLETED: Frontend UX for delete flow with optional labels (30 min)

Hour 1: Create SAM template
Hours 2-3: Create Lambda handlers (5 functions)
Hour 3-4: Test locally with SAM CLI
Hour 4: Deploy to AWS
Hour 5: Test ElastiCache + document URLs
```

**Can be done in one sitting or spread across 2 days**

---

## Success Criteria

**Deployment Complete When:**
- ✅ SAM template written and valid
- ✅ 5 Lambda functions deployed to AWS
- ✅ All Function URLs accessible via HTTPS
- ✅ Lambdas return mock responses
- ✅ apply-changes Lambda handles both changes and labels
- ✅ delete-assets Lambda handles deletion with optional labels
- ✅ ElastiCache connection tested (success or graceful fallback)
- ✅ Function URLs documented for ASH team
- ✅ CloudWatch logs accessible

**ASH Express Can:**
- ✅ Call Function URLs via HTTPS POST
- ✅ Receive mock data responses
- ✅ Build integration against these endpoints
- ✅ Swap to real data later (when Dispatcher ready)

---

## Migration Path (Later)

Once Dispatcher endpoints are ready:

**Phase 1: Replace Mock Data (1-2 hours per function)**
```javascript
// Before (mock)
const mockAssets = [...];
return { assets: mockAssets };

// After (real)
const dispatcher = new DispatcherService();
const assets = await dispatcher.fetchAssets(body.filters);
return { assets };
````

**Phase 2: Add Real Services (Epic 4)**

- RAG/Pinecone integration
- JWT validation
- Tenant isolation
- Error handling enhancements
- Monitoring/alarms

---

## Files to Create

### New Files:

- [ ] `template.yaml` (SAM template)
- [ ] `lambda/fetch-assets/index.js`
- [ ] `lambda/top-performers/index.js`
- [ ] `lambda/variants/index.js`
- [ ] `lambda/apply-changes/index.js` (applies both changes and labels)
- [ ] `lambda/delete-assets/index.js` (deletes assets with optional labels)
- [ ] `lambda/shared/redis.js`
- [ ] `lambda/shared/logger.js`
- [ ] `test-events/fetch-assets.json`
- [ ] `test-events/top-performers.json`
- [ ] `test-events/variants.json`
- [ ] `test-events/apply-changes.json`
- [ ] `test-events/delete-assets.json`
- [ ] `docs/lambda-function-urls.md`
- [ ] `samconfig.toml` (auto-generated by `sam deploy --guided`)

### Updated Files:

- [ ] `.gitignore` (add `.aws-sam/` directory)
- [ ] `docs/infrastructure-parallelization-plan.md` (update with SAM deployment)

---

## Related Documentation

- **Epic 4:** Full Lambda Deployment (`docs/prd/epic-4-lambda-deployment.md`) - Full production version
- **Infrastructure Plan:** `docs/infrastructure-parallelization-plan.md` - Overall unblocking strategy
- **AWS Resources:** `env.allServicesAWS.env.md` - VPC, subnets, IAM roles
- **INTEGRATOR_APPENDIX_AGENT.md:** Newmarin Lambda patterns

---

## Cost Estimate

**AWS Lambda Pricing (us-east-1):**

- Requests: $0.20 per 1M requests
- Duration: $0.0000166667 per GB-second

**Development/Testing (100 requests/day):**

- Monthly requests: 3,000
- Cost: ~$0.00 (within free tier)

**Free Tier:**

- 1M requests/month free
- 400,000 GB-seconds/month free

**This deployment is essentially FREE during development.**

---

## Next Steps After Completion

1. **Share Function URLs with ASH Express team**
2. **ASH Express builds integration against mock endpoints**
3. **When Dispatcher ready:** Replace mock data with real calls
4. **Epic 4:** Full production hardening (JWT, monitoring, etc.)

---

**Document Owner:** BMad Orchestrator
**Last Updated:** 2025-11-11
**Status:** Ready to Execute

# Epic: Lambda Deployment for ASH Integration

**Epic ID:** 4
**Status:** Not Started
**Priority:** P2 - MEDIUM
**Created:** 2025-11-10
**Updated:** 2025-11-11 (Restructured: Added Story 4.0 - OpenSearch Migration from Epic 8)
**Target Phase:** Phase 4 (Lambda Deployment - AFTER Epic 2 & 3)
**Story Points:** 18-21 (increased from 13-15 to include OpenSearch migration)
**Estimated Effort:** 24-32 hours (3-4 days, includes OpenSearch migration)
**Prerequisites:**
- Epic 2 (Google Ads Integration via Dispatcher) MUST be complete
- Epic 3 (AI Quality & Production Readiness) MUST be complete
- Epic 5 (Redis Caching Infrastructure) MUST be complete

---

## Epic Summary

Migrate vector database from Pinecone to MongoDB Atlas Vector Search for production, then deploy Copy Refresh service as multiple AWS Lambda functions with Function URLs to enable ASH Express server integration. This epic first modernizes the vector infrastructure, then converts the existing Express.js backend into independently deployable Lambda functions that ASH Express can call via HTTPS, maintaining service ownership while enabling seamless integration with the ASH ecosystem.

**Key Architecture Decisions:**
1. **Story 4.0 (MongoDB Atlas Migration):** Complete before Lambda deployment to avoid double-deployment
2. **Multiple Lambda functions** (no internal routing) called directly by ASH Express via Lambda Function URLs (no API Gateway)

---

## Business Value

**Problem Statement:**
Copy Refresh currently runs as a standalone Express.js server on localhost. The ASH Express server cannot integrate with localhost services, and we have no access to modify the ASH Express codebase to add routes directly. We need a deployable service that ASH Express can call independently.

**Impact:**
- **Integration Blocked:** ASH Express cannot call localhost services
- **No Service Boundary:** Cannot deploy Copy Refresh independently
- **Manual Coordination:** Any deployment requires coordinating with ASH team
- **Limited Scalability:** Local Express server doesn't scale with ASH traffic

**Success Metrics:**
- ✅ All Lambda functions deployed with Function URLs
- ✅ ASH Express successfully calls Lambda endpoints via HTTPS
- ✅ End-to-end flow works: ASH → Lambda → Dispatcher → Google Ads
- ✅ Latency acceptable: <2s for fetch-assets, <5s for suggestions, <10s for variants
- ✅ Error handling works: Lambda returns proper HTTP status codes (200, 400, 500)
- ✅ Monitoring in place: CloudWatch logs, metrics, alarms
- ✅ Costs within budget: <$50/month for expected traffic (1000 req/day)

---

## Architecture Overview

### **Current State (End of Epic 3):**
```
React Frontend → Express Backend → Dispatcher → Google Ads API
  (localhost)      (localhost)        ↓
                              (Read + Write via batch jobs)

- Tests in place (Vitest + Jest, >50% coverage)
- AI prompts optimized (30-50% cost reduction)
- Rate limiting implemented
```

### **Target State (End of Epic 4):**
```
ASH API Gateway (Auth/Routing)
  ↓
ASH Express Server (Orchestrator - external team)
  ↓ HTTPS POST (JWT token forwarded)
Lambda Function URLs (Our service boundary):
  ├─ copy-refresh-fetch-assets        (GET /assets)
  ├─ copy-refresh-suggestions         (POST /suggestions)
  ├─ copy-refresh-variants            (POST /variants)
  ├─ copy-refresh-apply-changes       (POST /apply-changes)
  ├─ copy-refresh-labels              (POST /labels)
  └─ copy-refresh-experiments         (POST /experiments)
  ↓
External Services:
  ├─ Dispatcher API (Google Ads read/write)
  ├─ MongoDB Atlas Vector Search (RAG vector search) ← MIGRATED from Pinecone
  └─ OpenRouter (AI embeddings/completions)
```

### **Why Lambda Function URLs (not API Gateway)?**
- Built-in HTTPS endpoint per Lambda (no API Gateway cost/complexity)
- Perfect for service-to-service calls
- ASH Express calls directly via HTTP POST
- Simpler setup, lower cost (~$0.20/1M requests vs $3.50/1M with API Gateway)

### **Why Multiple Lambdas (not one with routing)?**
- ASH Express calls each endpoint directly (no need for internal routing logic)
- Independent scaling per function (suggestions scale differently than fetch-assets)
- Clearer separation of concerns (easier debugging and monitoring)
- Fault isolation (one Lambda failure doesn't affect others)

---

## Technical Approach

### Lambda Functions

| Lambda Name | HTTP Method | Purpose | Memory | Timeout | Cold Start | Dependencies |
|-------------|-------------|---------|--------|---------|------------|--------------|
| `copy-refresh-fetch-assets` | GET | Fetch assets with filters/sorting/pagination | 512MB | 30s | ~200ms | Dispatcher |
| `copy-refresh-suggestions` | POST | Generate RAG-powered suggestions | 1024MB | 60s | ~400ms | Pinecone, OpenRouter |
| `copy-refresh-variants` | POST | Generate AI variants (marginal, emotional, benefit) | 512MB | 30s | ~300ms | OpenRouter |
| `copy-refresh-apply-changes` | POST | Apply asset changes via Dispatcher batch jobs | 512MB | 120s | ~200ms | Dispatcher |
| `copy-refresh-labels` | POST | Label assets via Dispatcher | 512MB | 30s | ~200ms | Dispatcher |
| `copy-refresh-experiments` | POST | Create A/B test experiments via Dispatcher | 512MB | 60s | ~200ms | Dispatcher |

**Total Lambda Functions:** 6

### Lambda Function URL Configuration

Each Lambda gets a unique HTTPS endpoint:
```
https://{unique-id}.lambda-url.us-east-1.on.aws/
```

**Authentication:** IAM-based (ASH Express must have IAM role) OR public with JWT validation in Lambda
**CORS:** Enabled for ASH Express origin (if browser calls directly)
**Invocation:** Request-response (synchronous)

### ASH Express Integration

ASH Express makes standard HTTP calls:
```typescript
// In ASH Express Server (external team implements this)
const response = await fetch(
  'https://{lambda-id}.lambda-url.us-east-1.on.aws/',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${jwtToken}`, // JWT from ASH API Gateway
      'X-Customer-ID': customerId, // Extracted from JWT
    },
    body: JSON.stringify({
      assets: selectedAssets,
      customerId: customerId,
    }),
  }
);

if (!response.ok) {
  throw new Error(`Lambda error: ${response.status}`);
}

const data = await response.json();
return data;
```

### Lambda Handler Pattern

Each Lambda follows this pattern:
```typescript
// Example: copy-refresh-suggestions Lambda
import { DispatcherService } from './services/dispatcher.service';
import { RAGService } from './services/rag.service';
import { validateJWT, extractCustomerId } from './utils/auth';

export const handler = async (event) => {
  try {
    // 1. Parse request
    const body = JSON.parse(event.body);
    const token = event.headers['authorization']?.split(' ')[1];

    // 2. Validate JWT and extract customer ID
    const decoded = validateJWT(token);
    const customerId = decoded.customerId || body.customerId;

    // 3. Business logic (reuse existing services)
    const dispatcher = new DispatcherService(customerId);
    const rag = new RAGService(customerId);

    const assets = await dispatcher.fetchAssetPerformance();
    const suggestions = await rag.generateSuggestions(body.selectedAssets, assets);

    // 4. Return response
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*', // Adjust for production
      },
      body: JSON.stringify({ suggestions }),
    };
  } catch (error) {
    console.error('[Lambda Error]', error);
    return {
      statusCode: error.statusCode || 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
```

---

## User Stories

### Story 4.0: Migrate from Pinecone to MongoDB Atlas Vector Search

**Priority:** P0 - CRITICAL (MUST complete before Lambda deployment)
**Story Points:** 5
**Effort:** 8-10 hours
**Source:** Moved from Epic 8 to avoid double-deployment

**As a** developer
**I want** to migrate vector database from Pinecone to MongoDB Atlas Vector Search
**So that** Lambda functions deploy with finalized vector infrastructure (avoiding re-deployment)

**Acceptance Criteria:**
- [ ] Create abstract vector service interface (`IVectorService`)
- [ ] Refactor existing `pinecone.service.ts` to implement `IVectorService`
- [ ] Implement `mongodb.service.ts` with MongoDB Atlas Vector Search
- [ ] Add environment variable `VECTOR_DB_PROVIDER` (values: `pinecone` | `mongodb`)
- [ ] Factory pattern for provider selection based on environment
- [ ] Configure MongoDB Atlas cluster with Vector Search index (1536 dimensions)
- [ ] Implement per-account collection strategy (replace Pinecone namespaces)
- [ ] Update secrets configuration for MongoDB Atlas connection string
- [ ] Migration script for existing Pinecone vectors (if needed)
- [ ] All existing RAG pipeline tests pass with both providers
- [ ] Query performance comparable to Pinecone (<500ms)
- [ ] Update deployment documentation

**Implementation Details:**

**1. Vector Service Interface:**
```typescript
// backend/src/services/vector/IVectorService.ts
export interface IVectorService {
  initialize(customerId: string): Promise<void>;
  upsert(vectors: Vector[]): Promise<void>;
  batchUpsert(vectors: Vector[], batchSize?: number): Promise<void>;
  query(vector: number[], topK: number, filter?: any): Promise<QueryResult[]>;
  delete(ids: string[]): Promise<void>;
  healthCheck(): Promise<{ status: string; details?: any }>;
}
```

**2. Factory Pattern:**
```typescript
// backend/src/services/vector/VectorServiceFactory.ts
export function getVectorService(): IVectorService {
  const provider = process.env.VECTOR_DB_PROVIDER || 'pinecone';

  if (provider === 'mongodb') {
    return new MongoDBService();
  }
  return new PineconeService();
}
```

**3. MongoDB Collection Per Account:**
```
Database: copy-refresh
Collection naming: customer_{customerId}
Example: customer_5533110357

Vector Search Index Definition:
{
  "name": "vector_index",
  "type": "vectorSearch",
  "definition": {
    "fields": [{
      "type": "vector",
      "path": "embedding",
      "numDimensions": 1536,
      "similarity": "cosine"
    }, {
      "type": "filter",
      "path": "metadata"
    }]
  }
}

Document Schema:
{
  "_id": "headline_123456789_0",
  "embedding": [...], // 1536-dimensional vector
  "assetText": "Free Shipping Today",
  "metadata": {
    "assetTextId": "5533110357_Free Shipp",
    "customerId": "5533110357"
  }
}
```

**Files to Create:**
- `backend/src/services/vector/IVectorService.ts` - Interface
- `backend/src/services/vector/VectorServiceFactory.ts` - Factory
- `backend/src/services/vector/mongodb.service.ts` - MongoDB Atlas implementation
- `backend/src/scripts/migrate-to-mongodb.ts` - Migration script

**Files to Modify:**
- `backend/src/services/pinecone.service.ts` → Move to `backend/src/services/vector/pinecone.service.ts` and implement IVectorService
- `backend/src/services/rag.service.ts` - Use VectorServiceFactory
- `backend/src/config.ts` - Add VECTOR_DB_PROVIDER configuration
- `backend/.env` - Add VECTOR_DB_PROVIDER=mongodb, MONGODB_CONNECTION_STRING

**Testing:**
1. Test Pinecone service with interface (no functional changes)
2. Test MongoDB service implements all interface methods
3. Test factory switches providers based on environment variable
4. Verify RAG pipeline works with both providers
5. Performance test: Query latency <500ms (MongoDB Atlas Vector Search is optimized for cosine similarity)
6. Test per-account isolation (separate collections)

**Rollback Strategy:**
- Set `VECTOR_DB_PROVIDER=pinecone` to revert
- Keep both implementations for demo/dev flexibility

**MongoDB Atlas Setup:**
1. Create M10+ cluster (required for Vector Search)
2. Create database `copy-refresh`
3. Create collection per customer: `customer_{customerId}`
4. Create Vector Search index on `embedding` field
5. Configure connection string with read/write access
6. Store connection string in AWS Secrets Manager

---

### Story 4.1: Set Up Lambda Infrastructure

**Priority:** P0 - CRITICAL
**Story Points:** 3
**Effort:** 4-6 hours

**As a** DevOps engineer
**I want** AWS Lambda functions and deployment infrastructure set up
**So that** I can deploy Copy Refresh services to AWS

**Acceptance Criteria:**
- [ ] AWS account and IAM roles configured for Lambda deployment
- [ ] Lambda execution role configured (use existing `sam_service_role_arn` from env.allServicesAWS.env.md)
  - CloudWatch Logs (for logging)
  - Secrets Manager (for API keys: Pinecone, OpenRouter, Dispatcher)
  - VPC access configured with `private_subnets` and `app_security_group_id`
  - DynamoDB access to `copyrefresh_jobs` table
  - S3 access to `copy-refresh` bucket
- [ ] Secrets Manager secrets configured (see `/sam/dev/*` paths in env.allServicesAWS.env.md):
  - `/sam/dev/pinecone/api-key`
  - `/sam/dev/openrouter/api-key`
  - `/sam/dev/dispatcher/google-ads` (if needed)
- [ ] Lambda VPC configuration:
  - VPC ID: Reference `vpc_id` from env file
  - Subnets: Reference `private_subnets` from env file
  - Security Group: Reference `app_security_group_id` from env file
- [ ] DynamoDB table access: Reference `copyrefresh_jobs` from `dynamodb_tables` in env file
- [ ] S3 bucket access: Reference `copy-refresh` from `s3_buckets` in env file
- [ ] Lambda layers created for shared dependencies:
  - `copy-refresh-node-modules` (common packages)
  - `copy-refresh-services` (shared service code)
- [ ] Deployment scripts configured (AWS SAM or Serverless Framework)
- [ ] CloudWatch log groups created for each Lambda
- [ ] CloudWatch alarms configured:
  - Error rate > 5%
  - Average duration > timeout threshold
  - Throttle count > 0

**Note:** All AWS resource identifiers (VPC, subnets, IAM roles, etc.) are stored in `env.allServicesAWS.env.md` (NOT tracked in git)

**Files to Create:**
- `lambda/template.yaml` (AWS SAM template) OR `lambda/serverless.yml` (Serverless Framework)
- `lambda/deploy.sh` (deployment script)
- `lambda/rollback.sh` (rollback script)
- `.github/workflows/deploy-lambda.yml` (CI/CD pipeline - optional)

**Testing:**
1. Deploy empty Lambda functions (hello world)
2. Verify CloudWatch logs working
3. Verify secrets accessible from Lambda
4. Test Function URLs accessible via curl
5. Verify IAM permissions working

---

### Story 4.2: Convert Express Routes to Lambda Handlers

**Priority:** P0 - CRITICAL
**Story Points:** 5
**Effort:** 6-8 hours

**As a** developer
**I want** existing Express route logic converted to Lambda handlers
**So that** Lambda functions can handle the same requests as the Express server

**Acceptance Criteria:**
- [ ] Create Lambda handler for each endpoint:
  - `lambda/fetch-assets/index.ts` (GET /assets)
  - `lambda/suggestions/index.ts` (POST /suggestions)
  - `lambda/variants/index.ts` (POST /variants)
  - `lambda/apply-changes/index.ts` (POST /apply-changes)
  - `lambda/labels/index.ts` (POST /labels)
  - `lambda/experiments/index.ts` (POST /experiments)
- [ ] Extract shared service logic to Lambda layers:
  - `lambda/layers/services/` (dispatcher.service.ts, rag.service.ts, etc.)
  - `lambda/layers/utils/` (auth, validation, error handling)
- [ ] Implement JWT validation in each handler
- [ ] Implement customer ID extraction from JWT
- [ ] Add error handling and logging
- [ ] Add request/response transformation (Express → Lambda format)
- [ ] Reuse existing tests (adapt for Lambda event/context format)

**Conversion Pattern:**

**Before (Express):**
```typescript
// backend/src/routes/api.ts
router.post('/suggestions', async (req, res) => {
  try {
    const { selectedAssets } = req.body;
    const customerId = req.user.customerId; // From auth middleware

    const dispatcher = getDispatcherService();
    const assets = await dispatcher.fetchAssetPerformance();
    const suggestions = await generateSuggestions(selectedAssets, assets);

    res.json({ suggestions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

**After (Lambda):**
```typescript
// lambda/suggestions/index.ts
export const handler = async (event) => {
  try {
    const { selectedAssets, customerId } = JSON.parse(event.body);

    // Validate JWT
    const token = event.headers['authorization']?.split(' ')[1];
    validateJWT(token);

    // Business logic (SAME as Express route)
    const dispatcher = getDispatcherService(customerId);
    const assets = await dispatcher.fetchAssetPerformance();
    const suggestions = await generateSuggestions(selectedAssets, assets);

    return {
      statusCode: 200,
      body: JSON.stringify({ suggestions }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
```

**Files to Create:**
- 6 Lambda handler files (one per endpoint)
- Shared layer code (services, utils)
- Lambda event adapters (Express req/res → Lambda event/response)

**Testing:**
1. Unit test each Lambda handler with mock events
2. Integration test with real Dispatcher/Pinecone/OpenRouter (staging env)
3. Test JWT validation (valid token, expired token, invalid signature)
4. Test error handling (missing params, API failures, timeouts)
5. Compare Lambda responses with Express responses (should be identical)

---

### Story 4.3: Deploy and Configure Lambda Functions

**Priority:** P0 - CRITICAL
**Story Points:** 3
**Effort:** 4-6 hours

**As a** DevOps engineer
**I want** Lambda functions deployed to AWS with proper configuration
**So that** ASH Express can call Lambda Function URLs

**Acceptance Criteria:**
- [ ] Deploy all 6 Lambda functions to AWS (staging environment first)
- [ ] Configure Lambda Function URLs for each function
- [ ] Set environment variables for each Lambda:
  - `DISPATCHER_BASE_URL`
  - `PINECONE_INDEX_NAME`
  - `JWT_SECRET`
  - `CUSTOMER_ID_OVERRIDE` (optional - for testing)
- [ ] Set environment variables for each Lambda (reference env.allServicesAWS.env.md):
  - `AWS_REGION`: us-east-1
  - `REDIS_HOST`: Reference `redis_endpoint` from env file
  - `DYNAMO_TABLE_COPY`: Reference `copyrefresh_jobs` from `dynamodb_tables`
  - `S3_BUCKET_COPY`: Reference `copy-refresh` from `s3_buckets`
  - `IAM_ROLE_ARN`: Reference `sam_service_role_arn` from env file
  - `VPC_SUBNET_IDS`: Reference `private_subnets` from env file
  - Secrets Manager paths for API keys (Pinecone, OpenRouter)
- [ ] Configure Lambda memory/timeout based on testing:
  - fetch-assets: 512MB, 30s
  - suggestions: 1024MB, 60s (RAG pipeline needs more memory)
  - variants: 512MB, 30s
  - apply-changes: 512MB, 120s (batch jobs can take time)
  - labels: 512MB, 30s
  - experiments: 512MB, 60s
- [ ] Enable CloudWatch logging for all Lambdas
- [ ] Configure Lambda reserved concurrency (if needed - start with default)
- [ ] Document Lambda Function URLs for ASH team (store in env.allServicesAWS.env.md, NOT in git)

**Deployment Command (AWS SAM):**
```bash
cd lambda
sam build
sam deploy --stack-name copy-refresh-lambdas --region us-east-1 --capabilities CAPABILITY_IAM
```

**Files to Update:**
- `lambda/template.yaml` (add all 6 Lambda resources)
- `docs/integration-guide.md` (add Lambda Function URLs)
- `docs/deployment-guide.md` (NEW - deployment instructions)

**Testing:**
1. Deploy to staging environment
2. Test each Lambda Function URL with curl:
   ```bash
   curl -X POST https://abc123.lambda-url.us-east-1.on.aws/ \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer {test-jwt-token}" \
     -d '{"selectedAssets": [...], "customerId": "5533110357"}'
   ```
3. Verify CloudWatch logs showing requests
4. Verify Secrets Manager secrets accessible
5. Load test with 100 concurrent requests (check for throttling)
6. Verify cold start times acceptable (<500ms)

---

### Story 4.4: ASH Express Integration Testing

**Priority:** P0 - CRITICAL
**Story Points:** 2-3
**Effort:** 3-4 hours

**As a** systems engineer (ASH team)
**I want** to integrate ASH Express with Copy Refresh Lambda functions
**So that** ASH users can access Copy Refresh functionality

**Acceptance Criteria:**
- [ ] ASH Express updated to call Lambda Function URLs (ASH team implements)
- [ ] JWT token forwarded from ASH API Gateway → ASH Express → Lambda
- [ ] Customer ID extracted from JWT and passed to Lambda
- [ ] Error handling implemented in ASH Express for Lambda failures
- [ ] Loading states in ASH frontend for Lambda calls
- [ ] End-to-end flow tested:
  1. User logs into ASH → receives JWT token
  2. User navigates to Copy Refresh feature
  3. ASH Express calls `fetch-assets` Lambda → displays assets
  4. User selects assets → ASH Express calls `suggestions` Lambda → displays suggestions
  5. User clicks "Apply" → ASH Express calls `apply-changes` Lambda → success message
- [ ] Performance verified:
  - fetch-assets: <2s
  - suggestions: <5s for 10 assets
  - variants: <10s for 10 assets
  - apply-changes: <30s for batch job

**Integration Code (ASH Express - example):**
```typescript
// ASH Express Server (external team implements)
import { Request, Response } from 'express';

const LAMBDA_URLS = {
  fetchAssets: 'https://abc123.lambda-url.us-east-1.on.aws/',
  suggestions: 'https://def456.lambda-url.us-east-1.on.aws/',
  variants: 'https://ghi789.lambda-url.us-east-1.on.aws/',
  applyChanges: 'https://jkl012.lambda-url.us-east-1.on.aws/',
};

app.get('/copy-refresh/assets', async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization; // JWT from ASH API Gateway
    const customerId = req.user.customerId; // From ASH auth middleware

    const response = await fetch(LAMBDA_URLS.fetchAssets, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
      },
      body: JSON.stringify({
        customerId,
        filters: req.query,
      }),
    });

    if (!response.ok) {
      throw new Error(`Lambda error: ${response.status}`);
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('[Lambda Call Failed]', error);
    res.status(500).json({ error: 'Failed to fetch assets' });
  }
});
```

**Testing:**
1. ASH team deploys Express integration to staging
2. End-to-end test with real user login
3. Verify JWT token forwarding works
4. Test error scenarios:
   - Lambda timeout
   - Invalid JWT
   - Dispatcher API down
   - Pinecone unavailable
5. Load test: 50 concurrent users accessing Copy Refresh
6. Monitor CloudWatch metrics for Lambda performance

---

### Story 4.5: Production Deployment and Monitoring

**Priority:** P1
**Story Points:** 2
**Effort:** 2-4 hours

**As a** DevOps engineer
**I want** Lambda functions deployed to production with monitoring
**So that** we can track performance, errors, and costs in production

**Acceptance Criteria:**
- [ ] Deploy Lambda functions to production AWS account
- [ ] Configure production environment variables (different from staging)
- [ ] Set up CloudWatch dashboards:
  - Lambda invocations per function
  - Average duration per function
  - Error rate per function
  - Cold start count per function
  - Throttle count per function
- [ ] Set up CloudWatch alarms:
  - Error rate > 5% → alert on-call engineer
  - Average duration > 80% of timeout → alert DevOps
  - Throttle count > 0 → alert DevOps (need to increase concurrency)
  - Cost exceeds $50/month → alert finance
- [ ] Document Lambda Function URLs for production
- [ ] Update ASH Express production config with Lambda URLs
- [ ] Create runbook for common Lambda issues:
  - High error rate → check Dispatcher/Pinecone/OpenRouter status
  - High latency → check cold starts, increase memory
  - Throttling → increase reserved concurrency
  - High costs → review memory allocation, optimize code
- [ ] Set up cost tracking:
  - Tag all Lambda resources with `service:copy-refresh`
  - Enable Cost Explorer for Lambda cost breakdown

**Monitoring Dashboard Widgets:**
1. Lambda invocations (all functions, 24h)
2. Average duration by function (24h)
3. Error count by function (24h)
4. Cold start percentage (24h)
5. Estimated cost (current month)

**Files to Create:**
- `docs/runbook-lambda.md` (operational runbook)
- `lambda/cloudwatch-dashboard.json` (dashboard template)
- `lambda/alarms.yaml` (CloudWatch alarms config)

**Testing:**
1. Deploy to production (blue/green deployment if possible)
2. Monitor for 24 hours for any unexpected errors
3. Compare production metrics with staging (should be similar)
4. Test alarms by triggering error conditions (staging)
5. Verify cost tracking working (check AWS Cost Explorer)

---

## Dependencies

**Blocks:**
- None (this is the final integration epic)

**Blocked By:**
- ✅ Epic 2: Google Ads Integration via Dispatcher (MUST be complete - read/write operations working)
- ✅ Epic 3: AI Quality & Production Readiness (MUST be complete - tests, optimized AI, rate limiting)

**External Dependencies:**
- AWS account access (Lambda, IAM, Secrets Manager, CloudWatch)
- ASH team availability for Express integration (Story 4.4)
- Dispatcher API accessible from AWS Lambda (verify network routing)
- MongoDB Atlas accessible from AWS Lambda (public API, no VPC needed - use IP whitelist or VPC peering)
- OpenRouter accessible from AWS Lambda (public API, no VPC needed)

---

## Technical Notes

### Lambda vs Express Differences

| Aspect | Express (Current) | Lambda (Target) |
|--------|------------------|-----------------|
| **Request Format** | `req.body`, `req.headers` | `event.body`, `event.headers` |
| **Response Format** | `res.json(data)` | `{ statusCode: 200, body: JSON.stringify(data) }` |
| **Middleware** | Express middleware chain | No middleware - handle in handler |
| **Server State** | Can store in memory (global vars) | Must use external storage (DynamoDB, S3) |
| **Logging** | `console.log()` → stdout | `console.log()` → CloudWatch Logs |
| **Environment Variables** | `.env` file | Lambda environment variables OR Secrets Manager |
| **Deployment** | `npm start` on server | `sam deploy` to AWS |

### Cold Start Optimization

**Expected Cold Start Times:**
- Node.js 20 runtime: 100-300ms
- With 512MB memory: ~200ms
- With 1024MB memory: ~150ms (faster CPU)

**Optimization Strategies:**
1. **Use Lambda Layers** for shared dependencies (reduce package size per Lambda)
2. **Minimize Dependencies** in each Lambda (import only what's needed)
3. **Use Provisioned Concurrency** for critical Lambdas (suggestions, fetch-assets)
4. **Lazy Load Services** (initialize Dispatcher/Pinecone clients on first use, cache in global scope)

**Example Cold Start Optimization:**
```typescript
// Global scope - survives across invocations (warm start)
let dispatcherService: DispatcherService | null = null;

export const handler = async (event) => {
  // Lazy initialize on first invocation
  if (!dispatcherService) {
    dispatcherService = new DispatcherService(customerId);
  }

  // Reuse service instance on warm starts
  const assets = await dispatcherService.fetchAssetPerformance();
  // ...
};
```

### Cost Estimates

**Assumptions:**
- 1000 requests/day (30,000 requests/month)
- Average duration: 2s per request
- Average memory: 512MB

**AWS Lambda Pricing (us-east-1):**
- Requests: $0.20 per 1M requests
- Duration: $0.0000166667 per GB-second

**Estimated Cost:**
- Requests: 30,000 × $0.20 / 1M = **$0.006/month**
- Duration: 30,000 × 2s × 0.5GB × $0.0000166667 = **$0.50/month**
- **Total: ~$0.51/month**

**With free tier (1M requests, 400,000 GB-seconds):**
- First month: **$0.00** (within free tier)
- Ongoing: **<$1/month**

**Comparison:**
- EC2 t3.micro (always-on): $7.30/month
- Fargate (always-on): $15-25/month
- Lambda: **$0.51/month** ✅ Most cost-effective

---

## Testing Strategy

### Unit Testing (from Epic 3)
- ✅ Existing tests from Epic 3 cover service logic
- Adapt tests for Lambda event/response format
- Mock AWS SDK calls (Secrets Manager, CloudWatch)

### Integration Testing
1. **Local Testing:**
   - Use AWS SAM Local to test Lambdas locally
   - Mock Dispatcher/Pinecone/OpenRouter responses
   - Test with sample JWT tokens

2. **Staging Testing:**
   - Deploy to staging environment
   - Test with real Dispatcher/Pinecone/OpenRouter APIs
   - Test JWT validation with real ASH tokens
   - Load test with 100 concurrent requests

3. **Production Testing:**
   - Canary deployment (10% traffic to new Lambdas)
   - Monitor for 24 hours
   - Gradually increase to 100% traffic

### Manual Testing Checklist
- [ ] Test each Lambda Function URL with curl (valid request)
- [ ] Test with invalid JWT (should return 401)
- [ ] Test with expired JWT (should return 401)
- [ ] Test with missing customer ID (should return 400)
- [ ] Test Dispatcher API down (should return 503 with error message)
- [ ] Test Pinecone timeout (should return 504)
- [ ] Test OpenRouter rate limit (should retry with backoff)
- [ ] Load test: 100 concurrent requests (check for throttling)

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Cold start latency affects UX | MEDIUM | MEDIUM | Use provisioned concurrency for critical Lambdas (suggestions, fetch-assets) |
| Lambda costs higher than expected | LOW | MEDIUM | Monitor costs weekly, optimize memory/timeout settings, alert at $50/month |
| Debugging harder with multiple Lambdas | MEDIUM | LOW | Structured logging, AWS X-Ray tracing, centralized CloudWatch dashboard |
| ASH Express integration issues | MEDIUM | HIGH | Provide clear integration documentation, example code, staging environment for testing |
| Dispatcher API not accessible from Lambda | LOW | HIGH | Verify network routing before deployment, test from Lambda staging environment |
| JWT validation issues | MEDIUM | MEDIUM | Use well-tested JWT library (jsonwebtoken), test with real ASH tokens in staging |
| Lambda timeout on batch operations | LOW | MEDIUM | Increase timeout to 120s for apply-changes Lambda, implement async polling if needed |

---

## Rollout Plan

**Phase 4.1:** Deploy Lambda infrastructure (Story 4.1) - staging environment
**Phase 4.2:** Convert and test Lambda handlers (Story 4.2) - local + staging
**Phase 4.3:** Deploy Lambda functions (Story 4.3) - staging, then production
**Phase 4.4:** ASH Express integration testing (Story 4.4) - staging
**Phase 4.5:** Production deployment and monitoring (Story 4.5) - canary rollout

**Rollback Plan:**
- Keep Express server running in parallel during Lambda rollout
- ASH Express can switch back to calling Express server if Lambda issues occur
- Lambda rollback: redeploy previous version with `sam deploy --parameter-overrides Version=previous`
- Full rollback time: <5 minutes

---

## Success Criteria

**Epic 4 Complete When:**
- ✅ All 6 Lambda functions deployed to production
- ✅ Lambda Function URLs documented and shared with ASH team
- ✅ ASH Express successfully calling Lambda endpoints
- ✅ End-to-end flow working: ASH → Lambda → Dispatcher → Google Ads
- ✅ Performance targets met (<2s fetch, <5s suggestions, <10s variants)
- ✅ Error handling working (proper HTTP status codes, error messages)
- ✅ Monitoring in place (CloudWatch dashboards, alarms)
- ✅ Costs within budget (<$50/month)
- ✅ No regressions (all Epic 2 & 3 functionality working in Lambda)
- ✅ Production stable for 1 week (error rate <1%, no critical incidents)

---

## Next Steps (After Phase 4)

1. **Frontend Integration:** Deploy React frontend to ASH ReactVT framework
2. **Multi-Tenant Support:** Remove hardcoded customer ID, support multiple customers
3. **Advanced Monitoring:** Add AWS X-Ray tracing, custom CloudWatch metrics
4. **Cost Optimization:** Review Lambda memory allocation, optimize cold starts
5. **Feature Expansion:** Add new Lambda functions for future features

---

## Related Documentation

- **ADR-003:** Lambda Service Boundary (architectural decision)
- **Integration Plan:** `docs/architecture/integration-summary-plan.md`
- **Epic 2:** Google Ads Integration via Dispatcher
- **Epic 3:** AI Quality & Production Readiness
- **AWS Lambda Docs:** https://docs.aws.amazon.com/lambda/
- **AWS SAM Docs:** https://docs.aws.amazon.com/serverless-application-model/

---

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-11 | 1.1 | Updated Story 4.0: Changed from OpenSearch to MongoDB Atlas Vector Search | Dev Agent (James) |
| 2025-11-10 | 1.0 | Initial Epic 4 created for Lambda deployment | John (PM) |

---

**END OF EPIC 4 - LAMBDA DEPLOYMENT**

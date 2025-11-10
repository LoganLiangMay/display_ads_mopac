# ADR-003: Lambda Service Boundary for ASH Integration

**Status:** Accepted
**Date:** 2025-11-10
**Authors:** Winston (Architect), Matt (Developer)
**Decision Type:** Architecture / Deployment
**Related:** ADR-002 (Dispatcher-First Course Correction), Epic 4 (Lambda Deployment)

---

## Context

Copy Refresh is being integrated into the ASH (Active Search Hub) ecosystem. The ASH Express server needs to call Copy Refresh functionality, but we have **no direct access to modify the ASH Express server** (it's owned by another team/vendor).

**Key Constraint:** We cannot add routes directly to the ASH Express server.

**Integration Requirement:**
```
ASH API Gateway
  ↓
ASH Express Server (External - No Access)
  ↓ HTTP call
Our Service (Must be deployable independently)
  ↓
External Services (Dispatcher, Pinecone, OpenRouter)
```

**Considered Timeline:**
- **Epic 2 (Current):** Google Ads integration via Dispatcher (read + write operations)
- **Epic 3:** AI quality optimization + testing framework
- **Epic 4 (Future):** Lambda deployment for ASH integration

**Decision Needed:** How should we deploy our service so ASH Express can call it?

---

## Decision

**Deploy Copy Refresh as multiple AWS Lambda functions with Lambda Function URLs, called directly by ASH Express server via HTTPS.**

### Architecture

```
ASH API Gateway (Auth/Routing)
  ↓
ASH Express Server (Orchestrator - external team)
  ↓ HTTPS POST
Lambda Function URLs (Our service boundary):
  ├─ copy-refresh-fetch-assets         (GET /assets)
  ├─ copy-refresh-suggestions          (POST /suggestions)
  ├─ copy-refresh-variants             (POST /variants)
  ├─ copy-refresh-apply-changes        (POST /apply-changes) 🆕
  ├─ copy-refresh-labels               (POST /labels) 🆕
  └─ copy-refresh-experiments          (POST /experiments) 🆕
  ↓
External Services:
  ├─ Dispatcher API (Google Ads read/write)
  ├─ Pinecone (RAG vector search)
  └─ OpenRouter (AI embeddings/completions)
```

### Key Design Choices

1. **Lambda Function URLs (not API Gateway)**
   - Built-in HTTPS endpoint per Lambda
   - No API Gateway cost/complexity
   - Perfect for service-to-service calls

2. **Multiple Lambda Functions (not one with internal routing)**
   - ASH Express calls each Lambda directly (no need for routing logic)
   - Independent scaling per function
   - Clearer separation of concerns
   - Easier debugging and monitoring

3. **HTTP Invocation (not AWS SDK direct invoke)**
   - Standard HTTPS calls from ASH Express
   - No AWS SDK dependencies in ASH Express
   - Easier to test and develop locally

---

## Rationale

### Why Lambda Over Other Options?

**Considered Alternatives:**

#### Option 1: Direct Express Integration ❌
Port our Express routes into ASH Express server.

**Rejected Because:**
- ❌ No access to ASH Express codebase
- ❌ Cannot add routes to their server
- ❌ Couples deployment cycles

#### Option 2: Containerized Microservice (ECS/Fargate) ❌
Deploy Express app as Docker container on AWS ECS.

**Rejected Because:**
- ❌ Higher operational overhead (container management)
- ❌ More expensive for low/variable traffic
- ❌ Always-on cost (pay even when idle)
- ❌ More complex deployment

#### Option 3: Lambda + API Gateway ❌
Lambda behind API Gateway with routes.

**Rejected Because:**
- ❌ API Gateway adds cost ($3.50/million requests + $0.09/GB data transfer)
- ❌ More complex setup (API Gateway config, stages, throttling)
- ❌ Unnecessary for internal service-to-service calls

#### Option 4: Lambda with Internal Routing ❌
One Lambda function handling all routes internally (Express in Lambda).

**Rejected Because:**
- ❌ ASH Express needs to call specific endpoints directly (no benefit to internal routing)
- ❌ Single Lambda scales all operations together (inefficient)
- ❌ Harder to debug (all logs mixed together)

**✅ Option 5: Multiple Lambdas with Function URLs (CHOSEN)**

**Why This Wins:**
- ✅ **Service Ownership:** We control deployment, scaling, costs
- ✅ **Modularity:** Clean API contract between ASH Express and our Lambdas
- ✅ **Independent Scaling:** Each Lambda scales based on its own traffic
- ✅ **Cost-Effective:** Pay-per-invocation (only when called by ASH Express)
- ✅ **Simple Setup:** Lambda Function URLs = built-in HTTPS endpoint
- ✅ **Independent Deployment:** Deploy Lambdas without coordinating with ASH team
- ✅ **Technology Flexibility:** We can change Lambda implementation without affecting ASH

---

## Implementation Details

### Lambda Functions

| Lambda Name | HTTP Method | Purpose | Memory | Timeout | Dependencies |
|-------------|-------------|---------|--------|---------|--------------|
| `copy-refresh-fetch-assets` | GET | Fetch assets with filters | 512MB | 30s | Dispatcher |
| `copy-refresh-suggestions` | POST | Generate RAG suggestions | 1024MB | 60s | Pinecone, OpenRouter |
| `copy-refresh-variants` | POST | Generate AI variants | 512MB | 30s | OpenRouter |
| `copy-refresh-apply-changes` | POST | Apply asset changes | 512MB | 120s | Dispatcher (batch jobs) |
| `copy-refresh-labels` | POST | Label assets | 512MB | 30s | Dispatcher |
| `copy-refresh-experiments` | POST | Create A/B tests | 512MB | 60s | Dispatcher |

### Lambda Function URL Configuration

Each Lambda gets a unique HTTPS endpoint:
```
https://{unique-id}.lambda-url.us-east-1.on.aws/
```

**Authentication:** IAM-based or public (TBD with ASH team)
**CORS:** Enabled for ASH Express origin

### ASH Express Integration

ASH Express makes standard HTTP calls:
```typescript
// In ASH Express Server
const response = await fetch(
  'https://{lambda-id}.lambda-url.us-east-1.on.aws/',
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${jwtToken}`, // JWT from ASH API Gateway
    },
    body: JSON.stringify({
      assets: selectedAssets,
      customerId: extractCustomerId(jwtToken),
    }),
  }
);
```

### Environment Variables (per Lambda)

```bash
# Dispatcher Integration
DISPATCHER_BASE_URL=https://dispatcher.ash.example.com
USE_REAL_DATA=true

# Pinecone (RAG)
PINECONE_API_KEY=...
PINECONE_INDEX_NAME=copy-refresh

# OpenRouter (AI)
OPENROUTER_API_KEY=...

# Auth
JWT_SECRET=... (for validating tokens from ASH)
```

### Cold Start Mitigation

**Expected:** 100-500ms cold start for first invocation
**Mitigation:**
- Use Lambda provisioned concurrency for high-traffic functions (if needed)
- Keep Lambda code lean (minimize dependencies)
- Use 512MB-1024MB memory (faster cold starts)

---

## Consequences

### Positive Consequences

1. **✅ Service Ownership**
   - We own deployment, scaling, monitoring
   - ASH team doesn't need to manage our code

2. **✅ Independent Deployment**
   - Deploy Lambdas anytime without coordinating with ASH team
   - No risk of breaking ASH Express server

3. **✅ Cost-Effective**
   - Pay-per-invocation (only when ASH Express calls us)
   - No always-on compute costs
   - Free tier: 1M requests/month + 400,000 GB-seconds compute

4. **✅ Automatic Scaling**
   - Lambda scales automatically with request volume
   - Handle 10 requests or 10,000 requests without changes

5. **✅ Clear Service Boundary**
   - HTTP API contract between ASH Express and our service
   - Easy to version and evolve independently

6. **✅ Technology Flexibility**
   - Can rewrite Lambda internals without affecting ASH
   - Can switch from Node.js to Python (if needed) without changes to ASH

### Negative Consequences

1. **⚠️ Latency Overhead**
   - Cold start: 100-500ms (first invocation after idle period)
   - Network hop: ASH Express → Lambda (adds ~10-50ms)
   - **Mitigation:** Use provisioned concurrency for critical Lambdas

2. **⚠️ Operational Complexity**
   - Must manage multiple Lambda functions
   - CloudWatch logs spread across functions
   - **Mitigation:** Use Lambda Powertools for structured logging, centralized monitoring

3. **⚠️ Lambda Limitations**
   - Max timeout: 15 minutes (shouldn't be an issue for our use case)
   - Max payload: 6MB (fine for JSON API calls)
   - **Mitigation:** Design APIs to stay within limits

4. **⚠️ Development/Testing Complexity**
   - Must test locally (using SAM Local or similar)
   - Different environment from local Express server
   - **Mitigation:** Keep business logic in services, Lambdas are thin wrappers

### Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Cold start latency affects UX | MEDIUM | MEDIUM | Use provisioned concurrency for critical functions |
| Lambda costs higher than expected | LOW | MEDIUM | Monitor costs, optimize memory/timeout settings |
| Debugging harder with multiple Lambdas | MEDIUM | LOW | Structured logging, X-Ray tracing, centralized monitoring |
| ASH team changes integration contract | LOW | HIGH | Version Lambda APIs, maintain backward compatibility |

---

## Timeline

**When:** Epic 4 (Lambda Deployment) - AFTER Epic 2 (Dispatcher integration) and Epic 3 (AI optimization + tests)

**Why Last:**
- Epic 2: Must have working read/write operations via Dispatcher first
- Epic 3: Must have tests and optimized AI before deploying to production
- Epic 4: Lambda deployment is final integration step

**Estimated Effort:**
- Lambda conversion: 6-8 hours (convert Express routes to Lambda handlers)
- Lambda deployment: 4-6 hours (deploy, configure, test)
- ASH integration: 2-4 hours (ASH team updates to call Lambdas)
- Testing: 4-6 hours (end-to-end integration testing)
- **Total:** 16-24 hours (~2-3 days)

---

## Alternatives Considered

### Alternative 1: API Gateway + Lambda
**Pros:** Full REST API, rate limiting, request validation
**Cons:** More expensive, more complex, unnecessary for internal service
**Decision:** Rejected - Lambda Function URLs sufficient for service-to-service calls

### Alternative 2: Single Lambda with Internal Routing
**Pros:** Simpler deployment (one Lambda), shared dependencies
**Cons:** ASH Express calls endpoints directly (no benefit to routing), harder to debug
**Decision:** Rejected - Multiple Lambdas clearer for direct calls

### Alternative 3: ECS Fargate (containerized Express)
**Pros:** Familiar Express environment, no Lambda limitations
**Cons:** Always-on cost, higher operational overhead, more expensive
**Decision:** Rejected - Lambda more cost-effective for variable traffic

### Alternative 4: Direct Express Integration
**Pros:** No network latency, simplest architecture
**Cons:** No access to ASH Express codebase
**Decision:** Rejected - Not possible (we don't control ASH Express)

---

## Success Criteria

**Lambda deployment successful when:**
- ✅ All 6 Lambda functions deployed with Function URLs
- ✅ ASH Express successfully calls Lambda endpoints via HTTPS
- ✅ End-to-end flow works: ASH → Lambda → Dispatcher → Google Ads
- ✅ Latency acceptable: <2s for fetch-assets, <5s for suggestions
- ✅ Error handling works: Lambda returns proper HTTP status codes
- ✅ Monitoring in place: CloudWatch logs, metrics, alarms
- ✅ Costs within budget: <$50/month for expected traffic

---

## Related Documentation

- **Integration Plan:** `docs/architecture/integration-summary-plan.md`
- **Epic 2:** Google Ads Integration via Dispatcher
- **Epic 3:** AI Quality & Production Readiness
- **Epic 4:** Lambda Deployment (to be created)
- **ADR-002:** Dispatcher-First Course Correction

---

## Approval

**Approved By:** Winston (Architect), Matt (Developer)
**Date:** 2025-11-10
**Status:** Accepted (pending Epic 4 implementation)

---

## Revision History

| Date | Version | Changes | Author |
|------|---------|---------|--------|
| 2025-11-10 | 1.0 | Initial ADR documenting Lambda service boundary decision | Winston (Architect) |

---

**END OF ADR-003**

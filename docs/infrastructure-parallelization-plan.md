# Infrastructure Parallelization Plan

**Created:** 2025-11-11
**Status:** Active
**Type:** Work Plan (Not an Epic)
**Purpose:** Document unblocked infrastructure work while Dispatcher endpoints are being built

---

## Context

**Situation:** Dispatcher endpoints are not ready for reading/writing Google Ads data. RAG integration potentially blocked.

**Problem:** Need to identify productive infrastructure work that can proceed in parallel while waiting for endpoints.

**Solution:** Focus on AWS infrastructure validation, Lambda deployment setup, and caching layer - all of which can be built and tested with mock data.

---

## Current Infrastructure State

### ✅ AWS Resources Provisioned

| Resource | Value | Status |
|----------|-------|--------|
| **ElastiCache Redis** | `newmarin-dev-redis.ggng2r.0001.use1.cache.amazonaws.com` | ✅ Ready |
| **DynamoDB Table** | `newmarin-dev-copyrefresh-jobs` | ✅ Ready |
| **S3 Bucket** | `newmarin-dev-copy-refresh-bucket` | ✅ Ready |
| **Lambda IAM Role** | `newmarin-dev-sam-service-role` | ✅ Ready |
| **VPC** | `vpc-0b97fea8c7fdee532` | ✅ Ready |
| **Private Subnets** | `subnet-009de94587aeac21b` | ✅ Ready |
| **Security Group** | `sg-0b180ca45f97047b6` | ✅ Ready |

**Source:** `env.allServicesAWS.env.md` (not tracked in git)

### ❌ Blocked Work

- Epic 2: Google Ads Integration (requires Dispatcher endpoints)
- Epic 5.2-5.3: Asset caching/sync (requires real data endpoints)
- Story 9.2: CSV export (requires functional data layer)
- RAG integration testing (Pinecone endpoints need validation)

---

## Unblocked Infrastructure Work

### Track 1: ElastiCache Redis Integration (Epic 5.1)

**Priority:** IMMEDIATE VALUE
**Effort:** 1-2 hours
**Epic Reference:** Epic 5, Story 5.1

**Why Start Here:**
- AWS Redis already provisioned ✅
- Validates production infrastructure
- Unblocks caching layer for ALL future work
- Can test with mock data (no endpoint dependency)

**Work Items:**
1. Test ElastiCache connection from local backend
   - Update backend/.env with REDIS_URL
   - Test connection with redis npm package
   - Verify accessibility from local machine
2. Implement cache.service.ts with Redis client
   - Create `backend/src/services/cache.service.ts`
   - Implement get/set/del/clear methods
   - Add connection pooling
3. Add graceful fallback to in-memory
   - Detect connection failures
   - Log warnings
   - Fall back to in-memory cache for development
4. Test TTL/expiration logic
   - Set TTL to 24 hours (86400 seconds)
   - Verify auto-expiration
   - Test with shorter TTL for quick validation
5. Document connection patterns
   - Update docs with Redis connection examples
   - Document fallback behavior
   - Add troubleshooting guide

**Deliverables:**
- [ ] `backend/src/services/cache.service.ts` with Redis client
- [ ] ElastiCache connection tested and working
- [ ] Graceful fallback to in-memory implemented
- [ ] TTL/expiration validated (24-hour default)
- [ ] Connection pattern documented

**Success Criteria:**
- ✅ Backend connects to ElastiCache from local machine
- ✅ Cache operations (get/set/del) working
- ✅ TTL expires cache after 24 hours
- ✅ Graceful fallback works when Redis unavailable
- ✅ No breaking changes to existing code

---

### Track 2: Lambda Infrastructure Setup (Epic 4.1)

**Priority:** CRITICAL PATH
**Effort:** 4-6 hours
**Epic Reference:** Epic 4, Story 4.1

**Why Critical:**
- Lambda deployment is production target
- Can build infrastructure WITHOUT real endpoints
- Enables parallel testing while endpoints being built
- Unblocks deployment pipeline

**Work Items:**
1. Install AWS SAM CLI locally
   - Install via Homebrew: `brew install aws-sam-cli`
   - Verify: `sam --version`
   - Configure AWS credentials
2. Create `lambda/template.yaml` (SAM template)
   - Define 6 Lambda functions (see list below)
   - Configure Function URLs for each Lambda
   - Set memory/timeout per function
3. Configure VPC/subnet/IAM from env.allServicesAWS.env.md
   - VPC ID: `vpc-0b97fea8c7fdee532`
   - Subnets: `subnet-009de94587aeac21b`
   - IAM Role: `newmarin-dev-sam-service-role`
   - Security Group: `sg-0b180ca45f97047b6`
4. Configure environment variables for each Lambda
   - Reference Redis endpoint
   - Reference DynamoDB table
   - Reference S3 bucket
   - Add Secrets Manager paths
5. Test local Lambda execution (SAM Local)
   - Run `sam build`
   - Run `sam local invoke` for each function
   - Test with mock events
6. Create deployment scripts
   - `lambda/deploy.sh` for staging
   - `lambda/rollback.sh` for rollback
   - Add CloudWatch log group creation

**Lambda Functions to Define:**

| Lambda Name | Memory | Timeout | Purpose |
|-------------|--------|---------|---------|
| `copy-refresh-fetch-assets` | 512MB | 30s | Fetch assets with filters/sorting/pagination |
| `copy-refresh-suggestions` | 1024MB | 60s | Generate RAG-powered suggestions |
| `copy-refresh-variants` | 512MB | 30s | Generate AI variants |
| `copy-refresh-apply-changes` | 512MB | 120s | Apply asset changes via Dispatcher |
| `copy-refresh-labels` | 512MB | 30s | Label assets |
| `copy-refresh-experiments` | 512MB | 60s | Create A/B test experiments |

**Deliverables:**
- [ ] `lambda/template.yaml` with 6 Lambda functions defined
- [ ] AWS SAM CLI installed and configured
- [ ] Lambda execution role configured with proper permissions
- [ ] VPC/subnet/security group configured
- [ ] Environment variables configured
- [ ] Local Lambda execution tested (SAM Local)
- [ ] Deployment scripts created

**Success Criteria:**
- ✅ `sam build` succeeds
- ✅ `sam local invoke` works for all 6 functions
- ✅ Lambda functions can access ElastiCache (via VPC)
- ✅ CloudWatch log groups created
- ✅ Deployment script works (dry-run)

---

### Track 3: Lambda Handler Structure (Epic 4.2 Prep)

**Priority:** PARALLEL (after Track 2)
**Effort:** 3-4 hours
**Epic Reference:** Epic 4, Story 4.2

**Why Now:**
- Structure can be built with mock responses
- Tests infrastructure without real endpoints
- Enables smoke testing deployment pipeline
- Ready to plug in real logic when endpoints ship

**Work Items:**
1. Create 6 Lambda handler files with mock responses
   - `lambda/fetch-assets/index.ts` → returns mock assets
   - `lambda/suggestions/index.ts` → returns mock suggestions
   - `lambda/variants/index.ts` → returns mock variants
   - `lambda/apply-changes/index.ts` → returns success message
   - `lambda/labels/index.ts` → returns success message
   - `lambda/experiments/index.ts` → returns success message
2. Implement JWT validation structure
   - Create `lambda/layers/utils/auth.ts`
   - Add JWT validation (using jsonwebtoken)
   - Extract customer ID from JWT claims
   - Return 401 for invalid/expired tokens
3. Add error handling patterns
   - Create `lambda/layers/utils/errors.ts`
   - Standardize error responses (400, 401, 500)
   - Add request validation
   - Add structured logging
4. Create shared Lambda layers
   - `lambda/layers/utils/` (auth, errors, logging)
   - `lambda/layers/types/` (TypeScript types)
   - Update template.yaml to reference layers
5. Write local tests with mock events
   - Create test events for each Lambda
   - Test with valid/invalid JWT
   - Test error scenarios
   - Verify response format

**Deliverables:**
- [ ] 6 Lambda handler files with mock responses
- [ ] JWT validation implemented in shared layer
- [ ] Error handling standardized across all handlers
- [ ] Shared Lambda layers created (utils, types)
- [ ] Local tests passing for all handlers

**Success Criteria:**
- ✅ All 6 Lambda handlers return proper mock responses
- ✅ JWT validation rejects invalid tokens (401)
- ✅ Error handling returns proper HTTP status codes
- ✅ Shared layers reduce code duplication
- ✅ Local tests pass with `sam local invoke`

---

### Track 4: MongoDB Atlas Migration (Epic 4.0) - OPTIONAL

**Priority:** OPTIONAL (can defer)
**Effort:** 6-8 hours
**Epic Reference:** Epic 4, Story 4.0

**Why Consider:**
- Removes Pinecone third-party dependency ($70/month savings)
- Inside AWS ecosystem (secure, fast)
- No endpoint dependency for setup
- Production-grade vector database

**Why Optional:**
- Pinecone is working fine for now
- Adds complexity to deployment
- Can migrate later without disruption
- Not blocking any critical path

**Work Items:**
1. Provision MongoDB Atlas M10 cluster
   - Create cluster with Vector Search support
   - Configure network access (AWS VPC peering or IP whitelist)
   - Create database: `copy-refresh`
   - Create vector search index (1536 dimensions, cosine similarity)
2. Create vector service interface (IVectorService)
   - Abstract interface for vector operations
   - Support for both Pinecone and MongoDB
   - Factory pattern for provider selection
3. Implement MongoDB vector service
   - `backend/src/services/vector/mongodb.service.ts`
   - Implement upsert, query, delete operations
   - Per-account collection strategy (replaces Pinecone namespaces)
4. Test vector search locally
   - Generate test embeddings
   - Upsert to MongoDB
   - Query for similarity matches
   - Verify performance (<500ms)
5. Create migration script from Pinecone
   - `backend/src/scripts/migrate-to-mongodb.ts`
   - Fetch all vectors from Pinecone
   - Batch upsert to MongoDB
   - Validate data integrity

**Deliverables:**
- [ ] MongoDB Atlas cluster provisioned
- [ ] IVectorService interface created
- [ ] MongoDB vector service implemented
- [ ] Vector search tested and validated
- [ ] Migration script from Pinecone created
- [ ] Environment variable `VECTOR_DB_PROVIDER` added

**Success Criteria:**
- ✅ MongoDB Atlas cluster accessible from AWS
- ✅ Vector search index created (1536 dimensions)
- ✅ Query performance comparable to Pinecone (<500ms)
- ✅ Migration script successfully moves data
- ✅ Can switch between Pinecone/MongoDB via env var

**Recommendation:** DEFER until after Tracks 1-3 complete. Pinecone works fine for MVP.

---

## Execution Timeline

**Recommended Sequence:**

```
Day 1 (2-3 hours):
├─ Track 1: ElastiCache Integration (1-2h)
└─ Start Track 2: Lambda Infrastructure (1h)

Day 2 (6-8 hours):
├─ Complete Track 2: Lambda Infrastructure (3-5h)
└─ Track 3: Lambda Handler Structure (3-4h)

Optional (Day 3-4):
└─ Track 4: MongoDB Atlas Migration (6-8h) [DEFER]
```

**Total Critical Path:** 8-12 hours
**Total with Optional:** 14-20 hours

---

## Success Metrics

**Infrastructure Validated When:**
- ✅ ElastiCache Redis connection working from local backend
- ✅ All 6 Lambda functions defined in SAM template
- ✅ Lambda local execution tested with SAM CLI
- ✅ Mock handlers return proper responses
- ✅ JWT validation working
- ✅ Deployment scripts ready

**Production Ready When (after endpoints ship):**
- ✅ Lambda handlers connected to real services (Dispatcher, Pinecone, OpenRouter)
- ✅ Deployed to AWS staging environment
- ✅ End-to-end testing complete
- ✅ Monitoring/logging configured

---

## What You'll Have After This Plan

### Immediately (Tracks 1-3):
- ✅ Production Redis caching layer working
- ✅ Complete Lambda deployment infrastructure
- ✅ 6 Lambda functions with mock responses (ready for real logic)
- ✅ Local testing with SAM CLI
- ✅ Deployment pipeline ready
- ✅ AWS services integration validated
- ✅ 8-12 hours of productive work while endpoints blocked

### Later (Track 4 - Optional):
- ✅ MongoDB Atlas vector database (Pinecone replacement)
- ✅ $70/month cost savings
- ✅ No third-party vector DB dependency

---

## Related Documentation

- **Epic 4:** Lambda Deployment (`docs/prd/epic-4-lambda-deployment.md`)
- **Epic 5:** Redis Caching Infrastructure (`docs/prd/epic-5-redis-caching-infrastructure.md`)
- **Story 5.1:** Set Up Redis Cache (`docs/stories/5.0.setup-redis-cache.md`)
- **AWS Infrastructure:** `env.allServicesAWS.env.md` (not tracked in git)
- **Architecture:** `docs/architecture.md`

---

## Next Steps After Completion

Once Dispatcher endpoints are ready:

1. **Integrate Real Services:**
   - Replace mock responses in Lambda handlers
   - Connect to Dispatcher API
   - Connect to Pinecone/OpenRouter
   - Test with real Google Ads data

2. **Deploy to AWS:**
   - Run `sam deploy` to staging
   - Validate Lambda→ElastiCache→Dispatcher flow
   - Monitor CloudWatch logs
   - Performance test

3. **Complete Epic 2:**
   - Google Ads Integration via Dispatcher
   - Background sync worker
   - Production validation

---

**Document Owner:** BMad Orchestrator
**Last Updated:** 2025-11-11
**Status:** Active - Ready to Execute

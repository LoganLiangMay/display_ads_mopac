# Epic 3: AWS Secrets Migration (OpenRouter + Pinecone)

**Epic ID:** Epic 3
**Status:** Complete ✅
**Priority:** P1
**Created:** 2025-11-10
**Updated:** 2025-11-11 (Stories 3.1 & 3.2 complete, integration docs updated)
**Target Phase:** Phase 3 (Infrastructure)
**Story Points:** 5
**Estimated Effort:** 3-4 hours dev + 1-2 hours testing
**Prerequisites:** Epic 2 (Google Ads Integration via Dispatcher) must be complete

---

## Epic Summary

Migrate OpenRouter and Pinecone API credentials from local .env files to AWS Secrets Manager, consolidate AI infrastructure through OpenRouter gateway, and align with Newmarin AWS service architecture.

**Core Value:** Secure credential management + centralized AI infrastructure for production readiness.

---

## Business Value

**Problem Statement:**
- API keys hardcoded in .env files (security risk)
- Direct OpenAI integration creates vendor lock-in
- No centralized dashboard for AI usage/costs
- Pinecone credentials not aligned with AWS Secrets Manager strategy

**Impact:**
- **Security Risk:** API keys in .env files could be committed to Git
- **Vendor Lock-in:** Direct OpenAI dependency limits flexibility
- **Monitoring Gap:** No unified view of AI usage across services
- **Production Readiness:** Not using AWS Secrets Manager like other services

**Success Metrics:**
- ✅ All API keys migrated to AWS Secrets Manager (OpenRouter, Pinecone)
- ✅ All AI calls migrated to OpenRouter (100% consolidation)
- ✅ Zero credentials in .env files
- ✅ Zero regressions in quality or latency

---

## Architecture Evolution

### **Current State (End of Epic 2):**
```
React Frontend → Express Backend → Dispatcher → Google Ads API
  (localhost)      (localhost)     (read + write via batch jobs)
                      ↓
                 OpenAI API (direct)
                 - Embeddings
                 - Completions
                      ↓
                 Pinecone (with .env keys)

Credentials:
- OPENAI_API_KEY in .env (local only)
- PINECONE_API_KEY in .env (local only)
- PINECONE_ENVIRONMENT in .env (local only)
```

### **Target State (End of Epic 3):**
```
React Frontend → Express Backend → Dispatcher
  (localhost)      (localhost)        ↓
                        ↓        Google Ads API
                  OpenRouter Gateway
                        ↓
                  OpenAI Models
                  - text-embedding-3-small
                  - gpt-4o-mini
                        ↓
                  Pinecone (RAG embeddings)

Credentials (AWS Secrets Manager):
- /sam/dev/openrouter/api-key
- /sam/dev/pinecone/api-key
- /sam/dev/pinecone/environment

AI Infrastructure:
- ✅ Consolidated through OpenRouter (unified gateway)
- ✅ Secure credential management (AWS Secrets Manager)
- ✅ Centralized monitoring dashboard
- ✅ Reduced vendor lock-in
```

---

## User Stories

### Story 3.1: Migrate to AWS Secrets Manager

**Priority:** P1
**Story Points:** 2
**Effort:** 1-2 hours dev + 1 hour testing

**As a** developer
**I want** to migrate API credentials from .env to AWS Secrets Manager
**So that** we follow AWS best practices and eliminate hardcoded secrets

**Acceptance Criteria:**
- [x] When services start up
- [x] Then OpenRouter API key is retrieved from AWS Secrets Manager
- [x] And Pinecone API key is retrieved from AWS Secrets Manager
- [x] And Pinecone environment is retrieved from AWS Secrets Manager
- [x] And no API keys exist in .env files
- [x] And local development still works with fallback to .env

**Status:** ✅ Complete - See `docs/stories/3.1.aws-secrets-migration.md` for implementation details.

**Technical Changes:**

**1. Create AWS Secrets (if not already created):**

```bash
# OpenRouter API Key
aws secretsmanager create-secret \
  --name "/sam/dev/openrouter/api-key" \
  --secret-string '{"api_key":"sk-or-v1-..."}'

# Pinecone API Key
aws secretsmanager create-secret \
  --name "/sam/dev/pinecone/api-key" \
  --secret-string '{"api_key":"your-pinecone-key"}'

# Pinecone Environment
aws secretsmanager create-secret \
  --name "/sam/dev/pinecone/environment" \
  --secret-string '{"env":"us-east1-gcp"}'
```

**2. Create Secrets Manager Service:**

```typescript
// backend/src/services/secrets.service.ts (NEW FILE)
import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';

const client = new SecretsManagerClient({ region: process.env.AWS_REGION || 'us-east-1' });

interface SecretCache {
  [key: string]: { value: string; timestamp: number };
}

const cache: SecretCache = {};
const CACHE_TTL = 3600000; // 1 hour

export async function getSecret(secretName: string): Promise<string> {
  // Check cache first
  const cached = cache[secretName];
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.value;
  }

  // For local development, fallback to .env
  if (process.env.NODE_ENV === 'development' || !process.env.AWS_REGION) {
    console.warn(`[SECRETS] Local dev mode - using .env for ${secretName}`);
    return process.env[secretName.split('/').pop()?.toUpperCase() || ''] || '';
  }

  try {
    const command = new GetSecretValueCommand({ SecretId: secretName });
    const response = await client.send(command);
    const secret = JSON.parse(response.SecretString || '{}');
    const value = secret.api_key || secret.env || '';

    // Cache the result
    cache[secretName] = { value, timestamp: Date.now() };

    return value;
  } catch (error) {
    console.error(`[SECRETS] Failed to retrieve ${secretName}:`, error);
    throw new Error(`Failed to retrieve secret: ${secretName}`);
  }
}
```

**3. Update Services to Use Secrets Manager:**

```typescript
// backend/src/services/openai.service.ts
import OpenAI from 'openai';
import { getSecret } from './secrets.service';

let openaiClient: OpenAI | null = null;

async function getOpenAIClient(): Promise<OpenAI> {
  if (openaiClient) return openaiClient;

  const apiKey = await getSecret('/sam/dev/openrouter/api-key');

  openaiClient = new OpenAI({
    apiKey,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: {
      'HTTP-Referer': process.env.OPENROUTER_REFERER || 'https://copy-refresh.app',
      'X-Title': 'Copy Refresh - Asset Optimization'
    }
  });

  return openaiClient;
}

// Update all functions to use getOpenAIClient()
export async function generateVariants(original: string): Promise<string[]> {
  const openai = await getOpenAIClient();
  const response = await openai.chat.completions.create({
    model: 'openai/gpt-4o-mini', // OpenRouter prefix
    // ... rest of config
  });
  // ... rest of logic
}
```

```typescript
// backend/src/services/pinecone.service.ts
import { Pinecone } from '@pinecone-database/pinecone';
import { getSecret } from './secrets.service';

let pineconeClient: Pinecone | null = null;

async function getPineconeClient(): Promise<Pinecone> {
  if (pineconeClient) return pineconeClient;

  const apiKey = await getSecret('/sam/dev/pinecone/api-key');
  const environment = await getSecret('/sam/dev/pinecone/environment');

  pineconeClient = new Pinecone({
    apiKey,
    environment
  });

  return pineconeClient;
}

// Update all functions to use getPineconeClient()
export async function queryEmbeddings(vector: number[]): Promise<any> {
  const pinecone = await getPineconeClient();
  const index = pinecone.index('copy-refresh-headlines');
  return await index.query({ vector, topK: 10 });
}
```

**4. Update Environment Variables:**

```bash
# .env - Local development ONLY (git-ignored)
# These are fallbacks when NODE_ENV=development
OPENROUTER_API_KEY=sk-or-v1-...  # Fallback for local dev
OPENROUTER_REFERER=https://copy-refresh.app
PINECONE_API_KEY=your-key         # Fallback for local dev
PINECONE_ENVIRONMENT=us-east1-gcp # Fallback for local dev

# Production uses AWS Secrets Manager paths:
# /sam/dev/openrouter/api-key
# /sam/dev/pinecone/api-key
# /sam/dev/pinecone/environment
```

```bash
# .env.example - Updated template
# AWS Configuration (required for production)
AWS_REGION=us-east-1

# Local Development Fallbacks (NOT used in production)
OPENROUTER_API_KEY=sk-or-v1-your-key-here
OPENROUTER_REFERER=https://copy-refresh.app
PINECONE_API_KEY=your-pinecone-key-here
PINECONE_ENVIRONMENT=us-east1-gcp

# Production credentials managed via AWS Secrets Manager:
# /sam/dev/openrouter/api-key
# /sam/dev/pinecone/api-key
# /sam/dev/pinecone/environment
```

**5. Install AWS SDK:**

```bash
npm install @aws-sdk/client-secrets-manager
```

**Files to Create:**
- `backend/src/services/secrets.service.ts`

**Files to Update:**
- `backend/src/services/openai.service.ts` - Use getSecret() for OpenRouter
- `backend/src/services/embedding.service.ts` - Use getSecret() for OpenRouter
- `backend/src/services/pinecone.service.ts` - Use getSecret() for Pinecone
- `backend/package.json` - Add AWS SDK dependency
- `backend/.env.example` - Update with new format
- `docs/integration-guide.md` - Document secrets setup (if exists)

**Testing:**

**1. Local Development Test:**
```bash
# Set NODE_ENV=development
export NODE_ENV=development
npm start

# Verify: Falls back to .env credentials
# Verify: All AI functionality works
```

**2. AWS Secrets Manager Test:**
```bash
# Unset NODE_ENV (production mode)
unset NODE_ENV
export AWS_REGION=us-east-1

npm start

# Verify: Retrieves secrets from AWS Secrets Manager
# Verify: All AI functionality works
```

**3. Manual API Tests:**
```bash
# Generate variants
curl -X POST http://localhost:3001/api/variants \
  -H "Content-Type: application/json" \
  -d '{"original": "Buy Now"}'

# Generate suggestions (tests Pinecone)
curl -X POST http://localhost:3001/api/suggestions \
  -H "Content-Type: application/json" \
  -d '{"assetIds": ["123"], "optimizationMetric": "ROAS"}'
```

**Success Metrics:**
- ✅ Secrets retrieved from AWS Secrets Manager in production mode
- ✅ Fallback to .env works in local development
- ✅ All AI functionality works with secrets
- ✅ Zero credentials in .env files (production)

---

### Story 3.2: Migrate to OpenRouter

**Priority:** P1
**Story Points:** 3
**Effort:** 2-3 hours dev + 1 hour testing

**As a** developer
**I want** to migrate AI calls from OpenAI direct to OpenRouter unified API
**So that** we consolidate AI calls through a single gateway, reduce vendor lock-in, and align with ASH integration architecture

**Acceptance Criteria:**
- [x] When making embedding requests
- [x] Then requests go through OpenRouter API gateway
- [x] And OpenAI embeddings are accessed via OpenRouter
- [x] When generating completions (variants, suggestions)
- [x] Then requests go through OpenRouter API gateway
- [x] And responses are identical to direct OpenAI calls
- [x] When running manual tests
- [x] Then all AI functionality works with OpenRouter
- [x] And no regressions in quality or latency

**Status:** ✅ Complete - See `docs/stories/3.2.migrate-to-openrouter.md` for implementation details.

**Technical Changes:**

**1. Update Model Names (OpenRouter Prefix):**

```typescript
// backend/src/services/openai.service.ts
// Completions - Before
model: 'gpt-4o-mini'

// Completions - After
model: 'openai/gpt-4o-mini'

// backend/src/services/embedding.service.ts
// Embeddings - Before
model: 'text-embedding-3-small'

// Embeddings - After
model: 'openai/text-embedding-3-small'
```

**Note:** The OpenRouter client initialization is already handled in Story 3.1's `getOpenAIClient()` function.

**Files to Update:**
- `backend/src/services/openai.service.ts` - Update model names with 'openai/' prefix
- `backend/src/services/embedding.service.ts` - Update model name with 'openai/' prefix

**Testing:**

**1. Embedding API Test (Manual):**
```bash
# Generate embedding for test headline
curl -X POST http://localhost:3001/api/embed \
  -H "Content-Type: application/json" \
  -d '{"text": "Test headline"}'

# Verify: Returns 1536-dim vector
# Verify: Response time similar to OpenAI direct
```

**2. Completion API Test (Manual):**
```bash
# Generate variants for test headline
curl -X POST http://localhost:3001/api/variants \
  -H "Content-Type: application/json" \
  -d '{"original": "Buy Now"}'

# Verify: Returns 3 variants
# Verify: All variants ≤30 characters
# Verify: Quality similar to OpenAI direct
```

**3. Integration Test (Manual):**
- Generate suggestions for 5 assets via UI
- Verify RAG pipeline works end-to-end (embedding → Pinecone → ranking)
- Verify response time <5s (same as OpenAI direct)
- Verify suggestion quality is identical

**4. Cost Comparison:**
- Run 100 variant requests through OpenRouter
- Compare costs: OpenAI direct vs OpenRouter
- Log usage data for 1 week to validate pricing

**Rollback Plan:**
```typescript
// If issues, revert to OpenAI direct:
// 1. Remove baseURL from getOpenAIClient() (use default)
// 2. Remove 'openai/' prefix from model names
// 3. Change secret path back to direct OpenAI key (if needed)
// 4. Deploy rollback (< 5 minutes)
```

**Known Considerations:**
- OpenRouter adds ~50-100ms latency (routing overhead)
- OpenRouter pricing may differ slightly from OpenAI direct
- OpenRouter provides unified dashboard for all AI usage
- Maintains OpenAI SDK compatibility (no code changes needed besides config)

**Success Metrics:**
- ✅ All embedding requests route through OpenRouter
- ✅ All completion requests route through OpenRouter
- ✅ Response latency within 10% of OpenAI direct (<5.5s for 10 assets)
- ✅ Suggestion quality unchanged (manual review of 20 samples)
- ✅ OpenRouter dashboard shows usage data

---

## Dependencies

**Blocks:**
- Epic 6: AI Optimization & Replace Losers Logic (needs OpenRouter + secure secrets as foundation)

**Blocked By:**
- Epic 2 (Google Ads Integration via Dispatcher) - must complete first

**Related:**
- Epic 1: Code Quality & Bug Fixes (Phase 1)
- Epic 8: Technical Debt & Testing Infrastructure (will add unit tests)
- ADR-001: Improvement-Focused Refactor
- `env.allServicesAWS.env.md` - AWS infrastructure reference

---

## Technical Notes

**Architecture Impact:**
- Consolidates AI infrastructure through OpenRouter
- Aligns with AWS Secrets Manager strategy (like other Newmarin services)
- Reduces vendor lock-in
- No changes to business logic
- Maintains OpenAI SDK compatibility

**Performance Impact:**
- Minimal: OpenRouter adds ~50-100ms latency (acceptable)
- Secret caching: 1-hour TTL reduces AWS API calls
- Monitoring: OpenRouter dashboard shows usage/cost in real-time

**Security Impact:**
- Positive: No API keys in .env files (production)
- Positive: Secrets managed centrally in AWS Secrets Manager
- Positive: IAM role-based access to secrets

**Breaking Changes:**
- None (internal infrastructure changes only)

---

## Testing Strategy

**Manual Testing:**
- Generate 100 variants, verify quality unchanged
- Monitor OpenRouter dashboard for usage/cost
- Test embedding generation via API
- Test completion generation via API
- Full RAG pipeline test with UI
- Verify secrets retrieved from AWS Secrets Manager

**Regression Testing:**
- Generate suggestions for 5 assets
- Compare results to previous OpenAI direct integration
- Verify no quality degradation

**Security Testing:**
- Verify no API keys in .env files (production)
- Verify secrets retrieved from AWS Secrets Manager
- Verify fallback to .env works (local dev only)

---

## Performance Benchmarks

**Target (After OpenRouter + Secrets):**
| Metric | Current (OpenAI Direct) | Target (OpenRouter) | Acceptable Variance |
|--------|------------------------|---------------------|---------------------|
| Avg response time | 2-3s | <5.5s | +10% acceptable |
| Success rate | 92% | ≥92% | No degradation |
| Suggestion quality | Manual baseline | Same quality | Manual review |
| Secret retrieval | N/A | <100ms (cached) | First call only |

---

## Rollout Plan

**Phase 3.1:** Deploy secrets service to local dev
**Phase 3.2:** Test secrets retrieval (AWS Secrets Manager)
**Phase 3.3:** Deploy OpenRouter migration
**Phase 3.4:** Run manual tests to validate functionality
**Phase 3.5:** Deploy to staging (if exists)
**Phase 3.6:** A/B test for 1 week to validate quality/latency
**Phase 3.7:** Deploy to production and monitor

**Rollback Plan:**
- Revert to OpenAI direct via config change
- Revert to .env credentials (temporary)
- Deploy rollback within 5 minutes if issues detected

---

## Success Criteria

**Epic 3 Complete When:**
- ✅ All API keys migrated to AWS Secrets Manager
- ✅ All AI calls migrated to OpenRouter (100% consolidation)
- ✅ All manual tests pass with OpenRouter + Secrets Manager
- ✅ Zero regressions detected
- ✅ Response latency within acceptable range (<5.5s)
- ✅ Suggestion quality unchanged (manual review)
- ✅ OpenRouter dashboard shows usage data
- ✅ Zero credentials in .env files (production)
- ✅ Deployed to production and stable

---

## Cost-Benefit Analysis

**Investment:**
- Dev time: 3-4 hours
- Testing time: 1-2 hours
- Total: ~4-6 hours

**Benefits:**
- Secure credential management (AWS Secrets Manager)
- Reduced vendor lock-in (can switch to other providers via OpenRouter)
- Centralized AI monitoring dashboard
- Foundation for multi-model support (future)
- Easier cost tracking and optimization
- Production-ready security posture

---

## Out of Scope (Epic 3)

**NOT doing in this epic:**
- ❌ Prompt optimization (deferred to Epic 6)
- ❌ Character limit pre-enforcement (deferred to Epic 6)
- ❌ Structured output (deferred to Epic 6)
- ❌ Rate limiting (deferred to Epic 6)
- ❌ Unit test framework (deferred to Epic 8)
- ❌ Integration documentation (deferred to Epic 6)
- ❌ Lambda deployment (Epic 4)
- ❌ Cloud deployment (staying on localhost)

**DOING in this epic:**
- ✅ Migrate to AWS Secrets Manager (OpenRouter + Pinecone)
- ✅ Migrate to OpenRouter gateway
- ✅ Continue using OpenAI models (via OpenRouter, not direct)

---

## Next Steps (After Epic 3)

1. **Epic 6: AI Optimization & Replace Losers Logic** - Optimize prompts, build suggestion system
2. **Epic 8: Technical Debt & Testing** - Add unit tests, cleanup
3. **Epic 4: Lambda Deployment** - Deploy as Lambda service

---

## Related Documentation

- **Epic 2:** Google Ads Integration via Dispatcher
- **Epic 6:** AI Optimization & Replace Losers Logic
- **Epic 8:** Technical Debt & Testing Infrastructure
- **ADR-001:** Improvement-Focused Refactor
- **ADR-003:** Lambda Service Boundary
- **env.allServicesAWS.env.md:** AWS infrastructure reference
- **OpenRouter Docs:** https://openrouter.ai/docs
- **AWS Secrets Manager Docs:** https://docs.aws.amazon.com/secretsmanager/

---

## Implementation Summary

**Stories Completed:** 2 of 2
- ✅ **Story 3.1:** AWS Secrets Manager Migration (Complete)
- ✅ **Story 3.2:** OpenRouter Migration (Complete)

**Key Deliverables:**
1. **`backend/src/services/secrets.service.ts`** - AWS Secrets Manager integration with 1-hour cache
2. **Updated OpenAI Service** - Lazy initialization with OpenRouter configuration
3. **Updated Pinecone Service** - Lazy initialization with AWS Secrets Manager
4. **Updated Embedding Service** - Uses shared OpenAI client getter
5. **`backend/.env.example`** - Comprehensive template with AWS Secrets Manager documentation
6. **Integration Documentation** - Updated `INTEGRATOR_GUIDE.md` Section 5.2 and `INTEGRATOR_APPENDIX_AGENT.md`

**Production Readiness:**
- ✅ All secrets retrieved from AWS Secrets Manager (`/sam/dev/*` paths)
- ✅ Local development fallback to `.env` when `NODE_ENV=development`
- ✅ OpenRouter gateway consolidation (unified AI monitoring)
- ✅ Manual testing complete (both AWS mode and local dev mode)
- ✅ Integration guide aligned with implementation

**Deployment Notes:**
- Secrets created in AWS Secrets Manager: `/sam/dev/openrouter/api-key`, `/sam/dev/pinecone/api-key`, `/sam/dev/pinecone/environment`
- Lambda execution role will need IAM permissions: `secretsmanager:GetSecretValue` on `/sam/dev/*`
- No code changes needed for Lambda deployment - service already production-ready

---

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-11 | 5.0 | Epic complete - Stories 3.1 & 3.2 implemented, integration docs updated | John (PM) |
| 2025-11-10 | 4.0 | Added Pinecone migration + AWS Secrets Manager for all credentials | John (PM) |
| 2025-11-10 | 3.0 | Slimmed to ONLY OpenRouter migration | John (PM) |
| 2025-11-10 | 2.0 | Reorganized to focus on testing + OpenRouter only | John (PM) |
| 2025-11-10 | 1.1 | Added Story 3.7: Migrate to OpenRouter | Bob (Scrum Master) |
| 2025-11-10 | 1.0 | Combined Epic 3 (AI Quality) + Epic 4 (Testing) | Winston (Architect) |

---

**END OF EPIC 3 - AWS SECRETS MIGRATION** ✅

# Epic: Testing & Dispatcher Migration

**Epic ID:** Refactor-4
**Status:** Not Started
**Priority:** P1 - HIGH
**Created:** 2025-11-09
**Target Phase:** Phase 4 (Testing & Dispatcher Integration)
**Story Points:** 10-12
**Estimated Effort:** 8-12 hours dev + 3-4 hours testing
**Prerequisites:** Epic Refactor-2 (Google Ads API Integration) must be complete

---

## Epic Summary

Establish automated testing framework, migrate from direct Google Ads API integration to Dispatcher-based integration, and prepare frontend components for integration into existing application (Wednesday-Friday). This epic enables test coverage for reliability, centralized Google Ads API access via Dispatcher, and clean frontend integration.

---

## Business Value

**Problem Statement:**
- No automated tests (YOLO mode) - manual testing slows development and risks regressions
- Direct Google Ads API integration requires OAuth credentials stored in `.env` file (not scalable/secure)
- Dispatcher provides centralized authentication, rate limiting, and monitoring
- Frontend needs to be prepared for integration into existing application (Wednesday-Friday)

**Impact:**
- **Quality:** Automated tests catch regressions early
- **Velocity:** Developers ship faster with confidence in test coverage
- **Security:** Remove OAuth credentials from app, use Dispatcher auth
- **Reliability:** Dispatcher handles rate limiting and retries + tests validate core flows
- **Monitoring:** Centralized logging via Dispatcher
- **Integration:** Frontend components ready for seamless integration into existing app

**Success Metrics:**
- ✅ Unit test framework established (Vitest for frontend + backend)
- ✅ Critical paths covered by tests (>50% coverage on services)
- ✅ Tests run successfully with `npm test`
- ✅ Backend connects to Dispatcher (or feature-flagged for when it's fixed)
- ✅ Remove Google Ads OAuth credentials from app
- ✅ Frontend components exported and documented for integration
- ✅ Integration guide complete for Wednesday-Friday integration work

---

## Architecture Evolution

### **Current State (Phase 2-3 - Direct API):**
```
React Frontend → Express Backend → Google Ads API (via google-ads-api npm)
  (localhost)      (localhost)            ↓
                                    OAuth Credentials (env var)
```

### **Target State (Phase 4 - Dispatcher Integration):**
```
React Frontend → Express Backend → Dispatcher → Google Ads API
  (localhost)      (localhost)          ↓
                              Dispatcher Auth Token

Frontend Integration (Wed-Fri):
Existing App → Copy Refresh Components → Express Backend (localhost) → Dispatcher
```

---

## User Stories

### Execution Order

**CRITICAL:** Stories must be executed in this specific order:

| Execution Order | Story | Why This Order |
|-----------------|-------|----------------|
| **1st** | Story 4.1: Implement Unit Test Framework | Foundation - needed to test all other stories |
| **2nd** | Story 4.2: Migrate to Dispatcher Integration | Core MVP goal - Google Ads API via Dispatcher |
| **3rd** | Story 4.3: Prepare Frontend for Integration | Prep components for Wed-Fri integration into existing app |
| **4th** | Story 4.4: Add Integration Documentation | Document how to integrate frontend (no cloud deployment needed) |

---

### Story 4.1: Implement Unit Test Framework

**Priority:** P0 - CRITICAL
**Story Points:** 5-6
**Effort:** 4-6 hours dev + 2 hours writing initial tests

**As a** developer
**I want** an automated unit test framework for frontend and backend
**So that** I can catch regressions early, ship with confidence, and improve code quality

**Acceptance Criteria:**
- [ ] Wait for Dispatcher to be fixed (prerequisite)
- [ ] Get Dispatcher auth credentials from team
- [ ] Create `backend/src/services/dispatcher.service.ts`
- [ ] Replace google-ads.service.ts calls with Dispatcher endpoints
- [ ] Update `fetchAssets()` to use Dispatcher `/search` endpoint
- [ ] Update `applyChanges()` to use Dispatcher `/batch-jobs` endpoint
- [ ] Remove Google Ads OAuth credentials from `.env`
- [ ] Test with Dispatcher (verify same functionality as direct API)

**Technical Implementation:**
```typescript
// backend/src/services/dispatcher.service.ts
import axios from 'axios';

const DISPATCHER_BASE_URL = process.env.DISPATCHER_BASE_URL!;
const DISPATCHER_AUTH_TOKEN = process.env.DISPATCHER_AUTH_TOKEN!;
const CUSTOMER_ID = process.env.GOOGLE_ADS_CUSTOMER_ID!;

export async function dispatcherRequest(
  endpoint: string,
  method: 'GET' | 'POST',
  body?: any
) {
  const url = `${DISPATCHER_BASE_URL}${endpoint}`;

  const response = await axios({
    url,
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DISPATCHER_AUTH_TOKEN}`,
    },
    data: body,
  });

  return response.data;
}

export async function fetchAssetsViaDispatcher(dateRange: string = 'LAST_30_DAYS') {
  const query = `/* GAQL query */`;

  const response = await dispatcherRequest(
    '/api/v2/dispatcher/google/search',
    'POST',
    {
      customerId: CUSTOMER_ID,
      query,
      pageSize: 1000,
    }
  );

  return response.results.map(mapToAsset);
}
```

**Migration Plan:**
1. Keep existing google-ads.service.ts as fallback
2. Add feature flag: `USE_DISPATCHER=true|false`
3. Test Dispatcher integration in staging
4. Gradually migrate all endpoints
5. Remove google-ads.service.ts after full migration

**Files to Create:**
- `backend/src/services/dispatcher.service.ts`

**Files to Update:**
- `backend/src/routes/api.ts` (switch to Dispatcher calls)
- `.env` (add DISPATCHER_BASE_URL, DISPATCHER_AUTH_TOKEN; remove Google Ads OAuth)

**Testing:**
1. Set `USE_DISPATCHER=true`
2. Verify all endpoints work (fetch assets, apply changes)
3. Compare results with direct API (should match)
4. Verify OAuth credentials removed from `.env`

---

### Story 4.2: Deploy Backend to Cloud

**Priority:** P1
**Story Points:** 3-4 (depends on platform choice)
**Effort:** 2-4 hours deployment + 1 hour testing

**As a** developer
**I want** the Express backend deployed to a cloud platform
**So that** it's accessible from anywhere and can scale

**Acceptance Criteria:**
- [ ] Choose deployment platform (AWS ECS, Render, Railway, Fly.io, etc.)
- [ ] Set up deployment configuration (Dockerfile, cloud config)
- [ ] Configure environment variables in cloud platform
- [ ] Deploy backend to cloud
- [ ] Verify health check endpoint works
- [ ] Update frontend to point to cloud backend URL

**Platform Options:**

**Option A: AWS ECS (Recommended for Enterprise)**
- Pros: Scalable, integrates with AWS ecosystem, professional
- Cons: More complex setup, higher cost
- Effort: 4 hours

**Option B: Render.com (Recommended for MVP)**
- Pros: Super easy, free tier, auto-deploy from Git
- Cons: Cold starts, limited free tier
- Effort: 2 hours

**Option C: Railway.app**
- Pros: Easy, good free tier, fast
- Cons: Less known, smaller community
- Effort: 2 hours

**Option D: Fly.io**
- Pros: Edge deployment, fast, good DX
- Cons: Pricing can be confusing
- Effort: 2-3 hours

**Deployment Steps (Example: Render.com):**
1. Create `Dockerfile` in backend/
   ```dockerfile
   FROM node:20-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --production
   COPY . .
   RUN npm run build
   EXPOSE 3001
   CMD ["node", "dist/server.js"]
   ```

2. Create Render service:
   - Connect GitHub repo
   - Set root directory: `backend`
   - Set build command: `npm install && npm run build`
   - Set start command: `node dist/server.js`
   - Add environment variables

3. Deploy and test

**Files to Create:**
- `backend/Dockerfile`
- `backend/.dockerignore`
- `backend/render.yaml` (if using Render)

**Files to Update:**
- `frontend/.env` (update VITE_API_URL to cloud backend URL)

**Testing:**
1. Access backend health check: `https://your-app.onrender.com/health`
2. Test API endpoints from Postman
3. Test frontend → backend integration

---

### Story 4.3: Deploy Frontend to Cloud

**Priority:** P1
**Story Points:** 2
**Effort:** 1-2 hours deployment + 30 min testing

**As a** developer
**I want** the React frontend deployed to a cloud platform
**So that** users can access it from anywhere

**Acceptance Criteria:**
- [ ] Choose frontend hosting (Vercel, Netlify, AWS S3+CloudFront, etc.)
- [ ] Configure build settings
- [ ] Deploy frontend
- [ ] Verify frontend loads and connects to backend
- [ ] Share demo URL with team

**Platform Options:**

**Option A: Vercel (Recommended)**
- Pros: Zero-config, fast, free tier, auto-deploy
- Cons: None for this use case
- Effort: 1 hour

**Option B: Netlify**
- Pros: Easy, fast, good free tier
- Cons: Similar to Vercel
- Effort: 1 hour

**Option C: AWS S3 + CloudFront**
- Pros: Scalable, professional, cheap
- Cons: More setup, overkill for MVP
- Effort: 2 hours

**Deployment Steps (Example: Vercel):**
1. Install Vercel CLI: `npm install -g vercel`
2. Run `vercel` in frontend/ directory
3. Follow prompts
4. Set environment variables in Vercel dashboard:
   - `VITE_API_URL=https://your-backend.onrender.com`
5. Deploy: `vercel --prod`

**Files to Update:**
- `frontend/.env.production` (set production API URL)

**Testing:**
1. Access frontend: `https://your-app.vercel.app`
2. Verify Balance Sheet loads data from backend
3. Test full replacement flow end-to-end

---

### Story 4.4: Add Deployment Documentation

**Priority:** P2
**Story Points:** 1
**Effort:** 1 hour

**As a** developer
**I want** deployment documentation
**So that** I can redeploy or update the application easily

**Acceptance Criteria:**
- [ ] Create `docs/deployment-guide.md`
- [ ] Document environment variables
- [ ] Document deployment steps for backend
- [ ] Document deployment steps for frontend
- [ ] Add troubleshooting section

**Files to Create:**
- `docs/deployment-guide.md`

---

### Story 4.5: Implement Unit Test Framework

**Priority:** P0 - CRITICAL
**Story Points:** 5-6
**Effort:** 4-6 hours dev + 2 hours writing initial tests

**As a** developer
**I want** an automated unit test framework for frontend and backend
**So that** I can catch regressions early, ship with confidence, and improve code quality

**Acceptance Criteria:**
- [ ] When I set up Vitest for frontend
- [ ] Then I can run `npm test` in frontend/ and see test results
- [ ] And I have test coverage for critical React components
- [ ] And I have test coverage for custom hooks
- [ ] When I set up Jest for backend
- [ ] Then I can run `npm test` in backend/ and see test results
- [ ] And I have test coverage for API routes
- [ ] And I have test coverage for service layer functions
- [ ] When tests are written
- [ ] Then all critical paths are covered (suggestions, variants, filters, aggregation)
- [ ] And tests run in CI/CD pipeline (or pre-commit hook)
- [ ] And test coverage report is generated

**Technical Implementation:**

**Frontend Testing (Vitest + React Testing Library):**

```bash
cd frontend
npm install -D vitest @vitest/ui @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

**Create `frontend/vitest.config.ts`:**
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/test/'],
    },
  },
});
```

**Backend Testing (Jest):**

```bash
cd backend
npm install -D jest @types/jest ts-jest @jest/globals
```

**Create `backend/jest.config.js`:**
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts', '**/?(*.)+(spec|test).ts'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/test/**',
  ],
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 50,
      lines: 50,
      statements: 50,
    },
  },
};
```

**Critical Test Coverage (Minimum for Story Completion):**

**Frontend Tests (Vitest):**
- [ ] `useAssets.test.ts` - Test asset fetching, filtering, pagination hooks
- [ ] `useSuggestions.test.ts` - Test suggestion generation flow
- [ ] `useVariants.test.ts` - Test variant generation flow
- [ ] `BalanceSheetTable.test.tsx` - Test table rendering, sorting, selection
- [ ] `FilterBar.test.tsx` - Test filter interactions
- [ ] `ReplacementActionPanel.test.tsx` - Test suggestion display and actions
- [ ] `api.test.ts` - Test API wrapper functions

**Backend Tests (Jest):**
- [ ] `suggestions.service.test.ts` - Test aggregation, filtering, ranking logic
- [ ] `variants.service.test.ts` - Test variant generation with OpenAI mocks
- [ ] `deduplicate.service.test.ts` - Test de-duplication logic
- [ ] `api.test.ts` - Test API route handlers (suggestions endpoint, variants endpoint)
- [ ] `filters.test.ts` - Test filter utility functions
- [ ] `pagination.test.ts` - Test pagination utility functions

**Technical Debt from Story 1.1 (Fix Suggestion Mapping Bug):**

Story 1.1 was completed with comprehensive manual testing per MVP/YOLO strategy, but created technical debt that should be addressed in this epic:

- [ ] **P1**: Integration test for POST /api/suggestions with multiple assets
  - **Context**: Story 1.1 fixed critical bug where suggestions weren't being reused across assets
  - **Test Coverage**: Same-suggestion distribution logic (api.ts:296-356)
  - **Why**: Prevents regression of P0 bug fix that enabled core product value
  - **References**: Story 1.1, Gate 1.1 (TEST-001)

- [ ] **P1**: Automated test for per-ad de-duplication logic
  - **Context**: De-duplication uses assetText comparison against ad context
  - **Test Coverage**: Per-ad filtering logic (api.ts:345-356)
  - **Why**: Validates critical business logic that ensures suggestions aren't already in ad
  - **References**: Story 1.1 AC3, Gate 1.1 (TEST-001)

- [ ] **P2**: Unit test for assetText vs assetTextId edge case
  - **Context**: Story 1.1 discovered and fixed bug where assetTextId was broken (same text has multiple IDs)
  - **Test Coverage**: assetText-based matching logic
  - **Why**: Documents important data model quirk and prevents regression
  - **References**: Story 1.1 Dev Notes line 376

- [ ] **P2**: Performance benchmark test (RAG pipeline latency)
  - **Context**: Story 1.1 achieved 5x performance improvement (15s → 3s for 5 assets)
  - **Test Coverage**: RAG pipeline call optimization (api.ts:296)
  - **Why**: Ensures performance improvement is maintained
  - **Target**: < 5s latency for 5 assets
  - **References**: Story 1.1 AC5, manual test results

**Architectural Debt from Story 1.1:**

- [ ] **P3** (Low Priority): Extract suggestion logic to suggestions.service.ts
  - **Context**: Current implementation has business logic in route handler (api.ts:272-450)
  - **Why**: Improves testability, reusability, and follows service layer pattern
  - **Note**: Not blocking - acceptable for MVP per coding standards
  - **References**: Gate 1.1 (ARCH-001)
  - **Suggested Epic**: Consider deferring to future refactor epic if time constrained

**Test Organization:**

```
frontend/
├── src/
│   ├── test/
│   │   ├── setup.ts           # Test setup and global mocks
│   │   └── mocks/
│   │       ├── mockAssets.ts  # Mock asset data
│   │       └── mockApi.ts     # Mock API responses
│   ├── components/
│   │   ├── balance-sheet/
│   │   │   ├── BalanceSheetTable.tsx
│   │   │   └── BalanceSheetTable.test.tsx
│   ├── hooks/
│   │   ├── useAssets.ts
│   │   └── useAssets.test.ts
│   └── lib/
│       ├── api.ts
│       └── api.test.ts

backend/
├── src/
│   ├── __tests__/
│   │   ├── routes/
│   │   │   └── api.test.ts
│   │   └── services/
│   │       ├── suggestions.service.test.ts
│   │       └── variants.service.test.ts
│   └── test/
│       ├── setup.ts
│       └── mocks/
│           └── mockData.ts
```

**NPM Scripts to Add:**

**`frontend/package.json`:**
```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:run": "vitest run"
  }
}
```

**`backend/package.json`:**
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:ci": "jest --ci --coverage"
  }
}
```

**Files to Create:**
- `frontend/vitest.config.ts`
- `frontend/src/test/setup.ts`
- `frontend/src/test/mocks/mockAssets.ts`
- `frontend/src/test/mocks/mockApi.ts`
- `backend/jest.config.js`
- `backend/src/test/setup.ts`
- `backend/src/test/mocks/mockData.ts`
- All test files listed above (minimum 13 test files)

**Files to Update:**
- `frontend/package.json` (add test scripts and dependencies)
- `backend/package.json` (add test scripts and dependencies)
- `docs/architecture/testing-strategy.md` (update from YOLO to documented framework)
- `.github/workflows/test.yml` (if adding CI/CD - optional for this story)

**Testing Strategy Priorities:**

1. **High Priority (Must Have):**
   - Suggestions service logic (aggregation, filtering, ranking)
   - Variants service logic (generation, formatting)
   - De-duplication logic
   - API route handlers (suggestions, variants)
   - Critical hooks (useAssets, useSuggestions, useVariants)

2. **Medium Priority (Should Have):**
   - Filter utilities
   - Pagination utilities
   - Component rendering tests
   - API wrapper functions

3. **Low Priority (Nice to Have):**
   - UI component interaction tests
   - Edge case coverage
   - Error handling paths

**Example Test (Backend Service):**

```typescript
// backend/src/__tests__/services/suggestions.service.test.ts
import { describe, it, expect, beforeEach } from '@jest/globals';
import { getSuggestions, aggregateAssets } from '../../services/suggestions.service';
import { mockAssets } from '../../test/mocks/mockData';

describe('suggestions.service', () => {
  describe('aggregateAssets', () => {
    it('should aggregate assets by text', () => {
      const result = aggregateAssets(mockAssets);

      expect(result).toHaveLength(500); // 2000 assets → 500 unique texts
      expect(result[0]).toHaveProperty('assetText');
      expect(result[0]).toHaveProperty('totalImpressions');
      expect(result[0]).toHaveProperty('totalClicks');
    });

    it('should calculate correct aggregated metrics', () => {
      const result = aggregateAssets(mockAssets);
      const firstAsset = result[0];

      expect(firstAsset.avgCtr).toBeGreaterThan(0);
      expect(firstAsset.totalRoas).toBeGreaterThanOrEqual(0);
    });
  });

  describe('getSuggestions', () => {
    it('should return top suggestions sorted by metric', () => {
      const result = getSuggestions(mockAssets, 'ROAS', 5);

      expect(result).toHaveLength(5);
      expect(result[0].totalRoas).toBeGreaterThanOrEqual(result[1].totalRoas);
    });

    it('should filter by minimum clicks threshold', () => {
      const result = getSuggestions(mockAssets, 'ROAS', 10);

      result.forEach(suggestion => {
        expect(suggestion.totalClicks).toBeGreaterThanOrEqual(100);
      });
    });
  });
});
```

**Example Test (Frontend Hook):**

```typescript
// frontend/src/hooks/useAssets.test.ts
import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useAssets } from './useAssets';
import * as api from '../lib/api';

vi.mock('../lib/api');

describe('useAssets', () => {
  it('should fetch assets on mount', async () => {
    const mockAssets = [{ id: 1, text: 'Test' }];
    vi.spyOn(api, 'fetchAssets').mockResolvedValue(mockAssets);

    const { result } = renderHook(() => useAssets());

    await waitFor(() => {
      expect(result.current.assets).toEqual(mockAssets);
      expect(result.current.loading).toBe(false);
    });
  });

  it('should handle fetch errors', async () => {
    vi.spyOn(api, 'fetchAssets').mockRejectedValue(new Error('API Error'));

    const { result } = renderHook(() => useAssets());

    await waitFor(() => {
      expect(result.current.error).toBe('API Error');
      expect(result.current.loading).toBe(false);
    });
  });
});
```

**Testing:**
1. Run `npm test` in frontend/ - verify Vitest runs and tests pass
2. Run `npm test` in backend/ - verify Jest runs and tests pass
3. Run `npm run test:coverage` in both - verify coverage reports generated
4. Verify critical paths are covered (check coverage report)
5. Add a bug to suggestions logic, verify tests catch it

**Success Definition:**
- ✅ All test frameworks installed and configured
- ✅ Minimum 13 test files created
- ✅ Critical paths covered (suggestions, variants, filters)
- ✅ Tests pass with >50% coverage
- ✅ Test scripts work in both frontend and backend
- ✅ Documentation updated (testing-strategy.md)

---

## Dependencies

**Blocks:**
- None

**Blocked By:**
- Epic Refactor-2 (Google Ads API Integration) - must complete first
- Dispatcher fix - must wait for Dispatcher to be operational

**External Dependencies:**
- Dispatcher auth credentials (from team)
- Cloud platform accounts (AWS, Vercel, Render, etc.)

---

## Out of Scope (Phase 4)

**NOT doing in this phase:**
- ❌ Cognito authentication (still using hardcoded customer ID)
- ❌ Multi-tenant support (single customer for now)
- ❌ CI/CD pipelines (manual deployment for MVP)
- ❌ Monitoring/alerting (basic logging only)
- ❌ Custom domain names (use platform subdomains)

---

## Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Dispatcher still broken | HIGH | HIGH | Keep direct API integration as fallback (feature flag) |
| Dispatcher auth unclear | MEDIUM | HIGH | Get auth details from team before starting |
| Cloud platform costs | LOW | MEDIUM | Use free tiers, monitor usage |
| Environment variables leak | MEDIUM | HIGH | Use platform secret management, never commit .env |
| Deployment breaks app | LOW | MEDIUM | Test thoroughly in staging first |

---

## Success Criteria

**Phase 4 Complete When:**
- ✅ Unit test framework established (Vitest + Jest)
- ✅ Critical paths covered by tests (>50% coverage)
- ✅ Tests run successfully with `npm test`
- ✅ Backend migrated to Dispatcher (or feature-flagged for later)
- ✅ Backend deployed to cloud (accessible via HTTPS URL)
- ✅ Frontend deployed to cloud (accessible via HTTPS URL)
- ✅ Full end-to-end flow works in production
- ✅ Demo URL shared with team
- ✅ Deployment documentation complete
- ✅ Testing documentation updated (YOLO → Automated)

---

## Budget & Timeline

**Story Points:** 13-16 (includes testing framework + deployment)
**Effort:** 10-16 hours dev + 4-6 hours testing
**Duration:** 3-5 days (if Dispatcher is ready)

**Story Breakdown:**
- Story 4.5 (Testing): 5-6 points, 4-6 hours dev + 2 hours writing tests
- Story 4.1 (Dispatcher): 4 points, 3-4 hours dev + 1 hour testing
- Story 4.2 (Backend Deploy): 3-4 points, 2-4 hours dev + 1 hour testing
- Story 4.3 (Frontend Deploy): 2 points, 1-2 hours dev + 30 min testing
- Story 4.4 (Docs): 1 point, 1 hour

**Cost Estimates:**
- Render.com backend: Free tier (adequate for MVP)
- Vercel frontend: Free tier (adequate for MVP)
- Total: $0/month for MVP 🎉

---

## Next Steps (After Phase 4)

1. **Add CI/CD:** Automated deployments from Git
2. **Add Monitoring:** Sentry, DataDog, or CloudWatch
3. **Add Custom Domains:** copyrefresh.example.com
4. **Add Authentication:** Cognito or Auth0 for multi-user
5. **Scale Infrastructure:** Load balancers, auto-scaling

---

## Related Documentation

- **Epic Refactor-2:** Direct Google Ads API Integration
- **Dispatcher API Docs:** (TBD when Dispatcher is fixed)
- **Render.com Docs:** https://render.com/docs
- **Vercel Docs:** https://vercel.com/docs
- **AWS ECS Docs:** https://docs.aws.amazon.com/ecs/

---

**END OF PHASE 4 EPIC**

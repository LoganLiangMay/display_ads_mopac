# Future Additions & Deferred Work

This document tracks features and integrations that are out of scope for the current 4-phase refactor but may be implemented later.

## Backend Integration

**Status:** Deferred  
**Priority:** Medium  
**Effort:** TBD

### Current State
Backend runs as standalone Express server on localhost (port 3001).

### Future State
Backend will be **integrated into unified Express backend server** alongside other Marin Software services.

**Integration Considerations:**
- Routes will need to be namespaced (e.g., `/api/copy-refresh/*`)
- Shared middleware (auth, CORS, logging) will be consolidated
- Environment variables may need prefix (e.g., `COPY_REFRESH_*`)
- Database connections may be shared with main application
- Deployment will be part of unified deployment pipeline

**Migration Path:**
1. Extract backend routes/services as importable modules
2. Test routes in isolation (existing Vitest tests help here)
3. Import into unified backend codebase
4. Update frontend `API_BASE_URL` to point to unified backend
5. Deprecate standalone backend server

**For now:** Keep backend as standalone server on localhost - no integration work needed until after Phase 4.

---

## Pinecone Dispatcher Integration

**Status:** Deferred  
**Priority:** Low  
**Effort:** 2-3 hours

### Current State
Pinecone API calls are direct from backend using `@pinecone-database/pinecone` npm package.

### Future State
Route Pinecone calls through Dispatcher for centralized auth and monitoring (similar to Google Ads API integration in Phase 4).

**Why Deferred:**
- Pinecone integration is working well with direct API
- Dispatcher doesn't currently support Pinecone (Google Ads only)
- No immediate business need for centralized Pinecone auth

**Migration Path:**
1. Wait for Dispatcher to add Pinecone support
2. Create `dispatcher.pinecone.service.ts`
3. Add feature flag `USE_DISPATCHER_FOR_PINECONE`
4. Migrate using same pattern as Google Ads (Epic 4)

---

## Cloud Deployment

**Status:** Deferred (Removed from Epic 4)  
**Priority:** Low  
**Effort:** 3-4 hours

### Current State
- Backend runs on localhost (port 3001)
- Frontend integrates into existing application (Wednesday-Friday work)

### Future State
Backend deployed to cloud platform (Render.com, AWS ECS, or similar).

**Why Deferred:**
- Frontend integration into existing app is higher priority
- Backend will eventually merge into unified backend (see above)
- No immediate need for cloud hosting
- Localhost deployment adequate for MVP and integration

**If Cloud Deployment Needed:**
- Use Render.com for quick deployment (free tier, zero config)
- Or AWS ECS for enterprise-grade hosting
- See archived Epic 4 stories for deployment guides

---

## Multi-Tenant Support

**Status:** Deferred  
**Priority:** Low  
**Effort:** 5-8 hours

### Current State
Backend configured for single Google Ads customer ID (hardcoded in .env).

### Future State
Support multiple customer IDs with tenant isolation and authentication.

**Requirements:**
- User authentication (Cognito or Auth0)
- Customer ID stored per user
- Row-level security if using database
- Tenant-scoped caching

**Migration Path:**
1. Add authentication layer
2. Store customer ID per authenticated user
3. Pass customer ID from frontend to backend
4. Update all Google Ads API calls to use user-specific customer ID
5. Implement tenant-scoped caching/labels

---

## Automated CI/CD Pipeline

**Status:** Deferred  
**Priority:** Low  
**Effort:** 2-3 hours

### Current State
Manual testing, manual deployment.

### Future State
Automated testing and deployment via GitHub Actions or similar.

**Workflow:**
```yaml
# .github/workflows/test-and-deploy.yml
on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: npm install
      - run: npm test (frontend + backend)
  
  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - deploy to cloud platform
```

**For now:** Manual testing in Phase 4 is adequate for MVP.

---

## Descriptions Support (Beyond Headlines)

**Status:** Deferred (Noted in PRD)  
**Priority:** Medium  
**Effort:** 3-5 hours

### Current State
MVP supports headlines only (`field_type = 'HEADLINE'`).

### Future State
Support RSA descriptions in addition to headlines.

**Changes Required:**
1. Update GAQL query: `WHERE field_type IN ('HEADLINE', 'DESCRIPTION')`
2. Update UI to show asset type
3. Update character limits (descriptions: 90 chars vs headlines: 30 chars)
4. Update variant generation prompts for descriptions
5. Add filtering by asset type

---

## Mobile-Responsive UI

**Status:** Deferred (Noted in PRD)  
**Priority:** Low  
**Effort:** 4-6 hours

### Current State
Desktop-first UX, not optimized for mobile.

### Future State
Responsive design that works on tablets and mobile devices.

**Changes Required:**
- Update Tailwind breakpoints
- Add mobile navigation
- Optimize table display for small screens
- Test on iOS/Android browsers

---

**Last Updated:** 2025-11-09 by Winston (Architect)  
**Review Date:** After Phase 4 completion

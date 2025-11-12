# Future Additions & Deferred Work

**Last Updated:** 2025-11-11
**Purpose:** Track deferred features and enhancements for post-MVP development.

---

## Infrastructure & Integration

### Backend Integration

**Status:** Deferred | **Priority:** Medium | **Effort:** TBD

**Current:** Standalone Express server on localhost:3001
**Future:** Integrate into unified Marin Software backend

**Migration Path:**

1. Extract routes/services as importable modules
2. Test in isolation (Vitest)
3. Import into unified backend
4. Update frontend `API_BASE_URL`
5. Deprecate standalone server

**Considerations:**

- Route namespacing (e.g., `/api/copy-refresh/*`)
- Shared middleware (auth, CORS, logging)
- Environment variable prefixing (`COPY_REFRESH_*`)
- Unified deployment pipeline

---

### Production Pinecone Instance Migration (OR AWS EQUIVALENT)

**Status:** Deferred | **Priority:** High (Before Production Launch) | **Effort:** 1-2 hours

**Current:** Personal/development Pinecone instance (free/starter tier)
**Future:** Company-owned production Pinecone instance (paid tier with higher capacity)

**Current Setup:**

- Index: `copy-cleaner`
- Dimensions: 1536 (OpenAI text-embedding-3-small)
- Environment: `us-east1-gcp`
- API Key stored in AWS Secrets Manager: `/sam/dev/pinecone/api-key`

**Migration Path:**

1. **Create Production Pinecone Index:**

   - Choose Serverless or Pod-based (higher capacity/performance)
   - Same specs: 1536 dimensions, cosine metric
   - Recommend: `us-east-1` region (co-located with Lambda)
   - Name: `copy-cleaner-prod` or keep `copy-cleaner`

2. **Update AWS Secrets Manager** (no code changes needed):

   ```bash
   # Update API key
   aws secretsmanager update-secret \
     --secret-id /sam/dev/pinecone/api-key \
     --secret-string '{"api_key":"NEW_PRODUCTION_KEY"}'

   # Update environment (if region changes)
   aws secretsmanager update-secret \
     --secret-id /sam/dev/pinecone/environment \
     --secret-string '{"env":"us-east-1-aws"}'  # Example for AWS pod
   ```

3. **Migrate/Re-index Data:**

   - Option A: Export vectors from dev instance, import to prod
   - Option B: Re-generate embeddings from source data (cleanest)
   - Option C: Start fresh (if testing phase data not critical)

4. **Test & Verify:**
   - Run full RAG pipeline against new instance
   - Verify suggestion quality unchanged
   - Monitor performance/latency

**Why Deferred:**

- Current personal instance adequate for development/testing
- Lambda deployment (Epic 4) can use existing instance initially
- Production instance needed before real user load

**When to Implement:**

- ✅ After Lambda deployment (Epic 4) is stable
- ✅ Before production launch with real users
- ✅ When approaching free tier limits (if applicable)

**Considerations:**

- Cost: Serverless starts ~$0.10/1M vector operations, Pod-based ~$70/month minimum
- Capacity: Free tier typically 1 index, 100k vectors, limited queries/month
- Performance: Paid tiers offer better latency and higher QPS
- Backup: Production tier includes backup/restore capabilities

---

### Pinecone Dispatcher Integration

**Status:** Deferred | **Priority:** Low | **Effort:** 2-3 hours

**Current:** Direct Pinecone API calls via npm package
**Future:** Route through Dispatcher (similar to Google Ads)

**Why Deferred:**

- Direct API working well
- Dispatcher doesn't support Pinecone yet
- No immediate business need

**Migration:** Follow Google Ads pattern with `USE_DISPATCHER_FOR_PINECONE` flag

---

### Cloud Deployment

**Status:** Deferred | **Priority:** Low | **Effort:** 3-4 hours

**Current:** Localhost:3001
**Future:** Cloud platform (Render.com, AWS ECS)

**Why Deferred:**

- Frontend integration higher priority
- Will merge into unified backend eventually
- Localhost adequate for MVP

---

### Multi-Tenant Support

**Status:** Deferred | **Priority:** Low | **Effort:** 5-8 hours

**Current:** Single Google Ads customer ID (hardcoded)
**Future:** Multiple customer IDs with tenant isolation

**Requirements:**

- User authentication (Cognito/Auth0)
- Per-user customer ID storage
- Row-level security
- Tenant-scoped caching

---

### CI/CD Pipeline

**Status:** Deferred | **Priority:** Low | **Effort:** 2-3 hours

**Current:** Manual testing/deployment
**Future:** GitHub Actions automation

**Workflow:** Test on push/PR → Deploy on main merge

---

## Feature Enhancements

### 1. Description Support (High Priority)

**Status:** Deferred from MVP | **Effort:** 2-3 days

**Scope:**

- Support RSA Descriptions alongside Headlines
- Update GAQL query: `WHERE field_type IN ('HEADLINE', 'DESCRIPTION')`
- Handle different character limits (Headlines: 30, Descriptions: 90)
- Update variant generation prompts
- Add asset type filtering

---

### 2. Data-Informed Variant Generation

**Status:** Deferred | **Effort:** 1-2 days

**Current:** Pure LLM inference
**Future:** Incorporate performance metrics into prompts

**Example:** "High CVR, low CTR → generate variants emphasizing urgency"

---

### 3. Data-Informed Replacement Suggestions

**Status:** Deferred | **Effort:** 3-4 days

**Current:** Pure LLM relevance matching
**Future:** Performance-weighted ranking

**Example:** "Suggest replacements that historically perform well in similar ad groups"

---

### 4. Display Similarity Score in UI

**Status:** Deferred | **Priority:** Medium | **Effort:** 1-2 hours

**Current:** Shows performance metrics only
**Future:** Add semantic similarity % alongside ROAS/CTR

**Benefits:**

- Transparency in suggestion selection
- User trust in weighted scoring (60% ROAS + 40% similarity)
- Better decision-making

**Example UI:**

```
Suggestion: "Durable Dive Watches Await"
ROAS: 2.62 | CTR: 7.5% | Similarity: 77.7%
```

---

### 5. Advanced De-duplication

**Status:** Deferred | **Effort:** 2 days

**Current:** De-dupe within single ad
**Future:** Configurable scope (ad/ad group/campaign/account-level)

---

### 6. Filter Presets & Saved Views

**Status:** Deferred | **Effort:** 1-2 days

- Save filter configurations
- Presets (e.g., "Low ROAS Headlines")
- Export/import configurations

---

### 7. "View All Headlines for This Ad" Panel

**Status:** Deferred | **Effort:** 1 day

- Show full ad context before approving replacements
- Review cohesion across all headlines + descriptions

---

### 8. Bulk Operations Enhancements

**Status:** Deferred | **Effort:** 2-3 days

- "Replace All Losers" with auto-suggestions
- "Generate Variants for All Winners"
- Progress tracking
- Undo capability

---

### 9. Web Scraping for Replacement Suggestions

**Status:** Deferred | **Effort:** 4-5 days

**Scope:**

- Scrape competitor landing pages
- Extract semantic context from target pages
- Improve relevance matching with external data
- Respect robots.txt and rate limits

**Example:** "Analyze landing page messaging to suggest aligned replacements"

---

### 10. Inventory-Aware Replacement Suggestions

**Status:** Deferred | **Effort:** 3-4 days

**Scope:**

- Analyze existing headline inventory across account
- Identify semantic gaps
- Suggest replacements that diversify coverage
- Avoid semantic overlap with high-performers

**Example:** "15 'discount' headlines but none about 'quality' → suggest diversity"

---

### 11. Campaign & Ad Variant Limits

**Status:** Deferred | **Priority:** TBD | **Effort:** Medium (2-3 days)

**Scope:**

- Define limits on active campaigns per account
- Set limits on ad variants per campaign (~3 initially)
- Implement enforcement (hard stop, warning, or upgrade prompt)
- Consider separate limits for active vs. draft campaigns

**Open Questions:**

- Should limits be configurable per account tier?
- Performance implications of unlimited campaigns/variants?
- Business model/tiering opportunity?

**Dependencies:**

- Account/organization management system
- Resource monitoring capabilities

---

## Analytics & Insights

### 12. Performance Trends Over Time

**Status:** Deferred | **Effort:** 4-5 days

- Show 7/30/90-day trends
- Identify declining assets
- Predict future underperformers

---

### 13. Campaign-Level Insights

**Status:** Deferred | **Effort:** 2-3 days

- Aggregate performance by campaign
- Campaign-level recommendations
- Identify highest optimization opportunities

---

## UX Enhancements

### 14. Mobile Support

**Status:** Deferred | **Effort:** 3-4 days

- Responsive design for tablets/mobile
- Touch-friendly controls

---

### 15. Dark Mode

**Status:** Deferred | **Effort:** 1-2 days

- Theme toggle + persist preference

---

### 16. Keyboard Shortcuts

**Status:** Deferred | **Effort:** 1 day

- Common actions (filter, sort, select)
- Configurable shortcuts

---

### 17. Interactive Headline Suggestion Carousel

**Status:** Deferred | **Effort:** 2-3 days

**Scope:**

- Browse multiple suggestion options (desktop-only)
- Dynamic metrics updates per selection
- Quick comparison between options
- Preview potential performance

**UI Pattern (TBD):** Side arrows OR dropdown selector

---

## Export & Integrations

### 18. Export to CSV/Excel

**Status:** Deferred | **Effort:** 1 day

- Export balance sheet, filtered views, suggestions,
- Do we include other headlines in the export so they can see what's blank/replace it? Tough to solve for this.

---

## Testing & Performance

### 19. Automated Testing

**Status:** Deferred | **Effort:** 5-7 days

- Unit tests (de-dupe, filtering, sorting)
- Integration tests (API endpoints)
- E2E tests (user flows)
- CI/CD pipeline

---

### 20. Performance Optimization

**Status:** Deferred | **Effort:** 3-4 days

**Current:** 2,000 assets
**Future:** 10,000+ assets with virtualization, pagination, query optimization

---

### 21. Infinite Scroll for Asset Tables

**Status:** Deferred | **Priority:** Low | **Effort:** 2-3 days

**Current:** Traditional pagination with page numbers (10/25/50/100 per page)
**Future:** Infinite scroll with virtual scrolling for large datasets

**Scope:**

- Replace pagination controls with infinite scroll in Balance Sheet table
- Implement virtual scrolling (react-window or @tanstack/react-virtual)
- Load next batch when user scrolls near bottom (threshold: 80%)
- Maintain sort/filter state during scroll
- Show loading indicator at bottom during fetch
- Preserve scroll position on filter/sort changes

**Benefits:**

- Smoother UX for browsing large asset lists (no page clicks)
- Better mobile experience (natural scrolling behavior)
- Reduced cognitive load (no page number tracking)
- Faster perceived performance (progressive loading)

**Considerations:**

- **Not suitable for Replacement Suggestions Panel** - Small result sets (typically 1-10 suggestions per asset) don't benefit from infinite scroll
- **Not suitable for Variants Panel** - Fixed 3 variants per asset, always fits on screen
- **Keyboard navigation** - Ensure accessibility with keyboard shortcuts
- **"Select All" behavior** - Clarify whether it selects visible items or all items (requires UX decision)
- **URL state** - Can't bookmark specific "page", need alternative approach (scroll position? item ID?)
- **Memory management** - Virtual scrolling essential for 100k+ assets to prevent DOM bloat

**Implementation Notes:**

- Use `@tanstack/react-virtual` (lightweight, 3KB, better than react-window for tables)
- Fetch in batches of 50-100 items (balance network calls vs. responsiveness)
- Cache fetched data in React Context to avoid re-fetching on scroll up
- Debounce scroll events (100-200ms) to reduce API calls
- Provide "Back to Top" button after scrolling >500px

**When to Implement:**

- After user feedback indicates pagination is friction point
- When majority of users have >1000 assets per account
- After mobile usage increases significantly

**Alternative Considered:**

- **Hybrid approach** - Infinite scroll on mobile, pagination on desktop (adds complexity)
- **"Load More" button** - Simpler than infinite scroll, but less seamless

---

## Security & Compliance

### 22. Authentication & Authorization

**Status:** Deferred | **Effort:** 4-5 days

- User login/auth
- Role-based access control
- Audit logging

---

### 23. Data Privacy & Compliance

**Status:** Deferred | **Effort:** 5-7 days

- GDPR compliance
- Data encryption (rest + transit)
- Privacy policy/ToS

---

## Redis & Performance Enhancements

### 24. Redis-Based Rate Limiting for Google Ads API

**Status:** Deferred from Epic 5 | **Priority:** P2 (Nice to have) | **Effort:** 1 hour dev + 30 min testing

**Reason Deferred:** Exponential backoff in Story 5.3 (Background Sync Worker) is sufficient for Google Ads API rate limiting. Redis-based token bucket algorithm adds complexity without clear MVP benefit.

**As a** system,
**I want** Redis-based rate limiting for Google Ads API,
**So that** failed requests are queued and retried without hitting rate limits.

**Acceptance Criteria:**
- [ ] Create `backend/src/services/rate-limiter.service.ts`
- [ ] Implement token bucket algorithm using Redis
- [ ] Rate limit: 10 requests per second (configurable)
- [ ] Queue failed requests with exponential backoff
- [ ] Integrate with sync worker Google Ads API calls

**Files to Create:**
- `backend/src/services/rate-limiter.service.ts`

**Files to Update:**
- `backend/src/workers/sync-google-ads.ts` (add rate limiting)

**Testing:**
1. Make 20 requests in 1 second → verify only 10 succeed
2. Wait 1 second → verify tokens refilled
3. Verify failed requests queued and retried

**When to Implement:**
- User reports frequent Google Ads API rate limit errors
- Background sync fails due to rate limiting
- Need more sophisticated throttling than exponential backoff

---

### Large Account Consideration

**Status:** Low Priority (Unlikely Issue)

**Current:** Cache raw + aggregated assets in Redis (~23MB per 100k-asset account)

**Reality:** Users work with ONE account at a time. Most accounts <1M assets fit comfortably in cache.t4g.small ($23/month).

**When to Revisit:**

- User reports slow loading for >1M asset accounts
- Redis memory >70%
- Costs >$50/month
- Multiple 5M+ asset accounts

**Solution Options:**

- **Option A:** Never cache raw (❌ too slow)
- **Option B:** Hybrid caching - cache small (<100k), query large (✅ best trade-off)
- **Option C:** Server-side filtering (❌ API doesn't support)
- **Option D:** Paginated caching (❌ can't pre-sort)
- **Option E:** PostgreSQL with indexes (🤔 consider for 10+ large accounts)

**Recommendation:** Keep current design. Only extreme edge cases (5M+ assets) need consideration.

---

## Immediate Post-MVP Candidates

Based on anticipated user feedback:

1. **Description Support** - Complete asset type coverage
2. **Data-Informed Suggestions** - Improve recommendation quality
3. **"View All Headlines" Panel** - Address cohesion concerns
4. **Display Similarity Score** - Transparency in weighted scoring

---

**Document Owner:** BMad Master
**Review Cadence:** After MVP demo, re-prioritize based on feedback

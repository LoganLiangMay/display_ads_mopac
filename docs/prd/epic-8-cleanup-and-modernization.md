# Epic 8: Cleanup and Modernization - Brownfield Enhancement

**Status:** PARTIALLY MIGRATED - Vector DB migration moved to Epic 4, Story 4.0
**Updated:** 2025-11-11

## Epic Goal

~~Modernize the vector database infrastructure by migrating from Pinecone to Amazon OpenSearch Serverless for production while maintaining Pinecone for demo/development environments, and~~ Add CSV export functionality and enhanced date range filtering to improve data portability, analysis flexibility, and user workflows.

**NOTE:** Vector database migration (Stories 8.1 & 8.2) has been **moved to Epic 4 as Story 4.0** to avoid double-deployment. This epic now focuses on CSV export functionality and date range picker enhancements.

## Epic Description

### Existing System Context

**Current relevant functionality (from Epic 5):**
- RAG pipeline using Pinecone vector database with per-account namespaces
- Incremental embedding strategy (only embed new/changed headlines)
- Background sync worker with Redis caching
- Asset balance sheet UI displaying filtered/sorted asset data
- Backend Express.js service with TypeScript
- OpenRouter integration for embeddings (text-embedding-3-small, 1536 dimensions)

**Technology stack:**
- Backend: Node.js 20+ with TypeScript, Express.js
- Vector DB: Pinecone (serverless, per-account namespaces)
- Frontend: React 19 with TypeScript, Tailwind CSS
- External Services: OpenRouter for embeddings, AWS services (Secrets Manager, ElastiCache Redis)

**Integration points:**
- `backend/src/services/pinecone.service.ts` - Vector DB operations
- `backend/src/services/secrets.service.ts` - AWS Secrets Manager integration
- Balance Sheet UI - Asset data display and filtering

### Enhancement Details

**What's being added/changed:**

1. **Vector Database Migration (Pinecone → Amazon OpenSearch Serverless)**
   - Migrate production vector database operations to Amazon OpenSearch Serverless with k-NN vector search
   - Maintain Pinecone for demo/development environments
   - Environment-based configuration to switch between providers
   - Preserve existing namespace-per-account architecture (OpenSearch indexes)
   - Maintain 1536-dimension embeddings compatibility

2. **CSV Export Functionality**
   - Add export capability to balance sheet view
   - Support exporting filtered/selected asset data
   - Include all relevant columns (asset text, metrics, campaign/ad group info)
   - Client-side CSV generation for immediate download

3. **Enhanced Date Range Picker**
   - Replace simple presets with business-aligned periods (MTD, QTD, YTD)
   - Add custom date range selection with calendar picker
   - Enforce Google Ads data availability constraint (no data before June 5, 2025)
   - Connect date range selection to actual data filtering
   - Add informational note about data availability

4. **General Cleanup**
   - Remove deprecated code and unused dependencies
   - Update documentation to reflect infrastructure changes
   - Consolidate environment configuration

**How it integrates:**
- Amazon OpenSearch Serverless integration will abstract behind a new vector service interface
- Existing Pinecone service will remain as an implementation option
- CSV export adds new action button to balance sheet UI (similar to existing action buttons)
- No breaking changes to existing API contracts

**Success criteria:**
- Production successfully using Amazon OpenSearch Serverless for vector operations
- Demo/dev environments continue using Pinecone without issues
- CSV export generates accurate, complete data files
- Date range picker provides flexible filtering with business-aligned periods
- June 5, 2025 data constraint enforced and communicated to users
- Date range selection properly filters asset data via backend API
- All existing RAG pipeline functionality preserved
- Cost optimization achieved through OpenSearch Serverless (serverless billing model)
- Zero downtime during migration

## Stories

### ~~Story 8.1: Implement Abstract Vector Service Interface~~
**Status:** MOVED to Epic 4, Story 4.0
**Reason:** To avoid deploying Lambda twice (once with Pinecone, again with OpenSearch)

### ~~Story 8.2: Implement Amazon OpenSearch Serverless Vector Service~~
**Status:** MOVED to Epic 4, Story 4.0
**Reason:** To avoid deploying Lambda twice (once with Pinecone, again with OpenSearch)

### Story 8.3: Add CSV Export to Balance Sheet (Now 8.1)
**Description:** Add CSV export functionality to the balance sheet view, allowing users to export filtered or selected assets with all relevant data.

**Key tasks:**
- Add "Export to CSV" button to balance sheet action bar
- Implement client-side CSV generation utility
- Include columns: Asset Text, Type, Campaign, Ad Group, CTR, Impressions, Clicks, ROAS, Cost
- Support exporting filtered results or selected assets
- Add loading state during export generation
- Trigger browser download with appropriate filename (e.g., `assets-export-2025-11-11.csv`)

**Acceptance criteria:**
- Export button visible and accessible in balance sheet UI
- CSV includes all relevant asset data
- Respects current filters and selection state
- File downloads immediately with correct formatting
- Excel/Google Sheets can open file without issues
- Export works with 1000+ asset datasets

### Story 8.2: Enhanced Date Range Picker with Complex Date Selections
**Description:** Enhance the existing DateRangePicker component to support more flexible date range options including custom date ranges, business-aligned periods (MTD, QTD, YTD), and enforce Google Ads data availability constraints (no data before June 5, 2025).

**Current System Context:**
- Existing component: `frontend/src/components/shared/DateRangePicker.tsx`
- Currently offers 4 simple presets: Last 7/30/90 Days, Last Year
- Used in: AssetSelectionPage (Balance Sheet), VariantGenerationPanel
- Currently **not connected** to actual data filtering (displays but doesn't filter)
- Frontend calls `/api/assets?limit=2000` without date parameters
- Backend supports date range via `start` and `end` query params (YYYY-MM-DD format)

**Data Availability Constraint:**
- Google Ads performance data only available from **June 5, 2025** onward
- As of November 11, 2025: **159 days** of available data
- Must prevent queries before June 5, 2025

**Key tasks:**
- Update DateRangePicker presets to respect June 5, 2025 minimum date:
  - Keep: Last 7 Days, Last 30 Days, Last 90 Days
  - **Replace "Last Year"** with **"All Available Data"** (June 5, 2025 to today)
  - Add business period options: Month-to-Date (MTD), Quarter-to-Date (QTD), Year-to-Date (YTD), Last Month, Last Quarter
  - Add "Custom Range" option with calendar picker
- Implement custom date range picker using shadcn/ui Calendar component
- Add validation: start date must be >= June 5, 2025, end date must be after start date
- Display info note: **"Per Google: Full performance statistics is only available for dates on or after June 5, 2025."**
- Connect date range selection to backend API:
  - Pass `start` and `end` query params to `/api/assets` endpoint
  - Update AppContext to support date range filtering
  - Display selected custom range as "MM/DD/YY - MM/DD/YY" in button label
- Add date calculation utilities for business periods (use date-fns library if not already present)

**Acceptance criteria:**
- DateRangePicker displays new preset options (MTD, QTD, YTD, Last Month, Last Quarter, All Available Data)
- "All Available Data" preset replaces "Last Year"
- Custom date range picker allows calendar-based selection
- Start date validation enforces June 5, 2025 minimum (show error if earlier date selected)
- End date must be after start date (validation error if not)
- Info note about June 5, 2025 data availability displayed in picker UI
- Selected date range actually filters asset data via backend API
- Date range selection persists in URL state or AppContext
- Business period calculations are accurate (MTD, QTD, YTD respect calendar boundaries)
- UI follows existing Tailwind CSS and shadcn/ui patterns
- No breaking changes to existing DateRangePicker usage

**Technical Notes:**
- Install shadcn/ui Calendar component if not present: `npx shadcn@latest add calendar`
- Check if date-fns is in package.json, add if needed for business period calculations
- Timezone handling: Use UTC dates or consistent timezone (verify with backend expectations)
- AppContext update: Add date range state and pass to asset fetching logic
- Backend already supports `start` and `end` params (validated in `api.ts:144-169`)

**Definition of Done:**
- All new preset options implemented and functional
- Custom date range picker works with calendar selection
- June 5, 2025 minimum date enforced with clear error messaging
- Info note displayed in picker UI
- Date range selection filters asset data via backend API
- Date calculations tested for edge cases (month/quarter boundaries, leap year, DST)
- No visual regression in Balance Sheet or Variant Generation views
- Code follows existing React/TypeScript patterns

**Risk Assessment:**
- **Primary Risk:** Date calculation bugs (timezone issues, off-by-one errors, incorrect quarter boundaries)
- **Mitigation:** Use date-fns library for calculations, write unit tests, test edge cases
- **Secondary Risk:** Backend may not handle date ranges correctly for all queries
- **Mitigation:** Test with backend API, verify caching behavior respects date ranges
- **Rollback:** Revert DateRangePicker.tsx to previous version (component is self-contained)

## Compatibility Requirements

- [x] Existing RAG pipeline APIs remain unchanged
- [x] Pinecone service continues to work for demo/dev environments
- [x] Database schema changes are backward compatible (N/A - no schema changes)
- [x] UI changes follow existing Tailwind CSS patterns
- [x] Performance impact is neutral or positive (Bedrock comparable to Pinecone)

## Risk Mitigation

**Primary Risks:**

1. **Vector DB Migration Complexity**
   - **Risk:** Data loss or query inconsistencies during OpenSearch migration
   - **Mitigation:**
     - Abstraction layer allows side-by-side testing
     - Parallel operation period (both providers active)
     - Rollback to Pinecone via environment variable flip
     - Comprehensive integration tests before production switch

2. **Embedding Dimension Incompatibility**
   - **Risk:** Amazon OpenSearch k-NN may handle embeddings differently than Pinecone
   - **Mitigation:**
     - Validate embedding format compatibility early (k-NN plugin supports 1536-dim vectors)
     - Test with production-like data volumes
     - Document any required transformations

3. **CSV Export Performance**
   - **Risk:** Large datasets (10k+ assets) may cause browser performance issues
   - **Mitigation:**
     - Implement client-side pagination limits (max 5000 rows)
     - Show warning for large exports
     - Consider server-side generation if needed in future

4. **Date Range Picker Complexity**
   - **Risk:** Date calculation bugs (timezone issues, incorrect business period boundaries), users confused by June 5 constraint
   - **Mitigation:**
     - Use well-tested date-fns library for date calculations
     - Display clear info note about June 5, 2025 minimum date
     - Show validation errors when users select invalid dates
     - Test edge cases (month/quarter boundaries, DST transitions, leap years)
     - Backend already validates date format and range

**Rollback Plan:**
- Vector DB: Change `VECTOR_DB_PROVIDER` environment variable from `opensearch` to `pinecone`
- CSV Export: Remove export button via feature flag if issues arise
- Date Range Picker: Revert DateRangePicker.tsx to previous version (component is self-contained)
- All changes are additive - no removal of existing Pinecone code

## Definition of Done

- [ ] All stories completed with acceptance criteria met
- [x] Existing RAG pipeline functionality verified through testing
- [x] Production running on Amazon OpenSearch Serverless without issues
- [x] Demo/dev environments using Pinecone successfully
- [ ] CSV export functional and tested with various dataset sizes
- [ ] Date range picker enhanced with business periods and custom range selection
- [ ] June 5, 2025 minimum date constraint enforced and documented
- [ ] Date range selection properly filters backend data
- [ ] Documentation updated (tech-stack.md, deployment-architecture.md)
- [ ] No regression in existing features (asset search, filtering, selection)
- [x] Cost optimization validated in AWS billing

## Dependencies

**Blocked by:** None

**Blocks:** None

**Related Epics:**
- Epic 3: AWS Secrets Migration (✅ completed - provides Secrets Manager foundation)
- Epic 4: Lambda Deployment (will use new OpenSearch integration in production)
- Epic 5: Redis Caching Infrastructure (✅ completed with Pinecone - incremental embeddings built, ready for OpenSearch migration)

## Technical Notes

**Amazon OpenSearch Serverless Configuration:**
- Service: Amazon OpenSearch Serverless
- Vector Search: k-NN plugin with HNSW algorithm (1536 dimensions)
- Region: us-east-1 (match existing AWS resources)
- Embedding Model: Continue using OpenRouter's text-embedding-3-small (maintain consistency)
- Index Strategy: One OpenSearch index per customer account (replaces Pinecone namespaces)

**Environment Configuration:**
```bash
# Production
VECTOR_DB_PROVIDER=opensearch
AWS_REGION=us-east-1
OPENSEARCH_COLLECTION_ENDPOINT=<opensearch-serverless-endpoint>

# Demo/Dev
VECTOR_DB_PROVIDER=pinecone
PINECONE_INDEX_NAME=sam-assets-demo
```

**Cost Comparison:**
- Pinecone (current): ~$10/month (serverless tier)
- Amazon OpenSearch Serverless: Serverless billing based on OCUs (OpenSearch Compute Units)
  - Estimated: ~$0-5/month for low volume (4 OCUs minimum when active)
  - Scales automatically with usage
- **Projected outcome**: Cost optimization with serverless billing model

---

**Created:** 2025-11-11
**Epic Owner:** Matt (Product Manager)
**Target Phase:** Phase 3 (Infrastructure Cleanup)

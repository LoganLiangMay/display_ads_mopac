# Epic 8: Cleanup and Modernization - Brownfield Enhancement

## Epic Goal

Modernize the vector database infrastructure by migrating from Pinecone to Amazon OpenSearch Serverless for production while maintaining Pinecone for demo/development environments, and add CSV export functionality to improve data portability and user workflows.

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

3. **General Cleanup**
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
- All existing RAG pipeline functionality preserved
- Cost optimization achieved through OpenSearch Serverless (serverless billing model)
- Zero downtime during migration

## Stories

### Story 8.1: Implement Abstract Vector Service Interface
**Description:** Create abstraction layer for vector database operations to support multiple providers (Pinecone, Amazon OpenSearch Serverless). Refactor existing Pinecone service to implement new interface without changing behavior.

**Key tasks:**
- Define IVectorService interface with methods: upsert, batchUpsert, query, delete, healthCheck
- Create factory pattern for provider selection based on environment
- Refactor pinecone.service.ts to implement IVectorService
- Add unit tests for abstraction layer
- Update secrets configuration for multi-provider support

**Acceptance criteria:**
- Interface supports all existing Pinecone operations
- No functional changes to existing RAG pipeline
- All existing tests pass
- Code follows existing TypeScript patterns

### Story 8.2: Implement Amazon OpenSearch Serverless Vector Service
**Description:** Implement Amazon OpenSearch Serverless with k-NN vector search as alternative vector database provider, configure environment-based provider selection, and migrate production to OpenSearch.

**Key tasks:**
- Implement opensearch.service.ts using IVectorService interface
- Configure Amazon OpenSearch Serverless collection with k-NN plugin (1536 dimensions)
- Set up OpenSearch index per account (replace Pinecone namespaces)
- Add environment variable for provider selection (VECTOR_DB_PROVIDER=opensearch)
- Update secrets configuration for OpenSearch credentials (if needed, or use IAM roles)
- Test namespace isolation via separate indexes and query performance
- Create migration script for existing Pinecone data (if needed)
- Update deployment documentation

**Acceptance criteria:**
- OpenSearch service passes same test suite as Pinecone
- Environment variable correctly switches providers
- Production using OpenSearch Serverless, demo/dev using Pinecone
- Query performance comparable to Pinecone (< 500ms)
- Cost optimization validated with serverless billing model

### Story 8.3: Add CSV Export to Balance Sheet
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

**Rollback Plan:**
- Vector DB: Change `VECTOR_DB_PROVIDER` environment variable from `opensearch` to `pinecone`
- CSV Export: Remove export button via feature flag if issues arise
- All changes are additive - no removal of existing Pinecone code

## Definition of Done

- [x] All stories completed with acceptance criteria met
- [x] Existing RAG pipeline functionality verified through testing
- [x] Production running on Amazon OpenSearch Serverless without issues
- [x] Demo/dev environments using Pinecone successfully
- [x] CSV export functional and tested with various dataset sizes
- [x] Documentation updated (tech-stack.md, deployment-architecture.md)
- [x] No regression in existing features (asset search, filtering, selection)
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

# API Specification

This section defines the complete REST API for CopyCleanup. All endpoints follow RESTful conventions with JSON request/response bodies.

**Base URL**: `http://localhost:3001/api`

**Authentication**: None (MVP scope - open access)

**Content-Type**: `application/json` for all requests/responses

## Key API Endpoints

### GET /api/assets
Fetch assets with filtering, sorting, and pagination. Supports text search, dropdown filters, range filters, and sorting by any column.

**Parameters**: page, limit, sortBy, sortDirection, assetText, assetType, campaign, adGroup, ctrMin/Max, roasMin/Max

**Response**: Returns paginated array of Asset objects with pagination metadata

**Performance**: <2 seconds (NFR1)

### POST /api/suggestions
Generate replacement suggestions for underperformers. **MVP: Pure data-driven** - sorts by selected optimization metric without LLM semantic matching.

**Request**: Array of underperformers with adId, optimizationMetric (any of 12 numerical metrics), count

**Optimization Metrics**: Impressions, Clicks, Conversions, CTR, CVR, Total Cost, CPC, CPA, Cost Per Conversion, Total Revenue, Revenue Per Conversion, ROAS

**Filtering**: Only includes assets with ≥100 clicks (minimum sample size for statistical validity)

**Response**: Map of assetId → array of ReplacementSuggestion objects (up to 10 per asset)

**Performance**: <3 seconds (NFR3)

### POST /api/generate-variants
Generate LLM-powered variants using OpenAI API. **Core MVP feature** - creates 3 variants per asset (same-length, emotional, benefit-focused).

**Request**: Array of assetIds, optional count (default 3)

**Response**: Map of assetId → array of Variant objects

**Performance**: <10 seconds (NFR4)

### POST /api/apply-changes
Apply replacements/variants or create A/B tests. **Mocked for MVP** - returns success without real Google Ads API integration.

**Request**: actions array (ApprovalAction objects), actionType ('apply' or 'ab_test')

**Response**: Success status, appliedCount, details array

### DELETE /api/assets
Delete selected headlines. Removes from all associated ads.

**Request**: assetIds array

**Response**: deletedCount, success message

---

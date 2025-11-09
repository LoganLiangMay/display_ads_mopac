# API Design and Integration

## API Integration Strategy

**Base URL:** `http://localhost:3001/api`
**Authentication:** None (internal tool, MVP/YOLO mode)
**CORS:** Enabled for `http://localhost:5173`

## Removed API Endpoints

- ❌ `POST /api/generate-report`
- ❌ `GET /api/performance-report`
- ❌ `POST /api/brainstorm`

## New API Endpoints

### Endpoint 1: GET /api/assets

**Purpose:** Fetch assets with filtering, sorting, and pagination.

**Query Parameters:**
```typescript
interface GetAssetsQuery {
  // Filtering
  assetText?: string;
  assetType?: 'Headline' | 'Description';
  campaign?: string;
  adGroup?: string;
  minCTR?: number;
  maxCTR?: number;
  minROAS?: number;
  maxROAS?: number;

  // Sorting
  sortBy?: keyof Asset;
  sortOrder?: 'asc' | 'desc';

  // Pagination
  page?: number;              // Default: 1
  limit?: number;             // Default: 100, max: 500
}
```

**Response (200 OK):**
```typescript
interface GetAssetsResponse {
  assets: Asset[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  filters: AppliedFilters;
}
```

**Performance:** <500ms for 100 assets

---

### Endpoint 2: POST /api/suggestions

**Purpose:** Generate smart replacement suggestions using LLM relevance matching.

**Request Body:**
```typescript
interface GenerateSuggestionsRequest {
  assetId: string;
  adId: string;
  count?: number;              // Default: 10
}
```

**Response (200 OK):**
```typescript
interface GenerateSuggestionsResponse {
  suggestions: ReplacementSuggestion[];
  latency_ms: number;
}
```

**Performance:** <3 seconds (NFR3)

---

### Endpoint 3: POST /api/generate-variants

**Purpose:** Generate LLM-powered variants of high-performing assets.

**Request Body:**
```typescript
interface GenerateVariantsRequest {
  assetId: string;
  count?: number;              // Default: 5
  variantTypes?: VariantType[];
}
```

**Response (200 OK):**
```typescript
interface GenerateVariantsResponse {
  variants: Variant[];
  latency_ms: number;
}
```

**Performance:** <10 seconds (NFR4)

---

### Endpoint 4: POST /api/apply-changes

**Purpose:** Apply replacements/variants or create A/B tests (mocked for MVP).

**Request Body:**
```typescript
interface ApplyChangesRequest {
  actionType: 'apply' | 'ab_test';
  changes: {
    targetAssetId: string;
    newAssetText: string;
    sourceType: 'replacement' | 'variant';
    sourceId: string;
  }[];
}
```

**Response (200 OK):**
```typescript
interface ApplyChangesResponse {
  success: boolean;
  actionsCreated: ApprovalAction[];
  message: string;
}
```

---

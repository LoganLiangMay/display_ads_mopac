# Story 3.3: Implement GET /api/performance-report Endpoint

## Status

**Ready for Review**

## Story

**As a** frontend,
**I want** to retrieve both category-level aggregate data and individual asset data,
**so that** I can populate the tabbed navigation (Category View + Asset View).

## Acceptance Criteria

1. GET /api/performance-report returns both `lowPerformers` and `highPerformers` data structures
2. Category data shows aggregate metrics per category (totalAssets, avgEfficiency, lowPerformersCount)
3. Asset data shows individual headlines sorted by efficiency (worst first for low performers, best first for high performers)
4. Each asset includes all required fields: id, category, text, impressions, opportunities, efficiency, hasRichMetrics, and rich metrics fields (clicks, conversions, ctr, cvr, cpc, cpa, revenue, spend, roas)
5. Rich metrics fields are null when hasRichMetrics is false
6. Returns < 100ms latency
7. Handles error case when thresholds not configured (user didn't complete Step 0) with 400 error

## Tasks / Subtasks

- [x] **Task 1: Create Performance Report Service Module** (AC: 1, 2, 3, 4, 5)
  - [x] Create `backend/src/services/performanceReport.service.ts`
  - [x] Import types: `Headline` from `types/index`, `ThresholdsConfig` from `reportState.service`
  - [x] Import helpers: `getHeadlines` from `headlines.service`, `getThresholds` from `reportState.service`
  - [x] Create TypeScript interfaces for response structure:
    ```typescript
    interface CategoryMetrics {
      category: string;
      impressions: number;
      opportunities: number;
      efficiency: number;
    }

    interface AssetData extends Headline {
      opportunities: number;  // Mapped from expected_impressions
      efficiency: number;     // Mapped from efficiency_metric
    }

    interface PerformanceGroup {
      categories: CategoryMetrics[];
      assets: AssetData[];
      count: number;
    }

    interface PerformanceReportResponse {
      lowPerformers: PerformanceGroup;
      highPerformers: PerformanceGroup;
    }
    ```
  - [x] Implement `filterHeadlinesByType(type: 'lowPerformers' | 'highPerformers', thresholds: ThresholdsConfig)` function
    - [x] Filter headlines based on type and thresholds (see Dev Notes for filtering logic)
    - [x] Map `expected_impressions` → `opportunities` and `efficiency_metric` → `efficiency` for response
    - [x] Return filtered headlines array
  - [x] Implement `aggregateCategoryMetrics(headlines: Headline[])` function
    - [x] Group headlines by category
    - [x] For each category, calculate: totalAssets (count), total impressions, total opportunities, avgEfficiency
    - [x] Return array of `CategoryMetrics` objects sorted by category name
  - [x] Implement `generatePerformanceReport()` function (main service function)
    - [x] Retrieve thresholds using `getThresholds()`
    - [x] Retrieve all headlines using `getHeadlines()`
    - [x] Filter low performers using `filterHeadlinesByType('lowPerformers', thresholds)`
    - [x] Filter high performers using `filterHeadlinesByType('highPerformers', thresholds)`
    - [x] Sort low performers by efficiency ascending (worst first)
    - [x] Sort high performers by efficiency descending (best first)
    - [x] Aggregate category metrics for both groups
    - [x] Return full `PerformanceReportResponse` object

- [x] **Task 2: Implement GET /api/performance-report Route** (AC: 1, 6, 7)
  - [x] Open `backend/src/routes/api.ts`
  - [x] Import `hasThresholds` from `reportState.service`
  - [x] Import `generatePerformanceReport` from `performanceReport.service`
  - [x] Add GET route handler for `/performance-report`
  - [x] Check if thresholds exist using `hasThresholds()`
  - [x] If no thresholds, return 400 error: `{ error: "Thresholds not configured. Please submit thresholds via POST /api/generate-report first", code: "THRESHOLDS_REQUIRED" }`
  - [x] If thresholds exist, call `generatePerformanceReport()` and return result
  - [x] Add request logging with latency tracking (consistent with other endpoints)
  - [x] Use try/catch to handle errors and return 500 on failure

- [x] **Task 3: Manual Testing** (AC: 1-7)
  - [x] Start server: `cd backend && npm run dev`
  - [x] Test error case (no thresholds configured):
    ```bash
    curl -X GET http://localhost:3001/api/performance-report
    ```
  - [x] Verify 400 error response with "Thresholds not configured" message
  - [x] Configure thresholds first:
    ```bash
    curl -X POST http://localhost:3001/api/generate-report \
      -H "Content-Type: application/json" \
      -d '{"thresholds":{"lowPerformers":{"minOpportunities":1000,"maxEfficiency":60},"highPerformers":{"minOpportunities":1000,"minEfficiency":80}}}'
    ```
  - [x] Test valid request:
    ```bash
    curl -X GET http://localhost:3001/api/performance-report
    ```
  - [x] Verify response structure matches API spec with both lowPerformers and highPerformers
  - [x] Verify categoryData includes: category, impressions, opportunities, efficiency
  - [x] Verify assetData includes all required fields (id, category, text, impressions, opportunities, efficiency, hasRichMetrics, rich metrics)
  - [x] Verify rich metrics are populated when hasRichMetrics=true, null when false
  - [x] Verify low performers sorted by efficiency ascending (worst first)
  - [x] Verify high performers sorted by efficiency descending (best first)
  - [x] Verify latency < 100ms in console log
  - [x] Document all test results in Completion Notes

## Dev Notes

### Previous Story Insights

Story 3.2 established the threshold storage and validation system:
- Created `reportState.service.ts` with `setThresholds()`, `getThresholds()`, `hasThresholds()` functions ✅
- Defined `ThresholdsConfig` interface ✅
- Implemented POST /api/generate-report endpoint to store user thresholds ✅
- Thresholds are stored in module-scoped memory variable ✅

[Source: docs/stories/3.2.story.md]

**This story (3.3) consumes those thresholds to generate the performance report.**

### API Endpoint Specification

[Source: docs/architecture/api-specifications.md:67-186]

**Endpoint:** `GET /api/performance-report`

**Purpose:** Fetches aggregated performance data for tabbed report display using thresholds stored by POST /api/generate-report

**Query Parameters:** None (uses thresholds from previous POST request)

**Response Structure (200 OK):**
```json
{
  "lowPerformers": {
    "categories": [
      {
        "category": "Offer",
        "impressions": 125000,
        "opportunities": 312500,
        "efficiency": 40.0
      }
    ],
    "assets": [
      {
        "id": "hl_001",
        "category": "Discount",
        "text": "Book Oceanfront Suite - Save 30%",
        "impressions": 1250,
        "opportunities": 3125,
        "efficiency": 40.0,
        "hasRichMetrics": true,
        "clicks": 30,
        "conversions": 5,
        "ctr": 2.4,
        "cvr": 16.67,
        "cpc": 15.50,
        "cpa": 93.00,
        "revenue": 1250.00,
        "spend": 465.00,
        "roas": 2.69
      }
    ],
    "count": 65
  },
  "highPerformers": {
    "categories": [...],
    "assets": [...],
    "count": 23
  }
}
```

**Error Responses:**
- `400 Bad Request`: No thresholds configured (user didn't complete Step 0)
- `500 Internal Server Error`: Data loading or aggregation failure

**Implementation Notes from API Spec:**
- **Filtering Logic:**
  - Low Performers: `efficiency <= thresholds.lowPerformers.maxEfficiency` AND `opportunities >= thresholds.lowPerformers.minOpportunities`
  - High Performers: `efficiency >= thresholds.highPerformers.minEfficiency` AND `opportunities >= thresholds.highPerformers.minOpportunities`
- **Rich Metrics Handling:** Each asset includes `hasRichMetrics` boolean. When true, rich metrics fields are populated. When false, these fields are null.
- **Category Aggregation:** Group assets by category, sum impressions/opportunities, calculate avg efficiency
- **Asset Sorting:**
  - Low performers: Sort by efficiency ascending (worst first)
  - High performers: Sort by efficiency descending (best first)
- **Data Source:** Load from `backend/src/data/headlines.json` (already cached in memory via `headlines.service.ts`)
- **Efficiency Calculation:** `(impressions / opportunities) × 100`

### Data Models

[Source: backend/src/types/index.ts:5-26]

**Headline Interface:**
```typescript
interface Headline {
  // Base fields (always present)
  id: string;
  text: string;
  impressions: number;
  expected_impressions: number;  // This is "opportunities" in API spec
  efficiency_metric: number;      // This is "efficiency" in API spec (%)
  category: string;
  hasRichMetrics: boolean;

  // Rich metrics fields (populated when hasRichMetrics: true, null otherwise)
  clicks: number | null;
  conversions: number | null;
  ctr: number | null;        // Click-through rate (%)
  cvr: number | null;        // Conversion rate (%)
  cpc: number | null;        // Cost per click ($)
  cpa: number | null;        // Cost per acquisition ($)
  revenue_per_conversion?: number | null;  // Optional field
  revenue: number | null;    // Total revenue ($)
  spend: number | null;      // Total spend ($)
  roas: number | null;       // Return on ad spend (ratio)
}
```

**CRITICAL FIELD MAPPING:**
- Internal field `expected_impressions` → API response field `opportunities`
- Internal field `efficiency_metric` → API response field `efficiency`

**Categories:**
```typescript
const CATEGORIES = [
  'CTA',
  'Discount/Promotion',
  'Availability/Urgency',
  'Product Features',
  'Product Type/Style',
  'Collection/Season',
  'Brand Name',
  'Fit/Size Messaging',
  'Social Proof',
  'Sustainability/Values'
];
```

[Source: backend/src/types/index.ts:39-50]

### Threshold Storage (from Previous Story)

[Source: backend/src/services/reportState.service.ts:9-51]

**ThresholdsConfig Interface:**
```typescript
interface ThresholdsConfig {
  lowPerformers: {
    minOpportunities: number;
    maxEfficiency: number;
  };
  highPerformers: {
    minOpportunities: number;
    minEfficiency: number;
  };
}
```

**Available Functions:**
- `getThresholds()`: Returns `ThresholdsConfig | null` - retrieves stored thresholds
- `hasThresholds()`: Returns `boolean` - checks if thresholds have been set
- `setThresholds(thresholds)`: Stores thresholds in module-scoped memory

**Usage in this story:**
```typescript
import { getThresholds, hasThresholds } from './reportState.service';

// Check if thresholds exist
if (!hasThresholds()) {
  throw new Error('Thresholds not configured');
}

// Retrieve thresholds
const thresholds = getThresholds();
```

### Headlines Data Service

[Source: backend/src/services/headlines.service.ts:83-88]

**Available Functions:**
- `getHeadlines()`: Returns `Headline[]` - all cached headlines
- `getHeadlinesCount()`: Returns `number` - count of loaded headlines
- `isDataLoaded()`: Returns `boolean` - check if data is loaded
- `filterHeadlinesByThresholds(options)`: Helper function for filtering (may be useful but not required)

**Usage in this story:**
```typescript
import { getHeadlines } from './headlines.service';

const allHeadlines = getHeadlines();
```

Data is already loaded during server startup (Story 3.1), so no need to call `loadHeadlines()`.

### File Locations

[Source: docs/architecture/source-tree.md:30-44]

**Files to Create:**
- `backend/src/services/performanceReport.service.ts` - NEW: Performance report generation logic

**Files to Modify:**
- `backend/src/routes/api.ts` - Add GET /performance-report route handler

**Existing Files to Import From:**
- `backend/src/types/index.ts` - Import Headline type
- `backend/src/services/headlines.service.ts` - Import getHeadlines()
- `backend/src/services/reportState.service.ts` - Import getThresholds(), hasThresholds()

### Filtering Logic Implementation

[Source: docs/architecture/api-specifications.md:177-179]

**Low Performers Filtering:**
```typescript
function filterLowPerformers(headlines: Headline[], thresholds: ThresholdsConfig): Headline[] {
  return headlines.filter(h =>
    h.efficiency_metric <= thresholds.lowPerformers.maxEfficiency &&
    h.expected_impressions >= thresholds.lowPerformers.minOpportunities
  );
}
```

**High Performers Filtering:**
```typescript
function filterHighPerformers(headlines: Headline[], thresholds: ThresholdsConfig): Headline[] {
  return headlines.filter(h =>
    h.efficiency_metric >= thresholds.highPerformers.minEfficiency &&
    h.expected_impressions >= thresholds.highPerformers.minOpportunities
  );
}
```

**Sorting:**
```typescript
// Low performers: worst first (ascending efficiency)
lowPerformers.sort((a, b) => a.efficiency_metric - b.efficiency_metric);

// High performers: best first (descending efficiency)
highPerformers.sort((a, b) => b.efficiency_metric - a.efficiency_metric);
```

### Category Aggregation Logic

[Source: docs/architecture/api-specifications.md:182]

**Algorithm:**
1. Group headlines by category field
2. For each category:
   - Count total assets (headlines)
   - Sum impressions
   - Sum opportunities (expected_impressions)
   - Calculate average efficiency: `(total_impressions / total_opportunities) × 100`
3. Return array of `CategoryMetrics` objects

**Implementation Pattern:**
```typescript
function aggregateCategoryMetrics(headlines: Headline[]): CategoryMetrics[] {
  const categoryMap = new Map<string, {
    impressions: number;
    opportunities: number;
    count: number;
  }>();

  // Group by category
  headlines.forEach(h => {
    const existing = categoryMap.get(h.category) || { impressions: 0, opportunities: 0, count: 0 };
    categoryMap.set(h.category, {
      impressions: existing.impressions + h.impressions,
      opportunities: existing.opportunities + h.expected_impressions,
      count: existing.count + 1
    });
  });

  // Convert to array and calculate efficiency
  return Array.from(categoryMap.entries()).map(([category, data]) => ({
    category,
    impressions: data.impressions,
    opportunities: data.opportunities,
    efficiency: (data.impressions / data.opportunities) * 100
  }));
}
```

### Request Logging Pattern

[Source: backend/src/routes/api.ts:39-42]

**Existing Pattern (Use Same Style):**
```typescript
const startTime = Date.now();

// ... route logic ...

const latency = Date.now() - startTime;
const timestamp = new Date().toISOString();
console.log(`[${timestamp}] GET /api/performance-report 200 ${latency}ms`);
```

**Format:** `[ISO_TIMESTAMP] METHOD PATH STATUS_CODE LATENCY_MS`

### Error Handling

[Source: backend/src/routes/api.ts:44-53]

**Pattern from Existing Endpoints:**
```typescript
router.get('/performance-report', (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    // Check thresholds exist
    if (!hasThresholds()) {
      res.status(400).json({
        error: 'Thresholds not configured. Please submit thresholds via POST /api/generate-report first',
        code: 'THRESHOLDS_REQUIRED'
      });
      return;
    }

    // Generate report
    const report = generatePerformanceReport();

    // Success response
    res.json(report);

    // Log success
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] GET /api/performance-report 200 ${latency}ms`);

  } catch (error) {
    const latency = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] GET /api/performance-report 500 ${latency}ms`);
    console.error('Error:', error);

    res.status(500).json({
      error: 'Failed to generate performance report'
    });
  }
});
```

### Performance Requirements

[Source: docs/architecture/api-specifications.md:100, Epic 3:141]

**Latency Target:** < 100ms

**Expected Performance:**
- Headlines already cached in memory (loaded during startup)
- Thresholds stored in memory
- Filtering 1000 headlines should be < 10ms
- Aggregation by 10 categories should be < 5ms
- Total expected latency: < 20ms (well under 100ms target)

**If latency exceeds target:**
- Consider caching the report result (optional optimization)
- Log warning if latency >= 100ms

### Coding Standards

[Source: docs/architecture/coding-standards.md:8-24]

**TypeScript Standards:**
- Use TypeScript 5.3+ strict mode ✅
- Prefer explicit typing over `any` ✅
- Use interfaces for data structures ✅

**Node.js/Express Standards:**
- Async/await for asynchronous operations (not needed for this story - all in-memory operations)
- Proper error handling with try/catch ✅
- Environment variables via dotenv ✅ (already configured)

**Code Style:**
- 2-space indentation
- Semicolons required
- ESLint + Prettier formatting

## Testing

[Source: docs/architecture/executive-summary.md, Epic 3:302]

**Testing Approach:** YOLO mode - Manual testing only, no automated tests

**Manual Testing Checklist (Task 3):**

1. **Error Case Test (No Thresholds):**
   - GET /api/performance-report without configuring thresholds first
   - Verify 400 error with "Thresholds not configured" message

2. **Valid Request Test:**
   - POST /api/generate-report with valid thresholds
   - GET /api/performance-report
   - Verify response structure matches API spec

3. **Response Validation:**
   - Verify lowPerformers and highPerformers both present
   - Verify categoryData has correct fields (category, impressions, opportunities, efficiency)
   - Verify assetData has all required fields including rich metrics
   - Verify rich metrics are null when hasRichMetrics=false

4. **Sorting Validation:**
   - Verify low performers sorted by efficiency ascending (worst first)
   - Verify high performers sorted by efficiency descending (best first)

5. **Performance Validation:**
   - Verify latency < 100ms in console logs

**Expected Results:**
- ✅ Error case returns 400 when thresholds not configured
- ✅ Valid request returns 200 with full report structure
- ✅ Category and asset data correctly populated
- ✅ Rich metrics handling correct (populated vs null)
- ✅ Sorting correct for both groups
- ✅ Latency < 100ms

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-05 | 1.0 | Story created with full technical context from architecture docs | Bob (Scrum Master) |
| 2025-11-05 | 1.1 | Story implemented and tested - All ACs met | James (Developer) |

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-5-20250929

### Debug Log References

None

### Completion Notes List

**Implementation Summary:**

All acceptance criteria met successfully:

1. ✅ AC1-5: Created performanceReport.service.ts with complete filtering, aggregation, and data mapping logic
2. ✅ AC6: Performance verified at 8ms latency (well under 100ms target)
3. ✅ AC7: Error handling implemented for unconfigured thresholds (400 response)

**Manual Test Results:**

1. **Error Case Test** - PASSED
   - Request: GET /api/performance-report (no thresholds)
   - Response: 400 with message "Thresholds not configured. Please submit thresholds via POST /api/generate-report first"
   - Code: THRESHOLDS_REQUIRED

2. **Valid Request Test** - PASSED
   - Thresholds configured: minOpportunities=1000, lowMax=60%, highMin=80%
   - Response structure: Both lowPerformers and highPerformers groups present
   - Low performers: 422 assets
   - High performers: 780 assets
   - Server latency: 8ms

3. **Data Validation** - PASSED
   - Category data: All categories include impressions, opportunities, efficiency
   - Asset data: All required fields present (id, category, text, impressions, opportunities, efficiency, hasRichMetrics, rich metrics)
   - Rich metrics handling: 581 assets with hasRichMetrics=false have null rich metrics fields
   - Rich metrics present: Assets with hasRichMetrics=true have all rich metrics populated

4. **Sorting Validation** - PASSED
   - Low performers: First asset efficiency=0.55, last asset efficiency=59.96 (ascending ✅)
   - High performers: First asset efficiency=199.3, third asset efficiency=197.16 (descending ✅)

5. **Performance** - PASSED
   - Latency: 8ms (target <100ms) ✅
   - No performance warnings logged

### File List

**Created:**
- `backend/src/services/performanceReport.service.ts` - Performance report generation service with filtering, aggregation, and sorting logic

**Modified:**
- `backend/src/routes/api.ts` - Added GET /api/performance-report endpoint with threshold validation and error handling

## QA Results

*This section will be populated by QA Agent after story completion*

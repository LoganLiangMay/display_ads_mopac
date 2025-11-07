# Data Models

This section defines the core data models/entities shared between frontend and backend. All interfaces will live in `types/models.ts` for import by both packages.

## Model: Asset

**Purpose**: Represents a single RSA headline or description with all performance metrics and metadata.

**Key Attributes**:
- `id`: Unique identifier (string UUID)
- `assetText`: The actual headline/description text
- `assetType`: "Headline" or "Description" (MVP: Headline only)
- **Performance Metrics**: Impressions, Clicks, CTR, Conversions, CVR, CPC, CPA, Cost/Conv, Rev/Conv, Revenue, Cost, ROAS
- **Metadata**: Pin Position, Campaign, Ad Group, Ad ID
- `adIds`: Array of Ad IDs where this asset appears (for aggregation transparency)

### TypeScript Interface

```typescript
export interface Asset {
  // Identity
  id: string;                    // UUID
  assetText: string;             // Headline text (max 30 chars for Google Ads)
  assetType: 'Headline' | 'Description';

  // Performance Metrics (from FR2)
  impressions: number;           // Total impressions
  clicks: number;                // Total clicks
  ctr: number;                   // Click-through rate (percentage, e.g., 5.2)
  conversions: number;           // Total conversions
  cvr: number;                   // Conversion rate (percentage)
  cpc: number;                   // Cost per click (currency)
  cpa: number;                   // Cost per acquisition (currency)
  costPerConversion: number;     // Cost per conversion (currency)
  revenuePerConversion: number;  // Revenue per conversion (currency)
  revenue: number;               // Total revenue (currency)
  cost: number;                  // Total cost (currency)
  roas: number;                  // Return on ad spend (ratio, e.g., 3.5)

  // Metadata (from FR2)
  pinPosition: number | null;    // Pin position (1, 2, 3) or null if unpinned
  campaign: string;              // Campaign name
  adGroup: string;               // Ad group name
  adId: string;                  // Primary Ad ID (for single-ad context)

  // Aggregation Metadata
  adIds: string[];               // All Ad IDs where this asset appears (for transparency)
}
```

### Relationships

- **One-to-Many with Ads**: An asset can appear in multiple ads (tracked via `adIds` array)
- **Many-to-One with Campaign**: Multiple assets belong to one campaign
- **Many-to-One with Ad Group**: Multiple assets belong to one ad group

---

## Model: ReplacementSuggestion

**Purpose**: Represents a top-performing asset suggested as a replacement for an underperformer.

**Key Attributes**:
- All `Asset` fields (inherits performance metrics)
- `adsAffected`: Number of ads this suggestion is aggregated from (transparency for user confidence)
- `relevanceScore`: Future field for LLM semantic matching (Epic 8 stretch goal)
- `selectedMetric`: Which optimization metric drove this suggestion (CTR, CVR, ROAS, etc.)

### TypeScript Interface

```typescript
export interface ReplacementSuggestion extends Asset {
  // Additional fields for suggestions
  adsAffected: number;           // Number of ads aggregated (e.g., 12)
  relevanceScore?: number;       // 0-100 (optional, for Epic 8 LLM matching)
  selectedMetric: OptimizationMetric; // Which metric was optimized for
}

export type OptimizationMetric = 'CTR' | 'CVR' | 'ROAS' | 'Conversions' | 'Revenue';
```

### Relationships

- **Extends Asset**: Inherits all Asset properties
- **One-to-One with UnderperformingAsset**: Each suggestion is paired with one underperformer (visual pairing in UI)

---

## Model: Variant

**Purpose**: Represents an LLM-generated variation of a high-performing asset.

**Key Attributes**:
- `id`: Unique variant ID
- `originalAssetId`: The high-performer this variant is based on
- `variantText`: Generated headline text
- `variantType`: Classification of variant strategy (same-length, emotional, benefit-focused)
- `characterCount`: Length validation for Google Ads (headlines max 30 chars)
- `estimatedMetrics`: Optional AI predictions for CTR/CVR/ROAS (future feature)

### TypeScript Interface

```typescript
export interface Variant {
  // Identity
  id: string;                    // Variant UUID
  originalAssetId: string;       // Reference to source Asset

  // Generated Content
  variantText: string;           // Generated headline text
  variantType: VariantType;      // Strategy used for generation
  characterCount: number;        // Length of variantText

  // Optional AI Predictions (future feature)
  estimatedCTR?: number;         // AI-predicted CTR (percentage)
  estimatedCVR?: number;         // AI-predicted CVR (percentage)
  estimatedROAS?: number;        // AI-predicted ROAS (ratio)

  // Metadata
  createdAt: string;             // ISO timestamp
}

export type VariantType =
  | 'same-length'                // Matches original character count
  | 'emotional'                  // Urgency, FOMO, emotional appeal
  | 'benefit-focused'            // Clear value proposition
  | 'question'                   // Question format (future)
  | 'urgency';                   // Time-sensitive language (future)
```

### Relationships

- **Many-to-One with Asset**: Multiple variants belong to one original asset
- **Generated by OpenAI API**: Variants are created via LLM inference

---

## Model: ApprovalAction

**Purpose**: Represents a pending change (replacement or variant test) awaiting user approval.

**Key Attributes**:
- `targetAssetId`: The underperformer being replaced (for replacements) or base asset (for variants)
- `newAssetText`: The replacement/variant text
- `actionType`: "apply" (implement immediately) or "ab_test" (create experiment)
- `sourceType`: "replacement" or "variant"
- `affectedAds`: List of ads that will be modified

### TypeScript Interface

```typescript
export interface ApprovalAction {
  // Action Identity
  id: string;                    // Action UUID
  actionType: 'apply' | 'ab_test';
  sourceType: 'replacement' | 'variant';

  // Asset References
  targetAssetId: string;         // Asset being replaced/tested
  targetAssetText: string;       // Original text (for display)
  newAssetText: string;          // Replacement/variant text
  sourceId: string;              // ReplacementSuggestion.id or Variant.id

  // Context (for display in ApprovalModal)
  campaign: string;
  adGroup: string;
  affectedAds: string[];         // Ad IDs that will be modified

  // Metadata
  createdAt: string;             // ISO timestamp
}
```

### Relationships

- **References Asset**: `targetAssetId` points to original Asset
- **References Source**: `sourceId` points to either ReplacementSuggestion or Variant
- **Temporary**: Deleted after approval (not persisted)

---

## Model: FilterState

**Purpose**: Represents user's current filter selections for the balance sheet.

**Key Attributes**:
- Text search, dropdowns, range filters for all Asset columns
- Used by frontend to filter displayed assets

### TypeScript Interface

```typescript
export interface FilterState {
  // Text Search
  assetText: string;             // Search asset text (partial match)

  // Dropdowns
  assetType: 'All' | 'Headline' | 'Description';
  campaign: string;              // Empty string = all campaigns
  adGroup: string;               // Empty string = all ad groups

  // Range Filters (min, max)
  impressionsRange: [number, number] | null;
  clicksRange: [number, number] | null;
  ctrRange: [number, number] | null;      // Percentage range
  conversionsRange: [number, number] | null;
  cvrRange: [number, number] | null;      // Percentage range
  costRange: [number, number] | null;     // Currency range
  revenueRange: [number, number] | null;  // Currency range
  roasRange: [number, number] | null;     // Ratio range
}
```

---

## Model: DateRange

**Purpose**: Represents the global date range filter applied to all data.

### TypeScript Interface

```typescript
export interface DateRange {
  preset: 'Last 7 Days' | 'Last 30 Days' | 'Last 90 Days' | 'Last Year' | 'Custom';
  startDate?: Date;              // Required if preset is 'Custom'
  endDate?: Date;                // Required if preset is 'Custom'
}
```

---

## Model: PaginationState

**Purpose**: Manages pagination for the balance sheet table.

### TypeScript Interface

```typescript
export interface PaginationState {
  currentPage: number;           // 1-indexed
  itemsPerPage: number;          // 50, 100, 200, 500
  totalItems: number;            // Total assets matching filters
  totalPages: number;            // Calculated: ceil(totalItems / itemsPerPage)
}
```

---

## Model: SortConfig

**Purpose**: Tracks current sort column and direction for balance sheet.

### TypeScript Interface

```typescript
export interface SortConfig {
  column: keyof Asset;           // Column to sort by
  direction: 'asc' | 'desc';     // Sort direction
}
```

---

## Data Model Relationships Diagram

```mermaid
erDiagram
    Asset ||--o{ Variant : "generates"
    Asset ||--o{ ReplacementSuggestion : "suggests"
    Asset ||--o{ ApprovalAction : "targets"

    Asset {
        string id PK
        string assetText
        string assetType
        number impressions
        number clicks
        number ctr
        string campaign
        string adGroup
        string adId
        array adIds
    }

    ReplacementSuggestion {
        string id PK
        number adsAffected
        number relevanceScore
        string selectedMetric
    }

    Variant {
        string id PK
        string originalAssetId FK
        string variantText
        string variantType
        number characterCount
    }

    ApprovalAction {
        string id PK
        string targetAssetId FK
        string newAssetText
        string actionType
        string sourceType
        string sourceId
    }
```

---

# Data Models and Schema Changes

## New Data Models

### Model 1: Asset

**Purpose:** Represents a single RSA headline asset with comprehensive performance metrics and identifiers.

```typescript
interface Asset {
  // Identity
  id: string;
  assetText: string;
  assetType: 'Headline' | 'Description';

  // Performance Metrics
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cvr: number;
  cpc: number;
  cpa: number;
  costConv: number;
  revConv: number;
  rev: number;
  cost: number;
  roas: number;

  // Contextual Identifiers
  pinPosition: number | null;
  campaign: string;
  adGroup: string;
  adId: string;
}
```

### Model 2: ReplacementSuggestion

**Purpose:** Represents a suggested replacement asset with relevance scoring.

```typescript
interface ReplacementSuggestion {
  id: string;
  originalAssetId: string;
  suggestedAssetId: string;
  suggestedAssetText: string;
  relevanceScore: number;
  relevanceReason: string;
  sourceCampaign: string;
  sourceAdGroup: string;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  roas: number;
  createdAt: Date;
}
```

### Model 3: Variant

**Purpose:** Represents an LLM-generated variant of a high-performing headline.

```typescript
interface Variant {
  id: string;
  originalAssetId: string;
  variantText: string;
  variantType: 'emphasis' | 'tone' | 'wording' | 'urgency' | 'benefit';
  prompt: string;
  model: string;
  temperature: number;
  selected: boolean;
  createdAt: Date;
}
```

### Model 4: ApprovalAction

**Purpose:** Tracks user decisions (Apply or A/B Test) for replacements/variants.

```typescript
interface ApprovalAction {
  id: string;
  actionType: 'apply' | 'ab_test';
  targetAssetId: string;
  newAssetText: string;
  sourceType: 'replacement' | 'variant';
  sourceId: string;
  appliedAt: Date;
  appliedBy: string;
}
```

## Schema Integration Strategy

**Database Changes Required:**

**Mock Data Structure (In-Memory):**
```typescript
{
  "assets": Asset[],              // 2,000 mock headline assets
  "suggestions": [],              // Generated dynamically by API
  "variants": [],                 // Generated dynamically by API
  "approvalActions": []           // Tracked in memory for session
}
```

**Removed:**
- ❌ `headlines.json` (old schema with categories, opportunities, efficiency)

**New:**
- ✅ `assets.json` - 2,000 assets with new schema

**Migration Strategy:**
- No migration needed - Mock data regenerated from scratch (Epic 3)
- New `assets.json` generated with realistic distributions (65 low, 23 high, 1,912 medium performers)

---

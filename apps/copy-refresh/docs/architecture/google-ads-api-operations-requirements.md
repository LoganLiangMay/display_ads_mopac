# Google Ads API Operations Requirements

**Document Purpose:** Define required Google Ads API operations for the Copy Refresh tool so that an LLM (Gemini) can map these to specific Google Ads API endpoints, services, and resources.

**Date:** 2025-11-10
**Author:** Winston (Architect)
**Audience:** Gemini (for API endpoint mapping)

---

## Project Context

**Tool Name:** Copy Refresh (Ad Copy Optimization Tool)
**Purpose:** AI-powered headline optimization for Google Ads Responsive Search Ads (RSA)
**Current Integration:** Mock data → transitioning to Google Ads API (direct) → then Dispatcher service
**Customer Account:** Single Google Ads account (Customer ID: `5533110357`)

---

## Required Operations

### 1. READ: Asset Performance Data (Ad-Level)

**Business Need:**
Fetch all headline assets from Google Ads Responsive Search Ads with performance metrics to identify underperforming assets that need optimization.

**Data Requirements:**

**Input Parameters:**

- Customer ID: `5533110357` (string or number - confirm format)
- Date Range: Last 30/60/90 days (configurable)
- Asset Type: Headlines only (not descriptions)
- Ad Type: Responsive Search Ads (RSA) only

**Required Output Fields per Asset:**

```json
{
  "assetTextId": "unique_asset_identifier",
  "assetText": "Headline text content (max 30 chars)",
  "assetType": "HEADLINE",
  "adId": "parent_ad_id",
  "adGroupId": "parent_ad_group_id",
  "adGroupName": "Ad Group Display Name",
  "campaignId": "parent_campaign_id",
  "campaignName": "Campaign Display Name",
  "status": "ENABLED | PAUSED | REMOVED",
  "pinPosition": "Position 1 | Position 2 | Position 3 | null",

  "impressions": 45000,
  "clicks": 1200,
  "ctr": 2.67,
  "conversions": 45,
  "conversionRate": 3.75,
  "cost": 2400.0,
  "revenue": 6750.0,
  "roas": 2.81,
  "costPerConversion": 53.33
}
```

**Filtering/Pagination:**

- Must support server-side filtering by campaign, ad group, date range
- Must support sorting by any metric (impressions, CTR, ROAS, etc.)
- Must support pagination (page size: 100-1000 assets)
- Expected data volume: 50k-100k assets per account

**Performance Target:** <2 seconds to fetch and return 100k assets

**API Mapping Question for Gemini:**

- Which Google Ads API service/resource should we use?
- Which fields correspond to these metrics?
- How do we filter for RSA headlines specifically?
- How do we handle pagination efficiently?

---

### 2. WRITE: Asset Changes (Update Headlines)

**Business Need:**
Replace underperforming headlines in existing Responsive Search Ads with AI-suggested high-performing alternatives.

**Operation Type:** UPDATE (modify existing ad assets)

**Input Parameters:**

```json
{
  "customerId": "5533110357",
  "adId": "555001",
  "changes": [
    {
      "assetTextId": "1000000123",
      "action": "REMOVE",
      "oldText": "Affordable Watches"
    },
    {
      "action": "ADD",
      "newText": "Budget-Friendly Timepieces",
      "pinPosition": null
    }
  ]
}
```

**Requirements:**

- Must be able to ADD new headline to existing ad
- Must be able to REMOVE existing headline from ad
- Must preserve other ad properties (descriptions, URLs, pinning)
- Must validate headline character limit (30 chars)
- Should return updated ad structure after mutation

**Constraints:**

- RSA ads require min 3 headlines, max 15 headlines
- Cannot remove a headline if it would violate min/max constraints
- Must handle pinned headlines carefully (preserve pinning if specified)

**API Mapping Question for Gemini:**

- Which Google Ads API service handles ad mutations?
- Do we use `AdService.MutateAds` or `AssetService.MutateAssets`?
- How do we add/remove individual headlines without recreating the entire ad?
- How do we handle validation errors (char limit, min/max headlines)?

---

### 3. WRITE: Create Experiments (A/B Tests)

**Business Need:**
Create Google Ads experiments to A/B test original headlines vs. AI-optimized headlines.

**Experiment Structure:**

- **Control Arm:** Original ad with existing headlines
- **Treatment Arm:** Modified ad with AI-suggested headline replacements
- **Traffic Split:** 50/50 (configurable)
- **Duration:** 14-30 days

**Input Parameters:**

```json
{
  "customerId": "5533110357",
  "experimentName": "Copy Refresh Test - Campaign XYZ - 2025-11-10",
  "baseCampaignId": "123456789",
  "trafficSplit": 50,
  "startDate": "2025-11-15",
  "endDate": "2025-12-15",
  "adModifications": [
    {
      "adId": "555001",
      "headlineChanges": [
        { "remove": "Affordable Watches" },
        { "add": "Budget-Friendly Timepieces" }
      ]
    }
  ]
}
```

**Requirements:**

- Create draft experiment in Google Ads
- Clone base campaign for treatment arm
- Apply headline modifications to treatment arm ads
- Set traffic split and schedule
- Return experiment ID for tracking

**API Mapping Question for Gemini:**

- Which Google Ads API service handles experiments?
- How do we create a campaign experiment?
- Can we programmatically modify ads in the treatment arm?
- How do we schedule experiment start/end dates?

---

### 4. WRITE: Update Ad Labels (Tracking Metadata)

**Business Need:**
Label ads with metadata to track which headlines were modified by Copy Refresh and when, enabling before/after performance analysis.

**Label Requirements:**

```json
{
  "customerId": "5533110357",
  "adId": "555001",
  "labels": [
    {
      "name": "CopyRefresh_Modified",
      "description": "Ad modified by Copy Refresh tool"
    },
    {
      "name": "CopyRefresh_Date_2025-11-10",
      "description": "Modification date"
    },
    {
      "name": "CopyRefresh_Original_Asset_1000000123",
      "description": "Original asset ID before replacement"
    }
  ]
}
```

**Requirements:**

- Create labels if they don't exist
- Apply labels to specific ads
- Must be queryable for reporting (filter ads by label)
- Should support bulk labeling (100+ ads at once)

**Use Cases:**

- Filter view: "Show me all ads modified in the last 7 days"
- Performance analysis: "Compare CTR before/after Copy Refresh modifications"
- Audit trail: "Which headlines were replaced and when?"

**API Mapping Question for Gemini:**

- Which Google Ads API service handles labels?
- How do we create custom labels?
- How do we apply labels to ads?
- Can we query assets by label for performance reporting?

---

## Additional Context

### Authentication

- **OAuth 2.0** required for Google Ads API access
- Must support single customer account (Customer ID: `5533110357`)
- Developer token required (application-level auth)

### Error Handling

- Must handle rate limits gracefully (exponential backoff)
- Must validate mutations before submission (char limits, min/max constraints)
- Must provide clear error messages for frontend display

### Performance Considerations

- Read operations: Target <2s for 100k assets
- Write operations: Target <5s for bulk updates (10-20 ads)
- Batch operations preferred over individual mutations where possible

---

## Summary for Gemini

**Task:** Map the 4 operations above to specific Google Ads API endpoints:

1. **READ Assets** → Which service/resource? (e.g., `GoogleAdsService.Search`, `AssetService`, etc.)
2. **WRITE Asset Changes** → Which mutation method? (e.g., `AdService.MutateAds`, `AssetService.MutateAssets`)
3. **WRITE Experiments** → Which experiment API? (e.g., `CampaignExperimentService`)
4. **WRITE Ad Labels** → Which label API? (e.g., `LabelService`, `AdGroupAdLabelService`)

**For each operation, please provide:**

- API service name
- Method/endpoint
- Required request parameters
- Expected response structure
- Example GAQL query (if applicable for reads)
- Relevant documentation links

---

**Next Step:** Pass this document to Gemini for Google Ads API endpoint mapping.

**Gemini's Response:** See `GA API Endpoints Needed (copy refresh MVP).md` for the complete endpoint mappings.

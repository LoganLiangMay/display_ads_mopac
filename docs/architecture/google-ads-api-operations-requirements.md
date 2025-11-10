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

# Gemini Response:

Google Ads API Endpoint Mapping for Copy Refresh ToolDate: 2025-11-10Status: Mapped to Google Ads API v22 Services1. READ: Asset Performance Data (Ad-Level)DetailMappingExplanationAPI ServiceGoogleAdsServiceThe unified service for all reporting and data retrieval.Method/EndpointSearchStream (Recommended) or SearchUse SearchStream for high-volume requests (50k-100k assets) to maintain connection stability and avoid running into memory/timeout limits on the client side.Resourcead_group_ad_asset_viewCRITICAL: This is the only resource that provides performance metrics (impressions, clicks, cost) segmented at the individual asset (headline/description) level, per Responsive Search Ad.Core Fieldsad_group_ad_asset_view.field_type, asset.text_asset.text, metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversionsAll performance data is retrieved via the metrics object. Campaign/AdGroup/Ad IDs are available via their respective resource name fields (e.g., ad_group_ad.ad_group.campaign.id).Pagination/FilteringUse WHERE clause for filtering. Use LIMIT and OFFSET for Search, or the streaming approach for high volume.Sorting is done using the ORDER BY clause (e.g., ORDER BY metrics.impressions DESC). Pagination for Search is handled via the page_size parameter.Example GAQL Query (Asset Performance)This query retrieves all required data for RSA headlines, segmented by date, filtering by date range, and sorting by impressions.SELECT
campaign.id,
campaign.name,
ad_group.id,
ad_group.name,
ad_group_ad.ad.id,
ad_group_ad.status,
asset.id,
asset.text_asset.text,
ad_group_ad_asset_view.field_type,
ad_group_ad_asset_view.pinned_field,
metrics.impressions,
metrics.clicks,
metrics.conversions,
metrics.cost_micros
FROM ad_group_ad_asset_view
WHERE
segments.date DURING LAST_30_DAYS
AND ad_group_ad_asset_view.field_type = 'HEADLINE'
AND ad_group_ad.ad.type = 'RESPONSIVE_SEARCH_AD'
ORDER BY metrics.impressions DESC
Notes on Data Requirements:ROAS/CTR/CR/CPC: These are calculated client-side using the raw metrics fields (e.g., CTR = metrics.clicks / metrics.impressions).assetTextId: This corresponds to the asset.id field.2. WRITE: Asset Changes (Update Headlines)DetailMappingExplanationAPI ServiceAdGroupAdServiceThe service used to create and modify ads.Method/EndpointMutateAdGroupAdsUsed to perform the UPDATE operation on the AdGroupAd resource.Resource to MutateAdGroupAd (specifically the nested ResponsiveSearchAdInfo object)CRITICAL: To add, remove, or change pinning for individual headlines, you must send the entire new list of AdTextAsset objects in the ResponsiveSearchAd.headlines field. This is an overwrite operation.Operation TypeUPDATEThe request must include the adGroupAd resource (with its resource name) and a FieldMask specifying that the responsive_search_ad.headlines field is being modified.Update WorkflowRead Current Ad: Use GoogleAdsService.Search (or GetAdGroupAd) to fetch the existing AdGroupAd resource, specifically retrieving the current ResponsiveSearchAd.headlines array.Modify Array: In your application logic, create the new, complete array of AdTextAsset objects by applying the REMOVE/ADD actions.REMOVE: Exclude the AdTextAsset from the new array.ADD/UPDATE: Include the new AdTextAsset with the desired text and optional pinned_field.Validate: Ensure the new array size adheres to min (3) and max (15) headline constraints.Mutate: Send the MutateAdGroupAds request with the UPDATE operation containing the original adGroupAd resource name and the complete new ResponsiveSearchAdInfo object in the update payload.3. WRITE: Create Experiments (A/B Tests)DetailMappingExplanationPrimary ServicesExperimentService, ExperimentArmServiceUsed to define the experiment structure and arms.Ad Modification ServiceAdGroupAdServiceUsed to apply the test changes (headline swaps) to the draft campaign generated by the Treatment Arm.Required Multi-Step WorkflowPhaseService/MethodKey Parameters1. Define ExperimentExperimentService.MutateExperiments (CREATE)Experiment.name, Experiment.type = SEARCH_CUSTOM, Experiment.status = SETUP, start_date, end_date.2. Define Arms (Cloning)ExperimentArmService.MutateExperimentArms (CREATE)Control Arm: Links to baseCampaignId. Treatment Arm: Sets control = false and generates a new draft campaign ID in the response. traffic_split is set here (e.g., 50/50).3. Apply ChangesAdGroupAdService.MutateAdGroupAds (UPDATE/CREATE)Target the Treatment Arm's draft campaign ID (obtained from Phase 2 response). Apply the headline modifications exactly as outlined in Section 2.4. LaunchExperimentService.ScheduleExperimentTakes the Experiment Resource Name. This initiates the traffic split and starts the A/B test on the specified start date.4. WRITE: Update Ad Labels (Tracking Metadata)DetailMappingExplanation1. Label CreationLabelService.MutateLabels (CREATE)Create the custom label (TextLabel) once (e.g., "CopyRefresh_Modified"). Store the resulting Label Resource Name (e.g., customers/5533110357/labels/12345).2. Label ApplicationAdGroupAdLabelService.MutateAdGroupAdLabels (CREATE)Apply the label to the specific ad using a CREATE operation, linking the ad_group_ad resource name and the label resource name.3. Label ReportingGoogleAdsService.SearchThe resource ad_group_ad_label allows you to retrieve the link between an ad and its labels. You can then use the label ID/resource name in the WHERE clause of other reports (like ad_group_ad_asset_view) if the fields are compatible.Example GAQL Query (Filtering by Label)To retrieve all Ads that have been modified by the tool:SELECT
ad_group_ad.ad.id,
ad_group_ad_label.label,
label.name
FROM ad_group_ad_label
WHERE
label.name = 'CopyRefresh_Modified'
You would then use the ad_group_ad.ad.id values from this result to filter your main performance query (Section 1).

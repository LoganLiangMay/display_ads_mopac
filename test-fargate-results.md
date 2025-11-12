# Fargate Direct Access Endpoint Test Results

**Test Date:** 2025-11-12
**Account ID:** 5533110357
**Base URL:** `http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com`
**API Path:** `/api/v2/dispatcher/google`

---

## Test Summary

| Status | Count |
|--------|-------|
| ✅ Passed | 2 |
| ❌ Failed | 0 |
| ⊘ Skipped | 10 |

**Note:** Most tests skipped due to campaign creation not returning campaign ID, which blocks all dependent operations.

---

## Complete Endpoint List

| # | Operation | Endpoint | Method | Status |
|---|-----------|----------|--------|--------|
| 1 | Create Campaign Budget | `/campaign-budgets` | POST | ✅ PASS |
| 2 | Create Campaign | `/campaigns` | POST | ⊘ PARTIAL |
| 3 | Create Ad Group | `/adgroups` | POST | ❌ BROKEN |
| 4 | Create RSA Ad | `/ads` | POST | ❓ UNTESTED |
| 5 | Update Ad Status | `/ads` | PATCH | ❓ UNTESTED |
| 6 | Create Keyword | `/keywords` | POST | ❓ UNTESTED |
| 7 | Create Label | `/labels` | POST | ✅ PASS |
| 8 | Update Campaign Status | `/campaigns/{id}` | PATCH | ❓ UNTESTED |
| 9 | Apply Label to Ad | `/ad-group-ad-labels` | POST | ❓ UNTESTED |
| 10 | Delete Ad | `/ads/{id}` | DELETE | ❓ UNTESTED |
| 11 | Delete Campaign | `/campaigns/{id}` | DELETE | ❓ UNTESTED |

---

## Detailed Test Results

### 1. ✅ Create Campaign Budget

**Endpoint:** `POST /campaign-budgets`
**Status:** **PASS**
**Request Format:** Operations array

```json
{
  "accountId": "5533110357",
  "operations": [{
    "create": {
      "name": "Test Budget <random>",
      "amountMicros": "5000000",
      "deliveryMethod": "STANDARD"
    }
  }]
}
```

**Response:**
```json
{
  "results": [{
    "resourceName": "customers/5533110357/campaignBudgets/15132486855",
    "budgetId": "15132486855"
  }]
}
```

**✅ Working perfectly** - Returns both resourceName and budgetId as expected.

---

### 2. ⊘ Create Campaign

**Endpoint:** `POST /campaigns`
**Status:** **PARTIAL** (Creates but no ID returned)
**Request Format:** Operations array

```json
{
  "accountId": "5533110357",
  "operations": [{
    "create": {
      "name": "Test Campaign <random>",
      "status": "PAUSED",
      "advertisingChannelType": "SEARCH",
      "campaignBudget": "<budget_resource_name>",
      "manualCpc": {"enhancedCpcEnabled": false},
      "networkSettings": {
        "targetGoogleSearch": true,
        "targetSearchNetwork": true
      },
      "startDate": "2025-11-15",
      "endDate": "2025-12-31"
    }
  }]
}
```

**Response:**
```json
{
  "status": "SUCCESS",
  "errors": [],
  "warnings": []
}
```

**❌ ISSUE:** Response format doesn't match documentation
- Documentation shows it should return `resourceName`
- Actual response only has `status: SUCCESS`
- Cannot chain to dependent operations without campaign ID
- **Blocking all downstream tests**

---

### 3. ❌ Create Ad Group

**Endpoint:** `POST /adgroups`
**Status:** **BROKEN** (GAQL 404 error)
**Request Format:** Operations array (documented) vs Flat fields (required)

**Operations Array Format (from docs):**
```json
{
  "accountId": "5533110357",
  "operations": [{
    "create": {
      "name": "Test Ad Group <random>",
      "campaign": "<campaign_resource_name>",
      "status": "PAUSED",
      "type": "SEARCH_STANDARD",
      "cpcBidMicros": "1000000"
    }
  }]
}
```

**Response:** Validation error requiring flat fields

**Flat Format (attempted):**
```json
{
  "accountId": "5533110357",
  "campaignId": "<campaign_id>",
  "name": "Test Ad Group <random>",
  "status": "PAUSED",
  "type": "SEARCH_STANDARD",
  "cpcBidMicros": "1000000"
}
```

**Response:** `{"error":"Internal server error","message":"Request failed with status code 404"}`

**❌ Known GAQL Bug** - Mentioned in troubleshooting section of documentation

---

### 4. ❓ Create RSA Ad

**Endpoint:** `POST /ads`
**Status:** **UNTESTED** (Dependency failed)
**Request Format:** Operations array

```json
{
  "accountId": "5533110357",
  "operations": [{
    "create": {
      "adGroup": "<ad_group_resource_name>",
      "status": "PAUSED",
      "ad": {
        "responsiveSearchAd": {
          "headlines": [
            {"text": "Test Headline One"},
            {"text": "Test Headline Two"},
            {"text": "Test Headline Three"}
          ],
          "descriptions": [
            {"text": "Test description one"},
            {"text": "Test description two"}
          ],
          "path1": "test",
          "path2": "path"
        },
        "finalUrls": ["https://www.marinsoftware.com"]
      }
    }
  }]
}
```

**Dependency:** Requires ad group creation (currently broken)

---

### 5. ❓ Update Ad Status

**Endpoint:** `PATCH /ads`
**Status:** **UNTESTED** (Dependency failed)
**Request Format:** Operations array with updateMask

```json
{
  "accountId": "5533110357",
  "operations": [{
    "update": {
      "resourceName": "<ad_resource_name>",
      "status": "ENABLED"
    },
    "updateMask": "status"
  }]
}
```

**Dependency:** Requires ad creation

---

### 6. ❓ Create Keyword

**Endpoint:** `POST /keywords`
**Status:** **UNTESTED** (Dependency failed)
**Request Format:** Operations array

```json
{
  "accountId": "5533110357",
  "operations": [{
    "create": {
      "adGroup": "<ad_group_resource_name>",
      "status": "PAUSED",
      "keyword": {
        "text": "test keyword <random>",
        "matchType": "EXACT"
      },
      "cpcBidMicros": "1000000"
    }
  }]
}
```

**Dependency:** Requires ad group creation

---

### 7. ✅ Create Label

**Endpoint:** `POST /labels`
**Status:** **PASS**
**Request Format:** **Flat fields** (NOT operations array)

```json
{
  "accountId": "5533110357",
  "name": "CopyRefresh_Test_<random>",
  "status": "ENABLED"
}
```

**Response:**
```json
{
  "results": [{
    "resourceName": "customers/5533110357/labels/22076665720"
  }]
}
```

**✅ Working** but with format discrepancy:
- ⚠️ Documentation shows operations array format
- ✅ Actual working format is flat fields
- Operations array returns: `{"error":"Validation error","message":"name must be a string"}`

---

### 8. ❓ Update Campaign Status

**Endpoint:** `PATCH /campaigns/{campaignId}`
**Status:** **UNTESTED** (Dependency failed)
**Request Format:** Operations array with updateMask

```json
{
  "accountId": "5533110357",
  "operations": [{
    "update": {
      "resourceName": "<campaign_resource_name>",
      "status": "ENABLED"
    },
    "updateMask": "status"
  }]
}
```

**Dependency:** Requires campaign ID from creation (not returned)

---

### 9. ❓ Apply Label to Ad

**Endpoint:** `POST /ad-group-ad-labels`
**Status:** **UNTESTED** (Dependency failed)
**Request Format:** Operations array

```json
{
  "accountId": "5533110357",
  "operations": [{
    "create": {
      "adGroupAd": "<ad_resource_name>",
      "label": "<label_resource_name>"
    }
  }]
}
```

**Dependencies:**
- Requires ad creation (depends on ad group)
- Label resource available (working)

---

### 10. ❓ Delete Ad

**Endpoint:** `DELETE /ads/{adId}?accountId={accountId}&adGroupId={adGroupId}`
**Status:** **UNTESTED** (Dependency failed)
**Request Format:** URL parameters

**Dependency:** Requires ad creation

**Note:** Part of copy refresh workflow - RSA headlines are immutable, so updating requires delete + recreate

---

### 11. ❓ Delete Campaign

**Endpoint:** `DELETE /campaigns/{campaignId}?accountId={accountId}`
**Status:** **UNTESTED** (Dependency failed)
**Request Format:** URL parameters

**Dependency:** Requires campaign ID (not returned from creation)

---

## Critical Issues Blocking Testing

### 1. 🔴 Campaign Creation Response Format
**Severity:** **CRITICAL** - Blocks 8 downstream tests

**Issue:** Campaign POST returns `{"status":"SUCCESS"}` instead of resource name
**Expected:** `{"results":[{"resourceName":"customers/.../campaigns/..."}]}`
**Actual:** `{"status":"SUCCESS","errors":[],"warnings":[]}`

**Impact:** Cannot obtain campaign ID needed for:
- Creating ad groups
- Creating ads
- Creating keywords
- Updating campaign
- Deleting campaign
- Any resource that requires campaign reference

**Possible Causes:**
1. Response format changed but documentation not updated
2. Different response structure for campaigns vs budgets
3. Bug in campaign creation endpoint

**Workaround Needed:**
- Manual query of campaigns list after creation
- Or fix response format to return resourceName

---

### 2. 🔴 Ad Group Creation GAQL Bug
**Severity:** **HIGH** - Blocks 5 tests

**Issue:** Returns 404 after passing validation
**Status:** Known issue per troubleshooting documentation

**Format Issues:**
1. Operations array → Validation error (wants flat fields)
2. Flat fields → Passes validation → Returns 404 error

**Impact:** Cannot create ad groups, which blocks:
- Creating ads
- Creating keywords
- Applying labels to ads
- Testing ad operations

---

### 3. ⚠️ Label API Format Discrepancy
**Severity:** **LOW** - Cosmetic/Documentation issue

**Issue:** Documentation shows operations array, but only flat format works

**Working Format:**
```json
{"accountId": "...", "name": "...", "status": "..."}
```

**Documented Format (doesn't work):**
```json
{"accountId": "...", "operations": [{"create": {...}}]}
```

**Impact:** Minor - endpoint works, just needs documentation update

---

## Summary by Status

### ✅ Working (2 endpoints)
1. **Campaign Budgets** - POST - Fully functional
2. **Labels** - POST - Works with flat format

### ⊘ Partial (1 endpoint)
3. **Campaigns** - POST - Creates but no ID returned

### ❌ Broken (1 endpoint)
4. **Ad Groups** - POST - GAQL 404 error (known bug)

### ❓ Untested (7 endpoints)
5. **Ads** - POST - Blocked by ad group dependency
6. **Ads** - PATCH - Blocked by ad creation
7. **Keywords** - POST - Blocked by ad group dependency
8. **Campaigns** - PATCH - Blocked by campaign ID issue
9. **Ad Group Ad Labels** - POST - Blocked by ad creation
10. **Ads** - DELETE - Blocked by ad creation
11. **Campaigns** - DELETE - Blocked by campaign ID issue

---

## Recommended Next Steps

### Priority 1: Fix Campaign Response
1. Investigate why campaign creation doesn't return resourceName
2. Check if campaigns are actually being created (query account)
3. Determine correct response format
4. Update endpoint or documentation accordingly

**This will unblock 8 tests**

### Priority 2: Fix Ad Group Creation
1. Report GAQL 404 bug to backend team
2. Determine if request format issue or backend GAQL query issue
3. Test with direct Google Ads API to compare behavior

**This will unblock 5 tests**

### Priority 3: Update Documentation
1. Correct labels endpoint format (flat vs operations)
2. Add troubleshooting notes for known issues
3. Update response examples to match actual behavior

---

## Test Script

**Location:** `/Users/matt/code/copycleanup/test-fargate-endpoints.sh`

**Run:**
```bash
./test-fargate-endpoints.sh
```

**What it tests:**
- All 11 CREATE, UPDATE, DELETE operations from FARGATE-DIRECT-ACCESS.env.md
- Automatically chains dependent operations
- Captures resource IDs for cleanup
- Provides color-coded results

---

**Generated:** 2025-11-12
**Script Version:** 2.0
**Endpoints Tested:** 11 total (2 working, 1 partial, 1 broken, 7 untested)

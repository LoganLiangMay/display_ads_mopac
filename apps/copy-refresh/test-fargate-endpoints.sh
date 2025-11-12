#!/bin/bash

# Fargate Direct Access Endpoint Testing Script
# Tests all CREATE/UPDATE/DELETE operations from FARGATE-DIRECT-ACCESS.env.md

# Configuration
BASE_URL="http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com"
DISPATCHER_API="/api/v2/dispatcher/google"
ACCOUNT_ID="5533110357"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test results
PASSED=0
FAILED=0
SKIPPED=0

# Global variables to store created resource IDs
BUDGET_RESOURCE=""
CAMPAIGN_RESOURCE=""
CAMPAIGN_ID=""
AD_GROUP_RESOURCE=""
AD_GROUP_ID=""
AD_RESOURCE=""
LABEL_RESOURCE=""

echo -e "${BLUE}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  Fargate Direct Access Endpoint Test Suite        ║${NC}"
echo -e "${BLUE}║  Testing Account: $ACCOUNT_ID                   ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════╝${NC}"

echo ""
echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}POST: Create Campaign Budget${NC}"
echo -e "${BLUE}===========================================${NC}"

response=$(curl -s -X POST "${BASE_URL}${DISPATCHER_API}/campaign-budgets" \
    -H "Content-Type: application/json" \
    -d '{
        "accountId": "'"${ACCOUNT_ID}"'",
        "operations": [{
            "create": {
                "name": "Test Budget '"$RANDOM"'",
                "amountMicros": "5000000",
                "deliveryMethod": "STANDARD"
            }
        }]
    }')

echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"

if echo "$response" | grep -q '"resourceName"'; then
    BUDGET_RESOURCE=$(echo "$response" | jq -r '.results[0].resourceName' 2>/dev/null)
    echo -e "${GREEN}✓ PASS${NC}: Create campaign budget"
    echo -e "${YELLOW}Budget Resource: $BUDGET_RESOURCE${NC}"
    ((PASSED++))
elif echo "$response" | grep -q '"error"'; then
    error_msg=$(echo "$response" | jq -r '.error.message // .message // .error' 2>/dev/null || echo "$response")
    echo -e "${RED}✗ FAIL${NC}: $error_msg"
    ((FAILED++))
fi

echo ""
echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}POST: Create Campaign${NC}"
echo -e "${BLUE}===========================================${NC}"

if [ -n "$BUDGET_RESOURCE" ]; then
    response=$(curl -s -X POST "${BASE_URL}${DISPATCHER_API}/campaigns" \
        -H "Content-Type: application/json" \
        -d '{
            "accountId": "'"${ACCOUNT_ID}"'",
            "operations": [{
                "create": {
                    "name": "Test Campaign '"$RANDOM"'",
                    "status": "PAUSED",
                    "advertisingChannelType": "SEARCH",
                    "campaignBudget": "'"${BUDGET_RESOURCE}"'",
                    "manualCpc": {"enhancedCpcEnabled": false},
                    "networkSettings": {
                        "targetGoogleSearch": true,
                        "targetSearchNetwork": true
                    },
                    "startDate": "2025-11-15",
                    "endDate": "2025-12-31"
                }
            }]
        }')

    echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"

    if echo "$response" | grep -q '"resourceName"'; then
        CAMPAIGN_RESOURCE=$(echo "$response" | jq -r '.results[0].resourceName' 2>/dev/null)
        CAMPAIGN_ID=$(echo "$CAMPAIGN_RESOURCE" | grep -o '[0-9]*$')
        echo -e "${GREEN}✓ PASS${NC}: Create campaign"
        echo -e "${YELLOW}Campaign Resource: $CAMPAIGN_RESOURCE${NC}"
        echo -e "${YELLOW}Campaign ID: $CAMPAIGN_ID${NC}"
        ((PASSED++))
    elif echo "$response" | grep -q '"campaignId"'; then
        CAMPAIGN_ID=$(echo "$response" | jq -r '.results[0].campaignId // .campaignId' 2>/dev/null)
        CAMPAIGN_RESOURCE="customers/${ACCOUNT_ID}/campaigns/${CAMPAIGN_ID}"
        echo -e "${GREEN}✓ PASS${NC}: Create campaign"
        echo -e "${YELLOW}Campaign Resource: $CAMPAIGN_RESOURCE${NC}"
        echo -e "${YELLOW}Campaign ID: $CAMPAIGN_ID${NC}"
        ((PASSED++))
    elif echo "$response" | grep -q '"SUCCESS"'; then
        echo -e "${YELLOW}⊘ SKIP${NC}: Campaign created but no ID returned (check manually)"
        ((SKIPPED++))
    elif echo "$response" | grep -q '"error"'; then
        error_msg=$(echo "$response" | jq -r '.error.message // .message // .error' 2>/dev/null || echo "$response")
        echo -e "${RED}✗ FAIL${NC}: $error_msg"
        ((FAILED++))
    fi
else
    echo -e "${YELLOW}⊘ SKIP${NC}: Budget creation failed"
    ((SKIPPED++))
fi

echo ""
echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}POST: Create Ad Group (operations format)${NC}"
echo -e "${BLUE}===========================================${NC}"

if [ -n "$CAMPAIGN_RESOURCE" ]; then
    response=$(curl -s -X POST "${BASE_URL}${DISPATCHER_API}/adgroups" \
        -H "Content-Type: application/json" \
        -d '{
            "accountId": "'"${ACCOUNT_ID}"'",
            "operations": [{
                "create": {
                    "name": "Test Ad Group '"$RANDOM"'",
                    "campaign": "'"${CAMPAIGN_RESOURCE}"'",
                    "status": "PAUSED",
                    "type": "SEARCH_STANDARD",
                    "cpcBidMicros": "1000000"
                }
            }]
        }')

    echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"

    if echo "$response" | grep -q '"resourceName"'; then
        AD_GROUP_RESOURCE=$(echo "$response" | jq -r '.results[0].resourceName' 2>/dev/null)
        AD_GROUP_ID=$(echo "$AD_GROUP_RESOURCE" | grep -o '[0-9]*$')
        echo -e "${GREEN}✓ PASS${NC}: Create ad group (operations format)"
        echo -e "${YELLOW}Ad Group Resource: $AD_GROUP_RESOURCE${NC}"
        ((PASSED++))
    elif echo "$response" | grep -q '"error"'; then
        error_msg=$(echo "$response" | jq -r '.error.message // .message // .error' 2>/dev/null || echo "$response")
        echo -e "${RED}✗ FAIL${NC}: $error_msg"
        ((FAILED++))
    fi
else
    echo -e "${YELLOW}⊘ SKIP${NC}: Campaign creation failed"
    ((SKIPPED++))
fi

echo ""
echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}POST: Create Ad Group (flat format)${NC}"
echo -e "${BLUE}===========================================${NC}"

if [ -n "$CAMPAIGN_ID" ] && [ -z "$AD_GROUP_RESOURCE" ]; then
    response=$(curl -s -X POST "${BASE_URL}${DISPATCHER_API}/adgroups" \
        -H "Content-Type: application/json" \
        -d '{
            "accountId": "'"${ACCOUNT_ID}"'",
            "campaignId": "'"${CAMPAIGN_ID}"'",
            "name": "Test Ad Group '"$RANDOM"'",
            "status": "PAUSED",
            "type": "SEARCH_STANDARD",
            "cpcBidMicros": "1000000"
        }')

    echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"

    if echo "$response" | grep -q '"resourceName"'; then
        AD_GROUP_RESOURCE=$(echo "$response" | jq -r '.results[0].resourceName' 2>/dev/null)
        AD_GROUP_ID=$(echo "$AD_GROUP_RESOURCE" | grep -o '[0-9]*$')
        echo -e "${GREEN}✓ PASS${NC}: Create ad group (flat format)"
        echo -e "${YELLOW}Ad Group Resource: $AD_GROUP_RESOURCE${NC}"
        ((PASSED++))
    elif echo "$response" | grep -q '"error"'; then
        error_msg=$(echo "$response" | jq -r '.error.message // .message // .error' 2>/dev/null || echo "$response")
        echo -e "${RED}✗ FAIL${NC}: $error_msg"
        ((FAILED++))
    fi
else
    echo -e "${YELLOW}⊘ SKIP${NC}: Operations format succeeded or campaign not created"
    ((SKIPPED++))
fi

echo ""
echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}POST: Create RSA Ad${NC}"
echo -e "${BLUE}===========================================${NC}"

if [ -n "$AD_GROUP_RESOURCE" ]; then
    response=$(curl -s -X POST "${BASE_URL}${DISPATCHER_API}/ads" \
        -H "Content-Type: application/json" \
        -d '{
            "accountId": "'"${ACCOUNT_ID}"'",
            "operations": [{
                "create": {
                    "adGroup": "'"${AD_GROUP_RESOURCE}"'",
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
        }')

    echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"

    if echo "$response" | grep -q '"resourceName"'; then
        AD_RESOURCE=$(echo "$response" | jq -r '.results[0].resourceName' 2>/dev/null)
        echo -e "${GREEN}✓ PASS${NC}: Create RSA ad"
        echo -e "${YELLOW}Ad Resource: $AD_RESOURCE${NC}"
        ((PASSED++))
    elif echo "$response" | grep -q '"error"'; then
        error_msg=$(echo "$response" | jq -r '.error.message // .message // .error' 2>/dev/null || echo "$response")
        echo -e "${RED}✗ FAIL${NC}: $error_msg"
        ((FAILED++))
    fi
else
    echo -e "${YELLOW}⊘ SKIP${NC}: Ad group creation failed"
    ((SKIPPED++))
fi

echo ""
echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}PATCH: Update Ad Status${NC}"
echo -e "${BLUE}===========================================${NC}"

if [ -n "$AD_RESOURCE" ]; then
    response=$(curl -s -X PATCH "${BASE_URL}${DISPATCHER_API}/ads" \
        -H "Content-Type: application/json" \
        -d '{
            "accountId": "'"${ACCOUNT_ID}"'",
            "operations": [{
                "update": {
                    "resourceName": "'"${AD_RESOURCE}"'",
                    "status": "ENABLED"
                },
                "updateMask": "status"
            }]
        }')

    echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"

    if echo "$response" | grep -q '"error"'; then
        error_msg=$(echo "$response" | jq -r '.error.message // .message // .error' 2>/dev/null || echo "$response")
        echo -e "${RED}✗ FAIL${NC}: $error_msg"
        ((FAILED++))
    else
        echo -e "${GREEN}✓ PASS${NC}: Update ad status"
        ((PASSED++))
    fi
else
    echo -e "${YELLOW}⊘ SKIP${NC}: No ad created"
    ((SKIPPED++))
fi

echo ""
echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}POST: Create Keyword${NC}"
echo -e "${BLUE}===========================================${NC}"

if [ -n "$AD_GROUP_RESOURCE" ]; then
    response=$(curl -s -X POST "${BASE_URL}${DISPATCHER_API}/keywords" \
        -H "Content-Type: application/json" \
        -d '{
            "accountId": "'"${ACCOUNT_ID}"'",
            "operations": [{
                "create": {
                    "adGroup": "'"${AD_GROUP_RESOURCE}"'",
                    "status": "PAUSED",
                    "keyword": {
                        "text": "test keyword '"$RANDOM"'",
                        "matchType": "EXACT"
                    },
                    "cpcBidMicros": "1000000"
                }
            }]
        }')

    echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"

    if echo "$response" | grep -q '"resourceName"'; then
        echo -e "${GREEN}✓ PASS${NC}: Create keyword"
        ((PASSED++))
    elif echo "$response" | grep -q '"error"'; then
        error_msg=$(echo "$response" | jq -r '.error.message // .message // .error' 2>/dev/null || echo "$response")
        echo -e "${RED}✗ FAIL${NC}: $error_msg"
        ((FAILED++))
    fi
else
    echo -e "${YELLOW}⊘ SKIP${NC}: Ad group creation failed"
    ((SKIPPED++))
fi

echo ""
echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}POST: Create Label${NC}"
echo -e "${BLUE}===========================================${NC}"

response=$(curl -s -X POST "${BASE_URL}${DISPATCHER_API}/labels" \
    -H "Content-Type: application/json" \
    -d '{
        "accountId": "'"${ACCOUNT_ID}"'",
        "name": "CopyRefresh_Test_'"$RANDOM"'",
        "status": "ENABLED"
    }')

echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"

if echo "$response" | grep -q '"resourceName"'; then
    LABEL_RESOURCE=$(echo "$response" | jq -r '.results[0].resourceName' 2>/dev/null)
    echo -e "${GREEN}✓ PASS${NC}: Create label"
    echo -e "${YELLOW}Label Resource: $LABEL_RESOURCE${NC}"
    ((PASSED++))
elif echo "$response" | grep -q '"error"'; then
    error_msg=$(echo "$response" | jq -r '.error.message // .message // .error' 2>/dev/null || echo "$response")
    echo -e "${RED}✗ FAIL${NC}: $error_msg"
    ((FAILED++))
fi

echo ""
echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}PATCH: Update Campaign Status${NC}"
echo -e "${BLUE}===========================================${NC}"

if [ -n "$CAMPAIGN_ID" ] && [ -n "$CAMPAIGN_RESOURCE" ]; then
    response=$(curl -s -X PATCH "${BASE_URL}${DISPATCHER_API}/campaigns/${CAMPAIGN_ID}" \
        -H "Content-Type: application/json" \
        -d '{
            "accountId": "'"${ACCOUNT_ID}"'",
            "operations": [{
                "update": {
                    "resourceName": "'"${CAMPAIGN_RESOURCE}"'",
                    "status": "ENABLED"
                },
                "updateMask": "status"
            }]
        }')

    echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"

    if echo "$response" | grep -q '"error"'; then
        error_msg=$(echo "$response" | jq -r '.error.message // .message // .error' 2>/dev/null || echo "$response")
        echo -e "${RED}✗ FAIL${NC}: $error_msg"
        ((FAILED++))
    else
        echo -e "${GREEN}✓ PASS${NC}: Update campaign status"
        ((PASSED++))
    fi
else
    echo -e "${YELLOW}⊘ SKIP${NC}: No campaign created"
    ((SKIPPED++))
fi

echo ""
echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}POST: Apply Label to Ad${NC}"
echo -e "${BLUE}===========================================${NC}"

if [ -n "$AD_RESOURCE" ] && [ -n "$LABEL_RESOURCE" ]; then
    response=$(curl -s -X POST "${BASE_URL}${DISPATCHER_API}/ad-group-ad-labels" \
        -H "Content-Type: application/json" \
        -d '{
            "accountId": "'"${ACCOUNT_ID}"'",
            "operations": [{
                "create": {
                    "adGroupAd": "'"${AD_RESOURCE}"'",
                    "label": "'"${LABEL_RESOURCE}"'"
                }
            }]
        }')

    echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"

    if echo "$response" | grep -q '"error"'; then
        error_msg=$(echo "$response" | jq -r '.error.message // .message // .error' 2>/dev/null || echo "$response")
        echo -e "${RED}✗ FAIL${NC}: $error_msg"
        ((FAILED++))
    else
        echo -e "${GREEN}✓ PASS${NC}: Apply label to ad"
        ((PASSED++))
    fi
else
    echo -e "${YELLOW}⊘ SKIP${NC}: No ad or label created"
    ((SKIPPED++))
fi

echo ""
echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}DELETE: Delete Ad${NC}"
echo -e "${BLUE}===========================================${NC}"

if [ -n "$AD_RESOURCE" ] && [ -n "$AD_GROUP_ID" ]; then
    AD_ID=$(echo "$AD_RESOURCE" | grep -o '[0-9~]*$' | tr -d '~')
    response=$(curl -s -X DELETE "${BASE_URL}${DISPATCHER_API}/ads/${AD_ID}?accountId=${ACCOUNT_ID}&adGroupId=${AD_GROUP_ID}")
    echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"

    if echo "$response" | grep -q '"error"'; then
        error_msg=$(echo "$response" | jq -r '.error.message // .message // .error' 2>/dev/null || echo "$response")
        echo -e "${RED}✗ FAIL${NC}: $error_msg"
        ((FAILED++))
    else
        echo -e "${GREEN}✓ PASS${NC}: Delete ad"
        ((PASSED++))
    fi
else
    echo -e "${YELLOW}⊘ SKIP${NC}: No ad created"
    ((SKIPPED++))
fi

echo ""
echo -e "${BLUE}===========================================${NC}"
echo -e "${BLUE}DELETE: Cleanup Campaign${NC}"
echo -e "${BLUE}===========================================${NC}"

if [ -n "$CAMPAIGN_ID" ]; then
    response=$(curl -s -X DELETE "${BASE_URL}${DISPATCHER_API}/campaigns/${CAMPAIGN_ID}?accountId=${ACCOUNT_ID}")
    echo "Response: $response" | jq '.' 2>/dev/null || echo "$response"

    if echo "$response" | grep -q '"error"'; then
        error_msg=$(echo "$response" | jq -r '.error.message // .message // .error' 2>/dev/null || echo "$response")
        echo -e "${RED}✗ FAIL${NC}: $error_msg"
        ((FAILED++))
    else
        echo -e "${GREEN}✓ PASS${NC}: Delete campaign"
        ((PASSED++))
    fi
else
    echo -e "${YELLOW}⊘ SKIP${NC}: No campaign created"
    ((SKIPPED++))
fi

echo ""
echo -e "${BLUE}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║                  TEST SUMMARY                      ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════════════╝${NC}"
echo -e "${GREEN}Passed:  $PASSED${NC}"
echo -e "${RED}Failed:  $FAILED${NC}"
echo -e "${YELLOW}Skipped: $SKIPPED${NC}"
echo ""

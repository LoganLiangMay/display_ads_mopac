#!/bin/bash

# Direct Dispatcher API Test Script
# Tests the Dispatcher API without AWS Secrets Manager or Lambda

DISPATCHER_URL="http://pubgateway-dispatcher-alb-856277585.us-east-1.elb.amazonaws.com"
CUSTOMER_ID="5533110357"  # Remove dashes for Google Ads API format

# GAQL query for campaign performance (last 7 days)
GAQL_QUERY='SELECT campaign.id, campaign.name, metrics.impressions, metrics.clicks, metrics.ctr, metrics.cost_micros, metrics.conversions FROM campaign WHERE segments.date DURING LAST_7_DAYS'

ENDPOINT="${DISPATCHER_URL}/api/v2/dispatcher/google/search"

echo "🚀 Testing Dispatcher API Directly"
echo ""
echo "Configuration:"
echo "  Dispatcher URL: ${DISPATCHER_URL}"
echo "  Customer ID: ${CUSTOMER_ID}"
echo "  GAQL Query: ${GAQL_QUERY}"
echo ""
echo "📡 Calling: POST ${ENDPOINT}"
echo ""

# Create JSON payload (note: API uses camelCase, not snake_case)
PAYLOAD=$(cat <<EOF
{
  "customerId": "${CUSTOMER_ID}",
  "query": "${GAQL_QUERY}",
  "pageSize": 100,
  "pageToken": null
}
EOF
)

# Make the request
echo "Request payload:"
echo "${PAYLOAD}" | jq .
echo ""
echo "Response:"
echo ""

curl -X POST "${ENDPOINT}" \
  -H "Content-Type: application/json" \
  -d "${PAYLOAD}" \
  -w "\n\nHTTP Status: %{http_code}\n" \
  -s | jq . || echo "Response is not valid JSON or jq is not installed"


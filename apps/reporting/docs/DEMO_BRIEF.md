# Reporting & Analytics Service - Demo Brief

This brief explains how the service works, the inputs/outputs, and why it’s valuable. It’s designed for a quick live demo.

---

## What it does (in one sentence)
Returns clean, consistent marketing performance data from Google Ads via Dispatcher, with a thin service interface and deep internal logic.

---

## High-level flow

```mermaid
sequenceDiagram
  autonumber
  participant Client
  participant APIGW as API Gateway (Cognito)
  participant MainAPI as Main API (Lambda)
  participant Orchestrator as Orchestrator (Lambda)
  participant Reports as Reports Service (Lambda)
  participant Dispatcher as Dispatcher (ECS Fargate)
  participant Google as Google Ads API

  Client->>APIGW: Authenticated request (JWT)
  APIGW->>MainAPI: Authorized HTTP request
  MainAPI->>Orchestrator: Invoke by action (JSON event)
  Orchestrator->>Reports: Invoke get_report (JSON event)
  Reports->>Dispatcher: POST /api/v2/dispatcher/google/search
  Dispatcher->>Google: GAQL query execution
  Google-->>Dispatcher: Results (nested)
  Dispatcher-->>Reports: { results, nextPageToken, totalResults }
  Reports-->>Orchestrator: { success, result: { columns, rows, page_info } }
  Orchestrator-->>MainAPI: Response envelope
  MainAPI-->>Client: JSON response
```

---

## Inputs
- action: `"get_report" | "list_templates" | "validate_report"`
- data:
  - customer_id: Google Ads customer ID (no dashes)
  - template_id: e.g., `"campaign_performance"`
  - date_range:
    - preset: `"LAST_30_DAYS"` (simple), OR
    - start_date/end_date: `"YYYY-MM-DD"` (historical)
  - filters, segments, sort, pagination (optional)
- user: Cognito user context (from API Gateway)

---

## Outputs (success)
```json
{
  "success": true,
  "result": {
    "columns": ["campaign_id", "campaign_name", "date", "impressions", "clicks", "ctr", "cost_micros", "conversions"],
    "rows": [ /* flat rows */ ],
    "page_info": {
      "total_results": 1250,
      "page_size": 100,
      "has_next_page": true,
      "next_page_token": "abc..."
    },
    "meta": {
      "template_id": "campaign_performance",
      "execution_time_ms": 450
    }
  }
}
```

---

## Why it’s great
- Thin interface, deep module: hides GAQL, OAuth, pagination, error translation
- Consistent JSON envelope across templates and endpoints
- Works with direct (fast) and agentic (AI-enhanced) flows
- Production-ready: VPC, IAM least privilege, Secrets Manager, X-Ray, CloudWatch

---

## Query rules that make results correct
- If filtering by date:
  - Include `segments.date` in SELECT
  - Use finite ranges with `BETWEEN 'YYYY-MM-DD' AND 'YYYY-MM-DD'`
  - Avoid DURING when `segments.date` is selected (prevents "all zeros" traps)
- Query at granular resource level (e.g., `FROM ad_group` for campaigns) and aggregate in application layer for flexibility and accurate metrics

---

## Demo script
1) Show notebook or run the test script for 2021-01-01..2021-01-07
2) Explain the date rules above (why we get non-zero metrics)
3) Highlight pagination and the normalized columns/rows
4) Take a question and run a custom filter live

---

## How to run the validation tests (Dispatcher)
```bash
# From project root
export DISPATCHER_URL="http://<dispatcher-alb>.us-east-1.elb.amazonaws.com"
export CUSTOMER_ID="5533110357"
npm run test:dispatcher
```

Expected: All 8 templates succeed with >0 rows and some non-zero metrics.

---

## Next steps (post-demo)
- Add field selection (`fields`) to reduce payloads
- Enhance errors to RFC 9457 Problem JSON
- Implement `validate_report` for pre-flight query checks
- Optionally add REST endpoints alongside the Lambda-invoke path



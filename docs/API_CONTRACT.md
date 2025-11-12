# Reports Service API Contract

## How It Works: Lambda Invoke Pattern

**Think of it like a function call**, but across the network. The Orchestrator Lambda calls your Reports Service Lambda using AWS's `invoke` API, passing a JSON object. Your Lambda receives this as the `event` parameter and returns a JSON object.

**Key Point**: It's NOT a REST API with URLs. It's a **direct function call** between Lambdas. The `event` parameter is your function's input, and your return value is the output.

---

## Event Structure (Input)

Every call follows this JSON structure:

```json
{
  "action": "get_report" | "list_templates" | "validate_report",
  "data": { /* Action-specific parameters */ },
  "user": { "sub": "user-123", "email": "user@example.com" },
  "mode": "direct"
}
```

- `action`: Which function to run
- `data`: Parameters specific to that action
- `user`: User context from Cognito (already validated by API Gateway)
- `mode`: Execution mode (always "direct" for MVP)

---

## Action: `list_templates`

**What it does**: Returns a catalog of all available report templates.

### Input
```json
{
  "action": "list_templates",
  "data": {},
  "user": { "sub": "user-123", "email": "user@example.com" },
  "mode": "direct"
}
```

### Output (Success)
```json
{
  "success": true,
  "result": {
    "templates": [
      {
        "id": "campaign_performance",
        "name": "Campaign Performance",
        "description": "Campaign-level metrics with date segmentation",
        "resource": "campaign",
        "default_columns": ["campaign_id", "campaign_name", "date", "impressions", "clicks", "ctr", "cost_micros", "conversions"],
        "supported_segments": ["date", "device", "geo_country"],
        "supported_filters": ["campaign.status", "metrics.cost_micros"],
        "version": "1.0"
      }
    ],
    "meta": { "total": 8, "version": "v1" }
  }
}
```

---

## Action: `get_report`

**What it does**: Executes a GAQL query and returns normalized report data.

### Input
```json
{
  "action": "get_report",
  "data": {
    "customer_id": "5533110357",
    "template_id": "campaign_performance",
    "date_range": { "preset": "LAST_30_DAYS" },
    "filters": { "campaign.status": "ENABLED", "metrics.cost_micros": { "gt": 1000000 } },
    "segments": ["date", "device"],
    "sort": [{ "field": "metrics.cost_micros", "direction": "desc" }],
    "pagination": { "page_size": 100, "page_token": null },
    "fields": ["campaign_id", "campaign_name", "impressions", "clicks"]
  },
  "user": { "sub": "user-123", "email": "user@example.com" },
  "mode": "direct"
}
```

### Required Parameters
- `customer_id` (string): Google Ads customer ID without dashes
- `template_id` (string): Template identifier from `list_templates`

### Optional Parameters
- `date_range` (object): `{ "preset": "LAST_30_DAYS" }` OR `{ "start_date": "2021-01-01", "end_date": "2021-01-07" }`
- `filters` (object): Key-value filter conditions
- `segments` (array): Breakdown dimensions like `["date", "device"]`
- `sort` (array): `[{ "field": "cost_micros", "direction": "desc" }]`
- `pagination` (object): `{ "page_size": 100, "page_token": null }`
- `fields` (array): Subset of columns to return

### Output (Success)
```json
{
  "success": true,
  "result": {
    "columns": ["campaign_id", "campaign_name", "date", "impressions", "clicks", "ctr", "cost_micros", "conversions"],
    "rows": [
      {
        "campaign_id": "102800328",
        "campaign_name": "US - Paid Search Research Tools",
        "date": "2021-01-15",
        "device": "MOBILE",
        "impressions": 1234,
        "clicks": 56,
        "ctr": 4.54,
        "cost_micros": 2500000,
        "conversions": 3
      }
    ],
    "page_info": {
      "total_results": 1250,
      "page_size": 100,
      "has_next_page": true,
      "next_page_token": "CKD23MD42KTRiAEQZBjTlsmvpzMiFm94UEMzUnNHQzdmY1lyQj..."
    },
    "meta": {
      "template_id": "campaign_performance",
      "query_executed_at": "2024-01-15T10:30:00Z",
      "execution_time_ms": 450
    }
  }
}
```

### Output (Error)
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR" | "RESOURCE_NOT_FOUND" | "QUERY_ERROR" | "AUTHENTICATION_ERROR" | "RATE_LIMIT_ERROR" | "TIMEOUT_ERROR" | "NETWORK_ERROR" | "INTERNAL_ERROR",
    "message": "Human-readable error message",
    "hint": "Actionable guidance for resolving the error",
    "offending_fields": ["field1", "field2"]
  }
}
```

---

## Action: `validate_report`

**What it does**: Pre-flight validation of a report query without executing it. Currently returns a stub response (not fully implemented).

### Input
```json
{
  "action": "validate_report",
  "data": {
    "template_id": "campaign_performance",
    "filters": { "campaign.status": "INVALID_STATUS" },
    "segments": ["invalid_segment"]
  },
  "user": { "sub": "user-123", "email": "user@example.com" },
  "mode": "direct"
}
```

### Output
```json
{
  "success": true,
  "result": {
    "valid": false,
    "errors": [
      {
        "field": "filters.campaign.status",
        "code": "INVALID_FILTER_VALUE",
        "message": "Invalid campaign status value. Valid values: ENABLED, PAUSED, REMOVED",
        "hint": "Use one of: ENABLED, PAUSED, REMOVED"
      }
    ]
  }
}
```

---

## Example: Orchestrator Calling Your Lambda

```javascript
const result = await lambda.invoke({
  FunctionName: 'meridian-reports-service-dev',
  Payload: JSON.stringify({
    action: 'get_report',
    data: { customer_id: '5533110357', template_id: 'campaign_performance' },
    user: { sub: 'user-123', email: 'user@example.com' },
    mode: 'direct'
  })
}).promise();
const response = JSON.parse(result.Payload);
```

---

## Parameter Reference

### `get_report` Required
| Parameter | Type | Example |
|-----------|------|---------|
| `customer_id` | string | `"5533110357"` |
| `template_id` | string | `"campaign_performance"` |

### `get_report` Optional
| Parameter | Type | Example |
|-----------|------|---------|
| `date_range.preset` | string | `"LAST_30_DAYS"` |
| `date_range.start_date` | string | `"2021-01-01"` |
| `date_range.end_date` | string | `"2021-01-07"` |
| `filters` | object | `{ "campaign.status": "ENABLED" }` |
| `segments` | array | `["date", "device"]` |
| `sort` | array | `[{ "field": "cost_micros", "direction": "desc" }]` |
| `pagination.page_size` | number | `100` |
| `pagination.page_token` | string\|null | `"abc123..."` or `null` |
| `fields` | array | `["campaign_id", "impressions"]` |

---

## Key Concepts

1. **Function Call, Not HTTP**: JSON object in, JSON object out. AWS handles networking.
2. **Action-Based Routing**: `action` field determines which code path runs.
3. **Consistent Response**: Always `{ success: boolean, result?: {...}, error?: {...} }`.
4. **User Context**: `user` object from Cognito (already validated).
5. **Action-Specific Data**: Each action has different parameters in `data`.

This pattern is simpler than REST: no URL routing, no HTTP status codes, direct function call semantics.

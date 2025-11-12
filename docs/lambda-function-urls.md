# Copy Refresh Lambda Function URLs

**Environment:** Dev/Staging
**Region:** us-east-1
**Stack:** copy-refresh-lambdas
**Deployed:** 2025-11-11

---

## Function URLs

| Function       | URL                                                                  | Purpose                             |
| -------------- | -------------------------------------------------------------------- | ----------------------------------- |
| fetch-assets   | https://d7asb7n2vbh4jwv7luy65irfna0cplcf.lambda-url.us-east-1.on.aws/ | Fetch assets with filters           |
| top-performers | https://yda3q2skiypgcftbwy27apqbfy0vglar.lambda-url.us-east-1.on.aws/ | Get top performing assets           |
| variants       | https://gygnwsb2w6x2pyrtv4g5cuhgqa0xhtlk.lambda-url.us-east-1.on.aws/ | Generate AI variants                |
| apply-changes  | https://7vu4t5iux3zvud4apzozwwzqpa0bmcla.lambda-url.us-east-1.on.aws/ | Apply changes + labels to ads       |
| delete-assets  | https://6cox7kyitm2w375i4gna7alzdy0egzlx.lambda-url.us-east-1.on.aws/ | Delete assets + optional labels     |

---

## Testing Examples

### Fetch Assets
```bash
curl -X POST https://d7asb7n2vbh4jwv7luy65irfna0cplcf.lambda-url.us-east-1.on.aws/ \
  -H "Content-Type: application/json" \
  -d '{"filters": {"status": "active"}, "sort": {"field": "impressions"}}'
```

### Top Performers
```bash
curl -X POST https://yda3q2skiypgcftbwy27apqbfy0vglar.lambda-url.us-east-1.on.aws/ \
  -H "Content-Type: application/json" \
  -d '{"metric": "ctr", "limit": 10}'
```

### Variants
```bash
curl -X POST https://gygnwsb2w6x2pyrtv4g5cuhgqa0xhtlk.lambda-url.us-east-1.on.aws/ \
  -H "Content-Type: application/json" \
  -d '{"headlines": ["Sample Headline"], "count": 3}'
```

### Apply Changes
```bash
curl -X POST https://7vu4t5iux3zvud4apzozwwzqpa0bmcla.lambda-url.us-east-1.on.aws/ \
  -H "Content-Type: application/json" \
  -d '{"changes": [{"adId": 100379, "oldText": "Old", "newText": "New"}], "label": "test-replacement"}'
```

### Delete Assets
```bash
curl -X POST https://6cox7kyitm2w375i4gna7alzdy0egzlx.lambda-url.us-east-1.on.aws/ \
  -H "Content-Type: application/json" \
  -d '{"assetIds": [1, 2, 3], "label": "removed-low-ctr"}'
```

---

## Response Format

All functions return JSON with:
- **Status Code:** 200 (success) or 500 (error)
- **CORS Headers:** Enabled for all origins
- **Body:** JSON object with function-specific data

---

## Current Status

**Mock Data:** All functions currently return mock responses for testing.

**Next Steps:**
1. Integrate with Dispatcher API (when endpoints ready)
2. Integrate with RAG/Pinecone (when endpoints ready)
3. Add JWT validation
4. Add monitoring/alarms

---

**Last Updated:** 2025-11-11

# Performance & Monitoring

## Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Initial page load** | < 2s | Lighthouse |
| **Table render (200 rows)** | < 500ms | React Profiler |
| **API: GET /headlines** | < 100ms | Backend logs |
| **API: POST /suggestions** | < 5s | Backend logs |
| **API: POST /variants** | < 5s | Backend logs |
| **Streaming: Time to first token** | < 2s | Frontend timing |
| **Streaming: Total response** | < 5s | Frontend timing |

## Monitoring (YOLO Mode)

**Console logging only:**
- Backend: Log all API requests (method, path, latency, status)
- Frontend: Log state transitions (step changes, API calls)

**Example Logger:**

```typescript
// backend/src/middleware/logger.ts
export function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const latency = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} ${res.statusCode} ${latency}ms`);
  });
  next();
}
```

## Error Tracking

**YOLO Mode:** No Sentry or external error tracking.

**Graceful Degradation:**
- OpenAI API failures: Show user-friendly error ("Failed to generate suggestion. Try again?")
- Network errors: Retry button
- Data loading errors: Fallback message

---

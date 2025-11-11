# Deployment Architecture

## Local Development (Phase 1-3)
```
Developer Machine:
  ├─ Frontend (Vite dev server, port 5173)
  ├─ Backend (tsx, port 3001)
  └─ External Services (Pinecone, OpenRouter, Redis)
```

## Production (Phase 4)
```
AWS Lambda:
  ├─ 6 Lambda functions
  ├─ Function URLs (HTTPS)
  ├─ CloudWatch Logs
  └─ Secrets Manager

External Services:
  ├─ ElastiCache Redis (cache.t4g.micro)
  ├─ Pinecone (serverless)
  ├─ OpenRouter (API)
  └─ Dispatcher (API)
```

**Cost Estimates (Production)**:
- Lambda: ~$0.51/month (30k requests)
- ElastiCache Redis: ~$11/month (cache.t4g.micro)
- Pinecone: Free tier or ~$10/month
- OpenRouter: ~$0.30/month (incremental embedding)
- **Total**: ~$22/month

---

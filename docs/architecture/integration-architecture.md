# Integration Architecture

## ASH Express Integration (Phase 4)

```
┌──────────────────────────────────────┐
│  ASH Ecosystem                       │
│                                      │
│  ASH API Gateway                     │
│    ↓ (Auth + JWT)                    │
│  ASH Express Server                  │
│    ↓ (Orchestration)                 │
│  ASH ReactVT Frontend                │
│    (future integration)              │
└──────────────────────────────────────┘
         ↓ HTTPS POST
┌──────────────────────────────────────┐
│  Copy Refresh Service                │
│                                      │
│  Lambda Function URLs:               │
│  - fetch-assets                      │
│  - suggestions                       │
│  - variants                          │
│  - apply-changes                     │
│  - labels                            │
│  - experiments                       │
└──────────────────────────────────────┘
         ↓
┌──────────────────────────────────────┐
│  External Services                   │
│  - Dispatcher (Google Ads)           │
│  - Pinecone (RAG)                    │
│  - OpenRouter (AI)                   │
│  - ElastiCache Redis                 │
└──────────────────────────────────────┘
```

**Integration Flow**:
1. ASH Express receives user request
2. ASH Express calls Lambda Function URL via HTTPS POST
3. Lambda validates JWT token
4. Lambda executes business logic
5. Lambda calls external services (Dispatcher, Pinecone, etc.)
6. Lambda returns response to ASH Express
7. ASH Express returns response to user

---

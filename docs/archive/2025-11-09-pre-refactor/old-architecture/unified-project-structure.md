# Unified Project Structure

```
copycleanup/
├── frontend/                   # React 19 SPA
│   ├── src/
│   │   ├── components/         # Feature-organized components
│   │   ├── contexts/           # AppContext
│   │   ├── hooks/              # Custom hooks
│   │   ├── lib/                # API client, utilities
│   │   └── App.tsx
│   └── package.json
├── backend/                    # Express 5 API
│   ├── src/
│   │   ├── routes/             # API endpoints
│   │   ├── services/           # Business logic
│   │   ├── data/               # Mock data (assets.json)
│   │   ├── utils/              # Helpers
│   │   └── server.ts
│   └── package.json
├── types/                      # Shared TypeScript types
│   └── models.ts
├── docs/                       # Documentation
│   ├── prd/                    # PRD documents
│   ├── ux/                     # UX specifications
│   └── architecture/           # Architecture docs
└── package.json                # Root workspace config
```

---

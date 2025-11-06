# Repository Structure

```
copycleanup/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── LowPerformersTable.tsx
│   │   │   ├── ReplacementPanel.tsx
│   │   │   ├── BrainstormChat.tsx
│   │   │   ├── ConfirmationModal.tsx
│   │   │   └── ui/                      # shadcn/ui components
│   │   ├── contexts/
│   │   │   └── AppContext.tsx           # Global state
│   │   ├── hooks/
│   │   │   ├── useHeadlines.ts
│   │   │   ├── useSuggestions.ts
│   │   │   └── useBrainstorm.ts
│   │   ├── types/
│   │   │   └── index.ts                 # TypeScript types
│   │   ├── api/
│   │   │   └── client.ts                # API utility functions
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   └── api.ts                   # All API endpoints
│   │   ├── services/
│   │   │   ├── openai.service.ts        # OpenAI integration
│   │   │   ├── headlines.service.ts     # Data operations
│   │   │   └── prompts.service.ts       # Prompt templates
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── middleware/
│   │   │   └── errorHandler.ts
│   │   ├── data/
│   │   │   └── headlines.json           # 1000 mock headlines
│   │   └── server.ts                    # Express app
│   ├── scripts/
│   │   └── generateMockData.ts          # Data generation script
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── docs/
│   ├── prd/
│   ├── architecture.md                  # This file
│   └── architecture/
│       ├── api-specs.md                 # Detailed API contracts
│       ├── component-hierarchy.md       # React component tree
│       ├── state-management.md          # Context API patterns
│       └── streaming-implementation.md  # SSE details
│
├── .gitignore
├── package.json                         # Root workspace config
└── README.md
```

**Key Structure Decisions:**
- **Monorepo** with separate `frontend/` and `backend/` directories
- **Shared types** can be symlinked or duplicated (keep simple for MVP)
- **Scripts** directory for one-off utilities (mock data generation)
- **Detailed architecture docs** in `docs/architecture/` for reference

---

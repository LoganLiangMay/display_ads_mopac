# Copy Refresher - File Structure Guide

## Project Root Files (Documentation)

```
copycleanup/
├── README.md                          # Main project README
├── SYSTEM_ARCHITECTURE.md             # Complete system design (23 KB)
├── INPUTS_OUTPUTS_SUMMARY.md          # I/O specifications & flows (19 KB)
├── EXPLORATION_SUMMARY.md             # Executive summary (8 KB) ← START HERE
├── FILE_STRUCTURE.md                  # This file
├── INTEGRATOR_GUIDE.md                # Integration instructions
├── INTEGRATOR_APPENDIX_AGENT.md       # Detailed integration appendix
└── AGENTS.md                          # AI agent instructions
```

---

## Backend Structure

```
backend/
├── package.json                       # Dependencies
├── package-lock.json
├── tsconfig.json                      # TypeScript config
├── test-env.js                        # Test environment setup
├── README.md                          # Backend setup guide
├── TESTING.md                         # Testing documentation
│
├── src/
│   ├── server.ts                      # Express app entry point
│   ├── config.ts                      # Centralized configuration
│   │
│   ├── routes/
│   │   └── api.ts                     # All API endpoints (1275 lines)
│   │       ├── GET /api/assets
│   │       ├── POST /api/suggestions
│   │       ├── POST /api/generate-variants
│   │       ├── GET /api/ads/:adId
│   │       ├── DELETE /api/assets
│   │       ├── POST /api/sync/embeddings
│   │       ├── GET /api/sync/status
│   │       ├── GET /api/health
│   │       └── + 3 more
│   │
│   ├── services/                     # 15 core services
│   │   ├── assets.service.ts          # Load/cache assets
│   │   ├── suggestions.service.ts     # Generate suggestions
│   │   ├── rag.service.ts             # RAG pipeline (Pinecone + LLM)
│   │   ├── embedding.service.ts       # OpenAI embeddings
│   │   ├── pinecone.service.ts        # Vector search integration
│   │   ├── dispatcher.service.ts      # Google Ads API integration
│   │   ├── google-ads.service.ts      # Alternative Google Ads service
│   │   ├── openai.service.ts          # LLM integration
│   │   ├── variants.service.ts        # Generate headline variants
│   │   ├── cache.service.ts           # Redis/memory cache
│   │   ├── ads.service.ts             # Ad context management
│   │   ├── semantic.service.ts        # Relevance scoring
│   │   ├── batch-scoring.service.ts   # Parallel scoring fallback
│   │   ├── headlines.service.ts       # Legacy (disabled)
│   │   └── secrets.service.ts         # AWS Secrets Manager
│   │
│   ├── middleware/
│   │   └── errorHandler.ts            # Error middleware
│   │
│   ├── workers/
│   │   └── embedding-sync.ts          # Background cron job
│   │
│   ├── utils/                         # Utilities
│   │   ├── filters.ts                 # Apply metric filters
│   │   ├── sorting.ts                 # Sort by field + direction
│   │   ├── pagination.ts              # Paginate results
│   │   ├── parsing.ts                 # Safe numeric parsing
│   │   ├── aggregate-assets.ts        # Group & sum metrics
│   │   ├── deduplicate.ts             # Remove duplicates
│   │   ├── generate-ad-contexts.ts    # Build ad structure
│   │   ├── formatVariants.ts          # Format variant output
│   │   ├── validate-aggregated.ts     # Validation utility
│   │   ├── generate-watch-assets.ts   # Generate test data
│   │   ├── dirname.ts                 # ES module __dirname
│   │   └── README.md                  # Utilities documentation
│   │
│   ├── types/
│   │   └── index.ts                   # Internal types
│   │
│   ├── data/                          # Mock data files
│   │   ├── assets.json                # ~1000 sample assets
│   │   ├── ad-contexts.json           # Ad structure
│   │   ├── aggregated-assets.json     # Pre-aggregated (optional)
│   │   └── headlines.json             # Legacy (disabled)
│   │
│   ├── scripts/                       # Development/testing scripts
│   │   ├── test-embedding.ts          # Test embeddings
│   │   ├── test-pinecone.ts           # Test Pinecone
│   │   ├── test-rag-service.ts        # Test RAG pipeline
│   │   ├── test-pinecone-service.ts   # Pinecone service test
│   │   ├── test-asset-performance.ts  # Asset metrics test
│   │   ├── test-dispatcher.ts         # Dispatcher integration test
│   │   ├── migrate-to-pinecone.ts     # Data migration script
│   │   ├── recreate-pinecone-index.ts # Index recreation
│   │   └── ... (8 more test scripts)
│   │
│   └── cli/                           # CLI tools
│       ├── test-dedupe.ts             # De-duplication testing
│       └── test-variants.ts           # Variant generation testing
│
└── docs/                              # Backend-specific docs
    └── (various documentation)
```

---

## Frontend Structure

```
frontend/
├── package.json                       # Dependencies (React, Vite, etc.)
├── package-lock.json
├── tsconfig.json                      # TypeScript config
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts                     # Vite build config
├── tailwind.config.js                 # Tailwind CSS config
├── eslint.config.js                   # ESLint config
├── components.json                    # shadcn/ui config
├── index.html                         # HTML entry point
├── README.md                          # Frontend setup guide
│
├── src/
│   ├── main.tsx                       # React entry point
│   ├── App.tsx                        # Root component
│   ├── App.css                        # Global styles
│   ├── index.css                      # CSS variables
│   │
│   ├── components/                    # React components
│   │   ├── AppRouter.tsx              # Route management
│   │   ├── BalanceSheetTable.tsx      # Asset display table
│   │   ├── AssetSelectionPage.tsx     # Multi-select UI
│   │   ├── TopPerformersPage.tsx      # High performers view
│   │   ├── AIVariantsPage.tsx         # Variants generation UI
│   │   │
│   │   ├── balance-sheet/             # Balance sheet components
│   │   │   ├── BalanceSheetTable.tsx
│   │   │   └── AssetSelectionPage.tsx
│   │   │
│   │   ├── variants/                  # Variant generation
│   │   │   ├── VariantGenerationPanel.tsx
│   │   │   ├── VariantTable.tsx
│   │   │   └── VariantCard.tsx
│   │   │
│   │   ├── approval/                  # Modals & confirmations
│   │   │   ├── OptimizationMetricModal.tsx
│   │   │   ├── ApplyChangesModal.tsx
│   │   │   ├── DeleteConfirmationModal.tsx
│   │   │   └── AdVariationModal.tsx
│   │   │
│   │   ├── shared/                    # Shared components
│   │   │   ├── DateRangePicker.tsx    # Story 8.1 - Date range picker
│   │   │   ├── LoadingSpinner.tsx
│   │   │   └── index.ts
│   │   │
│   │   ├── ui/                        # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── calendar.tsx           # Story 8.1 - Calendar
│   │   │   ├── card.tsx
│   │   │   ├── checkbox.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── popover.tsx
│   │   │   ├── radio.tsx
│   │   │   ├── select.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── table.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── tooltip.tsx
│   │   │   └── sonner.tsx
│   │   │
│   │   ├── FilterChip.tsx             # Filter UI
│   │   ├── FilterConfigModal.tsx
│   │   ├── SuggestionRow.tsx          # Single suggestion display
│   │   ├── TopPerformersNewHeadlinesPanel.tsx
│   │   ├── TopPerformersOldHeadlinesPanel.tsx
│   │   ├── AIVariantsNewHeadlinesPanel.tsx
│   │   └── AIVariantsOldHeadlinesPanel.tsx
│   │
│   ├── contexts/                      # State management
│   │   └── AppContext.tsx             # Global state + reducer
│   │
│   ├── api/                           # API integration
│   │   └── client.ts                  # HTTP client functions
│   │
│   ├── types/                         # TypeScript types
│   │   └── index.ts                   # Asset, Variant, Filter types
│   │
│   ├── utils/                         # Utilities
│   │   ├── csvExport.ts               # Export to CSV
│   │   ├── dateCalculations.ts        # Story 8.1 - Date helpers
│   │   ├── filterAssets.ts            # Apply filters
│   │   ├── formatMetrics.ts           # Format numbers/currency
│   │   └── __tests__/                 # Unit tests
│   │
│   ├── lib/                           # Library code
│   │   ├── constants.ts               # App constants
│   │   └── utils.ts                   # Utility functions
│   │
│   ├── hooks/                         # Custom React hooks
│   │   (hooks to be implemented)
│   │
│   ├── data/                          # Mock data
│   │   └── mockAssets.json            # Sample assets
│   │
│   ├── public/                        # Static assets
│   └── assets/
│       └── react.svg
│
└── dist/                              # Build output (generated)
    ├── index.html
    ├── headlines.json
    └── (compiled JS/CSS)
```

---

## Shared Types Structure

```
types/
├── tsconfig.json                      # Shared TypeScript config
└── models.ts                          # Shared type definitions
    ├── Asset interface                # Single asset in single ad
    ├── AggregatedAsset interface      # Unique asset across all ads
    ├── AdContext interface            # Ad + assets structure
    ├── AssetMetadata interface        # Pinecone metadata schema
    ├── OptimizationMetric type        # 11 possible metrics
    └── Comments explaining each type
```

---

## Key Files by Function

### Data Flow Files
| Purpose | Backend Files | Frontend Files |
|---------|--------------|----------------|
| **Load Assets** | assets.service.ts | AppContext.tsx |
| **Suggest Replacements** | rag.service.ts, suggestions.service.ts | OptimizationMetricModal.tsx |
| **Generate Variants** | variants.service.ts | VariantGenerationPanel.tsx |
| **Filter & Sort** | filters.ts, sorting.ts | filterAssets.ts |
| **Cache Management** | cache.service.ts | (automatic via API) |
| **Date Range** | (part of assets flow) | DateRangePicker.tsx |

### External Integration Files
| Service | Backend File | Integration |
|---------|-------------|-------------|
| **Google Ads** | dispatcher.service.ts, google-ads.service.ts | HTTP REST (GAQL) |
| **OpenAI** | openai.service.ts, embedding.service.ts | HTTP REST (API key) |
| **Pinecone** | pinecone.service.ts | gRPC/HTTP (API key from Secrets) |
| **Redis** | cache.service.ts | Client library (optional) |
| **AWS Secrets** | secrets.service.ts | AWS SDK |

### Configuration Files
| File | Purpose | Location |
|------|---------|----------|
| `config.ts` | Centralized config with env vars | backend/src/ |
| `.env` | Environment variables | backend/ (not in repo) |
| `vite.config.ts` | Frontend build config | frontend/ |
| `tailwind.config.js` | Tailwind CSS config | frontend/ |
| `tsconfig.json` | TypeScript settings | backend/, frontend/, types/ |

---

## Dependency Structure

### Backend Dependencies (Key)
```json
{
  "express": "Latest",                  // Web framework
  "cors": "Latest",                     // CORS middleware
  "typescript": "Latest",               // Language
  "openai": "Latest",                   // OpenAI SDK (via OpenRouter)
  "@pinecone-database/pinecone": "Latest", // Pinecone SDK
  "redis": "Latest",                    // Redis client (optional)
  "node-cron": "Latest",                // Cron jobs
  "dotenv": "Latest"                    // Environment variables
}
```

### Frontend Dependencies (Key)
```json
{
  "react": "Latest",                    // UI framework
  "react-dom": "Latest",
  "typescript": "Latest",
  "vite": "Latest",                     // Build tool
  "tailwindcss": "Latest",              // CSS framework
  "radix-ui": "Latest",                 // UI primitives
  "lucide-react": "Latest"              // Icons
}
```

---

## Git History & Current Status

**Current Branch:** `8.1` (Enhanced Date Range Picker)

**Recent Work:**
- Story 8.1: Add DateRangePicker component with presets
- Story 5.3: Embedding sync worker with cron scheduling
- Story 9.1: RAG pipeline implementation
- Story 6: Variant generation (3 types)
- Story 2.2: Google Ads/Dispatcher integration

**Modified Files (Branch 8.1):**
```
M  backend/src/server.ts
M  backend/src/services/assets.service.ts
M  docs/stories/8.1.enhanced-date-range-picker.md
M  frontend/src/components/shared/DateRangePicker.tsx
M  frontend/src/components/ui/button.tsx
A  frontend/src/components/ui/calendar.tsx (New)
M  frontend/src/contexts/AppContext.tsx
M  frontend/src/index.css
M  frontend/src/types/index.ts
A  frontend/src/utils/dateCalculations.ts (New)
D  backend/src/data/headlines.json (Deleted)
```

---

## File Size & Complexity

| File | Size | Purpose | Complexity |
|------|------|---------|-----------|
| routes/api.ts | 1275 lines | All API endpoints | Medium-High |
| services/rag.service.ts | ~200 lines | RAG pipeline | High |
| services/suggestions.service.ts | ~380 lines | Suggestions logic | Medium |
| components/BalanceSheetTable.tsx | ~300 lines | Main UI table | Medium |
| contexts/AppContext.tsx | ~300 lines | State management | Medium |
| types/models.ts | ~180 lines | Type definitions | Low |

---

## How to Navigate

**If you want to understand:**
- **System overview** → Read EXPLORATION_SUMMARY.md (this folder)
- **Complete architecture** → Read SYSTEM_ARCHITECTURE.md
- **Data flows** → Read INPUTS_OUTPUTS_SUMMARY.md
- **API endpoints** → Look at backend/src/routes/api.ts
- **Data models** → Look at types/models.ts
- **Business logic** → Look at backend/src/services/
- **UI components** → Look at frontend/src/components/
- **External integrations** → Look at dispatcher.service.ts, embedding.service.ts, pinecone.service.ts
- **Configuration** → Look at backend/src/config.ts


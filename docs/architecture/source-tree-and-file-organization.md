# Source Tree and File Organization

## New File Organization

```
copycleanup/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── balance-sheet/
│   │   │   │   ├── BalanceSheetView.tsx
│   │   │   │   ├── BalanceSheetTable.tsx
│   │   │   │   ├── FilterBar.tsx
│   │   │   │   ├── PaginationControls.tsx      # NEW
│   │   │   │   └── ActionButtons.tsx
│   │   │   ├── replacement/
│   │   │   │   ├── ReplacementActionPanel.tsx
│   │   │   │   └── SuggestionRow.tsx
│   │   │   ├── variants/
│   │   │   │   ├── VariantGenerationPanel.tsx
│   │   │   │   └── VariantCard.tsx
│   │   │   ├── approval/
│   │   │   │   └── ApprovalModal.tsx
│   │   │   └── ui/                             # shadcn/ui
│   │   ├── contexts/
│   │   │   └── AppContext.tsx
│   │   ├── hooks/
│   │   │   ├── useAssets.ts
│   │   │   ├── useSuggestions.ts
│   │   │   ├── useVariants.ts
│   │   │   └── useApplyChanges.ts
│   │   └── lib/
│   │       ├── api.ts
│   │       └── filters.ts
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── data/
│   │   │   └── assets.json                     # NEW - 2,000 assets
│   │   ├── routes/
│   │   │   ├── index.ts
│   │   │   ├── assets.ts                       # NEW
│   │   │   ├── suggestions.ts                  # NEW
│   │   │   ├── variants.ts                     # NEW
│   │   │   └── changes.ts                      # NEW
│   │   ├── services/
│   │   │   ├── openai.service.ts               # UPDATED v6
│   │   │   ├── suggestions.service.ts          # NEW
│   │   │   ├── variants.service.ts             # NEW
│   │   │   └── deduplicate.service.ts          # NEW
│   │   ├── utils/
│   │   │   ├── pagination.ts                   # NEW
│   │   │   └── filters.ts
│   │   └── middleware/
│   │       ├── cors.ts
│   │       ├── errorHandler.ts
│   │       └── rateLimit.ts                    # NEW
│   └── package.json
│
├── types/
│   └── models.ts                               # NEW - Shared types
│
└── docs/
    ├── prd.md
    ├── architecture.md                         # This document
    └── future-additions.md
```

## Integration Guidelines

**File Naming:**
- React Components: PascalCase (e.g., `BalanceSheetTable.tsx`)
- API Routes: kebab-case (e.g., `suggestions.ts`)
- Services: kebab-case with `.service.ts` suffix
- Hooks: camelCase with `use` prefix

**Folder Organization:**
- Component grouping by feature (balance-sheet, replacement, variants)
- Shared components in `components/ui/`
- API routes: one file per endpoint group

---

# Component Architecture

## Removed Components (Epic 1)

- ❌ `ConfigureThresholds.tsx`
- ❌ `TabbedPerformanceReport.tsx`
- ❌ `CategoryViewTable.tsx`
- ❌ `AssetViewTable.tsx` (old version)
- ❌ `ReplacementPanel.tsx` (4-path version)
- ❌ `BrainstormChat.tsx`
- ❌ `TabGroup.tsx` / `SubtabGroup.tsx`

## New Component Hierarchy

```
App (AppContext.Provider)
├── BalanceSheetView
│   ├── FilterBar
│   ├── BalanceSheetTable
│   ├── PaginationControls (NEW - pagination)
│   └── ActionButtons
│
├── ReplacementActionPanel
│   ├── SelectedAssetsPanel
│   ├── SuggestionsPanel
│   │   └── SuggestionRow[]
│   └── ActionButtons
│
├── VariantGenerationPanel
│   ├── SelectedAssetsPanel
│   ├── VariantsPanel
│   │   └── VariantGroup[]
│   └── ActionButtons
│
└── ApprovalModal
    ├── ModalHeader
    ├── ChangesSummary
    └── ContinueButton
```

## State Management

React Context API (no Redux/Zustand for MVP):

```typescript
interface AppState {
  // Balance Sheet State
  assets: Asset[];
  pagination: PaginationState;
  selectedAssetIds: Set<string>;
  sortConfig: { column: keyof Asset; direction: 'asc' | 'desc' };
  filters: Record<string, FilterValue>;

  // Replacement State
  suggestions: Record<string, ReplacementSuggestion[]>;

  // Variant State
  variants: Record<string, Variant[]>;

  // Modal State
  isApprovalModalOpen: boolean;
  pendingActions: ApprovalAction[];
}
```

---

# Frontend Architecture

## Component Organization

Components organized by feature in `frontend/src/components/`:
- `balance-sheet/` - BalanceSheetView, BalanceSheetTable, FilterBar, PaginationControls, ActionButtons
- `replacement/` - ReplacementActionPanel, ReplacementTable, ActionButtons
- `variants/` - VariantGenerationPanel, VariantTable, VariantCard, ActionButtons
- `approval/` - ApprovalModal, OptimizationMetricModal
- `ui/` - shadcn/ui primitives (Button, Dialog, Input, Select, Table)

## State Management

**React Context API** with single AppContext managing:
- Assets, filters, sorting, pagination, selections
- Underperformers, suggestions, replacements
- Over performers, variants, selected variants
- Loading states, error states, modal state

## Routing

**Simple state-based routing** (no React Router for MVP):
- Screen enum: 'balance-sheet' | 'replacement' | 'variants'
- Conditional rendering based on screen state
- Post-MVP: add React Router for URL-based navigation

---

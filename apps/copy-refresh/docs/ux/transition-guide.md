# UX Transition Guide - Brownfield Migration

**Project**: Marin Software - Ad Copy Optimization Tool
**Version**: v5.0 (Brownfield Enhancement)
**Previous Version**: v4 (Archived)
**Date**: 2025-01-06
**Owner**: Sally (UX Expert)

---

## Table of Contents

1. [Overview](#overview)
2. [Before/After Comparison](#beforeafter-comparison)
3. [Component Migration Strategy](#component-migration-strategy)
4. [User Flows](#user-flows)
5. [Interaction Patterns](#interaction-patterns)
6. [Design System Consistency](#design-system-consistency)
7. [Migration Checklist](#migration-checklist)

---

## Overview

### What This Document Covers

This transition guide documents the **UX changes** for the brownfield migration from the v4 (4-path replacement system) to v5 (unified balance sheet approach). It provides:

- Visual before/after comparisons
- Component inventory and migration mapping
- Detailed user flow diagrams
- Interaction pattern specifications
- Design system consistency guidelines

### Key Changes Summary

**v4 → v5 Transformation:**

| Aspect | v4 (Old) | v5 (New) |
|--------|----------|----------|
| **Primary Flow** | Configure thresholds → AI categorization → Tabbed reports → 4-path replacement | Filter assets → Mark performers → Smart suggestions → Apply/Test |
| **Number of Screens** | 6+ screens (wizard flow) | 3 main screens + 2 modals |
| **Categorization** | AI-powered category assignment | User-driven marking (under/over performers) |
| **Replacement Options** | 4 paths (Accept, A/B Test, Variants, Brainstorm) | 2 actions (Apply, A/B Test) |
| **Data View** | Categorized tabs (A/B/C) | Unified balance sheet (all assets) |
| **Filtering** | Basic (by category) | Advanced (text, type, campaign, ad group, metrics) |
| **Complexity** | High (multi-step wizard) | Low (direct manipulation) |

---

## Before/After Comparison

### Screen-by-Screen Comparison

#### 1. Entry Point

**v4 - Configure Thresholds Screen:**
```
┌─────────────────────────────────────┐
│  Configure Performance Thresholds   │
├─────────────────────────────────────┤
│  Set minimum CTR: [____] %          │
│  Set minimum ROAS: [____] x         │
│                                     │
│  [ Generate Report ]                │
└─────────────────────────────────────┘
```
- **User Action**: Configure thresholds before seeing data
- **Problem**: Forces users to make decisions without context
- **Removed**: Epic 1, Story 1.1

**v5 - Asset Balance Sheet:**
```
┌─────────────────────────────────────────────────────┐
│  Asset Balance Sheet            [Last 7 Days ▼]    │
├─────────────────────────────────────────────────────┤
│  Filters: [Search...] [Type▼] [Campaign▼] [CTR ●]  │
│                                                     │
│  ☐ Asset Text      Type  Campaign  CTR   ROAS      │
│  ☐ Get 20% Off     Head  Spring   5.2%  3.5x       │
│  ☐ Free Shipping   Head  Summer   3.1%  2.8x       │
│                                                     │
│  [Mark as Under Performers] [Mark as Over Perform..]│
└─────────────────────────────────────────────────────┘
```
- **User Action**: View all data immediately, filter as needed
- **Benefit**: Context-first approach, data-driven decisions
- **New**: Epic 4, Story 4.1-4.5

---

#### 2. Results View

**v4 - Tabbed Performance Report:**
```
┌─────────────────────────────────────────────────────┐
│  Performance Report                                 │
├─────────────────────────────────────────────────────┤
│  [ Category A ] [ Category B ] [ Category C ]       │
│                                                     │
│  Category A Assets (27 headlines):                  │
│  • Headline 1 - Campaign A - CTR: 2.1%             │
│  • Headline 2 - Campaign B - CTR: 1.9%             │
│                                                     │
│  [ View Replacements ]                              │
└─────────────────────────────────────────────────────┘
```
- **User Action**: View AI-categorized results in tabs
- **Problem**: Abstract categories (A/B/C), limited visibility
- **Removed**: Epic 1, Story 1.2

**v5 - Asset Balance Sheet (Same Screen):**
- No separate results screen needed
- All data visible upfront with powerful filtering
- Users create their own "categories" via filters

---

#### 3. Replacement Selection

**v4 - 4-Path Replacement Panel:**
```
┌─────────────────────────────────────────────────────┐
│  Choose Replacement Path                            │
├─────────────────────────────────────────────────────┤
│  Select an option for "Get 20% Off Today":          │
│                                                     │
│  ○ Path A: Accept AI Suggestion                    │
│  ○ Path B: Create A/B Test                         │
│  ○ Path C: Generate 5 Variants                     │
│  ○ Path D: Brainstorm with AI Chat                 │
│                                                     │
│  [ Continue ]                                       │
└─────────────────────────────────────────────────────┘
```
- **User Action**: Choose from 4 replacement paths
- **Problem**: Confusing options, decision paralysis
- **Removed**: Epic 1, Story 1.3

**v5 - Replace Panel (Screen 2A):**
```
┌──────────────────────────────────────────────────────────────────┐
│  Replace Under Performers              [Last 7 Days ▼]          │
├──────────────────────────────────────────────────────────────────┤
│  Under Performers        │  Suggested Replacements               │
│  ☑ Get 20% Off    2.1%  │  Limited Time Sale!    5.8%  #Ads: 12 │
│  ☑ Free Shipping  1.9%  │  Today Only - Save Big 5.2%  #Ads: 8  │
│                         │                                        │
│  [Delete Headlines]     │      [Apply] [Start A/B Test]         │
└──────────────────────────────────────────────────────────────────┘
```
- **User Action**: Review suggested replacements, select rows, apply
- **Benefit**: Direct comparison, clear CTR improvement, aggregated data
- **New**: Epic 5, Story 5.1-5.5

---

#### 4. Variant Generation

**v4 - Path C: Generate 5 Variants:**
```
┌─────────────────────────────────────────────────────┐
│  Generated Variants for "Get 20% Off Today"         │
├─────────────────────────────────────────────────────┤
│  1. Save 20% Right Now                              │
│  2. 20% Discount - Today Only                       │
│  3. Limited Time: 20% Off                           │
│  4. Get Your 20% Savings                            │
│  5. Exclusive 20% Off Deal                          │
│                                                     │
│  [ Select Variant ] [ Regenerate ]                  │
└─────────────────────────────────────────────────────┘
```
- **User Action**: View 5 variants, select one
- **Problem**: No context of original performance, limited options
- **Removed**: Epic 1, Story 1.3

**v5 - Test Variations Panel (Screen 2B):**
```
┌──────────────────────────────────────────────────────────────────┐
│  Test Variations                       [Last 7 Days ▼]          │
├──────────────────────────────────────────────────────────────────┤
│  High Performers        │  Generated Variants (5 per asset)      │
│  ☑ Limited Sale!  5.8% │  ┌─────────────┐ ┌─────────────┐       │
│    Campaign: Spring    │  │ Same-length │ │ Emotional   │       │
│                        │  │ ☐ Flash Sale│ │ ☐ Don't Miss│       │
│                        │  │   Today Only│ │   Your Savings│      │
│                        │  └─────────────┘ └─────────────┘       │
│  [Generate More]       │         [Start A/B Test]               │
└──────────────────────────────────────────────────────────────────┘
```
- **User Action**: View variants with type labels, select multiple, test
- **Benefit**: Context preserved, multiple selection, type categorization
- **New**: Epic 6, Story 6.1-6.5

---

### Removed Features (Epic 1)

The following features are completely removed in v5:

| Feature | File | Reason for Removal |
|---------|------|-------------------|
| Configure Thresholds Screen | `ConfigureThresholds.tsx` | Replaced by inline filtering |
| AI Categorization Backend | `/api/generate-report` | Replaced by user-driven marking |
| Tabbed Performance Report | `TabbedPerformanceReport.tsx` | Replaced by unified balance sheet |
| Category View Table | `CategoryViewTable.tsx` | Replaced by BalanceSheetTable |
| 4-Path Replacement Panel | `ReplacementPanel.tsx` | Replaced by 2-action panels |
| Brainstorm Chat (Path D) | `BrainstormChat.tsx` | Out of scope for MVP |
| Tab Navigation Components | `TabGroup.tsx`, `SubtabGroup.tsx` | No longer needed |

**Migration Impact:**
- **Code Removal**: ~1,500 lines of frontend code
- **API Removal**: 2 endpoints (`/api/generate-report`, `/api/brainstorm`)
- **Complexity Reduction**: 6 screens → 3 screens + 2 modals

---

## Component Migration Strategy

### Component Inventory

#### Existing Components (v4 - Reusable)

These shadcn/ui components are already in the codebase and will be reused:

| Component | Location | Usage in v5 | Notes |
|-----------|----------|-------------|-------|
| `Button` | `components/ui/button.tsx` | ✅ All action buttons | Reuse as-is |
| `Input` | `components/ui/input.tsx` | ✅ Filter inputs | Reuse as-is |
| `Select` | `components/ui/select.tsx` | ✅ Dropdowns (Campaign, Ad Group, Metric) | Reuse as-is |
| `Table` | `components/ui/table.tsx` | ✅ BalanceSheetTable | Reuse as-is |
| `Checkbox` | `components/ui/checkbox.tsx` | ✅ Row selection | Reuse as-is |
| `Dialog` | `components/ui/dialog.tsx` | ✅ Modals (Optimization Metric, Approval) | Reuse as-is |
| `Popover` | `components/ui/popover.tsx` | ✅ Date range picker | Reuse as-is |
| `Badge` | `components/ui/badge.tsx` | ✅ Asset type badges, variant type badges | Reuse as-is |
| `Card` | `components/ui/card.tsx` | ✅ Variant cards | Reuse as-is |
| `Toast` | `components/ui/toast.tsx` | ✅ Success/error notifications | Reuse as-is |
| `Slider` | `components/ui/slider.tsx` | ✅ CTR/ROAS range filters | Reuse as-is |

**Total Reusable**: 11 components

---

#### Components to Remove (v4)

These custom components are deprecated:

| Component | File | Replacement in v5 |
|-----------|------|-------------------|
| `ConfigureThresholds` | `ConfigureThresholds.tsx` | Removed (replaced by FilterBar) |
| `TabbedPerformanceReport` | `TabbedPerformanceReport.tsx` | Removed (replaced by BalanceSheetView) |
| `CategoryViewTable` | `CategoryViewTable.tsx` | Removed (replaced by BalanceSheetTable) |
| `AssetViewTable` (old) | `AssetViewTable.tsx` | Removed (replaced by BalanceSheetTable) |
| `ReplacementPanel` (4-path) | `ReplacementPanel.tsx` | Removed (replaced by ReplacementActionPanel + VariantGenerationPanel) |
| `BrainstormChat` | `BrainstormChat.tsx` | Removed (out of scope) |
| `TabGroup` | `TabGroup.tsx` | Removed (no tabs in v5) |
| `SubtabGroup` | `SubtabGroup.tsx` | Removed (no tabs in v5) |

**Total Removed**: 8 components (~1,500 LOC)

---

#### New Components (v5)

These components need to be built:

| Component | File | Purpose | Lines (Est.) |
|-----------|------|---------|--------------|
| `BalanceSheetView` | `BalanceSheetView.tsx` | Main container for Screen 1 | ~200 |
| `BalanceSheetTable` | `BalanceSheetTable.tsx` | Unified asset table with sorting/selection | ~300 |
| `FilterBar` | `FilterBar.tsx` | Advanced filtering UI | ~250 |
| `PaginationControls` | `PaginationControls.tsx` | Page navigation (100 items/page) | ~150 |
| `DateRangePicker` | `DateRangePicker.tsx` | Date range selector | ~120 |
| `OptimizationMetricModal` | `OptimizationMetricModal.tsx` | Metric selection modal | ~120 |
| `ReplacementActionPanel` | `ReplacementActionPanel.tsx` | Screen 2A container | ~200 |
| `ReplacementTable` | `ReplacementTable.tsx` | Split panel table (under performers ↔ suggestions) | ~400 |
| `VariantGenerationPanel` | `VariantGenerationPanel.tsx` | Screen 2B container | ~200 |
| `VariantTable` | `VariantTable.tsx` | Split panel (high performers ↔ variant grid) | ~350 |
| `VariantCard` | `VariantCard.tsx` | Individual variant display | ~150 |
| `ApprovalModal` | `ApprovalModal.tsx` | Final confirmation modal | ~200 |
| `ActionButtons` (3 variants) | `ActionButtons.tsx` | Screen-specific action buttons | ~150 |

**Total New**: 13 components (~2,890 LOC)

---

### Migration Mapping

**Component Migration Plan:**

```
v4 Component Tree              v5 Component Tree
─────────────────              ─────────────────

App                            App (AppContext.Provider)
├── ConfigureThresholds ❌     ├── BalanceSheetView ✨
├── TabbedPerformanceReport❌  │   ├── DateRangePicker ✨
│   ├── TabGroup ❌            │   ├── FilterBar ✨
│   ├── CategoryViewTable ❌   │   ├── BalanceSheetTable ✨
│   └── AssetViewTable ❌      │   ├── PaginationControls ✨
├── ReplacementPanel ❌        │   └── ActionButtons ✨
│   └── (4-path logic)         ├── OptimizationMetricModal ✨
└── BrainstormChat ❌          ├── ReplacementActionPanel ✨
                               │   ├── ReplacementTable ✨
                               │   └── ActionButtons ✨
                               ├── VariantGenerationPanel ✨
                               │   ├── VariantTable ✨
                               │   ├── VariantCard[] ✨
                               │   └── ActionButtons ✨
                               └── ApprovalModal ✨

Legend:
❌ Removed
✨ New
```

---

### Design System Consistency

**shadcn/ui Component Usage:**

All new components will use the existing shadcn/ui design system:

- **Colors**: Maintain existing Tailwind color palette
- **Typography**: Use existing font scale (text-xs, text-sm, text-base, text-lg)
- **Spacing**: Use existing spacing scale (p-2, p-4, p-6, p-8)
- **Shadows**: Use existing shadow utilities (shadow, shadow-md, shadow-lg)
- **Borders**: Use existing border utilities (border, border-gray-300, rounded-lg)

**No New Design Tokens Required**: All v5 components will use the existing design system without modifications.

---

## User Flows

### Flow 1: Replace Under Performers

**User Goal**: Find underperforming headlines and replace them with top performers from other ad groups.

#### Flow Diagram (v5)

![Replace Under Performers Flow](./diagrams/flow-1-replace-under-performers.png)

**Mermaid Source:**
```mermaid
graph TD
    A[Screen 1: Asset Balance Sheet] --> B{Apply Filters?}
    B -->|Yes| C[Filter by Campaign/Ad Group/CTR/ROAS]
    B -->|No| D[View All Assets]
    C --> E[Select Underperforming Assets]
    D --> E
    E --> F[Click 'Mark as Under Performers']
    F --> G[Modal: Select Optimization Metric]
    G --> H[Select Metric: CTR, CVR, ROAS, etc.]
    H --> I[Click 'Continue']
    I --> J[Screen 2A: Replacement Panel]
    J --> K{Review Suggestions}
    K -->|Unsatisfied| L[Select Different Rows]
    K -->|Satisfied| M{Choose Action}
    L --> K
    M -->|Delete| N[Click 'Delete Headlines']
    M -->|Replace| O[Select Rows to Replace]
    N --> P[Confirm Deletion]
    O --> Q{Apply or Test?}
    Q -->|Apply| R[Click 'Apply Replacements']
    Q -->|A/B Test| S[Click 'Start A/B Test']
    R --> T[Approval Modal: Review Changes]
    S --> T
    T --> U[Click 'Confirm']
    U --> V[Success: Changes Applied/Test Created]
    V --> W[Return to Screen 1]
```

**Key Decision Points:**
1. **Metric Selection** (Modal): What to optimize for?
2. **Action Choice** (Screen 2A): Delete, Apply, or A/B Test?

**Error/Edge Cases:**
- No suggestions found → Show empty state with "Try different filters"
- API timeout → Show error toast, allow retry
- No rows selected → Disable action buttons

---

### Flow 2: Generate and Test Variants

**User Goal**: Generate LLM-powered variants of high-performing headlines and test them.

#### Flow Diagram (v5)

![Generate and Test Variants Flow](./diagrams/flow-2-generate-test-variants.png)

**Mermaid Source:**
```mermaid
graph TD
    A[Screen 1: Asset Balance Sheet] --> B{Apply Filters?}
    B -->|Yes| C[Filter by High CTR/ROAS]
    B -->|No| D[View All Assets]
    C --> E[Select High-Performing Assets]
    D --> E
    E --> F[Click 'Mark as Over Performers']
    F --> G[Screen 2B: Variant Generation Panel]
    G --> H[API: Generate 5 Variants per Asset]
    H --> I{Variants Loaded}
    I -->|Loading| J[Show Loading Skeletons]
    I -->|Success| K[Display Variant Cards]
    J --> K
    K --> L{Review Variants}
    L -->|Want More| M[Click 'Generate More Variants']
    L -->|Satisfied| N[Select Variant Cards]
    M --> H
    N --> O[Click 'Start A/B Test']
    O --> P[Approval Modal: Review Variants]
    P --> Q[Click 'Confirm']
    Q --> R[Success: A/B Test Created]
    R --> S[Return to Screen 1]
```

**Key Decision Points:**
1. **Variant Selection** (Screen 2B): Which variants to test?
2. **Generate More?**: Satisfied with initial variants or generate more?

**Error/Edge Cases:**
- Variant generation fails → Show error in card, allow retry
- No variants selected → Disable "Start A/B Test" button
- Character limit exceeded → Highlight in red, show warning

---

### Flow 3: Quick Delete Workflow

**User Goal**: Quickly delete underperforming headlines without replacing them.

#### Flow Diagram (v5)

![Quick Delete Flow](./diagrams/flow-3-quick-delete.png)

**Mermaid Source:**
```mermaid
graph TD
    A[Screen 1: Asset Balance Sheet] --> B[Select Underperforming Assets]
    B --> C[Click 'Mark as Under Performers']
    C --> D[Modal: Select Optimization Metric]
    D --> E[Select Any Metric]
    E --> F[Click 'Continue']
    F --> G[Screen 2A: Replacement Panel]
    G --> H[Select Rows to Delete]
    H --> I[Click 'Delete Headlines']
    I --> J[Confirmation Modal]
    J --> K{Confirm?}
    K -->|Yes| L[API: Delete Headlines]
    K -->|No| G
    L --> M[Success Toast: 'X headlines deleted']
    M --> N[Return to Screen 1]
```

**Key Decision Points:**
1. **Confirm Deletion**: Are you sure?

**Error/Edge Cases:**
- Delete API fails → Show error toast, allow retry
- No rows selected → Disable "Delete Headlines" button

---

## Interaction Patterns

### Loading States

All API calls require clear loading feedback:

#### 1. Asset Balance Sheet (Screen 1)

**Initial Load:**
```
┌─────────────────────────────────────┐
│  Asset Balance Sheet                │
├─────────────────────────────────────┤
│  ┌─────────────────────────────┐   │
│  │  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓      │   │
│  │  Loading assets...           │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
```
- **Component**: Table skeleton (shadcn/ui Skeleton)
- **Duration**: Until `/api/assets` responds
- **Fallback**: Show 5 skeleton rows

**Pagination:**
- Show loading spinner on page change
- Disable pagination controls during load
- Maintain scroll position after load

**Filtering:**
- Debounce input (300ms)
- Show loading indicator in table header
- Don't block user from further filtering

---

#### 2. Suggestion Generation (Screen 2A)

**On Screen Load:**
```
┌──────────────────────────────────────┐
│  Replace Under Performers            │
├──────────────────────────────────────┤
│  Under Performers  │  Suggestions    │
│  Get 20% Off  2.1% │  ⏳ Finding...  │
│  Free Ship    1.9% │  ⏳ Finding...  │
└──────────────────────────────────────┘
```
- **Component**: Custom loading state in right panel
- **Duration**: <3 seconds per NFR3
- **Timeout**: Show error after 10 seconds

---

#### 3. Variant Generation (Screen 2B)

**On Screen Load:**
```
┌──────────────────────────────────────┐
│  Test Variations                     │
├──────────────────────────────────────┤
│  High Performers   │  Variants       │
│  Limited Sale 5.8% │  ┌───────────┐ │
│                    │  │ ⏳ Gen...  │ │
│                    │  └───────────┘ │
└──────────────────────────────────────┘
```
- **Component**: Variant card skeletons (5 per asset)
- **Duration**: <10 seconds per NFR4
- **Progressive**: Show variants as they're generated (streaming, future)

**Generate More:**
- Show loading spinner on "Generate More" button
- Disable button during generation
- Append new variants to existing grid

---

### Error States

#### API Errors

**Asset Load Failure:**
```
┌─────────────────────────────────────┐
│  Asset Balance Sheet                │
├─────────────────────────────────────┤
│  ⚠️ Failed to load assets.          │
│                                     │
│  [ Retry ]                          │
└─────────────────────────────────────┘
```
- **Component**: Error alert (shadcn/ui Alert)
- **Action**: Show "Retry" button
- **Toast**: Show error toast with details

**Suggestion Generation Failure:**
```
Right Panel:
┌─────────────────────────────┐
│  ⚠️ No suggestions found.   │
│                             │
│  Try adjusting filters or   │
│  selecting different assets.│
└─────────────────────────────┘
```
- **Component**: Empty state message
- **Action**: Guide user to adjust filters

**Variant Generation Failure:**
```
Variant Card:
┌─────────────────┐
│  ⚠️ Failed      │
│                 │
│  [ Retry ]      │
└─────────────────┘
```
- **Component**: Error state in VariantCard
- **Action**: Allow retry per variant

---

### Empty States

#### No Assets Found (Screen 1)

```
┌─────────────────────────────────────┐
│  Asset Balance Sheet                │
├─────────────────────────────────────┤
│          🔍                         │
│  No assets found.                   │
│  Try adjusting your filters.        │
│                                     │
│  [ Clear Filters ]                  │
└─────────────────────────────────────┘
```

#### No Suggestions (Screen 2A)

```
Right Panel:
┌─────────────────────────────┐
│          📊                 │
│  No suggestions available.  │
│                             │
│  Try selecting different    │
│  assets or changing the     │
│  optimization metric.       │
└─────────────────────────────┘
```

#### No Variants Generated (Screen 2B)

```
Right Panel:
┌─────────────────────────────┐
│          ✨                 │
│  No variants generated yet. │
│                             │
│  Select assets on the left  │
│  to generate variants.      │
└─────────────────────────────┘
```

---

### Success States

#### Changes Applied

**Toast Notification:**
```
┌─────────────────────────────┐
│  ✅ 5 replacements applied  │
└─────────────────────────────┘
```
- **Duration**: 3 seconds
- **Action**: Auto-navigate to Screen 1

#### A/B Test Created

**Toast Notification:**
```
┌─────────────────────────────┐
│  ✅ A/B test created        │
│  View in Google Ads →       │
└─────────────────────────────┘
```
- **Duration**: 5 seconds
- **Action**: Link to Google Ads (future)

#### Headlines Deleted

**Toast Notification:**
```
┌─────────────────────────────┐
│  ✅ 3 headlines deleted     │
└─────────────────────────────┘
```
- **Duration**: 3 seconds
- **Action**: Auto-navigate to Screen 1

---

## Design System Consistency

### Color Usage

All colors from existing shadcn/ui theme:

| Element | Color | Hex | Usage |
|---------|-------|-----|-------|
| Primary Action | Blue | `#1a73e8` | Buttons, checkboxes (checked), links |
| Primary Hover | Dark Blue | `#1557b0` | Button hover states |
| Destructive | Red | `#d93025` | Delete button, error messages |
| Destructive Hover | Dark Red | `#b52a1f` | Delete button hover |
| Border | Gray 300 | `#d1d5db` | Table borders, input borders |
| Text Primary | Gray 900 | `#111827` | Body text |
| Text Secondary | Gray 600 | `#5f6368` | Labels, secondary text |
| Background | Gray 50 | `#f9fafb` | Page background |
| Surface | White | `#ffffff` | Cards, tables, modals |

**Badge Colors (Variant Types):**
- Same-length: Gray 200 / Gray 800
- Emotional: Pink 100 / Pink 800
- Benefit-focused: Green 100 / Green 800
- Question: Purple 100 / Purple 800
- Urgency: Orange 100 / Orange 800

---

### Typography

Existing font scale (Tailwind defaults):

| Element | Class | Size | Weight | Usage |
|---------|-------|------|--------|-------|
| Page Title | `text-lg` | 18px | 600 | Screen titles |
| Modal Title | `text-lg` | 18px | 600 | Modal headers |
| Subtitle | `text-sm` | 14px | 400 | Modal subtitles |
| Body | `text-sm` | 14px | 400 | Table cells, labels |
| Small | `text-xs` | 12px | 400 | Badge labels, helper text |
| Button | `text-sm` | 14px | 500 | Button text |

---

### Spacing

Consistent spacing using Tailwind scale:

| Element | Padding/Margin | Value |
|---------|---------------|-------|
| Page Container | `p-8` | 32px |
| Section Spacing | `mb-6` | 24px |
| Component Gap | `gap-3` | 12px |
| Input Padding | `p-2` | 8px |
| Button Padding | `px-4 py-2` | 16px / 8px |
| Table Cell | `px-4` | 16px |

---

### Component Sizing

**Buttons:**
- Height: 36px (`h-9`)
- Width: Variable (text-based) or fixed (155px for Screen 1 buttons)

**Inputs/Dropdowns:**
- Height: 32px (`h-8`) for filters
- Height: 45px for modal inputs

**Checkboxes:**
- Size: 14x14px
- Corner radius: 2px

**Table Rows:**
- Height: 48px (`h-12`)

**Variant Cards:**
- Min height: 120px
- Width: ~33% of panel (3 columns)

---

## Migration Checklist

### Epic 1: Remove Old Components

- [ ] **Story 1.1**: Remove categorization backend logic
  - [ ] Delete `/api/generate-report` endpoint
  - [ ] Delete OpenAI categorization service
  - [ ] Remove threshold configuration API
- [ ] **Story 1.2**: Remove tabbed performance report UI
  - [ ] Delete `TabbedPerformanceReport.tsx`
  - [ ] Delete `CategoryViewTable.tsx`
  - [ ] Delete `TabGroup.tsx` / `SubtabGroup.tsx`
- [ ] **Story 1.3**: Remove 4-path replacement panel
  - [ ] Delete `ReplacementPanel.tsx`
  - [ ] Delete `BrainstormChat.tsx`
  - [ ] Remove SSE streaming endpoint (`/api/brainstorm`)
- [ ] **Story 1.4**: Clean up unused routes
  - [ ] Remove categorization routes from React Router
  - [ ] Remove unused API endpoints from Express

### Epic 2: Fix Existing Bugs

- [ ] **Story 2.1**: Fix filter bugs in existing code
  - [ ] Fix CTR range filter calculation
  - [ ] Fix campaign dropdown population
  - [ ] Test all filter combinations

### Epic 3: Generate Mock Data

- [ ] **Story 3.1**: Generate 2,000 mock assets
  - [ ] Create `assets.json` with realistic data
  - [ ] Include variety of campaigns, ad groups, metrics
  - [ ] Validate data structure against TypeScript types

### Epic 4: Build Asset Balance Sheet

- [ ] **Story 4.1**: Build BalanceSheetView container
  - [ ] Create component structure
  - [ ] Integrate AppContext
  - [ ] Add routing
- [ ] **Story 4.2**: Build BalanceSheetTable
  - [ ] Implement table with shadcn/ui Table
  - [ ] Add sortable columns
  - [ ] Add row selection checkboxes
  - [ ] Test with 2,000 assets
- [ ] **Story 4.3**: Build FilterBar
  - [ ] Text filter (debounced)
  - [ ] Type dropdown
  - [ ] Campaign dropdown (populated from data)
  - [ ] Ad Group dropdown (populated from data)
  - [ ] CTR range slider
  - [ ] ROAS range slider
  - [ ] Clear filters button
- [ ] **Story 4.4**: Build PaginationControls
  - [ ] Page navigation (1, 2, 3, ..., N)
  - [ ] Items per page dropdown (50, 100, 200, 500)
  - [ ] "Showing X-Y of Z" indicator
- [ ] **Story 4.5**: Build DateRangePicker
  - [ ] Preset options (Last 7/30/90 Days, Last Year)
  - [ ] Custom date range (future)
  - [ ] Apply date range to API query

### Epic 5: Build Replacement Panel

- [ ] **Story 5.1**: Build OptimizationMetricModal
  - [ ] Modal UI with shadcn/ui Dialog
  - [ ] Metric dropdown (CTR, CVR, ROAS, etc.)
  - [ ] Continue button
  - [ ] Integrate with workflow
- [ ] **Story 5.2**: Build ReplacementActionPanel container
  - [ ] Create split-panel layout
  - [ ] Load suggestions from API
  - [ ] Handle loading/error states
- [ ] **Story 5.3**: Build ReplacementTable **(DEFERRED - Handled by Teammate)**
  - [ ] Left panel: Under performers
  - [ ] Right panel: Suggested replacements
  - [ ] Add "# Ads" column
  - [ ] Row pairing (visual connection)
  - [ ] Selection checkboxes
- [ ] **Story 5.4**: Implement suggestion API
  - [ ] `/POST /api/suggestions` endpoint
  - [ ] LLM relevance matching logic
  - [ ] Aggregate data from multiple ads
  - [ ] Test performance (<3s)
- [ ] **Story 5.5**: Build ActionButtons (Screen 2A)
  - [ ] Delete Headlines button (destructive)
  - [ ] Apply Replacements button (primary)
  - [ ] Start A/B Test button (secondary)
  - [ ] Disable states based on selection

### Epic 6: Build Variant Generation Panel

- [ ] **Story 6.1**: Build VariantGenerationPanel container
  - [ ] Create split-panel layout
  - [ ] Load variants from API
  - [ ] Handle loading/error states
- [ ] **Story 6.2**: Build VariantTable
  - [ ] Left panel: High performers
  - [ ] Right panel: Variant grid (3 columns)
  - [ ] Selection checkboxes (left panel)
- [ ] **Story 6.3**: Build VariantCard
  - [ ] Variant type badge
  - [ ] Variant text (line clamp 3)
  - [ ] Character count
  - [ ] Estimated metrics (if available)
  - [ ] Selection checkbox
  - [ ] Click-to-select interaction
- [ ] **Story 6.4**: Implement variant API
  - [ ] `POST /api/generate-variants` endpoint
  - [ ] OpenAI SDK v6 integration
  - [ ] 5 variant types per asset
  - [ ] Test performance (<10s)
- [ ] **Story 6.5**: Build ActionButtons (Screen 2B)
  - [ ] Generate More Variants button
  - [ ] Start A/B Test button
  - [ ] Loading states during generation

### Epic 7: Build Approval Flow

- [ ] **Story 7.1**: Build ApprovalModal
  - [ ] Modal UI with change summary table
  - [ ] Original ↔ New comparison
  - [ ] Campaign/Ad Group context
  - [ ] Confirm/Cancel buttons
- [ ] **Story 7.2**: Implement apply-changes API
  - [ ] `POST /api/apply-changes` endpoint
  - [ ] Mock Google Ads API integration
  - [ ] Return success/failure status
- [ ] **Story 7.3**: Integrate success/error feedback
  - [ ] Success toast
  - [ ] Error toast with retry
  - [ ] Navigate back to Screen 1

### Testing & Polish

- [ ] **Accessibility audit**
  - [ ] Keyboard navigation (Tab, Arrow keys, Enter)
  - [ ] Screen reader support (ARIA labels)
  - [ ] Focus indicators
  - [ ] Color contrast (WCAG AA)
- [ ] **Performance testing**
  - [ ] Test with 2,000 assets
  - [ ] Measure pagination load time
  - [ ] Measure filter/sort performance
  - [ ] Measure API response times
- [ ] **Cross-browser testing**
  - [ ] Chrome (primary)
  - [ ] Firefox
  - [ ] Safari
  - [ ] Edge
- [ ] **Error handling**
  - [ ] API timeout
  - [ ] Network failure
  - [ ] Invalid data
  - [ ] Empty states
- [ ] **User acceptance testing**
  - [ ] Complete replacement workflow
  - [ ] Complete variant workflow
  - [ ] Delete workflow
  - [ ] Filter/sort combinations

---

## Summary

This transition guide provides a comprehensive roadmap for migrating from v4 (4-path replacement system) to v5 (unified balance sheet approach). Key takeaways:

**Major Simplifications:**
- 6 screens → 3 screens + 2 modals
- 4 replacement paths → 2 actions (Apply, A/B Test)
- AI categorization → User-driven marking
- 1,500 lines removed, 2,890 lines added (net +1,390)

**User Benefits:**
- Immediate data visibility (no wizard)
- Context-first filtering
- Clear performance comparisons
- Simplified decision-making

**Technical Benefits:**
- Reduced complexity
- Better performance (pagination)
- Clearer user flows
- Design system consistency

**Next Steps:**
1. Use this guide to inform story breakdown
2. Follow migration checklist Epic-by-Epic
3. Reference wireframes in `docs/ux/frontend-specification.md`
4. Test each component against interaction patterns defined here

---

**Document Owner**: Sally (UX Expert)
**Status**: Active Development
**Last Updated**: 2025-01-06

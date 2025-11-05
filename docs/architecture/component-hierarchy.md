# Component Hierarchy & Props Specification

**Project:** Marin Software - Ad Copy Optimization Tool
**Version:** 2.0
**Date:** 2025-11-04
**Updated:** 2025-11-04 (Tabbed Step 1 flow redesign)

---

## Component Tree

```
<App>
  <AppContext.Provider>
    <Router>

      <StepIndicator currentStep={currentStep} />

      {currentStep === 0 && (
        <ConfigureThresholds
          defaultThresholds={defaultThresholds}
          onGenerateReport={(thresholds) => handleGenerateReport(thresholds)}
          loading={isGeneratingReport}
        />
      )}

      {currentStep === 1 && (
        <TabbedPerformanceReport
          performanceData={performanceData}
          currentTab={currentTab}
          currentView={currentView}
          selectedCategory={selectedCategory}
          selectedHeadlines={selectedHeadlines}
          onTabChange={(tab) => setCurrentTab(tab)}
          onViewChange={(view) => setCurrentView(view)}
          onCategoryClick={(category) => handleCategoryClick(category)}
          onSelectionChange={(ids) => setSelectedHeadlines(ids)}
          onNext={() => goToStep(2)}
          loading={loadingPerformanceReport}
        />
      )}

      {currentStep === 2 && (
        <ReplacementPanel
          selectedHeadlines={getSelectedHeadlines()}
          suggestions={suggestions}
          loadingSuggestions={loadingSuggestions}
          variants={variants}
          onBack={() => goToStep(1)}
          onApply={(headlineId, suggestion) => handleApply(headlineId, suggestion)}
          onCreateTest={(headlineId, suggestion) => handleCreateTest(headlineId, suggestion)}
          onGenerateVariants={(headlineId) => handleGenerateVariants(headlineId)}
          onBrainstorm={(headlineId) => handleBrainstorm(headlineId)}
        />
      )}

      {isConfirmationModalOpen && (
        <ConfirmationModal
          action={confirmationAction}
          headline={confirmationHeadline}
          onClose={closeConfirmationModal}
          onContinue={() => {
            closeConfirmationModal();
            // Optionally: reset for next headline
          }}
        />
      )}

      {activeBrainstormHeadlineId && (
        <BrainstormChat
          originalHeadline={getHeadlineById(activeBrainstormHeadlineId)}
          conversationHistory={brainstormHistory}
          onSendMessage={sendBrainstormMessage}
          onApply={(suggestion) => handleApplyBrainstorm(suggestion)}
          onCreateTest={(suggestion) => handleCreateTestBrainstorm(suggestion)}
          onClose={() => setActiveBrainstormHeadlineId(null)}
          streaming={brainstormStreaming}
          currentMessage={brainstormCurrentMessage}
          suggestions={brainstormSuggestions}
        />
      )}

    </Router>
  </AppContext.Provider>
</App>
```

---

## Component Specifications

### 1. `<App />`

**Purpose:** Root component, provides global context

**State Management:**
- Initializes `AppContext.Provider`
- Handles top-level routing (if needed)

**Responsibilities:**
- Load initial data on mount
- Manage global error boundary

---

### 2. `<StepIndicator />`

**Purpose:** Visual indicator of current step (0 → 1 → 2 → 3)

**Props:**
```typescript
interface StepIndicatorProps {
  currentStep: 0 | 1 | 2 | 3;
}
```

**UI:**
```
Step 0: Configure → Step 1: Analyze Performance → Step 2: Choose Replacements → Step 3: Confirm
  [●]                [ ]                           [ ]                           [ ]
```

**Notes:**
- Optional component (can be omitted for MVP simplicity)
- Could use breadcrumb from shadcn/ui

---

### 3. `<ConfigureThresholds />`

**Purpose:** Configure performance thresholds (Step 0)

**Props:**
```typescript
interface ConfigureThresholdsProps {
  defaultThresholds?: ThresholdConfig;
  onGenerateReport: (thresholds: ThresholdConfig) => void;
  loading: boolean;
}

interface ThresholdConfig {
  lowPerformers: {
    minOpportunities: number;
    maxEfficiency: number;
  };
  highPerformers: {
    minOpportunities: number;
    minEfficiency: number;
  };
}
```

**Component Structure:**
```tsx
<div className="configure-thresholds-container max-w-2xl mx-auto">
  <h2>Configure Performance Thresholds</h2>

  <InfoBox className="mb-6">
    <p>Efficiency Formula: (Impressions / Opportunities) × 100</p>
  </InfoBox>

  <Form onSubmit={handleSubmit}>
    <Section title="🔴 Low Performers" variant="danger">
      <FormField label="Min Opportunities" name="lowMinOpp" type="number" />
      <FormField label="Max Efficiency %" name="lowMaxEff" type="number" />
    </Section>

    <Section title="🟢 High Performers" variant="success">
      <FormField label="Min Opportunities" name="highMinOpp" type="number" />
      <FormField label="Min Efficiency %" name="highMinEff" type="number" />
    </Section>

    <Button type="submit" disabled={!isValid || loading}>
      {loading ? 'Generating Report...' : 'Generate Report'}
    </Button>
  </Form>
</div>
```

**Behavior:**
- Validates inputs (positive integers, efficiency 0-100%)
- Calls `POST /api/generate-report` on submit
- Navigates to Step 1 on success

**shadcn/ui Components Used:**
- `Form`, `FormField`, `Input`, `Button`

---

### 4. `<TabbedPerformanceReport />`

**Purpose:** Display performance data with two-level tab navigation (Step 1)

**Props:**
```typescript
interface TabbedPerformanceReportProps {
  performanceData: PerformanceReport | null;
  currentTab: 'lowPerformers' | 'highPerformers';
  currentView: 'category' | 'asset';
  selectedCategory: string | null;
  selectedHeadlines: string[];
  onTabChange: (tab: 'lowPerformers' | 'highPerformers') => void;
  onViewChange: (view: 'category' | 'asset') => void;
  onCategoryClick: (category: string) => void;
  onSelectionChange: (ids: string[]) => void;
  onNext: () => void;
  loading: boolean;
}

interface PerformanceReport {
  lowPerformers: {
    categories: CategoryData[];
    assets: HeadlineData[];
    count: number;
  };
  highPerformers: {
    categories: CategoryData[];
    assets: HeadlineData[];
    count: number;
  };
}

interface CategoryData {
  category: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}

interface HeadlineData {
  id: string;
  category: string;
  text: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}
```

**Component Structure:**
```tsx
<div className="tabbed-performance-report">
  {loading ? (
    <LoadingSpinner />
  ) : (
    <>
      <TabGroup value={currentTab} onValueChange={onTabChange}>
        <TabsList>
          <TabsTrigger value="lowPerformers">
            Low Performers ({performanceData?.lowPerformers.count || 0})
          </TabsTrigger>
          <TabsTrigger value="highPerformers">
            High Performers ({performanceData?.highPerformers.count || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="lowPerformers">
          <SubtabGroup value={currentView} onValueChange={onViewChange}>
            <SubtabsList>
              <SubtabsTrigger value="category">Category View</SubtabsTrigger>
              <SubtabsTrigger value="asset">Asset View</SubtabsTrigger>
            </SubtabsList>

            <SubtabsContent value="category">
              <CategoryViewTable
                data={performanceData?.lowPerformers.categories || []}
                onCategoryClick={onCategoryClick}
              />
            </SubtabsContent>

            <SubtabsContent value="asset">
              <AssetViewTable
                data={filterAssetData(performanceData?.lowPerformers.assets || [], selectedCategory)}
                selectedIds={selectedHeadlines}
                onSelectionChange={onSelectionChange}
                filteredCategory={selectedCategory}
              />
            </SubtabsContent>
          </SubtabGroup>
        </TabsContent>

        <TabsContent value="highPerformers">
          {/* Same subtab structure for high performers */}
        </TabsContent>
      </TabGroup>

      <Button
        onClick={onNext}
        disabled={selectedHeadlines.length === 0}
        className="mt-4"
      >
        Next: View Replacements →
      </Button>
    </>
  )}
</div>
```

**Behavior:**
- Fetches `GET /api/performance-report` on mount
- Primary tabs switch between Low/High Performers
- Subtabs switch between Category/Asset views
- Category click filters Asset View and switches to Asset subtab
- Selection state preserved across tab switches

**shadcn/ui Components Used:**
- `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`
- `Button`

---

### 5. `<TabGroup />` & `<SubtabGroup />`

**Purpose:** Reusable tab components for primary and secondary navigation

**Props:**
```typescript
// These are essentially shadcn/ui Tabs components with custom styling
// TabGroup: Primary tabs (bold, larger)
// SubtabGroup: Secondary tabs (lighter, smaller)
```

**Notes:**
- Both use shadcn/ui `Tabs` component under the hood
- Different styling via Tailwind classes
- TabGroup: `text-lg font-semibold`
- SubtabGroup: `text-sm font-normal`

---

### 6. `<CategoryViewTable />`

**Purpose:** Display aggregate category performance data (read-only)

**Props:**
```typescript
interface CategoryViewTableProps {
  data: CategoryData[];
  onCategoryClick: (category: string) => void;
}
```

**Component Structure:**
```tsx
<div className="category-view-table">
  <p className="text-sm text-blue-600 mb-3">
    💡 Click a category to filter Asset View...
  </p>

  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Category</TableHead>
        <TableHead>Impressions</TableHead>
        <TableHead>Opportunities</TableHead>
        <TableHead>Efficiency</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {data.map((row) => (
        <TableRow
          key={row.category}
          onClick={() => onCategoryClick(row.category)}
          className="cursor-pointer hover:bg-gray-50"
        >
          <TableCell className="font-medium">{row.category}</TableCell>
          <TableCell>{row.impressions.toLocaleString()}</TableCell>
          <TableCell>{row.opportunities.toLocaleString()}</TableCell>
          <TableCell className="font-semibold">
            {row.efficiency.toFixed(1)}%
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
</div>
```

**Behavior:**
- Read-only (no checkboxes)
- Entire row is clickable
- Hover state indicates clickability
- Clicking row calls `onCategoryClick(category)`

**shadcn/ui Components Used:**
- `Table`, `TableHeader`, `TableRow`, `TableHead`, `TableBody`, `TableCell`

---

### 7. `<AssetViewTable />`

**Purpose:** Display individual headlines with multi-select (selectable)

**Props:**
```typescript
interface AssetViewTableProps {
  data: HeadlineData[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  filteredCategory: string | null;
}
```

**Component Structure:**
```tsx
<div className="asset-view-table">
  <div className="mb-3 flex justify-between items-center">
    <p className="text-sm font-medium">
      {selectedIds.length} headline(s) selected
    </p>
    {filteredCategory && (
      <Badge variant="outline">
        Filtered by: {filteredCategory}
        <button onClick={() => clearFilter()}>✕</button>
      </Badge>
    )}
  </div>

  <Table>
    <TableHeader>
      <TableRow>
        <TableHead className="w-12">
          <Checkbox
            checked={isAllSelected}
            onCheckedChange={handleSelectAll}
          />
        </TableHead>
        <TableHead>Category</TableHead>
        <TableHead>Asset Text</TableHead>
        <TableHead>Impressions</TableHead>
        <TableHead>Opportunities</TableHead>
        <TableHead>Efficiency</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {data.map((headline) => (
        <TableRow
          key={headline.id}
          className={selectedIds.includes(headline.id) ? 'bg-blue-50' : ''}
        >
          <TableCell>
            <Checkbox
              checked={selectedIds.includes(headline.id)}
              onCheckedChange={() => handleToggle(headline.id)}
            />
          </TableCell>
          <TableCell>{headline.category}</TableCell>
          <TableCell className="max-w-md truncate">{headline.text}</TableCell>
          <TableCell>{headline.impressions.toLocaleString()}</TableCell>
          <TableCell>{headline.opportunities.toLocaleString()}</TableCell>
          <TableCell className="font-semibold text-red-600">
            {headline.efficiency.toFixed(1)}%
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
</div>
```

**Behavior:**
- Multi-select checkboxes (Set<string> for IDs)
- Select-all checkbox in header
- Filtered by `filteredCategory` if set
- Selected rows highlighted
- Preserves selections across tab/view switches

**Performance:**
- Target render time: < 500ms for 200 headlines
- Use React.memo if needed
- Consider virtualization (react-window) for large datasets

**shadcn/ui Components Used:**
- `Table`, `TableHeader`, `TableRow`, `TableHead`, `TableBody`, `TableCell`
- `Checkbox`
- `Badge`

---

### 8. `<ReplacementPanel />`

**Purpose:** Show suggestions and action buttons for selected headlines (Step 2)

**Props:**
```typescript
interface ReplacementPanelProps {
  selectedHeadlines: HeadlineData[];
  suggestions: Record<string, string>; // headlineId -> suggestion
  loadingSuggestions: Record<string, boolean>;
  variants: Record<string, string[]>; // headlineId -> variants array
  onBack: () => void;
  onApply: (headlineId: string, suggestion: string) => void;
  onCreateTest: (headlineId: string, suggestion: string) => void;
  onGenerateVariants: (headlineId: string) => void;
  onBrainstorm: (headlineId: string) => void;
}
```

**Component Structure:**
```tsx
<div className="replacement-panel grid grid-cols-2 gap-6">

  {/* Left Panel: Selected Headlines */}
  <div className="selected-headlines">
    <h3>Selected Headlines ({selectedHeadlines.length})</h3>
    <ul>
      {selectedHeadlines.map(headline => (
        <li key={headline.id} className="headline-item">
          <span className="text-sm text-gray-600">ID: {headline.id}</span>
          <p className="font-medium">{headline.text}</p>
          <span className="text-xs text-red-500">
            Efficiency: {headline.efficiency.toFixed(1)}%
          </span>
        </li>
      ))}
    </ul>
    <Button variant="outline" onClick={onBack}>← Back to Report</Button>
  </div>

  {/* Right Panel: Suggestions & Actions */}
  <div className="suggestions-panel">
    <h3>Suggested Replacements</h3>

    {selectedHeadlines.map(headline => (
      <SuggestionRow
        key={headline.id}
        headline={headline}
        suggestion={suggestions[headline.id]}
        loading={loadingSuggestions[headline.id]}
        variants={variants[headline.id]}
        onApply={() => onApply(headline.id, suggestions[headline.id])}
        onCreateTest={() => onCreateTest(headline.id, suggestions[headline.id])}
        onGenerateVariants={() => onGenerateVariants(headline.id)}
        onBrainstorm={() => onBrainstorm(headline.id)}
      />
    ))}
  </div>

</div>
```

**Behavior:**
- On mount: Fetch suggestions for all selected headlines (parallel API calls)
- Show loading spinner for each suggestion while fetching
- Action buttons trigger respective handlers

---

### 9. `<SuggestionRow />`

**Purpose:** Display original headline, suggestion, and action buttons

**Props:**
```typescript
interface SuggestionRowProps {
  headline: HeadlineData;
  suggestion?: string;
  loading: boolean;
  variants?: string[];
  onApply: () => void;
  onCreateTest: () => void;
  onGenerateVariants: () => void;
  onBrainstorm: () => void;
}
```

**Component Structure:**
```tsx
<div className="suggestion-row border rounded-lg p-4 mb-4">

  {/* Original Headline */}
  <div className="original mb-2">
    <label className="text-xs text-gray-500">Original</label>
    <p className="font-medium text-gray-700">{headline.text}</p>
  </div>

  {/* Suggested Replacement */}
  <div className="suggestion mb-4">
    <label className="text-xs text-gray-500">Suggested Replacement</label>
    {loading ? (
      <LoadingSpinner size="sm" />
    ) : suggestion ? (
      <p className="font-semibold text-green-600">{suggestion}</p>
    ) : (
      <p className="text-red-500">Failed to generate. <button>Retry</button></p>
    )}
  </div>

  {/* Action Buttons */}
  <div className="actions flex gap-2">
    <Button onClick={onApply} disabled={!suggestion}>Apply</Button>
    <Button onClick={onCreateTest} disabled={!suggestion}>Create Test</Button>
    <Button variant="outline" onClick={onGenerateVariants}>Generate Variants</Button>
    <Button variant="outline" onClick={onBrainstorm}>Brainstorm</Button>
  </div>

  {/* Variants (if generated via Path C) */}
  {variants && variants.length > 0 && (
    <div className="variants mt-4">
      <h4 className="text-sm font-semibold mb-2">Alternative Variants</h4>
      <ul className="space-y-2">
        {variants.map((variant, idx) => (
          <li key={idx} className="flex justify-between items-center">
            <span>{variant}</span>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => onApply()}>Apply</Button>
              <Button size="sm" variant="outline" onClick={() => onCreateTest()}>Test</Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )}

</div>
```

**Behavior:**
- Initially shows loading spinner while fetching suggestion
- Once suggestion loaded, enable Apply and Create Test buttons
- Generate Variants button fetches 5 alternatives (Path C)
- Brainstorm button opens chat modal (Path D)

---

### 10. `<ConfirmationModal />`

**Purpose:** Show success message after Apply or Create Test (Step 3)

**Props:**
```typescript
interface ConfirmationModalProps {
  action: 'apply' | 'test';
  headline: string;
  onClose: () => void;
  onContinue: () => void;
}
```

**Component Structure:**
```tsx
<Dialog open={true} onOpenChange={onClose}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>
        {action === 'apply' ? '✅ Applied Successfully' : '🧪 Test Created'}
      </DialogTitle>
    </DialogHeader>

    <div className="py-4">
      <p className="text-sm text-gray-600 mb-2">
        {action === 'apply'
          ? 'The new headline has been applied:'
          : 'A test has been created for:'}
      </p>
      <p className="font-semibold text-lg">{headline}</p>
    </div>

    <DialogFooter>
      <Button onClick={onContinue}>Continue</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

**Behavior:**
- Modal automatically closes when user clicks Continue or outside modal
- After closing, user returns to ReplacementPanel (can optimize next headline)

**shadcn/ui Components:**
- `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogFooter`

---

### 11. `<BrainstormChat />`

**Purpose:** Conversational chat interface with streaming AI responses (Path D)

**Props:**
```typescript
interface BrainstormChatProps {
  originalHeadline: HeadlineData;
  conversationHistory: Message[];
  onSendMessage: (message: string) => void;
  onApply: (suggestion: string) => void;
  onCreateTest: (suggestion: string) => void;
  onClose: () => void;
  streaming: boolean;
  currentMessage: string;
  suggestions: string[];
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}
```

**Component Structure:**
```tsx
<Dialog open={true} onOpenChange={onClose} size="lg">
  <DialogContent className="max-w-3xl h-[80vh]">

    <DialogHeader>
      <DialogTitle>Brainstorm Headlines</DialogTitle>
      <p className="text-sm text-gray-500">Original: {originalHeadline.text}</p>
    </DialogHeader>

    {/* Chat History */}
    <div className="chat-history flex-1 overflow-y-auto space-y-3 py-4">
      {conversationHistory.map((msg, idx) => (
        <div
          key={idx}
          className={cn(
            "message p-3 rounded-lg",
            msg.role === 'user' ? 'bg-blue-100 ml-auto max-w-[80%]' : 'bg-gray-100'
          )}
        >
          <span className="text-xs font-semibold">
            {msg.role === 'user' ? 'You' : 'AI Assistant'}
          </span>
          <p className="text-sm mt-1">{msg.content}</p>
        </div>
      ))}

      {/* Streaming message */}
      {streaming && (
        <div className="message bg-gray-100 p-3 rounded-lg">
          <span className="text-xs font-semibold">AI Assistant</span>
          <p className="text-sm mt-1">{currentMessage}<span className="animate-pulse">▊</span></p>
        </div>
      )}
    </div>

    {/* Suggestions List */}
    {suggestions.length > 0 && (
      <div className="suggestions border-t pt-3">
        <h4 className="text-sm font-semibold mb-2">Suggestions from this conversation:</h4>
        <ul className="space-y-2">
          {suggestions.map((suggestion, idx) => (
            <li key={idx} className="flex justify-between items-center p-2 bg-green-50 rounded">
              <span className="text-sm">{suggestion}</span>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => onApply(suggestion)}>Apply</Button>
                <Button size="sm" variant="outline" onClick={() => onCreateTest(suggestion)}>Test</Button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    )}

    {/* Chat Input */}
    <div className="chat-input border-t pt-3 flex gap-2">
      <Input
        placeholder="Describe what you need (e.g., 'Make it shorter and more urgent')"
        value={userInput}
        onChange={(e) => setUserInput(e.target.value)}
        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
        disabled={streaming}
      />
      <Button onClick={handleSend} disabled={streaming || !userInput.trim()}>
        {streaming ? 'Sending...' : 'Send'}
      </Button>
    </div>

    <DialogFooter>
      <Button variant="outline" onClick={onClose}>Done</Button>
    </DialogFooter>

  </DialogContent>
</Dialog>
```

**Behavior:**
- On mount: No API call (chat starts empty)
- User types message and clicks Send
- Frontend calls `POST /api/brainstorm` with `conversation_history` + `user_message`
- AI response streams in (text appears incrementally)
- Suggestions extracted and displayed as selectable list
- User can refine with follow-up messages
- Clicking Apply/Test on a suggestion triggers same flow as Paths A/B

**State Management:**
- `conversationHistory` tracked in AppContext
- `userInput` is local state
- `streaming`, `currentMessage`, `suggestions` managed by `useBrainstorm` hook

**shadcn/ui Components:**
- `Dialog`
- `Input`
- `Button`

---

## Shared Components

### `<LoadingSpinner />`

**Props:**
```typescript
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
}
```

**Implementation:**
```tsx
export function LoadingSpinner({ size = 'md' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  return (
    <div className="flex justify-center items-center">
      <div className={cn("animate-spin rounded-full border-b-2 border-gray-900", sizeClasses[size])} />
    </div>
  );
}
```

---

## Component File Structure

```
frontend/src/components/
├── App.tsx
├── StepIndicator.tsx
├── ConfigureThresholds.tsx                 # NEW (Step 0)
├── TabbedPerformanceReport.tsx             # NEW (Step 1)
│   ├── TabGroup.tsx                        # NEW (Primary tabs)
│   ├── SubtabGroup.tsx                     # NEW (Secondary tabs)
│   ├── CategoryViewTable.tsx               # NEW (Read-only category view)
│   └── AssetViewTable.tsx                  # NEW (Selectable asset view)
├── ReplacementPanel.tsx                    # Step 2
│   └── SuggestionRow.tsx                   # (nested component)
├── ConfirmationModal.tsx                   # Step 3
├── BrainstormChat.tsx                      # Path D
└── ui/                                     # shadcn/ui components
    ├── button.tsx
    ├── tabs.tsx
    ├── table.tsx
    ├── checkbox.tsx
    ├── dialog.tsx
    ├── input.tsx
    ├── badge.tsx
    └── ...
```

---

## TypeScript Types

**File:** `frontend/src/types/index.ts`

```typescript
// Thresholds (Step 0)
export interface ThresholdConfig {
  lowPerformers: {
    minOpportunities: number;
    maxEfficiency: number;
  };
  highPerformers: {
    minOpportunities: number;
    minEfficiency: number;
  };
}

// Performance Report (Step 1)
export interface PerformanceReport {
  lowPerformers: {
    categories: CategoryData[];
    assets: HeadlineData[];
    count: number;
  };
  highPerformers: {
    categories: CategoryData[];
    assets: HeadlineData[];
    count: number;
  };
}

export interface CategoryData {
  category: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}

export interface HeadlineData {
  id: string;
  category: string;
  text: string;
  impressions: number;
  opportunities: number;
  efficiency: number;
}

// Chat (Path D)
export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

// App State
export type Step = 0 | 1 | 2 | 3;
export type Tab = 'lowPerformers' | 'highPerformers';
export type View = 'category' | 'asset';
export type ConfirmationAction = 'apply' | 'test';

export interface AppState {
  // Step navigation
  currentStep: Step;

  // Step 0: Thresholds
  thresholds: ThresholdConfig;

  // Step 1: Performance report
  performanceData: PerformanceReport | null;
  loadingPerformanceReport: boolean;
  currentTab: Tab;
  currentView: View;
  selectedCategory: string | null;
  selectedHeadlines: string[];

  // Step 2: Suggestions
  suggestions: Record<string, string>;
  loadingSuggestions: Record<string, boolean>;
  variants: Record<string, string[]>;

  // Path D: Brainstorm
  brainstormHistory: Message[];
  activeBrainstormHeadlineId: string | null;
  brainstormStreaming: boolean;
  brainstormCurrentMessage: string;
  brainstormSuggestions: string[];

  // Step 3: Confirmation
  isConfirmationModalOpen: boolean;
  confirmationAction: ConfirmationAction | null;
  confirmationHeadline: string | null;
}
```

---

## User Flow Summary

**Step 0: Configure Thresholds**
- User sets performance criteria
- Submits to generate report
- → Navigate to Step 1

**Step 1: Analyze Performance (Tabbed Report)**
- **Primary Tabs:** Low Performers / High Performers
- **Secondary Tabs:** Category View / Asset View
- **Category View:** Read-only aggregate data, click to filter Asset View
- **Asset View:** Multi-select headlines with checkboxes
- Click "Next" when ≥1 selected
- → Navigate to Step 2

**Step 2: Choose Replacements**
- View suggestions for selected headlines
- Actions: Apply, Create Test, Generate Variants, Brainstorm
- **Path D (Brainstorm):** Opens chat modal for custom ideation
- → Navigate to Step 3 on Apply/Create Test

**Step 3: Confirm Action**
- Success modal displays
- User can continue optimizing more headlines

---

**End of Component Hierarchy Document**

**Status:** ✅ Updated for Tabbed Step 1 Flow
**Version:** 2.0
**Next:** Update state-management-strategy.md and api-specifications.md

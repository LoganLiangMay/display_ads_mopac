# Component Hierarchy & Props Specification

**Project:** Marin Software - Ad Copy Optimization Tool
**Version:** 1.0
**Date:** 2025-11-04

---

## Component Tree

```
<App>
  <AppContext.Provider>
    <Router>

      <StepIndicator currentStep={currentStep} />

      {currentStep === 2 && (
        <LowPerformersTable
          headlines={headlines}
          selectedIds={selectedHeadlineIds}
          onSelectionChange={toggleHeadlineSelection}
          onNext={() => goToStep(3)}
          loading={loadingHeadlines}
        />
      )}

      {currentStep === 3 && (
        <ReplacementPanel
          selectedHeadlines={getSelectedHeadlines()}
          suggestions={suggestions}
          loadingSuggestions={loadingSuggestions}
          variants={variants}
          onBack={() => goToStep(2)}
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

**Purpose:** Visual indicator of current step (2 → 3 → 4)

**Props:**
```typescript
interface StepIndicatorProps {
  currentStep: 2 | 3 | 4;
}
```

**UI:**
```
Step 2: Select Low Performers → Step 3: Choose Replacements → Step 4: Confirm
  [●]                            [ ]                           [ ]
```

**Notes:**
- Optional component (can be omitted for MVP simplicity)
- Could use breadcrumb from shadcn/ui

---

### 3. `<LowPerformersTable />`

**Purpose:** Display low-performing headlines with multi-select

**Props:**
```typescript
interface LowPerformersTableProps {
  headlines: Headline[];
  selectedIds: string[];
  onSelectionChange: (selectedIds: string[]) => void;
  onNext: () => void;
  loading: boolean;
}
```

**Component Structure:**
```tsx
<div className="low-performers-container">
  <h2>Low-Performing Headlines</h2>
  <p>Select headlines to optimize ({selectedIds.length} selected)</p>

  {loading ? (
    <LoadingSpinner />
  ) : (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead><Checkbox /></TableHead>
          <TableHead>Asset Text</TableHead>
          <TableHead>Impressions</TableHead>
          <TableHead>Opportunities</TableHead>
          <TableHead>Efficiency (%)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {headlines.map(headline => (
          <TableRow key={headline.id}>
            <TableCell>
              <Checkbox
                checked={selectedIds.includes(headline.id)}
                onCheckedChange={() => handleToggle(headline.id)}
              />
            </TableCell>
            <TableCell>{headline.text}</TableCell>
            <TableCell>{headline.impressions.toLocaleString()}</TableCell>
            <TableCell>{headline.impression_opportunities.toLocaleString()}</TableCell>
            <TableCell className="text-red-600 font-semibold">
              {headline.efficiency_metric.toFixed(1)}%
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )}

  <Button
    onClick={onNext}
    disabled={selectedIds.length === 0}
  >
    Next: View Replacements →
  </Button>
</div>
```

**Behavior:**
- Fetches `GET /api/headlines?filter=low_performers` on mount
- Multi-select checkboxes (select-all header checkbox optional)
- Sort by efficiency ascending (worst first)
- Next button only enabled when ≥1 selected

**shadcn/ui Components Used:**
- `Table`, `TableHeader`, `TableRow`, `TableHead`, `TableBody`, `TableCell`
- `Checkbox`
- `Button`

---

### 4. `<ReplacementPanel />`

**Purpose:** Show suggestions and action buttons for selected headlines

**Props:**
```typescript
interface ReplacementPanelProps {
  selectedHeadlines: Headline[];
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

  {/* Left Panel: Selected Losers */}
  <div className="selected-losers">
    <h3>Selected Low Performers ({selectedHeadlines.length})</h3>
    <ul>
      {selectedHeadlines.map(headline => (
        <li key={headline.id} className="loser-item">
          <span className="text-sm text-gray-600">ID: {headline.id}</span>
          <p className="font-medium">{headline.text}</p>
          <span className="text-xs text-red-500">
            Efficiency: {headline.efficiency_metric.toFixed(1)}%
          </span>
        </li>
      ))}
    </ul>
    <Button variant="outline" onClick={onBack}>← Back to Table</Button>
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

### 5. `<SuggestionRow />`

**Purpose:** Display original headline, suggestion, and action buttons

**Props:**
```typescript
interface SuggestionRowProps {
  headline: Headline;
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

### 6. `<ConfirmationModal />`

**Purpose:** Show success message after Apply or Create Test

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

### 7. `<BrainstormChat />`

**Purpose:** Conversational chat interface with streaming AI responses

**Props:**
```typescript
interface BrainstormChatProps {
  originalHeadline: Headline;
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
├── LowPerformersTable.tsx
├── ReplacementPanel.tsx
│   └── SuggestionRow.tsx (nested component)
├── ConfirmationModal.tsx
├── BrainstormChat.tsx
└── ui/ (shadcn/ui components)
    ├── button.tsx
    ├── table.tsx
    ├── checkbox.tsx
    ├── dialog.tsx
    ├── input.tsx
    └── ...
```

---

## TypeScript Types

**File:** `frontend/src/types/index.ts`

```typescript
export interface Headline {
  id: string;
  text: string;
  impressions: number;
  impression_opportunities: number;
  efficiency_metric: number;
  category: 'CTA' | 'Offer' | 'Urgency' | 'Social Proof' | 'Value';
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export type Step = 2 | 3 | 4;

export type ConfirmationAction = 'apply' | 'test';

export interface AppState {
  currentStep: Step;
  headlines: Headline[];
  selectedHeadlineIds: string[];
  suggestions: Record<string, string>;
  loadingSuggestions: Record<string, boolean>;
  variants: Record<string, string[]>;
  brainstormHistory: Message[];
  activeBrainstormHeadlineId: string | null;
  isConfirmationModalOpen: boolean;
  confirmationAction: ConfirmationAction | null;
  confirmationHeadline: string | null;
}
```

---

**End of Component Hierarchy Document**

**Status:** ✅ Complete
**Next:** Implement components in parallel with backend API development

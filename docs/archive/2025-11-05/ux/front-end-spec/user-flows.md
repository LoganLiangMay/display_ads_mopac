# User Flows

## Flow 1: Optimize Underperforming Headlines (Path A - Apply Suggestion)

**User Goal:** Configure thresholds, review performance data, and replace low-performing headlines with AI suggestions

**Entry Point:** User clicks "Optimize my ads" button in agentic framework

**Success Criteria:** Headline applied successfully; user sees confirmation modal

**Flow Diagram:**

```
[Entry: "Optimize my ads" button]
    ↓
[Step 0: Configure Thresholds]
    → User views default threshold values
    → User optionally adjusts:
      - Min Impression Opportunities (Low): default 1000
      - Max Efficiency % (Low): default 60
      - Min Impression Opportunities (High): default 1000
      - Min Efficiency % (High): default 80
    → User reviews efficiency formula in info box
    → User clicks "Generate Report"
    ↓
[Step 1: Asset Performance Report]
    → System generates report based on thresholds
    → User views "Low Performers (65)" tab (default active)
    → User switches between primary tabs: Low Performers | High Performers
    → Within each primary tab, user switches between subtabs:
      - Category View: Read-only aggregate data by category
        → User can click category to filter Asset View
      - Asset View: Individual assets with checkboxes
        → User selects 1+ assets via checkboxes
    → User clicks "Next" (from Asset View only)
    ↓
[Step 2: Replacement Panel - Content Area (Left)]
    → System auto-generates suggestions (loading spinner)
    → User reviews original vs. AI suggestion
    → User clicks "Apply"
    ↓
[Step 3: Confirmation Modal]
    → Success message displayed
    → User clicks "Continue"
    ↓
[Returns to Step 2 or exits flow]
```

**Edge Cases & Error Handling:**
- Invalid thresholds: Form validation prevents Max Efficiency (Low) >= Min Efficiency (High)
- Report generation fails: Display error message with "Retry" button
- No assets selected: "Next" button disabled in Asset View
- API error during suggestion generation: Display error message with "Retry" button
- Network timeout: Show timeout message with manual refresh option

## Flow 2: Create A/B Test (Path B)

**User Goal:** Set up A/B test for suggested headline

**Flow:**
```
[Step 2: Replacement Panel]
    → User reviews suggestion
    → User clicks "Create Test"
    ↓
[Step 3: Confirmation Modal]
    → "Test created for [headline]" message
    → User clicks "Continue"
```

**Notes:** Simulated for MVP (no actual Google Ads API integration)

## Flow 3: Generate Variants (Path C)

**User Goal:** Explore 5 alternative headline options

**Flow:**
```
[Step 2: Replacement Panel]
    → User clicks "Variants"
    ↓
[Step 2: Variants View]
    → System generates 5 alternatives (loading spinner)
    → User reviews 5 options
    → User clicks "Apply" or "Create Test" on selected variant
    ↓
[Step 3: Confirmation Modal]
```

**Edge Cases:**
- Variant generation fails: Show error with "Try Again" button
- User wants to go back to original suggestion: "Back" button returns to default view

## Flow 4: Brainstorm Custom Headlines (Path D - Conversational)

**User Goal:** Describe desired headline characteristics and get custom suggestions

**Entry Point:** User clicks "Brainstorm" button (with sparkle icon)

**Flow:**
```
[Step 2: Replacement Panel]
    → User clicks "Brainstorm"
    ↓
[Path D: Brainstorm Chat Modal]
    → Modal overlay appears
    → AI sends greeting: "What kind of message are you trying to convey?"
    → User types response (e.g., "I want urgency and scarcity")
    → AI streams response with 3-5 suggestions
    → User can refine ("Make it shorter", "Add a call to action")
    → AI generates new suggestions based on refinement
    → User selects suggestion from list
    → User clicks "Apply" or "Create Test"
    ↓
[Step 3: Confirmation Modal]
```

**Interaction Notes:**
- **Streaming Responses:** Text appears incrementally (not all at once)
- **Multi-Turn Support:** Conversation history maintained within session
- **Loading State:** "AI is thinking..." indicator while awaiting response
- **Exit:** Close button (X) or "Done" button returns to Step 2

**Edge Cases:**
- User closes modal mid-conversation: Conversation lost (no persistence for MVP)
- API timeout during streaming: Show error and allow retry
- User sends empty message: Send button disabled until input provided

---

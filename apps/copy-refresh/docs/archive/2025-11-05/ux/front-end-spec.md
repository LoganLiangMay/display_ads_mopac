# Marin Software - Ad Copy Optimization Tool
## UI/UX Front-End Specification

**Project:** Marin Software Headline Optimization Module
**Version:** 1.0
**Date:** 2025-11-04
**Status:** Final - Ready for Development

---

## Table of Contents

1. [Introduction](#introduction)
2. [Overall UX Goals & Principles](#overall-ux-goals--principles)
3. [Information Architecture](#information-architecture)
4. [User Flows](#user-flows)
5. [Screen Specifications](#screen-specifications)
6. [Component Library](#component-library)
7. [Layout & Responsive Strategy](#layout--responsive-strategy)
8. [Branding & Style Guide](#branding--style-guide)
9. [Accessibility Requirements](#accessibility-requirements)
10. [Performance Considerations](#performance-considerations)
11. [Next Steps](#next-steps)

---

## Introduction

This document defines the user experience goals, information architecture, user flows, and visual design specifications for the Marin Software Headline Optimization Module. It serves as the foundation for visual design and frontend development, ensuring a cohesive and user-centered experience.

### Document Purpose

- **For Designers:** Understand UX vision, interaction patterns, and design system
- **For Frontend Engineers:** Implementation guidance for all UI components and flows
- **For QA:** Visual and interaction testing requirements

### Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2025-11-04 | 1.0 | Initial front-end specification | Sally (UX Expert) |

---

## Overall UX Goals & Principles

### Target User Personas

**Primary:** Google Ads Account Manager
- **Goal:** Quickly identify and fix underperforming ad headlines
- **Pain Points:** Google Ads lacks efficiency metrics; manual threshold setting is time-consuming
- **Success Criteria:** Can optimize 10+ headlines in under 5 minutes

**Secondary:** Marketing Manager
- **Goal:** Oversee ad performance and approve AI suggestions
- **Pain Points:** Needs visibility into what's changing and why
- **Success Criteria:** Can review and approve changes with confidence

### Usability Goals

1. **Ease of Learning:** Users can complete the 4-step flow without training within 2 minutes
2. **Efficiency of Use:** Multi-select batch operations minimize clicks and time
3. **Error Prevention:** Confirmation modals on all destructive actions
4. **Memorability:** Clear visual hierarchy and consistent patterns support infrequent users
5. **User Satisfaction:** Multiple creative paths (A/B/C/D) give users control

### Design Principles

1. **Clarity Over Cleverness** — Prioritize scannable data tables and clear metrics over decorative UI
2. **Progressive Disclosure** — Show suggestions first; variants and brainstorm on-demand
3. **Immediate Feedback** — Every action triggers visual confirmation (modals, loading states)
4. **Conversational AI** — Path D feels like talking to a colleague, not filling out a form
5. **Google-Inspired Precision** — Clean typography, subtle colors, metric-focused design

---

## Information Architecture

### Application Structure

```
Marin Software Agentic Framework
└── Headline Optimization Module (this tool)
    ├── Step 2: Low Performers Table
    ├── Step 3: Replacement Panel
    │   ├── Path A: Apply Suggestion
    │   ├── Path B: Create Test
    │   ├── Path C: Generate Variants
    │   └── Path D: Brainstorm Chat Modal
    └── Step 4: Confirmation Modal
```

### Navigation Structure

**Primary Navigation:** None (single-flow tool; invoked from parent agentic framework)

**Step Navigation:**
- **Forward:** "Next" button (Step 2 → Step 3)
- **Backward:** "Back" button (Step 3 → Step 2)
- **Exit:** "Done" button or modal close (returns to parent framework)

**No Breadcrumbs:** Linear flow doesn't require breadcrumb navigation

---

## User Flows

### Flow 1: Optimize Underperforming Headlines (Path A - Apply Suggestion)

**User Goal:** Identify and replace low-performing headlines with AI suggestions in 4 clicks

**Entry Point:** User clicks "Optimize my ads" button in agentic framework

**Success Criteria:** Headline applied successfully; user sees confirmation modal

**Flow Diagram:**

```
[Entry: "Optimize my ads" button]
    ↓
[Step 2: Low Performers Table]
    → User views table (efficiency < 60%)
    → User selects 1+ headlines via checkboxes
    → User clicks "Next"
    ↓
[Step 3: Replacement Panel - Content Area (Left)]
    → System auto-generates suggestions (loading spinner)
    → User reviews original vs. AI suggestion
    → User clicks "Apply"
    ↓
[Step 4: Confirmation Modal]
    → Success message displayed
    → User clicks "Continue"
    ↓
[Returns to Step 3 or exits flow]
```

**Edge Cases & Error Handling:**
- No headlines selected: "Next" button disabled
- API error during suggestion generation: Display error message with "Retry" button
- Network timeout: Show timeout message with manual refresh option

### Flow 2: Create A/B Test (Path B)

**User Goal:** Set up A/B test for suggested headline

**Flow:**
```
[Step 3: Replacement Panel]
    → User reviews suggestion
    → User clicks "Create Test"
    ↓
[Step 4: Confirmation Modal]
    → "Test created for [headline]" message
    → User clicks "Continue"
```

**Notes:** Simulated for MVP (no actual Google Ads API integration)

### Flow 3: Generate Variants (Path C)

**User Goal:** Explore 5 alternative headline options

**Flow:**
```
[Step 3: Replacement Panel]
    → User clicks "Variants"
    ↓
[Step 3: Variants View]
    → System generates 5 alternatives (loading spinner)
    → User reviews 5 options
    → User clicks "Apply" or "Create Test" on selected variant
    ↓
[Step 4: Confirmation Modal]
```

**Edge Cases:**
- Variant generation fails: Show error with "Try Again" button
- User wants to go back to original suggestion: "Back" button returns to default view

### Flow 4: Brainstorm Custom Headlines (Path D - Conversational)

**User Goal:** Describe desired headline characteristics and get custom suggestions

**Entry Point:** User clicks "Brainstorm" button (with sparkle icon)

**Flow:**
```
[Step 3: Replacement Panel]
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
[Step 4: Confirmation Modal]
```

**Interaction Notes:**
- **Streaming Responses:** Text appears incrementally (not all at once)
- **Multi-Turn Support:** Conversation history maintained within session
- **Loading State:** "AI is thinking..." indicator while awaiting response
- **Exit:** Close button (X) or "Done" button returns to Step 3

**Edge Cases:**
- User closes modal mid-conversation: Conversation lost (no persistence for MVP)
- API timeout during streaming: Show error and allow retry
- User sends empty message: Send button disabled until input provided

---

## Screen Specifications

### Step 2: Low Performers Table

**Purpose:** Display all headlines with efficiency < 60% in a scannable, sortable table

**Layout:** Full-width desktop view (800px frame)

**Key Elements:**

1. **Page Header**
   - Title: "Low Performing Headlines" (28px, bold, #1a1a1a)
   - Subtitle: "Select headlines with efficiency below 60% to optimize" (14px, #666666)

2. **Data Table**
   - **Container:** White background (#ffffff), 8px border radius, 1px border (#e0e0e0)
   - **Header Row:** Light gray background (#f5f5f5), 50px height
   - **Columns:**
     - Checkbox (60px left, 20x20px, 3px border radius, Google blue when checked #1a73e8)
     - Asset Text (300px width, left-aligned)
     - Impressions (100px width, right-aligned)
     - Opportunities (120px width, right-aligned)
     - Efficiency (80px width, badge display)
   - **Typography:**
     - Headers: 12px, medium weight, #5f6368
     - Data: 14px, regular weight, #202124
   - **Row Height:** 60px with 1px divider (#f0f0f0)
   - **Hover State:** Subtle gray background (#f9fafb)
   - **Efficiency Badge:**
     - Background: #fce8e6 (light red)
     - Text: #c5221f (red), 13px, medium weight
     - Border radius: 12px, padding: 4px 12px

3. **Sample Data Rows**
   - Row 1: "Save Up To 50% Today" | 1,234 | 4,567 | 27% (checked)
   - Row 2: "Free Shipping on Orders" | 892 | 2,134 | 42% (unchecked)
   - Row 3: "Limited Time Offer Available" | 567 | 1,890 | 30% (checked)

4. **Footer Actions**
   - **Selection Count:** "2 headlines selected" (14px, #5f6368, left-aligned)
   - **Next Button:** Google blue (#1a73e8), 100x40px, 4px border radius, "Next" label (14px, white)
   - **Disabled State:** Button grayed out (#e0e0e0) when no selections

**Interaction Notes:**
- Table loads on mount with GET /api/headlines?filter=low_performers
- Multi-select checkboxes update selection count in real-time
- "Next" button navigates to Step 3 with selected headline IDs

**Frame0 Reference:** Page 1 - "Step 2: Low Performers Table"

---

### Step 3: Replacement Panel (Split Layout)

**Purpose:** Show AI suggestions for selected headlines with action buttons; include resizable chat panel on right

**Layout:** Split layout (800px frame)
- **Content Area (Left):** 550px width, white background
- **Chat Panel (Right):** 250px width, resizable, light gray background (#f9fafb)
- **Resize Handle:** 1px vertical divider (#dadce0) between panels

**Content Area - Left Panel:**

1. **Page Header**
   - Title: "Replacement Suggestions" (24px, bold, #1a1a1a, 30px left padding)

2. **Suggestion Card** (repeated for each selected headline)
   - **Container:** White background, 8px border radius, 1px border (#e0e0e0), 490x140px
   - **Top Section (Original):**
     - Label: "ORIGINAL" (10px, caps, #5f6368)
     - Text: Original headline (14px, #5f6368)
     - Efficiency Badge: Same styling as Step 2 (right-aligned)
   - **Divider:** 1px horizontal line (#f0f0f0)
   - **Bottom Section (Suggestion):**
     - Label: "AI SUGGESTION" (10px, caps, Google blue #1a73e8)
     - Text: Suggested headline (15px, bold, #202124)

3. **Action Buttons** (below card)
   - **Apply:** Primary button (Google blue #1a73e8, 110x36px, "Apply" label, white text)
   - **Create Test:** Secondary button (white background, Google blue border #dadce0, blue text #1a73e8)
   - **Variants:** Secondary button (same styling as Create Test, "Variants" label)
   - **Brainstorm:** Secondary button with sparkle icon (16px, left of text, #5f6368)
   - **Spacing:** 10px horizontal gap between buttons

**Chat Panel - Right Panel:**

1. **Header**
   - Title: "AI Assistant" (16px, bold, #202124)
   - Collapse Icon: Chevron double-arrow (16px, right-aligned, #5f6368) to hide/show panel

2. **Chat Messages**
   - **AI Messages:**
     - Background: Light blue (#e8f0fe), 8px border radius
     - Text: 13px, #202124
     - Width: 210px, padding: 10px
     - Alignment: Left-aligned
   - **User Messages:**
     - Background: Light gray (#f1f3f4), 8px border radius
     - Text: 13px, #202124
     - Width: 210px, padding: 10px
     - Alignment: Right-aligned
   - **Spacing:** 15px vertical gap between messages

3. **Chat Input** (bottom of panel)
   - **Container:** White background, 40px height, 20px border radius, 1px border (#dadce0)
   - **Placeholder:** "Ask me anything..." (13px, #9aa0a6)
   - **Send Icon:** 16px, Google blue (#1a73e8), right-aligned

**Interaction Notes:**
- Auto-fetches suggestions on mount (POST /api/suggestions for each selected headline)
- Loading spinner displays while generating suggestions
- Chat panel can be collapsed/expanded via collapse icon
- Chat panel width can be dragged to resize (minimum 200px, maximum 400px)

**Frame0 Reference:** Page 2 - "Step 3: Replacement Panel"

---

### Path D: Brainstorm Chat Modal

**Purpose:** Conversational interface for custom headline generation

**Layout:** Centered modal overlay (600x480px) over dimmed background

**Key Elements:**

1. **Modal Overlay**
   - Background: Semi-transparent black (rgba(0,0,0,0.5))
   - Covers entire viewport (800x632px)

2. **Modal Container**
   - **Size:** 600x480px, centered
   - **Background:** White (#ffffff), 12px border radius
   - **Shadow:** 0 4px 12px rgba(0,0,0,0.15)

3. **Modal Header**
   - Title: "Brainstorm Custom Headlines" (20px, bold, #202124)
   - Close Button: X icon (24px, #5f6368, top-right corner)

4. **Chat Area** (560x320px)
   - **Background:** Light gray (#f9fafb), 8px border radius
   - **Scrollable:** Auto-scroll to latest message
   - **Message Bubbles:**
     - AI: Light blue (#e8f0fe), 12px border radius (rounded corners except bottom-left)
     - User: Light gray (#f1f3f4), 12px border radius (rounded corners except bottom-right)
   - **Sample Conversation:**
     ```
     AI: "I'd be happy to help you brainstorm headlines! What kind of
          message are you trying to convey? For example: urgency,
          value, trust, or something else?"

     User: "I want to emphasize urgency and scarcity"

     AI: "Great choice! Here are 5 urgency-focused headlines:
          1. Only 24 Hours Left - Save 50%
          2. Flash Sale Ends Tonight
          3. Limited Stock - Order Now
          4. Last Chance: 50% Off Today
          5. Hurry! Offer Expires Soon"
     ```

5. **Chat Input** (bottom of modal, 540x50px)
   - **Container:** White background, 25px border radius (pill shape), 1px border (#dadce0)
   - **Input Field:** "Describe what you want in your headline..." placeholder (14px, #9aa0a6)
   - **Send Icon:** 24px, Google blue (#1a73e8), right-aligned within input

6. **Suggestions List** (appears below chat when generated)
   - Each suggestion clickable with "Apply" and "Create Test" buttons
   - Same button styling as Step 3

**Interaction Notes:**
- Modal opens when "Brainstorm" button clicked in Step 3
- Streaming responses display text incrementally (not all at once)
- Conversation history maintained during session
- Closing modal discards conversation (no persistence for MVP)
- Selecting a suggestion from list closes modal and returns to Step 3 with selected headline

**Frame0 Reference:** Page 3 - "Path D: Brainstorm Chat Modal"

---

### Step 4: Confirmation Modal

**Purpose:** Confirm successful headline application or test creation

**Layout:** Centered modal (300x230px) over dimmed background

**Key Elements:**

1. **Modal Overlay**
   - Background: Semi-transparent black (rgba(0,0,0,0.5))
   - Covers entire viewport

2. **Success Modal**
   - **Size:** 300x230px, centered
   - **Background:** White (#ffffff), 12px border radius
   - **Shadow:** 0 4px 12px rgba(0,0,0,0.15)

3. **Success Icon**
   - Large green checkmark circle (48px, #34a853)
   - Centered horizontally, 30px from top

4. **Success Message**
   - Title: "Success!" (24px, bold, #202124, centered)
   - Message: "Your headline has been applied successfully" (14px, #5f6368, centered, 260px width)

5. **Continue Button**
   - **Styling:** Google blue (#1a73e8), 210x40px, 4px border radius
   - **Label:** "Continue" (14px, white, bold)
   - **Position:** Centered, 20px from bottom

**Interaction Notes:**
- Modal displays immediately after "Apply" or "Create Test" action
- Message text changes based on action:
  - Apply: "Your headline has been applied successfully"
  - Create Test: "Test created for [headline]"
- "Continue" button closes modal and returns to Step 3 (ready for next headline)
- Modal can also be dismissed by clicking overlay (same behavior as Continue button)

**Frame0 Reference:** Page 4 - "Step 4: Confirmation Modal"

---

## Component Library

### Design System Approach

**Recommendation:** Use **shadcn/ui** or **Material-UI (MUI)** for rapid prototyping with Tailwind CSS for custom styling

**Rationale:**
- Provides pre-built accessible components (buttons, modals, inputs)
- Google Material Design inspiration aligns with UX goals
- Tailwind enables quick customization for Google-like aesthetics

### Core Components

#### Button Component

**Purpose:** Primary and secondary actions throughout the application

**Variants:**
- **Primary:** Google blue background (#1a73e8), white text, 4px border radius
- **Secondary:** White background, light gray border (#dadce0), Google blue text (#1a73e8)
- **Ghost:** No background or border, gray text (#5f6368), hover state changes background to light gray

**States:**
- Default
- Hover (slightly darker blue for primary: #1557b0)
- Active/Pressed (even darker: #1246a8)
- Disabled (gray #e0e0e0, cursor not-allowed)
- Loading (spinner icon, text fades)

**Sizes:**
- Small: 80x32px, 13px font
- Medium: 110x36px, 14px font (default)
- Large: 140x40px, 14px font

**Usage Guidelines:**
- Primary button for main action per screen (e.g., "Next", "Apply")
- Secondary buttons for alternative actions (e.g., "Create Test", "Variants")
- Ghost buttons for tertiary actions (e.g., "Back", "Cancel")

---

#### Checkbox Component

**Purpose:** Multi-select in data table

**Variants:**
- **Unchecked:** White background, 1px border (#dadce0), 3px border radius
- **Checked:** Google blue background (#1a73e8), white checkmark icon

**States:**
- Default (unchecked)
- Checked
- Hover (border darkens to #c0c0c0)
- Disabled (gray, cursor not-allowed)

**Size:** 20x20px

**Usage Guidelines:**
- Use in table rows for multi-select
- Include "select all" checkbox in table header for batch operations

---

#### Badge Component

**Purpose:** Display efficiency metrics

**Variants:**
- **Error/Low:** Red background (#fce8e6), red text (#c5221f) — for efficiency < 60%
- **Warning/Medium:** Yellow background (#fef7e0), orange text (#f9ab00) — for efficiency 60-79%
- **Success/High:** Green background (#e6f4ea), green text (#34a853) — for efficiency ≥ 80%

**Size:** Auto-width based on text, 24px height, 12px border radius (pill shape), 4px horizontal padding

**Usage Guidelines:**
- Display percentage values (e.g., "27%", "42%")
- Right-align in table cells
- Color-code based on performance thresholds

---

#### Modal Component

**Purpose:** Overlays for confirmation and brainstorm chat

**Variants:**
- **Standard Modal:** 300-600px width, centered, white background, 12px border radius
- **Full-Screen Chat Modal:** 600x480px, centered, for Path D brainstorm

**Elements:**
- Overlay (semi-transparent black background)
- Container (white, rounded corners, shadow)
- Header (title + close button)
- Content area (scrollable if needed)
- Footer (action buttons)

**States:**
- Entering (fade-in animation, 200ms)
- Exiting (fade-out animation, 150ms)

**Usage Guidelines:**
- Use for confirmation messages (success, errors)
- Use for multi-step conversational flows (Path D)
- Dismiss via close button, "Continue" button, or clicking overlay

---

#### Chat Bubble Component

**Purpose:** Display conversation messages in brainstorm modal

**Variants:**
- **AI Message:** Light blue background (#e8f0fe), left-aligned, rounded corners except bottom-left
- **User Message:** Light gray background (#f1f3f4), right-aligned, rounded corners except bottom-right

**Size:** Auto-width (max 480px), auto-height based on content, 12px border radius

**States:**
- Default
- Streaming (text appears incrementally with cursor/typing indicator)

**Usage Guidelines:**
- Stack vertically with 15px spacing
- Auto-scroll to latest message
- Maintain conversation history within session

---

#### Input Component

**Purpose:** Text input for chat and forms

**Variants:**
- **Chat Input:** Pill-shaped (25px border radius), white background, 1px border (#dadce0)
- **Standard Input:** 4px border radius, white background, 1px border (#dadce0)

**States:**
- Default (placeholder text #9aa0a6)
- Focused (border changes to Google blue #1a73e8, 2px width)
- Error (border changes to red #c5221f)
- Disabled (gray background #f5f5f5)

**Size:** Full-width within container, 40-50px height

**Usage Guidelines:**
- Use pill-shaped variant for chat interfaces
- Use standard variant for forms and filters
- Always include accessible labels or aria-labels

---

#### Data Table Component

**Purpose:** Display sortable, selectable lists of headlines

**Elements:**
- Header row (light gray background #f5f5f5)
- Data rows (white background, hover state #f9fafb)
- Row dividers (1px border #f0f0f0)
- Checkboxes (multi-select)
- Sort indicators (up/down arrows in headers)

**Column Types:**
- Text (left-aligned)
- Number (right-aligned)
- Badge (centered or right-aligned)
- Checkbox (left-aligned)

**States:**
- Default
- Hover (row highlights)
- Selected (checkbox checked, optional highlight)
- Loading (skeleton rows or spinner)

**Usage Guidelines:**
- Use for displaying 10-1000 rows of data
- Support multi-select via checkboxes
- Include sort functionality on key columns (efficiency, impressions)
- Mobile: Condense to card-based view (out of scope for MVP)

---

## Layout & Responsive Strategy

### Breakpoints

| Breakpoint | Min Width | Max Width | Target Devices | Notes |
|------------|-----------|-----------|----------------|-------|
| Desktop | 1024px | - | Desktop, laptop | Primary target for MVP |
| Tablet | 768px | 1023px | iPad, tablets | Deferred to post-launch |
| Mobile | 320px | 767px | Phones | Deferred to post-launch |

### Desktop Layout (MVP Focus)

**Target Resolution:** 1280x720px minimum

**Layout Pattern:** Split layout (Step 3 only)
- **Content Area:** 550px fixed width (left)
- **Chat Panel:** 250px default width, resizable 200-400px (right)

**Adaptation Strategy:**
- Single-column flow for Steps 2 and 4 (centered, max-width 800px)
- Split layout for Step 3 (content left, chat right)
- Modals centered with overlay

### Tablet & Mobile (Post-Launch)

**Tablet Adaptations:**
- Collapse chat panel into slide-out drawer (accessible via button)
- Table columns reduce to essential: Asset Text, Efficiency, Checkbox
- Buttons stack vertically

**Mobile Adaptations:**
- Full-screen modal for brainstorm chat
- Card-based view replaces data table
- Single-column layout for all steps

---

## Branding & Style Guide

### Visual Identity

**Brand Alignment:** Google Ads-inspired (clean, data-focused, professional)

**No Custom Branding Required:** Use neutral, professional styling for MVP demo

### Color Palette

| Color Type | Hex Code | Usage |
|------------|----------|-------|
| **Primary** | #1a73e8 | Primary buttons, links, active states |
| **Secondary** | #5f6368 | Secondary text, icons, borders |
| **Accent** | #34a853 | Success messages, high-performance badges |
| **Success** | #34a853 | Confirmation modals, positive feedback |
| **Warning** | #f9ab00 | Medium-performance badges, cautions |
| **Error** | #c5221f | Low-performance badges, error messages |
| **Neutral Gray 1** | #f8f9fa | Page backgrounds |
| **Neutral Gray 2** | #f5f5f5 | Table headers, secondary backgrounds |
| **Neutral Gray 3** | #e0e0e0 | Borders, dividers |
| **Neutral Gray 4** | #9aa0a6 | Placeholder text, disabled states |
| **Text Primary** | #202124 | Primary text, headlines |
| **Text Secondary** | #5f6368 | Secondary text, captions |
| **White** | #ffffff | Card backgrounds, modals, inputs |

### Typography

**Font Families:**
- **Primary:** System font stack: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
- **Monospace:** `"SF Mono", Monaco, "Courier New", monospace` (for code/technical values)

**Type Scale:**

| Element | Size | Weight | Line Height | Usage |
|---------|------|--------|-------------|-------|
| **H1** | 28px | 700 (Bold) | 1.2 | Page titles (e.g., "Low Performing Headlines") |
| **H2** | 24px | 700 (Bold) | 1.3 | Section titles (e.g., "Replacement Suggestions") |
| **H3** | 20px | 600 (Semi-bold) | 1.4 | Modal titles |
| **Body** | 14px | 400 (Regular) | 1.5 | Table data, form labels, paragraph text |
| **Small** | 13px | 400 (Regular) | 1.4 | Chat messages, captions |
| **Caption** | 12px | 500 (Medium) | 1.3 | Table headers, labels (e.g., "ORIGINAL", "AI SUGGESTION") |
| **Label** | 10px | 600 (Semi-bold) | 1.2 | Uppercase labels (e.g., "ORIGINAL") |

**Text Colors:**
- Primary text: #202124
- Secondary text: #5f6368
- Placeholder text: #9aa0a6
- Link text: #1a73e8
- Error text: #c5221f

### Iconography

**Icon Library:** [Lucide Icons](https://lucide.dev/) (open-source, MIT license)

**Icon Sizes:**
- Small: 16x16px (inline with text, buttons)
- Medium: 24x24px (modal close buttons, standalone icons)
- Large: 48x48px (success/error indicators in modals)

**Icon Colors:**
- Default: #5f6368 (secondary gray)
- Primary: #1a73e8 (active/clickable icons)
- Success: #34a853 (checkmarks, success icons)
- Error: #c5221f (error icons)

**Key Icons:**
- **Sparkles:** Brainstorm button (magic/AI indicator)
- **Check:** Success confirmations, checkboxes
- **X:** Close buttons, remove actions
- **Send:** Chat input submit
- **Chevron Double-Arrow:** Collapse/expand chat panel

### Spacing & Layout

**Grid System:** 8px base unit

**Spacing Scale:**
- **2xs:** 4px (tight padding within badges)
- **xs:** 8px (small gaps between elements)
- **sm:** 12px (default padding for cards)
- **md:** 16px (gaps between sections)
- **lg:** 24px (large gaps, section spacing)
- **xl:** 32px (page margins)
- **2xl:** 48px (major section dividers)

**Component Padding:**
- Buttons: 12px horizontal, 8px vertical
- Cards: 15px all sides
- Modals: 30px all sides
- Table cells: 16px horizontal, 12px vertical

**Border Radius:**
- Small: 3px (checkboxes)
- Medium: 4px (buttons, inputs)
- Large: 8px (cards, table containers)
- Pill: 12px (badges) or 20-25px (chat inputs)

---

## Accessibility Requirements

### Compliance Target

**Standard:** WCAG 2.1 Level AA (best-effort for MVP demo)

**Rationale:** Ensures baseline accessibility without delaying launch; full AA compliance in post-launch iteration

### Key Requirements

**Visual:**
- **Color Contrast Ratios:**
  - Text: Minimum 4.5:1 for body text, 3:1 for large text (18px+)
  - UI Components: Minimum 3:1 for buttons, borders, icons
- **Focus Indicators:**
  - All interactive elements (buttons, inputs, checkboxes) must have visible focus ring
  - Focus ring: 2px solid #1a73e8 (Google blue), 2px offset
- **Text Sizing:**
  - Minimum 14px for body text
  - Support browser zoom up to 200% without layout breaking

**Interaction:**
- **Keyboard Navigation:**
  - Tab order follows visual flow (top to bottom, left to right)
  - Enter key activates buttons and submits forms
  - Escape key closes modals
  - Arrow keys navigate table rows (optional enhancement)
- **Screen Reader Support:**
  - All images, icons, and buttons have descriptive aria-labels
  - Table headers use `<th>` with scope attributes
  - Modal focus trapped within modal when open
  - Live regions (aria-live) announce dynamic content (e.g., success messages, streaming chat)
- **Touch Targets:**
  - Minimum 44x44px for all clickable elements (buttons, checkboxes)
  - Adequate spacing between touch targets (8px minimum)

**Content:**
- **Alternative Text:**
  - All icons have aria-labels (e.g., "Close modal", "Send message", "Success checkmark")
  - Decorative icons marked with aria-hidden="true"
- **Heading Structure:**
  - Logical hierarchy (H1 → H2 → H3)
  - No skipped levels
- **Form Labels:**
  - All inputs have associated `<label>` or aria-label
  - Error messages linked to inputs via aria-describedby

### Testing Strategy

**Manual Testing:**
- **Keyboard-Only Navigation:** Test all flows without mouse
- **Screen Reader Testing:** Test with VoiceOver (macOS) or NVDA (Windows)
- **Color Blindness Simulation:** Use browser extensions to test for deuteranopia/protanopia

**Automated Testing:**
- Run axe DevTools or Lighthouse Accessibility audits on each screen
- Target: 90+ accessibility score in Lighthouse

**Known Limitations for MVP:**
- No ARIA live region for streaming chat (will add post-launch)
- Table sorting not keyboard-accessible (click-only for MVP)

---

## Performance Considerations

### Performance Goals

| Metric | Target | Rationale |
|--------|--------|-----------|
| **Page Load** | < 2s | First Contentful Paint (FCP) under 2 seconds |
| **Interaction Response** | < 200ms | Button clicks, checkbox toggles respond instantly |
| **API Latency** | < 5s | Suggestion generation completes within 5 seconds |
| **Streaming Start** | < 2s | Brainstorm chat streaming begins within 2 seconds |
| **Table Render** | < 500ms | Low-performer table renders 200 headlines within 500ms |
| **Animation FPS** | 60 FPS | Smooth modal transitions, no jank |

### Design Strategies

**Minimize API Calls:**
- Batch suggestion requests where possible (parallel for multiple headlines)
- Cache suggestions in React state (no re-fetch on back navigation)

**Optimize Table Rendering:**
- Use virtual scrolling for tables > 100 rows (react-window or similar)
- Paginate if dataset exceeds 1000 rows (not expected for MVP)

**Loading States:**
- Show skeleton loaders or spinners during API calls
- Display "Generating suggestion..." text instead of blank space
- Disable buttons during loading to prevent double-clicks

**Image Optimization:**
- No images in MVP (icon SVGs only)
- If images added post-launch: Use WebP format, lazy loading

**Code Splitting:**
- Lazy load brainstorm modal component (only when "Brainstorm" button clicked)
- Separate bundles for Step 2, Step 3, modals

**Animation Performance:**
- Use CSS transforms (translateX, opacity) for smooth transitions
- Avoid animating width/height (causes reflows)
- Use `will-change` for animated properties

---

## Next Steps

### Immediate Actions

1. **Review with Stakeholders**
   - Share this spec with PM, Engineering Lead, and QA
   - Validate UX flows and interaction patterns
   - Confirm Frame0 mockups align with vision

2. **Create High-Fidelity Mockups**
   - Use Frame0 wireframes as foundation
   - Add final colors, typography, spacing
   - Export assets (icons, images if needed)

3. **Handoff to Design Architect**
   - Architect to create Technical Architecture Document
   - Define component structure, state management, API contracts
   - Map this spec to React component hierarchy

4. **Prepare for Frontend Development**
   - Set up design system (shadcn/ui + Tailwind)
   - Create reusable component library (Button, Modal, Table, Badge)
   - Implement Step 2 first (low-performer table) as foundation

### Design Handoff Checklist

- [x] All user flows documented
- [x] Component inventory complete
- [x] Accessibility requirements defined
- [x] Responsive strategy clear
- [x] Brand guidelines incorporated
- [x] Performance goals established
- [x] Frame0 wireframes created for all screens
- [ ] High-fidelity mockups in Figma (post-spec)
- [ ] Design system tokens exported (colors, typography, spacing)
- [ ] Icon assets packaged and versioned

---

## Appendix: Frame0 Wireframes

All wireframes created in Frame0 and available for review:

1. **Page 1:** Step 2 - Low Performers Table
   - Full table view with 3 sample rows
   - Multi-select checkboxes
   - "Next" button and selection count

2. **Page 2:** Step 3 - Replacement Panel (Split Layout)
   - Content area (left) with suggestion card
   - Chat panel (right) with sample conversation
   - Resize handle between panels
   - Action buttons (Apply, Create Test, Variants, Brainstorm)

3. **Page 3:** Path D - Brainstorm Chat Modal
   - Full modal overlay
   - Multi-turn conversation example
   - Chat input with send button
   - Close button (X)

4. **Page 4:** Step 4 - Confirmation Modal
   - Success icon (green checkmark)
   - Success message
   - "Continue" button

**Access:** All frames available in Frame0 session (user can view/export as needed)

---

**Document Status:** ✅ **Ready for Architecture & Development**

**Next Phase:** Architect to review and create Technical Architecture Document
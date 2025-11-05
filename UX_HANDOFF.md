# Marin Software - UX Design Handoff
## Ad Copy Optimization Tool

**Handed Off:** 2025-11-04
**Status:** Ready for UX Design Phase
**Launch Date:** 2025-11-05 (YOLO Mode)

---

## 🎯 Your Mission

Review the PRD, validate the 4-step UI flow, and create wireframes/mockups + UX spec for engineering to follow. **No pixel-perfect polish required—focus on clarity and usability for demo.**

---

## 📚 Required Reading (in order)

1. **Start:** `docs/prd/index.md` (Navigation overview)
2. **Foundation:** `docs/prd/goals-and-background-context.md` (Problem & solution)
3. **Requirements:** `docs/prd/requirements.md` (FR/NFR constraints)
4. **Your Focus:** `docs/prd/user-interface-design-goals.md` (UX vision, screens, interaction paradigms)
5. **Tech Context:** `docs/prd/technical-assumptions.md` (Tech stack, platforms)
6. **Stories:** `docs/prd/epic-details.md` (Epic 3 & 4 for UI/flow stories)

---

## 🎨 Deliverables

### 1. Wireframes/Mockups
Create wireframes or mockups (Figma, Adobe XD, Balsamiq, or even detailed ASCII/HTML mockups) for:

- **Step 2: Low-Performers Table**
  - Multi-select checkboxes
  - Columns: Text | Impressions | Opportunities | Efficiency %
  - Sorted by efficiency (worst first)
  - "Next" button (enabled only when selections made)
  - Loading state while fetching

- **Step 3: Replacement Selection Panel**
  - Left panel: Selected losers (read-only)
  - Right panel: For each loser → Original | Suggested Replacement
  - 4 action buttons: Apply | Create Tests | Generate Variants | Brainstorm
  - Back/Done navigation
  - Loading states for suggestions

- **Step 3b: Brainstorm Chat Modal**
  - Conversation history (user + AI messages)
  - AI responses streaming in (visual feedback for live text)
  - User input field + Send button
  - Suggestions list below chat
  - Done/Exit button

- **Step 4: Confirmation Modal**
  - Success message: "Applied '[Headline]'" or "Test created for '[Headline]'"
  - Continue button
  - Modal dismiss affordances (close icon, escape key)

### 2. UX Specification Document
Create a UX spec that covers:

- **Information Architecture**
  - Step-by-step flow (2 → 3 → 4)
  - Component hierarchy
  - Navigation patterns (forward, back, exit)

- **Interaction Design**
  - Multi-select behavior (select/deselect feedback)
  - Loading states (spinners, disabled buttons)
  - Error states (clear messaging)
  - Confirmation flows (modal, success feedback)
  - Path A/B/C/D workflows

- **Visual Hierarchy**
  - Primary actions (Apply, Create Tests)
  - Secondary actions (Back, Done, Generate Variants, Brainstorm)
  - Data prominence (which info is most important per screen)

- **Accessibility**
  - WCAG AA compliance (best-effort for MVP)
  - Keyboard navigation (Tab through buttons, Enter to select)
  - Color contrast (links, buttons, text)
  - Alt text for icons/images
  - Focus states

- **Error & Loading States**
  - "Fetching suggestions..." → Loading spinner
  - "Failed to generate suggestion" → Error message + Retry button
  - Network error handling
  - API timeout messaging

- **Design System / Component Library**
  - Button styles (primary, secondary, disabled, loading)
  - Modal/Dialog components
  - Table header & row styles
  - Form inputs (text field, multi-select)
  - Loading spinners, badges, icons
  - Color palette (if any)
  - Typography scale

### 3. Design Checklist for Engineering
Simple checklist that engineering can follow:

```markdown
## Step 2: Low-Performers Table
- [ ] Render table with 4 columns
- [ ] Multi-select checkboxes functional
- [ ] Sorting by efficiency (ascending)
- [ ] Loading spinner while fetching data
- [ ] "Next" button disabled until selections made
- [ ] No console errors

## Step 3: Replacement Panel
- [ ] Left panel shows selected losers
- [ ] Right panel shows original + suggestion for each
- [ ] 4 action buttons visible & clickable
- [ ] Suggestions load with spinners
- [ ] Back button returns to Step 2, preserves selections
- [ ] Done button exits flow

## Step 3b: Brainstorm Chat
- [ ] Chat modal opens on "Brainstorm" click
- [ ] User can type and send messages
- [ ] AI responses stream in (not all at once)
- [ ] Suggestions list appears below chat
- [ ] Done button closes chat
- [ ] Each suggestion can trigger Apply/Create Tests

## Step 4: Confirmation Modal
- [ ] Modal displays on Apply or Create Tests click
- [ ] Shows correct success message
- [ ] Continue button works
- [ ] Modal can be dismissed (escape key)

## Overall Flow
- [ ] All step transitions smooth
- [ ] No broken links/missing components
- [ ] Loading states clear
- [ ] Error messages helpful
- [ ] Responsive layout (desktop-first, OK if mobile breaks)
```

---

## 🎬 Context: The 4 Replacement Paths

Users will follow this flow after selecting underperforming headlines:

1. **Path A (Accept Suggestion)**
   - AI generates 1 suggestion
   - Click "Apply" or "Create Tests"
   - Confirmation modal appears
   - User ready for next headline

2. **Path B (Create Test)**
   - Same as A, but button says "Create Tests"
   - Confirmation mentions "test variant"

3. **Path C (Generate Variants)**
   - Click "Generate Variants"
   - 5 alternatives appear
   - User can click "Apply" or "Create Tests" on any variant

4. **Path D (Brainstorm from Scratch)**
   - Click "Brainstorm from Scratch"
   - Chat modal opens
   - User describes what they want ("free shipping", "urgency", etc.)
   - AI suggests 3-5 headlines
   - User can refine ("Make shorter", "More casual")
   - Suggestions can be applied/tested

All paths end with Apply or Create Tests → Confirmation → Back to Step 3 (ready for next headline)

---

## 📋 Key Design Constraints

- **Desktop-first** (Chrome, Safari, Firefox)
- **YOLO mode:** No pixel perfection required; clarity > polish
- **Responsive:** OK if mobile breaks; focus on desktop
- **Accessibility:** WCAG AA (best-effort)
- **Tech stack:** React + Tailwind or Material-UI (shadcn/ui)
- **No real data persistence:** All in-memory or mock
- **Live demo day:** 2025-11-05

---

## 💬 Questions to Consider While Designing

1. **Multi-select clarity:** How does user know checkboxes are available? Consider visual affordances.
2. **Loading feedback:** What does "searching for suggestions..." look like? Spinner placement?
3. **Error recovery:** If suggestion fails to load, how does user retry? Clear call-to-action?
4. **Chat streaming:** How does user know text is "live" streaming vs. batch response? Visual cue?
5. **Modal stacking:** If user is in brainstorm chat and clicks back, what happens? Confirm exit?
6. **Accessibility:** Can user navigate entirely with keyboard? Tab order correct?
7. **Visual hierarchy:** What's the most important action per screen? Make it prominent.
8. **Confirmation messages:** Are they specific enough? ("Applied 'Free Shipping Today'" vs. "Success"?)

---

## 🚀 Handoff Instructions

1. **Read the PRD** — Especially `user-interface-design-goals.md` and `epic-details.md` (Epic 3)
2. **Create wireframes** for the 4 screens above
3. **Write UX spec** covering the sections above
4. **Create design checklist** for engineering
5. **Prepare handoff document** with all 3 above + any design system decisions
6. **Hand off to Architect** — They'll create the technical spec next

---

## 📞 Handoff Contact

**From:** John (PM)
**To:** UX Designer / UX Lead
**Status:** Ready for design phase
**Timeline:** Design should be complete by EOD, so engineers can start on 2025-11-05 morning

---

## ✅ Success Criteria

✅ Wireframes show all 4 core screens
✅ UX spec covers interaction, accessibility, error states
✅ Design checklist is actionable for engineers
✅ No ambiguity in flow (forward, back, exit paths clear)
✅ Constraints acknowledged (YOLO, desktop-first, no persistence)

---

**Next:** After UX is complete, handoff to Architect for technical design.


# Requirements

## Functional Requirements

**FR1:** System shall automatically identify low-performing headlines (efficiency metric < 60%) without requiring users to set custom thresholds.

**FR2:** System shall display low-performing headlines in a sortable, multi-select table showing: asset text, ad ID, ad group, impressions, impression opportunities, and efficiency metric (%). Each row represents a specific asset instance within a specific ad (within a specific ad group), enabling surgical optimization (removing underperforming instances while preserving high-performing ones).

**FR3:** Users shall be able to select one or more low-performing headlines and proceed to the replacement screen.

**FR4 (Path A - Accept Suggestion):** System shall generate a single contextually relevant replacement headline for each selected underperformer via OpenAI API.

**FR5 (Path B - Create Test):** System shall provide an option to mark a suggested replacement as an A/B test variant (simulated Google Ads integration, no actual API call).

**FR6 (Path C - Generate Variants):** System shall generate 5 distinct alternative headlines when user requests variants for a suggested replacement.

**FR7 (Path D - Brainstorm from Scratch):** System shall enable a multi-turn conversational flow where users describe desired headline characteristics and AI generates 3-5 relevant suggestions per turn, with streaming responses.

**FR8:** All replacement suggestions (Paths A/B/C/D) shall be selectable for either "Apply" or "Create Tests" actions, each triggering a confirmation modal.

**FR9:** System shall display a confirmation modal upon applying or testing a headline, showing a success message and allowing users to continue optimizing other headlines.

**FR10:** Users shall be able to navigate back to the low-performer selection screen and forward to replacements without losing their selections.

**FR11 (Stretch Goal):** System shall support viewing category-level aggregate performance (e.g., "Call to Action: 78% avg efficiency, 45 assets") in a separate dashboard view.

## Non-Functional Requirements

**NFR1:** All API responses shall complete within 5 seconds per request; streaming responses (Path D) shall begin streaming within 2 seconds.

**NFR2:** Mock data shall include ~1000 realistic headlines with balanced category distribution and realistic efficiency metrics (20% low performers, 50% medium, 20% high performers).

**NFR3:** Frontend shall render the low-performer table with < 500ms React render time and support multi-select operations with < 200ms response time.

**NFR4:** System shall have zero critical errors during the demo flow; all error states shall be gracefully handled with clear user messaging.

**NFR5:** The tool shall be a scoped module callable from an agentic framework via a button trigger ("Optimize my ads"); integration point managed by existing agentic system.

**NFR6:** No real Google Ads API integration required for MVP; all "apply" and "create tests" actions shall be simulated with mock confirmations.

**NFR7:** No database persistence required; all data (mock headlines, suggestions) shall be in-memory or served via static files.

**NFR8:** Code shall be written for rapid development (YOLO mode): no unit tests, integration tests, or comprehensive error testing required; manual testing only.

**NFR9:** Suggest using GPT-4o (OpenAI) for LLM calls to balance cost and speed; direct API calls (not SDK-wrapped) to minimize overhead.

---

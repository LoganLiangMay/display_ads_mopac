# Non-Functional Requirements

**NFR1**: Balance sheet shall load and display 2,000 assets within 2 seconds.

**NFR2**: Filter operations shall execute in <500ms for responsive UX.

**NFR3**: Smart suggestion engine shall return 10 replacement recommendations within 3 seconds.

**NFR4**: LLM variant generation shall complete within 10 seconds (with streaming feedback for user awareness).

**NFR5**: System shall maintain compatibility with existing React 19 + Express + OpenAI tech stack.

**NFR6**: UI shall remain responsive during LLM operations (use streaming/loading states).

**NFR7**: Balance sheet shall support pagination or virtualized rendering for 2,000+ assets.

**NFR8**: System shall handle edge cases gracefully:
- No top performers available → Show user-friendly message
- LLM API failures → Provide retry mechanism
- Empty data set → Guide user to check account/data source

**NFR9**: ~~Filter state shall be preservable/exportable (e.g., save filter presets).~~ **[REMOVED - Not required for MVP, see `docs/future-additions.md` #5]**

**NFR10**: Code removal epic (Epic 1) shall prioritize clean deletion to enable parallelization with other dev.

---

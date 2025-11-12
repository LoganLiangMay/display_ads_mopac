# Compatibility Requirements

**CR1**: Must maintain compatibility with existing React 19 + TypeScript + Vite frontend stack without framework changes.

**CR2**: Must maintain compatibility with existing Express + TypeScript backend without major architectural changes.

**CR3**: Schema changes required:
- **Remove**: Category-related fields (category_id, category_name, etc.), Opportunities, Efficiency %
- **Add**:
  - Click/conversion/revenue data fields (Clicks, Conversions, CTR, CVR, CPC, CPA, Cost/Conv, Rev/Conv, Rev, Cost, ROAS)
  - Identifier fields (Pin Position, Campaign, Ad Group, Ad ID)
- **Update**: Mock data generation to 2,000 assets (headlines only) with new schema

**CR4**: OpenAI integration must remain functional:
- Reuse existing client setup
- Adapt prompts for variant generation (FR6)
- Use LLM for relevance matching in replacement suggestions (FR9)
- Pure LLM suggestion without heavy data incorporation is acceptable for MVP

**CR5**: Existing SSE streaming infrastructure should be reused for LLM operations if applicable.

**CR6**: UI components from shadcn/ui should be leveraged for balance sheet table (DataTable/Table components) with dropdown for replacement suggestions.

**CR7**: A/B Test functionality will use Google Ads Experiment/Variant builder (mock implementation for MVP).

---
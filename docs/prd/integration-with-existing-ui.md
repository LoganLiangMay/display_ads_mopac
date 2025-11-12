# Integration with Existing UI

**Removed Components:**
- Categorization wizard flow
- Tabbed report component (Category A/B/C views)
- 4-path replacement panel (A/B/C/D buttons)
- Brainstorm chat interface (Path D)
- Any "Generated UI" components separate from balance sheet

**Cleaned Up/Reused Components:**
- **Balance Sheet Table** (already built, needs cleanup and separation from Generated UI)
  - Uses shadcn/ui DataTable component
  - Sortable columns (all FR2 columns, asc/desc)
  - Filterable (text + metric filters)
  - Multi-select rows
  - Pagination/virtualization for 2,000+ rows
  - **Asset Text column locked/frozen** (horizontal scroll for other columns)

**New Components:**
- **Replacement Action Panel** (new)
  - For selected underperformers:
    - Default suggestion shown
    - Dropdown with 10 alternatives (show metrics in dropdown)
    - User can switch suggestions
  - For selected high-performers:
    - "Generate Variants" button
    - Display LLM-generated variants for selection

- **Approval Modal** (modified)
  - Two actions: "Apply to ads" | "Create A/B ad variants"
  - Show summary of changes before confirmation

**UI Consistency:**
- Maintain existing Tailwind CSS + shadcn/ui design system
- Reuse color palette, spacing, typography
- Keep existing header/navigation structure

---

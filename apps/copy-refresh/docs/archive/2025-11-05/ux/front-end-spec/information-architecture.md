# Information Architecture

## Application Structure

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

## Navigation Structure

**Primary Navigation:** None (single-flow tool; invoked from parent agentic framework)

**Step Navigation:**
- **Forward:** "Next" button (Step 2 → Step 3)
- **Backward:** "Back" button (Step 3 → Step 2)
- **Exit:** "Done" button or modal close (returns to parent framework)

**No Breadcrumbs:** Linear flow doesn't require breadcrumb navigation

---

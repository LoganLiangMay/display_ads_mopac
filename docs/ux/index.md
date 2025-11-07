# UX Documentation

## Overview

This directory contains user experience and design documentation for the Ad Copy Optimization Tool.

## Documents

### [UX Transition Guide](./transition-guide.md)

Comprehensive brownfield migration documentation covering the transition from v4 (4-path replacement system) to v5 (unified balance sheet approach). Includes:

- **Before/After Comparisons** - Screen-by-screen visual changes
- **Component Migration Strategy** - What's being removed, reused, and built new
- **User Flows** - Three main workflows with Mermaid diagrams
- **Interaction Patterns** - Loading, error, empty, and success states
- **Design System Consistency** - Color, typography, spacing guidelines
- **Migration Checklist** - Epic-by-epic implementation roadmap

**Key Deliverables:**
- Visual before/after comparisons for all major screens
- Component inventory (11 reusable, 8 removed, 13 new)
- 3 user flow diagrams (Replace, Variants, Delete)
- Complete interaction pattern specifications
- Testing and accessibility checklist

---

### [Frontend Specification](./frontend-specification.md)

Comprehensive implementation specifications for all three main screens, based on Frame0 wireframes. Includes:

- **Screen 1: Asset Balance Sheet** - Filter, sort, and select assets to mark as under/over performers
- **Modal: Select Optimization Metric** - Choose which metric to optimize for (CTR, CVR, ROAS, etc.)
- **Screen 2A: Replace Panel** - Review and apply replacement suggestions for under-performing assets
- **Screen 2B: Test Variations Panel** - Review and test AI-generated variants of high-performing assets

**Key Sections:**
- Component specifications with TypeScript interfaces
- State management with AppContext
- API integration patterns
- Tailwind CSS v4 styling guidelines
- WCAG 2.1 AA accessibility requirements
- Performance optimization strategies
- Testing requirements
- Development workflow

**Reference Wireframes:**
- Screen 1: Asset Balance Sheet (Page ID: 5imbbd3nd66ibW4FbKB0B)
- Modal: Select Optimization Metric (Page ID: FzgPt1U9gVx8TdcH0nPSp)
- Screen 2A: Replace - With Selection (Page ID: 8hT7G2YCThY89QgFO_Y4x)
- Screen 2B: Test Variations - With Selection (Page ID: uF-lb7tUO96s76xPpX7iM)

---

## Related Documentation

- [Architecture Documentation](../architecture/index.md) - System architecture and technical design
- [PRD](../prd.md) - Product requirements and feature specifications
- [Next Steps](../architecture/next-steps.md) - Story manager and developer handoff

---

**Document Owner:** Sally (UX Expert)
**Last Updated:** 2025-01-06
**Status:** Active Development

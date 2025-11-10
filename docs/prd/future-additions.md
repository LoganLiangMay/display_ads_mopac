# Future Additions - Ad Copy Optimization Tool

**Document Purpose**: Track deferred features and enhancements for post-MVP development.

**Last Updated**: 2025-01-12

---

## 🚀 High Priority (Post-MVP)

### 1. Description Support

**Status**: Deferred from MVP
**Reason**: MVP focused on Headlines only for simplicity
**Scope**:

- Add support for RSA Descriptions in balance sheet
- Extend replacement logic to handle descriptions
- Extend variant generation for descriptions
- Update schema to handle both Headlines and Descriptions

**Complexity**: Medium
**Estimated Effort**: 2-3 days

---

### 2. Data-Informed Variant Generation (FR6 Enhancement)

**Status**: Deferred from MVP
**Reason**: MVP uses pure LLM inference for variants
**Scope**:

- Incorporate performance metrics into LLM variant generation prompts
- Use historical data to guide tone/emphasis decisions
- Reference high-performing patterns in variant suggestions

**Complexity**: Medium
**Estimated Effort**: 1-2 days

**Example**: "This headline has high CVR but low CTR. Generate variants that emphasize urgency to improve CTR."

---

### 3. Data-Informed Replacement Suggestions (FR9 Enhancement)

**Status**: Deferred from MVP
**Reason**: MVP uses pure LLM relevance matching
**Scope**:

- Use performance data to rank replacement suggestions
- Incorporate campaign/ad group context into ranking
- Weight suggestions by historical conversion/click patterns

**Complexity**: High
**Estimated Effort**: 3-4 days

**Example**: "Suggest replacements that historically perform well in similar ad groups with similar keywords."

---

## 🔧 Medium Priority

### 4. Advanced De-duplication Logic

**Status**: MVP only de-dupes within single ad
**Scope**:

- Add option to prevent same headline across all ads in account
- Provide warning when suggesting headlines that exist in multiple places
- Allow user to configure de-dupe scope (ad-level, ad group-level, campaign-level, account-level)

**Complexity**: Medium
**Estimated Effort**: 2 days

---

### 5. Filter Presets & Saved Views

**Status**: FR11 was removed from MVP
**Scope**:

- Allow users to save filter configurations
- Create filter presets (e.g., "Low ROAS Headlines", "High CTR Low CVR")
- Export/import filter configurations

**Complexity**: Low-Medium
**Estimated Effort**: 1-2 days

---

### 6. "View All Headlines for This Ad" Panel

**Status**: Mentioned as future UX enhancement
**Scope**:

- Add button/link in replacement panel to view full ad context
- Show all headlines + descriptions for target ad
- Allow user to review cohesion before approving replacements

**Complexity**: Low
**Estimated Effort**: 1 day

---

### 7. Bulk Operations Enhancements

**Status**: MVP supports basic batch operations
**Scope**:

- Support "Replace All Losers" with auto-suggestions
- Support "Generate Variants for All Winners"
- Progress tracking for bulk operations
- Ability to undo bulk changes

**Complexity**: Medium
**Estimated Effort**: 2-3 days

---

### 19. Web Scraping for Replacement Suggestions

**Status**: Not in MVP scope
**Reason**: Enhances replacement suggestion semantic filtering with external context
**Scope**:

- Scrape competitor landing pages to inform replacement suggestions
- Analyze competitor ad copy patterns from search results
- Extract semantic context from target landing pages
- Use scraped content to improve relevance matching in replacement suggestions
- Cache and respect robots.txt and rate limiting

**Complexity**: High
**Estimated Effort**: 4-5 days

**Example**: "Scrape the landing page for this ad group to understand product context, then suggest replacements that align with the page's messaging and value propositions."

---

### 20. Inventory-Aware Replacement Suggestions

**Status**: Not in MVP scope
**Reason**: Enhances replacement suggestion semantic filtering with account context
**Scope**:

- Analyze existing headline inventory across all ads in account
- Identify semantic gaps in current headline portfolio
- Suggest replacements that diversify semantic coverage
- Avoid suggesting semantically similar headlines to existing high-performers
- Provide inventory diversity metrics and recommendations

**Complexity**: Medium-High
**Estimated Effort**: 3-4 days

**Example**: "This account has 15 headlines about 'discount' but none about 'quality'. Suggest replacements that introduce semantic diversity while maintaining relevance."

---

## 📊 Analytics & Insights

### 8. Performance Trends Over Time

**Status**: Not in MVP scope
**Scope**:

- Show performance trends for assets (7-day, 30-day, 90-day)
- Identify assets with declining performance
- Predict which assets may become underperformers

**Complexity**: High
**Estimated Effort**: 4-5 days

---

### 9. Campaign-Level Insights

**Status**: Not in MVP scope
**Scope**:

- Aggregate performance by campaign
- Show campaign-level recommendations
- Identify campaigns with highest optimization opportunity

**Complexity**: Medium
**Estimated Effort**: 2-3 days

---

## 🔗 Integrations

### 10. Google Ads API Integration (Real Data)

**Status**: MVP uses mock data only
**Scope**:

- Authenticate with Google Ads API
- Fetch real RSA asset performance data
- Implement real Apply/A-B Test actions (not mocked)
- Handle Google Ads API rate limits and errors

**Complexity**: High
**Estimated Effort**: 5-7 days

---

### 11. Export to CSV/Excel

**Status**: Not in MVP scope
**Scope**:

- Export balance sheet data to CSV
- Export filtered views
- Export replacement suggestions for review

**Complexity**: Low
**Estimated Effort**: 1 day

---

## 🎨 UX Enhancements

### 12. Mobile Support

**Status**: MVP is desktop-first
**Scope**:

- Responsive design for tablets
- Mobile-optimized views
- Touch-friendly controls

**Complexity**: Medium
**Estimated Effort**: 3-4 days

---

### 13. Dark Mode

**Status**: Not in MVP scope
**Scope**:

- Add dark mode theme toggle
- Update all components to support dark mode
- Persist user preference

**Complexity**: Low
**Estimated Effort**: 1-2 days

---

### 14. Keyboard Shortcuts

**Status**: Not in MVP scope
**Scope**:

- Add keyboard shortcuts for common actions (filter, sort, select)
- Show shortcut hints in UI
- Configurable shortcuts

**Complexity**: Low
**Estimated Effort**: 1 day

---

### 15. Interactive Headline Suggestion Carousel

**Status**: Not in MVP scope
**Reason**: UX enhancement for better headline suggestion exploration
**Scope**:

- Add interactive UI for "New Headlines Suggestions" section (desktop-only)
- **UI Pattern (TBD):** Side arrows next to text OR dropdown selector
- Allow users to browse multiple suggestion options (not just one)
- Update metrics dynamically as user selects different suggestions
- Show preview of how suggested headline would perform
- Allow quick comparison between suggestion options

**Complexity**: Medium
**Estimated Effort**: 2-3 days

**User Story**: "As a user viewing top-performing headlines, I want to see multiple new headline suggestions and preview their potential metrics, so I can choose the best option without generating new suggestions multiple times."

**Technical Considerations**:
- May require caching multiple LLM-generated variants
- Metrics updates could use existing performance prediction logic
- Should maintain state while user browses options
- UI pattern decision (arrows vs dropdown) can be made during implementation

---

## 🧪 Testing & Quality

### 15. Automated Testing

**Status**: MVP is YOLO mode (manual testing only)
**Scope**:

- Unit tests for critical logic (de-dupe, filtering, sorting)
- Integration tests for API endpoints
- E2E tests for user flows
- CI/CD pipeline

**Complexity**: High
**Estimated Effort**: 5-7 days

---

### 16. Performance Optimization

**Status**: MVP targets 2,000 assets
**Scope**:

- Optimize for 10,000+ assets
- Implement advanced virtualization
- Backend pagination and lazy loading
- Query optimization

**Complexity**: Medium-High
**Estimated Effort**: 3-4 days

---

## 🔐 Security & Compliance

### 17. User Authentication & Authorization

**Status**: MVP has no auth
**Scope**:

- Add user login/authentication
- Role-based access control
- Audit logging

**Complexity**: High
**Estimated Effort**: 4-5 days

---

### 18. Data Privacy & Compliance

**Status**: MVP uses mock data
**Scope**:

- GDPR compliance for real user data
- Data encryption at rest and in transit
- Privacy policy and terms of service

**Complexity**: High
**Estimated Effort**: 5-7 days

---

## 📝 Notes

- **Prioritization**: Features should be prioritized based on user feedback from MVP demo
- **Dependencies**: Some features depend on Google Ads API integration (#10)
- **Effort Estimates**: Based on single full-time developer; adjust for team size
- **Complexity Definitions**:
  - **Low**: <1 day, straightforward implementation
  - **Medium**: 1-3 days, some complexity or dependencies
  - **High**: 3-7 days, significant complexity or architectural changes

---

## 🎯 Immediate Post-MVP Candidates

Based on user feedback, these are likely first priorities:

1. **Description Support** (#1) - Completes the asset type coverage
2. **Google Ads API Integration** (#10) - Moves from mock to real data
3. **"View All Headlines for This Ad" Panel** (#6) - Addresses cohesion concern
4. **Data-Informed Suggestions** (#2, #3) - Improves quality of recommendations

---

**Document Owner**: BMad Master
**Review Cadence**: After MVP demo, re-prioritize based on feedback

# Introduction

This document outlines the architectural approach for **Marin Software's Ad Copy Optimization Tool** refactor across 4 sequential phases. The refactor pivots from v5.0's feature-addition approach to an **improvement-focused refactor** that prioritizes code quality, real Google Ads integration, production readiness, and deployment architecture.

**Key Architectural Decisions:**
- **Phase 1**: Fix critical bugs, remove technical debt, establish clean foundation
- **Phase 2**: Integrate with Google Ads API via Dispatcher + Redis caching infrastructure
- **Phase 3**: Optimize AI (prompts, testing, OpenRouter migration)
- **Phase 4**: Deploy as AWS Lambda functions for ASH Express integration

**Architecture Evolution:**
```
Phase 1: Mock Data → Clean Codebase
Phase 2: Google Ads API via Dispatcher + Redis Caching
Phase 3: Optimized AI + Testing + OpenRouter
Phase 4: Lambda Deployment for ASH Integration
```

---

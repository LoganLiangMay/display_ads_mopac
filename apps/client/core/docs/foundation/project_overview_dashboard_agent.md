## Metadata
- **Document Type:** Project Overview
- **Loop Type:** Project Overview Loop
- **Mode:** Deliver
- **Output Path:** `/docs/foundation/project_overview.md`
- **Project Name:** Marketing Co-Pilot
- **Date:** November 9, 2025
- **Version:** 1.0
- **Team:** Gauntlet AI (13-person AI-first engineering team)
- **Location:** Austin, Texas

---

# Marketing Co-Pilot - Project Overview

## Project Purpose & Summary

### North Star Mission
Build the world's first **AI-native performance marketing platform** that empowers both novice and expert marketers to create, optimize, and scale Google Ads campaigns with unprecedented speed and intelligence.

### The Problem We're Solving
Performance marketers today face three critical challenges:

1. **Complexity Barrier**: Google Ads has become prohibitively complex for small businesses and beginners (Pam persona), requiring weeks of training and constant platform monitoring.

2. **Time Inefficiency**: Expert agency marketers (Mike persona) spend 60-70% of their time on repetitive tasks—campaign creation, copy testing, budget adjustments, fraud detection—when they should be strategizing.

3. **Intelligence Gap**: Existing tools provide dashboards and automation rules, but lack true AI that can *reason* about marketing decisions, understand business context, and act autonomously while maintaining transparency.

### Our Solution
**"Canva for Google Ads + AI Co-Pilot"**

A dual-mode platform that serves both personas:
- **Manual Mode**: Familiar Google Ads-style interface with enhanced visibility (ad fraud detection, copy performance, real-time recommendations)
- **Agent Mode**: Natural language AI that executes multi-step workflows, from "Create 5 A/B test campaigns for summer sale" to "Pause all underperforming ads and reallocate budget to winners"

The platform integrates directly with Google Ads API, processes campaigns through intelligent services (Copy Refresh, Display Generation, Ad Fraud Detection), and maintains full transparency through detailed logging and explainable AI actions.

---

## Core Goals

### Business Goals
1. **Customer Acquisition**: Close 15 paying customers ($1,000/month each) by end of Week 2
2. **Product-Market Fit**: Achieve 13-14 new customers from 5,000 qualified LinkedIn leads via targeted outreach
3. **Revenue Validation**: Generate $15,000 MRR to prove business model before scaling
4. **Market Positioning**: Establish as "the AI-first alternative to Marin Software" in performance marketing tools

### Product Goals
1. **MVP Launch**: Ship working product by Friday, Nov 15, 2025 (5-day sprint)
2. **Core Functionality**: All 6 user stories operational (login, view campaigns, create manual, create via agent, optimize copy, generate reports)
3. **AI Reliability**: Agent successfully completes 80%+ of requested actions without human intervention
4. **User Trust**: 100% transparency on AI actions through tool call visibility and detailed logging

### Technical Goals
1. **Performance**: Dashboard loads in <3 seconds, API responses in <500ms, campaign creation in <10 seconds
2. **Scalability**: Architecture supports 100 concurrent users and 10,000+ campaigns per customer
3. **Integration**: Seamless bi-directional sync with Google Ads API (5-10 minute polling + on-demand refresh)
4. **Reliability**: 99.5% uptime, zero data loss, graceful degradation when Google Ads API is slow

### User Experience Goals
1. **Beginner-Friendly**: Pam (novice marketer) can create first campaign in <5 minutes with agent guidance
2. **Expert-Efficient**: Mike (agency pro) reduces campaign management time by 50% using bulk operations and agent automation
3. **Trust & Control**: Users always see what the AI did, can undo agent actions, and maintain full manual control
4. **Real-Time Feedback**: Optimistic UI updates make platform feel instant despite 5-10 min backend sync

---

## Target Audience

### Primary Persona 1: "Pam" - The Small Business Owner
**Demographics:**
- Age: 28-45
- Role: Founder/Marketing Lead at D2C brand ($100K-$1M revenue)
- Technical Skill: Low to moderate (uses Shopify, knows basics of Facebook Ads)
- Budget: $500-$2,000/month ad spend

**Pain Points:**
- Overwhelmed by Google Ads complexity (campaigns, ad groups, keywords, bidding strategies)
- Doesn't have time to learn AdWords certification courses
- Scared of wasting budget on poorly optimized campaigns
- Needs results fast to justify marketing spend to stakeholders

**Jobs to Be Done:**
- "I need to launch seasonal campaigns quickly without hiring an agency"
- "I want to know if my ad copy is working compared to competitors"
- "I need someone to tell me if I'm getting scammed by bot traffic"
- "I wish I could just tell someone 'create a summer sale campaign' and it happens"

**Success Metrics:**
- Creates first campaign in <5 minutes using agent
- Reduces cost per acquisition by 20% using copy optimization
- Avoids $500+ in fraudulent clicks via ad fraud detection

---

### Primary Persona 2: "Mike" - The Agency Performance Marketer
**Demographics:**
- Age: 30-50
- Role: Paid Media Manager at digital marketing agency
- Technical Skill: Expert (Google Ads certified, manages $500K-$5M annual spend)
- Clients: 10-30 active accounts, each with 50-500 campaigns

**Pain Points:**
- Spends 60% of time on repetitive tasks (budget adjustments, pausing underperformers, copy testing)
- Client reporting takes 4-8 hours per week
- Google Ads interface is slow and clunky for bulk operations
- Needs AI assistance but doesn't trust black-box automation

**Jobs to Be Done:**
- "I need to adjust budgets across 200 campaigns based on ROAS in <10 minutes"
- "I want to test 50 headline variants without manual campaign duplication"
- "I need automated reports that don't require spreadsheet gymnastics"
- "I want AI to handle routine optimizations while I focus on strategy"

**Success Metrics:**
- Reduces campaign management time from 20 hours/week to 10 hours/week
- Scales client base from 15 to 25 accounts without hiring additional staff
- Improves client ROAS by 15% through AI-powered optimization

---

### Secondary Audience: "The Marin Software Refugee"
- Existing users of legacy platforms (Marin, Kenshoo, Acquisio) frustrated by:
  - Expensive pricing ($2,000-$10,000/month)
  - Outdated UIs from 2010s
  - Slow feature development (no AI capabilities)
  - Poor customer support post-acquisition
- Looking for modern, AI-first alternative at 1/5th the price

---

## Loose Feature Set

### Core Features (MVP - Week 1)
**Must Have:**
1. **Authentication**: Secure login via AWS Cognito, protected routes, auto token refresh
2. **Campaign Dashboard**: View all campaigns with key metrics (spend, ROAS, CTR, impressions, clicks)
3. **Manual Campaign Creation**: Form-based workflow to create campaigns with targeting, budget, schedule
4. **Agent-Powered Campaign Creation**: Natural language → AI executes tool calls → campaign created
5. **Copy Refresh Service**: Analyze ad copy performance, suggest optimized variants, A/B test
6. **Reports Generation**: Automated performance reports (top/bottom campaigns, trend analysis, recommendations)

**Core Infrastructure:**
- Google Ads API integration via Dispatcher service
- Redis caching layer (5-10 min TTL)
- DynamoDB for persistent storage
- API Gateway + Main API orchestration
- Cognito for auth, S3 for assets

---

### Expansion Features (Week 2-4)
**Should Have:**
1. **Ad Fraud Detection**: Real-time bot traffic analysis, adjusted metrics, automatic fraud filtering
2. **Display Ad Generation**: AI-powered image creation via Replicate/DALL-E, template library
3. **Bulk Operations**: Multi-select campaigns, batch edit budgets/status, bulk pause/resume
4. **Advanced Reporting**: Custom date ranges, exportable PDFs, scheduled email delivery
5. **Budget Recommendations**: AI suggests budget reallocation based on performance
6. **Keyword Research**: AI-generated keyword suggestions based on campaign goals
7. **Competitor Analysis**: Scrape competitor ads, suggest counter-strategies
8. **Multi-Channel**: Expand from Google Ads to Meta Ads, LinkedIn Ads

**Enhanced Agent Capabilities:**
- Multi-step workflows ("Create campaign, run for 3 days, then optimize based on data")
- Proactive recommendations ("Your campaign X is underperforming, should I adjust bids?")
- Learning from user feedback (thumbs up/down on agent actions)

---

### Stabilization Features (Month 2-3)
**Nice to Have:**
1. **Team Collaboration**: Multi-user accounts, role-based permissions, activity feeds
2. **White-Label**: Custom branding for agencies reselling the platform
3. **API Access**: Let power users build custom integrations
4. **Mobile App**: iOS/Android for on-the-go campaign monitoring
5. **Webhooks**: Real-time notifications for campaign events
6. **Advanced Analytics**: Cohort analysis, attribution modeling, customer lifetime value tracking
7. **Integrations**: Connect to Shopify, WooCommerce, Stripe for conversion tracking

---

## High-Level Phases

### Phase 1: MVP Foundation (Nov 11-15, 2025 - 5 Days)
**Objective:** Ship functional product with 6 core user stories

**Milestones:**
- **Day 1 (Mon)**: Auth working, common components built, stores set up, MSW mocks functional
- **Day 2 (Tue)**: Campaign dashboard + table, manual campaign creation, optimistic updates
- **Day 3 (Wed AM)**: Agent chat UI, tool call execution, agent-powered campaign creation
- **Day 3 (Wed 10:59 AM)**: **MVP DEMO TO ASH** - all 6 stories working with mocks
- **Day 3 (Wed PM)**: Copy Refresh tab, Reports tab, Logs tab
- **Day 4 (Thu)**: Polish, bug fixes, design refinements, MSW → real API preparation
- **Day 5 (Fri)**: Integration with real APIs, deployment to staging, customer onboarding prep

**Success Criteria:**
- ✅ Zero crashes during demo
- ✅ All 6 user stories end-to-end functional
- ✅ Professional UI (not wireframes)
- ✅ Optimistic updates + verification working
- ✅ Agent creates real campaigns via Google Ads API

**Deliverables:**
- Deployed web application at `app.marketingcopilot.ai` (or staging URL)
- User documentation (getting started guide)
- Demo video for outreach
- 15 customer accounts pre-created

---

### Phase 2: Customer Validation & Expansion (Week 2-4)
**Objective:** Onboard 15 customers, gather feedback, iterate on core workflows

**Week 1 (Nov 18-22):**
- Onboard 5 early customers (white-glove service)
- Daily customer interviews (15-30 min each)
- Fix critical bugs from user feedback
- Add Ad Fraud Detection tab
- Improve agent response quality

**Week 2 (Nov 25-29):**
- Onboard 10 more customers via LinkedIn outreach
- Implement bulk operations
- Add advanced reporting features
- Optimize performance (caching, lazy loading)
- Set up error tracking (Sentry)

**Week 3 (Dec 2-6):**
- Launch Display Ad Generation
- Integrate Meta Ads API (expansion to Facebook/Instagram)
- Build customer success dashboard (churn risk, usage metrics)
- Implement automated email onboarding sequence

**Success Criteria:**
- ✅ 15 paying customers at $1,000/month = $15K MRR
- ✅ 80%+ customer satisfaction score
- ✅ <5% churn in first month
- ✅ Agent successfully completes 80%+ of requests
- ✅ Average session time >10 minutes (indicates engagement)

---

### Phase 3: Stabilization & Scale (Month 2-3)
**Objective:** Productionize infrastructure, reduce technical debt, prepare for 100+ customers

**Month 2 (Dec 9 - Jan 5):**
- Refactor frontend for performance (code splitting, virtual scrolling)
- Migrate to production-grade infrastructure (load balancers, auto-scaling)
- Implement comprehensive test suite (unit, integration, E2E)
- Add team collaboration features
- Build white-label capabilities for agencies

**Month 3 (Jan 6 - Feb 2):**
- Launch self-service onboarding (no white-glove needed)
- Open API for custom integrations
- Implement advanced analytics (attribution, LTV)
- Scale to 100 customers
- Hire customer success team (2-3 people)

**Success Criteria:**
- ✅ 100 paying customers = $100K MRR
- ✅ 99.9% uptime SLA
- ✅ <1 second dashboard load time
- ✅ 95% test coverage on critical paths
- ✅ Product can scale to 1,000 customers without infrastructure changes

---

### Phase 4: Market Leadership (Month 4-6)
**Objective:** Become the default AI-first performance marketing platform

**Strategic Initiatives:**
- Expand to LinkedIn Ads, TikTok Ads, Pinterest Ads
- Launch agency partner program (white-label + rev share)
- Build marketplace for AI-powered marketing templates
- Publish thought leadership (blog, podcasts, case studies)
- Attend marketing conferences (Google Marketing Live, SMX, etc.)

**Growth Targets:**
- 500 customers by Month 6
- $500K MRR
- Raise Series A ($5-10M)
- Hire 20 more people (engineering, sales, customer success)

---

## Project Context & Constraints

### Team Structure
**13-person AI-first engineering team at Gauntlet AI:**

**Frontend (3):**
- Matt: Manual UI + Agent Chat + API integration
- Kieran: Authentication + Infrastructure
- Claudia: Design + Component Library

**Backend (5):**
- Andrew & Ramesh: Dispatcher (Google Ads API orchestration)
- Nat: Copy Refresh service
- Isaac: Display Ad Generation service
- John: Reports service

**Infrastructure & Security (2):**
- Jason: AWS infrastructure, deployments, DevOps
- Yanyan: Security, ad fraud detection

**Full-Stack (2):**
- Alex: Iceberg analytics database
- Zach: Technical advisor (ex-Cloudflare CTO)

**Leadership:**
- Ash: CEO, product direction, customer acquisition

---

### Technical Constraints
1. **Timeline**: 5-day MVP sprint (no extensions)
2. **Stack**: AWS-only (Cognito, API Gateway, Lambda, DynamoDB, S3, Redis)
3. **Frontend**: React + Vite, no TypeScript (Zach's preference), JavaScript only
4. **Backend**: Node.js runtime, TypeScript or JavaScript (services choose)
5. **No WebSockets/SSE**: Polling-only architecture (5-10 min refresh cycles)
6. **Google Ads API Rate Limits**: Must respect API quotas, implement exponential backoff
7. **Budget**: $5,000/month infrastructure budget (first 3 months)

---

### Business Constraints
1. **Pricing**: $1,000/month per customer (locked for MVP customers)
2. **Target Market**: North America only (US, Canada) for Phase 1
3. **Competition**: Marin Software (legacy, expensive), Optmyzr (decent but no AI), WordStream (beginner-focused)
4. **Differentiation**: AI-first architecture, transparent agent actions, 1/5th the price of incumbents
5. **Go-to-Market**: LinkedIn outreach to 5,000 leads, no paid ads (yet)

---

## Success Metrics & KPIs

### Product Metrics
| Metric | Week 1 Target | Month 1 Target | Month 3 Target |
|--------|---------------|----------------|----------------|
| Paying Customers | 5 | 15 | 50 |
| Monthly Recurring Revenue | $5K | $15K | $50K |
| Agent Success Rate | 70% | 80% | 90% |
| Dashboard Load Time | <3s | <2s | <1s |
| API Response Time | <500ms | <300ms | <200ms |
| Uptime | 99% | 99.5% | 99.9% |

### User Engagement Metrics
| Metric | Week 1 Target | Month 1 Target | Month 3 Target |
|--------|---------------|----------------|----------------|
| Daily Active Users | 3 | 10 | 30 |
| Avg Session Duration | 5 min | 10 min | 15 min |
| Campaigns Created/User | 2 | 5 | 20 |
| Agent Interactions/User | 5 | 15 | 50 |
| Reports Generated/User | 1 | 3 | 10 |

### Business Health Metrics
| Metric | Week 1 Target | Month 1 Target | Month 3 Target |
|--------|---------------|----------------|----------------|
| Customer Churn | 0% | <5% | <3% |
| NPS Score | N/A | 40+ | 50+ |
| Support Tickets/Customer | <5 | <3 | <2 |
| Time to Value (first campaign) | <10 min | <5 min | <3 min |

---

## Risk Assessment & Mitigation

### High-Priority Risks
| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Google Ads API downtime | Critical | Low | Cache strategy, graceful degradation, clear user messaging |
| Agent hallucinations create wrong campaigns | Critical | Medium | Confirmation step before agent writes to Google Ads, undo functionality |
| Team velocity slower than 5-day timeline | High | Medium | Daily standups, clear ownership, MSW mocks for parallel work |
| Customer acquisition fails (0 signups) | Critical | Low | 5,000 qualified leads already identified, direct outreach plan |
| AWS costs exceed budget | Medium | Low | Set up billing alerts, optimize caching, monitor usage daily |

### Medium-Priority Risks
| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Backend services not ready for Friday integration | Medium | Medium | MSW mocks let frontend work independently, swap endpoints last |
| Design bottlenecks slow frontend | Medium | Low | Use shadcn defaults, polish post-MVP |
| Merge conflicts in monorepo | Medium | Medium | Clear file ownership, common components first |
| Cognito auth issues | Medium | Low | Kieran starts Monday, Jason provides credentials immediately |

---

## Open Questions & Decisions

### Technical Decisions Pending
- [ ] **Final product name**: "Marketing Co-Pilot" vs. alternatives (Keystroke, etc.)
- [ ] **Domain acquisition**: What's the final URL?
- [ ] **Brand identity**: Tom's mood boards + colors finalized by Monday EOD?
- [ ] **Error tracking**: Sentry vs. CloudWatch Logs vs. custom solution?
- [ ] **Analytics**: Mixpanel vs. Amplitude vs. PostHog for user tracking?

### Product Decisions Pending
- [ ] **Pricing tiers**: Single $1K/month plan, or tiered (Basic $500, Pro $1K, Enterprise $2K)?
- [ ] **Free trial**: 7-day free trial, or 14-day, or no trial (demo only)?
- [ ] **Onboarding**: Automated vs. white-glove for first 25 customers?
- [ ] **Agent personality**: Friendly/casual vs. professional/formal tone?
- [ ] **Mobile responsive**: Must-have for MVP or defer to Week 2?

### Go-to-Market Decisions Pending
- [ ] **Customer assignment**: Each team member gets 1-2 customers to nurture?
- [ ] **Outreach cadence**: Email every 2 days, or 3 days, or weekly?
- [ ] **Demo format**: Live Zoom calls, or pre-recorded Loom videos, or both?
- [ ] **Case studies**: Which customers to feature first?

---

## Next Steps

### Immediate Actions (Before Monday 9 AM)
1. **Ash**: Finalize product name and domain
2. **Ash**: Get Tom's brand colors/logo by Monday 8 AM
3. **Jason**: Provide Cognito credentials to Kieran by Monday 8 AM
4. **Jason**: Set up staging environment, share URL with team
5. **All**: Review PRD and Dev Checklist, come to Monday standup with questions

### Monday Morning (Nov 11, 9 AM)
1. **Team standup**: Review Project Overview, PRD, and Checklist
2. **Assign ownership**: Confirm who owns which files/features
3. **Set up repo**: Initialize Vite project, install dependencies, create branches
4. **Start building**: Check boxes on Dev Checklist

### Daily Rhythm (Mon-Fri)
- **9:00 AM**: 15-minute standup (what's done, what's next, blockers)
- **12:00 PM**: Async check-in in Slack (progress update, questions)
- **5:00 PM**: EOD sync (show what you built, discuss tomorrow's plan)
- **10:59 AM Wed**: MVP DEMO to Ash (all hands on deck)

---

## Related Documents

| Document | Purpose | Location | Status |
|----------|---------|----------|--------|
| **Project Overview** | North Star, high-level vision | `/docs/foundation/project_overview.md` | ✅ Complete |
| **Product Requirements (PRD)** | Detailed specs, data models, API contracts | `/docs/foundation/prd.md` | ✅ Complete |
| **Dev Checklist** | Task breakdown, daily milestones | `/docs/foundation/dev_checklist.md` | ✅ Complete |
| **Architecture Doc** | System design, infrastructure, data flow | `/docs/foundation/architecture.md` | ⏳ Pending |
| **API Contracts** | Endpoint specs, request/response formats | `/docs/api/contracts.md` | ⏳ Pending |
| **Design System** | Colors, fonts, components, brand guidelines | `/docs/design/system.md` | ⏳ Pending |

---

## Appendix: Market Context

### Competitive Landscape
| Competitor | Strengths | Weaknesses | Our Advantage |
|------------|-----------|------------|---------------|
| **Marin Software** | Established, enterprise customers | Expensive ($2K-10K/mo), outdated UI, no AI | 1/5th price, AI-first, modern UX |
| **Optmyzr** | Good automation rules | Complex for beginners, limited AI | Natural language agent, easier onboarding |
| **WordStream** | Beginner-friendly | Shallow features, no advanced automation | Serves both beginners AND experts |
| **Google Ads Editor** | Free, official tool | Desktop-only, no collaboration, no AI | Cloud-based, real-time collaboration, AI |

### Market Opportunity
- **Total Addressable Market (TAM)**: $370B North American digital advertising market
- **Serviceable Addressable Market (SAM)**: $50B Google Ads spend managed by tools/agencies
- **Serviceable Obtainable Market (SOM)**: $500M (tools segment, SMBs + agencies with <$5M spend)
- **Target**: Capture 1% of SOM = $5M ARR by Year 2

---

**Document Status:** ✅ Ready for Distribution  
**Next Review:** Monday, Nov 11, 2025 (Team Standup)  
**Owner:** Matt (Frontend Lead)  
**Approver:** Ash (CEO)

---

*This project overview serves as the North Star for Marketing Co-Pilot development. All product and technical decisions should align with the vision, goals, and constraints outlined in this document.*
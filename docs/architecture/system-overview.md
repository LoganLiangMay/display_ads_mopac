# System Overview

## Primary Purpose
AI-powered ad copy optimization tool for Google Ads RSA (Responsive Search Ads) headlines with RAG-enhanced suggestions.

## Core Capabilities
1. **Balance Sheet**: View all Google Ads assets with performance metrics, sort/filter/paginate, date-range filtering
2. **Replace Losers**: Generate RAG-powered replacement suggestions for underperforming assets
3. **Generate Variants**: Create AI-powered variants (marginal tweaks, emotional, benefit-focused)
4. **Approval Actions**: Apply changes via Google Ads API (batch operations)
5. **Labels & Experiments**: Manage asset labels and create A/B test experiments
6. **Data Export**: Export asset data to CSV (raw data + Google Ads Editor format)

## Key Features (Current Implementation)
- ✅ RAG pipeline with Pinecone vector search for semantic similarity
- ✅ OpenAI embeddings + completions via OpenRouter unified gateway (Epic 3)
- ✅ AWS Secrets Manager for secure credential management (Epic 3)
- ✅ Background embedding worker with date-range caching (Epic 5.3)
- ✅ Google Ads-style date range picker with preset options (Epic 8)
- ✅ Per-account Pinecone namespaces for data isolation
- 🔄 Redis caching for 100k+ assets with 24-hour TTL (partial - Epic 5)
- 📋 Dispatcher integration for Google Ads API operations (Epic 2 - planned)
- 📋 CSV export with performance metrics (Epic 9 - in progress)

---

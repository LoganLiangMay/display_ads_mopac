# System Overview

## Primary Purpose
AI-powered ad copy optimization tool for Google Ads RSA (Responsive Search Ads) headlines with RAG-enhanced suggestions.

## Core Capabilities
1. **Balance Sheet**: View all Google Ads assets with performance metrics, sort/filter/paginate
2. **Replace Losers**: Generate RAG-powered replacement suggestions for underperforming assets
3. **Generate Variants**: Create AI-powered variants (marginal tweaks, emotional, benefit-focused)
4. **Approval Actions**: Apply changes via Google Ads API (batch operations)
5. **Labels & Experiments**: Manage asset labels and create A/B test experiments

## Key Features
- RAG pipeline with Pinecone vector search for semantic similarity
- OpenAI embeddings + completions via OpenRouter unified gateway
- Redis caching for 100k+ assets with 24-hour TTL
- Background sync worker for incremental embedding
- Per-account Pinecone namespaces for data isolation
- Dispatcher integration for Google Ads API operations

---

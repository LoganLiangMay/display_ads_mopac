# Executive Summary

This document defines the complete technical architecture for the Ad Copy Optimization Tool, a React + Express + OpenAI application that helps marketers identify low-performing ad headlines and generate AI-powered replacements through multiple optimization paths.

**Key Architectural Decisions:**
- **Monorepo structure** with separate frontend/backend directories
- **REST API** architecture (no GraphQL, no microservices)
- **React 18+ with TypeScript** for type safety and modern patterns
- **Express.js** backend with OpenAI SDK integration
- **Server-Sent Events (SSE)** for streaming chat responses
- **React Context API** for lightweight state management
- **shadcn/ui + Tailwind CSS** for rapid UI development
- **YOLO mode**: No tests, manual QA only, local deployment

---

/**
 * Prompt Templates for OpenAI API
 *
 * This module contains all prompt templates used for generating
 * AI-powered ad copy suggestions and analysis.
 */

/**
 * Generate a suggestion prompt for creating improved headlines
 *
 * @param original - The original headline to improve
 * @param category - The category of the headline (CTA, Offer, Urgency, Social Proof, Value)
 * @param context - Optional additional context about the ad or product
 * @returns Formatted prompt string for OpenAI API
 */
export const SUGGESTION_PROMPT = (original: string, category: string, context?: string): string => `
You are an expert Google Ads copywriter specializing in high-converting headlines.

Task: Generate ONE improved headline based on the original below.

Original Headline: "${original}"
Category: ${category}
${context ? `Context: ${context}` : ''}

Requirements:
- Max 30 characters (strict Google Ads limit)
- Semantically related to original (same intent/offer)
- More compelling and click-worthy
- Use proven ad copy techniques (urgency, value, curiosity)
- Distinct from original (don't just rephrase)

Output only the headline text. No quotation marks, no explanation.
`.trim();

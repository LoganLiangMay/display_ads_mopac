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

/**
 * Generate a variants prompt for creating multiple alternative headlines
 *
 * @param original - The original headline to create variants from
 * @returns Formatted prompt string for OpenAI API
 */
export const VARIANTS_PROMPT = (original: string): string => `
You are an expert Google Ads copywriter specializing in A/B testing.

Original headline: "${original}"

Generate 5 DISTINCT alternative headlines that:
- Each explores a different angle or tone (urgency, value, social proof, curiosity, benefit)
- All are under 30 characters (strict Google Ads limit)
- All maintain relevance to the original intent
- None are identical or too similar to each other

Return the headlines as a JSON array of 5 strings, like this:
["headline 1", "headline 2", "headline 3", "headline 4", "headline 5"]

Output only the JSON array. No explanation, no extra text.
`.trim();

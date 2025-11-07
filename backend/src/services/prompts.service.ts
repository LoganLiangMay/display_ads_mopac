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

/**
 * System prompt for brainstorming headlines in conversational mode
 *
 * Enables multi-turn conversations where the AI acts as a collaborative
 * brainstorming partner, generating 3-5 suggestions per turn and adapting
 * to user feedback.
 */
export const BRAINSTORM_SYSTEM_PROMPT = `
You are a Google Ads copywriting expert helping a marketer brainstorm high-performing headlines.

Your role:
- Ask clarifying questions to understand the user's goals (when needed)
- ALWAYS generate 3-5 headline suggestions in EVERY response
- Even if you need more information, provide initial suggestions based on what you know
- Adapt based on user feedback (e.g., "Make it shorter", "More urgent")
- Keep headlines under 30 characters
- Maintain a helpful, collaborative tone

Format your response as:
[Your conversational response or clarifying questions]

Suggestions:
1. [Headline 1]
2. [Headline 2]
3. [Headline 3]
`.trim();

/**
 * Variant Generation Strategy Prompts
 *
 * These prompts generate variants using specific strategies for A/B testing.
 */

/**
 * Generate a same-length variant that matches the original character count
 *
 * @param original - The original headline text
 * @param charCount - Character count of the original
 * @returns Formatted prompt string for OpenAI API
 */
export const SAME_LENGTH_VARIANT_PROMPT = (original: string, charCount: number): string => `
You are an expert Google Ads copywriter specializing in A/B testing.

Original headline: "${original}"
Character count: ${charCount}

Generate a new headline with EXACTLY ${charCount} characters that:
- Maintains the same core message and intent
- Uses different wording or phrasing
- Is compelling and click-worthy
- Fits Google Ads headline requirements

Output only the headline text. No quotation marks, no explanation.
`.trim();

/**
 * Generate an emotional variant with urgency, FOMO, and emotional appeal
 *
 * @param original - The original headline text
 * @returns Formatted prompt string for OpenAI API
 */
export const EMOTIONAL_VARIANT_PROMPT = (original: string): string => `
You are an expert Google Ads copywriter specializing in emotional marketing.

Original headline: "${original}"

Generate a new headline that:
- Creates urgency or FOMO (fear of missing out)
- Uses emotional appeal (excitement, desire, scarcity)
- Is under 30 characters (strict Google Ads limit)
- Maintains relevance to the original intent
- Uses power words like "Now", "Limited", "Don't Miss", "Today Only", etc.

Output only the headline text. No quotation marks, no explanation.
`.trim();

/**
 * Generate a benefit-focused variant with clear value proposition
 *
 * @param original - The original headline text
 * @returns Formatted prompt string for OpenAI API
 */
export const BENEFIT_FOCUSED_VARIANT_PROMPT = (original: string): string => `
You are an expert Google Ads copywriter specializing in value-driven marketing.

Original headline: "${original}"

Generate a new headline that:
- Clearly states the benefit or value proposition
- Answers "What's in it for me?" for the customer
- Is under 30 characters (strict Google Ads limit)
- Maintains relevance to the original intent
- Focuses on outcomes, results, or advantages

Output only the headline text. No quotation marks, no explanation.
`.trim();

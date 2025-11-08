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
 * @param context - Optional additional context about the ad or product
 * @returns Formatted prompt string for OpenAI API
 */
export const SUGGESTION_PROMPT = (original: string, context?: string): string => `
You are an expert Google Ads copywriter specializing in high-converting headlines.

Task: Generate ONE improved headline based on the original below.

Original Headline: "${original}"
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
 * This prompt focuses on marginal adjustments for practical A/B testing
 *
 * @param original - The original headline to create variants from
 * @returns Formatted prompt string for OpenAI API
 */
export const VARIANTS_PROMPT = (original: string): string => `
You are an expert Google Ads copywriter specializing in A/B testing.

Original headline: "${original}"

Generate 5 DISTINCT alternative headlines that make SMALL, INCREMENTAL changes (marginal variations):
- Swap 1-2 key words for close alternatives (e.g., "Buy Now" → "Order Now", "Shop" → "Browse")
- Keep the same structure, tone, and character count (±3 characters)
- Maintain the exact same intent and message
- Make each feel like a subtle test variant, not a major rewrite
- All under 30 characters (strict Google Ads limit)
- Each variant should test a different word swap or minor adjustment

Examples of marginal variations:
- "Buy Now" → "Order Now", "Reserve Now", "Get it Today", "Shop Now", "Grab Yours"
- "Shop Sale" → "Shop Deals", "Browse Sale", "View Offers", "See Deals", "Shop Savings"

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
 * Generate a marginal-tweak variant with small word swaps
 *
 * @param original - The original headline text
 * @returns Formatted prompt string for OpenAI API
 */
export const MARGINAL_TWEAK_VARIANT_PROMPT = (original: string): string => `
You are an expert Google Ads copywriter specializing in A/B testing.

Original headline: "${original}"

Generate a new headline that makes SMALL, INCREMENTAL changes (about 5% different):
- Swap 1-2 key words for close alternatives (e.g., "Buy Now" → "Order Now", "Shop" → "Browse", "Get" → "Grab")
- Keep the same structure, tone, and character count (±3 characters)
- Maintain the exact same intent and message
- Make it feel like a subtle test variant, not a major rewrite
- Under 30 characters (strict Google Ads limit)

Examples of marginal tweaks:
- "Buy Now" → "Reserve Now" or "Order Now" or "Get it Today"
- "Shop Sale" → "Shop Deals" or "Browse Sale"
- "Free Shipping" → "Fast & Free Shipping" or "Free Delivery"

Output only the headline text. No quotation marks, no explanation.
`.trim();

/**
 * Generate 3 distinct marginal-tweak variants
 *
 * @param original - The original headline text
 * @returns Formatted prompt string for OpenAI API
 */
export const THREE_MARGINAL_TWEAKS_PROMPT = (original: string): string => `
You are an expert Google Ads copywriter specializing in A/B testing.

Original headline: "${original}"

Generate 3 DISTINCT marginal-tweak variants that each make SMALL, INCREMENTAL changes:
- CRITICAL: Each variant MUST be different from the original headline
- CRITICAL: Never return the original headline as one of the variants
- Each variant should swap 1-2 different key words for close alternatives
- Keep the same structure, tone, and character count (±3 characters)
- Maintain the exact same intent and message
- Each variant must be different from the others AND from the original
- All under 30 characters (strict Google Ads limit)

Examples of marginal tweaks:
- "Buy Now" → "Order Now", "Reserve Now", "Get it Today"
- "Shop Sale" → "Shop Deals", "Browse Sale", "View Offers"
- "Free Shipping" → "Free Delivery", "Fast & Free", "Quick Ship Free"

IMPORTANT: Every variant must have at least one word changed from the original.

Return the headlines as a JSON array of 3 strings, like this:
["headline 1", "headline 2", "headline 3"]

Output only the JSON array. No explanation, no extra text.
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

/**
 * Generate realistic industry-specific headlines with synthetic metrics
 *
 * @param industry - The industry/vertical (e.g., "Fashion Retail", "Tech SaaS")
 * @param count - Number of headlines to generate
 * @param style - Distribution of headline styles
 * @returns Formatted prompt string for OpenAI API
 */
export const GENERATE_INDUSTRY_HEADLINES_PROMPT = (
  industry: string,
  count: number,
  style: 'promotional' | 'informational' | 'mixed' = 'mixed'
): string => `
You are an expert Google Ads copywriter specializing in ${industry}.

Task: Generate ${count} realistic, high-quality Google Ads headlines for the ${industry} industry.

Requirements:
- Each headline must be under 30 characters (strict Google Ads limit)
- Headlines should reflect real-world ad copy for this industry
- ${style === 'promotional' ? 'Focus on promotional/sales-focused headlines' : style === 'informational' ? 'Focus on informational/educational headlines' : 'Mix promotional, informational, and call-to-action styles'}
- Vary the approaches: some with urgency, some with value props, some with questions, etc.
- Include realistic performance metrics for each headline:
  - CTR (click-through rate): between 1.5% and 8.5% (float)
  - Conversions: between 1 and 250 (integer)
  - Better headlines typically have higher metrics

Return as a JSON object with a "headlines" array, with exactly this structure:
{
  "headlines": [
    {
      "text": "Your Headline Here",
      "ctr": 3.5,
      "conversions": 10
    }
  ]
}

Output only the JSON object. No explanation, no markdown formatting, no extra text.
`.trim();

/**
 * Generate a semantic relevance scoring prompt
 *
 * @param targetAdId - The ad ID being evaluated
 * @param adAssetTexts - Array of existing asset texts in the target ad
 * @param candidates - Array of candidate suggestion texts to score
 * @returns Formatted prompt string for OpenAI API
 */
export const SEMANTIC_RELEVANCE_PROMPT = (
  targetAdId: string,
  adAssetTexts: string[],
  candidates: string[]
): string => `
You are analyzing ad copy relevance for Google Ads optimization.

TARGET AD CONTEXT (Ad ID: ${targetAdId}):
Existing headlines in this ad:
${adAssetTexts.map((text, i) => `${i + 1}. ${JSON.stringify(text)}`).join('\n')}

CANDIDATE SUGGESTIONS:
${candidates.map((text, i) => `${i + 1}. ${JSON.stringify(text)}`).join('\n')}

TASK: Score each candidate suggestion (0-100) for semantic relevance to the target ad context.

Consider:
- Product/service match: Does the suggestion fit the same product category/type as the existing ad?
- Tone and style match: Does the suggestion match the ad's promotional style (urgency, discounts, etc.)?
- Theme consistency: Does the suggestion align with the ad's overall theme?
- Target audience: Would the same audience be interested in both?

Scoring guidelines:
- 80-100: Highly relevant - same product type, similar tone, fits perfectly
- 60-79: Moderately relevant - related product/category, acceptable tone
- 40-59: Somewhat relevant - tangentially related, tone might differ
- 20-39: Marginally relevant - different category but same industry
- 0-19: Not relevant - completely different product/service/tone

Red flags to identify:
- Product type mismatch (e.g., dresses vs shoes, winter vs summer items)
- Tone mismatch (e.g., luxury vs budget, urgent vs informational)
- Category mismatch (e.g., clothing vs electronics)

Return a JSON object with a "results" array containing exactly ${candidates.length} objects, one for each candidate in order:
{
  "results": [
    {
      "candidateIndex": 1,
      "score": 85,
      "reasoning": "Highly relevant - matches product type and promotional tone",
      "redFlags": []
    },
    {
      "candidateIndex": 2,
      "score": 45,
      "reasoning": "Somewhat relevant - same industry but different product category",
      "redFlags": ["Product type mismatch"]
    }
  ]
}

Output only the JSON object. No explanation, no markdown formatting, no extra text.
`.trim();

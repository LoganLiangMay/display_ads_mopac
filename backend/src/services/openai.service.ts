import OpenAI from 'openai';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from project root
dotenv.config({ path: path.join(__dirname, '../../..', '.env') });

/**
 * Model configurations for OpenAI API
 */
export const MODELS = {
  GPT_4O: 'gpt-4o-2024-11-20', // Latest GPT-4o
  GPT_4O_MINI: 'gpt-4o-mini',   // Fallback if budget-conscious
};

/**
 * Default configuration for OpenAI API calls
 */
export const CONFIG = {
  temperature: 0,
  max_tokens: 100,
  timeout: 10000, // 10s
};

/**
 * Validates OpenAI API key format
 * @param apiKey - The API key to validate
 * @returns true if valid, false otherwise
 */
export function validateApiKey(apiKey: string | undefined): boolean {
  if (!apiKey) {
    return false;
  }

  if (typeof apiKey !== 'string') {
    return false;
  }

  if (apiKey.trim().length === 0) {
    return false;
  }

  if (!apiKey.startsWith('sk-')) {
    return false;
  }

  // OpenAI keys are typically at least 20 characters
  if (apiKey.length < 20) {
    return false;
  }

  return true;
}

/**
 * Initialize and validate OpenAI client
 * @throws Error if API key is missing or invalid
 */
function initializeOpenAI(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!validateApiKey(apiKey)) {
    throw new Error(
      'Invalid or missing OpenAI API key. ' +
      'Please ensure OPENAI_API_KEY is set in your .env file and starts with "sk-"'
    );
  }

  return new OpenAI({
    apiKey: apiKey,
  });
}

// Export configured OpenAI client instance
export const openai = initializeOpenAI();

/**
 * Generate an improved headline suggestion using OpenAI
 *
 * @param original_headline - The original headline to improve
 * @param category - The category of the headline (CTA, Offer, Urgency, Social Proof, Value)
 * @param context - Optional additional context about the ad or product
 * @returns Promise with suggestion text and latency in milliseconds
 * @throws Error if API call fails or required parameters are missing
 */
export async function generateSuggestion(
  original_headline: string,
  category: string,
  context?: string
): Promise<{ suggestion: string; latency_ms: number }> {
  // Import the prompt template
  const { SUGGESTION_PROMPT } = await import('./prompts.service');

  // Validate required parameters
  if (!original_headline || original_headline.trim().length === 0) {
    throw new Error('original_headline is required and cannot be empty');
  }

  if (!category || category.trim().length === 0) {
    throw new Error('category is required and cannot be empty');
  }

  const startTime = Date.now();

  try {
    const response = await openai.chat.completions.create(
      {
        model: MODELS.GPT_4O,
        temperature: CONFIG.temperature,
        max_tokens: CONFIG.max_tokens,
        messages: [
          {
            role: 'user',
            content: SUGGESTION_PROMPT(original_headline, category, context),
          },
        ],
      },
      {
        timeout: CONFIG.timeout,
      }
    );

    const latency_ms = Date.now() - startTime;

    // Extract the suggestion text from the response
    const suggestion = response.choices[0]?.message?.content?.trim() || '';

    if (!suggestion) {
      throw new Error('OpenAI returned an empty response');
    }

    // Clean up the suggestion (remove any quotation marks that might have been added)
    const cleanedSuggestion = suggestion.replace(/^["']|["']$/g, '');

    return {
      suggestion: cleanedSuggestion,
      latency_ms,
    };
  } catch (error: any) {
    const latency_ms = Date.now() - startTime;

    // Handle specific OpenAI error types
    if (error?.status === 401) {
      throw new Error('OpenAI API authentication failed. Check your API key.');
    }

    if (error?.status === 429) {
      throw new Error('OpenAI API rate limit exceeded. Please try again later.');
    }

    if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')) {
      throw new Error(`OpenAI API request timeout after ${latency_ms}ms`);
    }

    // Re-throw with context
    throw new Error(`OpenAI API error: ${error?.message || 'Unknown error'}`);
  }
}

/**
 * Parse variants response from OpenAI
 * Handles both JSON array format and numbered list format
 *
 * @param response - The raw response text from OpenAI
 * @returns Array of parsed variant strings
 * @throws Error if parsing fails or response is invalid
 */
function parseVariants(response: string): string[] {
  // Try JSON array format first
  try {
    const trimmed = response.trim();
    const variants = JSON.parse(trimmed);

    if (Array.isArray(variants)) {
      return variants.map((v) => String(v).trim());
    }
  } catch (e) {
    // Fall through to numbered list parsing
  }

  // Try numbered list format (e.g., "1. Headline\n2. Headline\n...")
  const numberedRegex = /^\d+\.\s*(.+)$/gm;
  const matches = [...response.matchAll(numberedRegex)];

  if (matches.length > 0) {
    return matches.map((m) => m[1].trim());
  }

  // Try line-by-line parsing (no numbering)
  const lines = response
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('[') && !line.startsWith(']'));

  if (lines.length >= 5) {
    return lines.slice(0, 5);
  }

  throw new Error('Unable to parse variants from response');
}

/**
 * Validate variants array meets requirements
 *
 * @param variants - Array of variant strings to validate
 * @param original - Original headline for comparison
 * @returns Validated and deduplicated variants array
 * @throws Error if validation fails
 */
function validateVariants(variants: string[], original: string): string[] {
  if (!variants || variants.length === 0) {
    throw new Error('No variants returned from OpenAI');
  }

  // Clean up variants (remove quotes, extra whitespace)
  let cleaned = variants.map((v) => {
    return v
      .replace(/^["']|["']$/g, '') // Remove surrounding quotes
      .replace(/^\d+\.\s*/, '') // Remove any numbering
      .trim();
  });

  // Validate max length (30 chars)
  const tooLong = cleaned.filter((v) => v.length > 30);
  if (tooLong.length > 0) {
    throw new Error(
      `${tooLong.length} variant(s) exceed 30 character limit: ${tooLong.join(', ')}`
    );
  }

  // Remove duplicates (case-insensitive)
  const seen = new Set<string>();
  cleaned = cleaned.filter((v) => {
    const lower = v.toLowerCase();
    if (seen.has(lower)) {
      return false;
    }
    seen.add(lower);
    return true;
  });

  // Check if we have at least 5 unique variants
  if (cleaned.length < 5) {
    throw new Error(
      `Only ${cleaned.length} unique variants returned (need 5). Duplicates detected.`
    );
  }

  // Return exactly 5 variants
  return cleaned.slice(0, 5);
}

/**
 * Generate multiple alternative headlines using OpenAI
 *
 * @param original_headline - The original headline to create variants from
 * @param variants_count - Number of variants to generate (default: 5)
 * @returns Promise with variants array and latency in milliseconds
 * @throws Error if API call fails or required parameters are missing
 */
export async function generateVariants(
  original_headline: string,
  variants_count: number = 5
): Promise<{ variants: string[]; latency_ms: number }> {
  // Import the prompt template
  const { VARIANTS_PROMPT } = await import('./prompts.service');

  // Validate required parameters
  if (!original_headline || original_headline.trim().length === 0) {
    throw new Error('original_headline is required and cannot be empty');
  }

  if (variants_count !== 5) {
    throw new Error('variants_count must be 5 (only 5 variants supported currently)');
  }

  const startTime = Date.now();
  let lastError: any = null;

  // Try up to 2 times (initial attempt + 1 retry)
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const response = await openai.chat.completions.create(
        {
          model: MODELS.GPT_4O,
          temperature: 0, // Higher for more variety
          max_tokens: 150, // More tokens for 5 headlines
          messages: [
            {
              role: 'user',
              content: VARIANTS_PROMPT(original_headline),
            },
          ],
        },
        {
          timeout: CONFIG.timeout,
        }
      );

      const latency_ms = Date.now() - startTime;

      // Extract the response text
      const responseText = response.choices[0]?.message?.content?.trim() || '';

      if (!responseText) {
        throw new Error('OpenAI returned an empty response');
      }

      // Parse variants from response
      const parsedVariants = parseVariants(responseText);

      // Validate and clean variants
      const validatedVariants = validateVariants(parsedVariants, original_headline);

      return {
        variants: validatedVariants,
        latency_ms,
      };
    } catch (error: any) {
      lastError = error;

      // Don't retry on auth errors or rate limits
      if (error?.status === 401 || error?.status === 429) {
        break;
      }

      // Don't retry on timeout
      if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')) {
        break;
      }

      // If this was the last attempt, exit loop
      if (attempt === 2) {
        break;
      }

      // Otherwise, retry
      continue;
    }
  }

  // If we get here, all attempts failed
  const latency_ms = Date.now() - startTime;

  // Handle specific error types
  if (lastError?.status === 401) {
    throw new Error('OpenAI API authentication failed. Check your API key.');
  }

  if (lastError?.status === 429) {
    throw new Error('OpenAI API rate limit exceeded. Please try again later.');
  }

  if (
    lastError?.code === 'ECONNABORTED' ||
    lastError?.message?.includes('timeout')
  ) {
    throw new Error(`OpenAI API request timeout after ${latency_ms}ms`);
  }

  // Re-throw the last error with context
  throw new Error(
    `OpenAI API error after 2 attempts: ${lastError?.message || 'Unknown error'}`
  );
}

/**
 * Message interface for conversation history
 */
export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Generate brainstorming response using streaming
 *
 * @param conversation_history - Array of previous conversation messages
 * @param user_message - Current user message
 * @yields Streaming chunks of the response text
 * @throws Error if API call fails or required parameters are missing
 */
export async function* generateBrainstormStream(
  conversation_history: Message[],
  user_message: string
): AsyncGenerator<string, void, unknown> {
  // Import the system prompt
  const { BRAINSTORM_SYSTEM_PROMPT } = await import('./prompts.service');

  // Validate required parameters
  if (!user_message || user_message.trim().length === 0) {
    throw new Error('user_message is required and cannot be empty');
  }

  if (!Array.isArray(conversation_history)) {
    throw new Error('conversation_history must be an array');
  }

  // Build messages array
  const messages: Message[] = [
    { role: 'system', content: BRAINSTORM_SYSTEM_PROMPT },
    ...conversation_history,
    { role: 'user', content: user_message },
  ];

  try {
    const stream = await openai.chat.completions.create(
      {
        model: MODELS.GPT_4O,
        temperature: 0.7,
        max_tokens: 300,
        messages,
        stream: true,
      },
      {
        timeout: CONFIG.timeout,
      }
    );

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        yield content;
      }
    }
  } catch (error: any) {
    // Handle specific OpenAI error types
    if (error?.status === 401) {
      throw new Error('OpenAI API authentication failed. Check your API key.');
    }

    if (error?.status === 429) {
      throw new Error('OpenAI API rate limit exceeded. Please try again later.');
    }

    if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')) {
      throw new Error('OpenAI API request timeout');
    }

    // Re-throw with context
    throw new Error(`OpenAI API error: ${error?.message || 'Unknown error'}`);
  }
}

/**
 * Generate a single variant using a specific strategy
 *
 * @param assetText - The original headline text
 * @param variantType - The strategy to use for generation
 * @returns Promise with variant text
 * @throws Error if API call fails
 */
async function generateSingleVariant(
  assetText: string,
  variantType: 'marginal-tweak' | 'emotional' | 'benefit-focused'
): Promise<string> {
  const {
    MARGINAL_TWEAK_VARIANT_PROMPT,
    EMOTIONAL_VARIANT_PROMPT,
    BENEFIT_FOCUSED_VARIANT_PROMPT,
  } = await import('./prompts.service');

  let prompt: string;
  switch (variantType) {
    case 'marginal-tweak':
      prompt = MARGINAL_TWEAK_VARIANT_PROMPT(assetText);
      break;
    case 'emotional':
      prompt = EMOTIONAL_VARIANT_PROMPT(assetText);
      break;
    case 'benefit-focused':
      prompt = BENEFIT_FOCUSED_VARIANT_PROMPT(assetText);
      break;
  }

  const response = await openai.chat.completions.create(
    {
      model: MODELS.GPT_4O,
      temperature: 0,
      max_tokens: 50,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    },
    {
      timeout: CONFIG.timeout,
    }
  );

  const variantText = response.choices[0]?.message?.content?.trim() || '';

  if (!variantText) {
    throw new Error(`OpenAI returned empty response for ${variantType} variant`);
  }

  // Clean up the variant (remove any quotation marks)
  return variantText.replace(/^["']|["']$/g, '');
}

/**
 * Generate 3 marginal-tweak variants for a single asset
 *
 * @param assetText - The original headline text
 * @returns Promise with array of 3 marginal-tweak variant texts
 * @throws Error if API call fails
 */
export async function generateAssetVariants(assetText: string): Promise<string[]> {
  if (!assetText || assetText.trim().length === 0) {
    throw new Error('assetText is required and cannot be empty');
  }

  const { THREE_MARGINAL_TWEAKS_PROMPT } = await import('./prompts.service');
  const prompt = THREE_MARGINAL_TWEAKS_PROMPT(assetText);

  try {
    const response = await openai.chat.completions.create(
      {
        model: MODELS.GPT_4O,
        temperature: 0.7, // Higher temperature for variation
        max_tokens: 150,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      },
      {
        timeout: CONFIG.timeout,
      }
    );

    const content = response.choices[0]?.message?.content?.trim() || '';

    if (!content) {
      throw new Error('OpenAI returned empty response');
    }

    // Parse JSON array response
    let variants: string[];
    try {
      variants = JSON.parse(content);
    } catch (parseError) {
      throw new Error(`Failed to parse OpenAI response as JSON: ${content}`);
    }

    // Validate we got exactly 3 variants
    if (!Array.isArray(variants) || variants.length !== 3) {
      throw new Error(`Expected 3 variants, got ${variants?.length || 0}`);
    }

    // Clean up variants (remove any quotation marks, trim whitespace)
    const cleanedVariants = variants.map(v => 
      v.replace(/^["']|["']$/g, '').trim()
    );

    return cleanedVariants;
  } catch (error: any) {
    // Handle specific OpenAI error types
    if (error?.status === 401) {
      throw new Error('OpenAI API authentication failed. Check your API key.');
    }

    if (error?.status === 429) {
      throw new Error('OpenAI API rate limit exceeded. Please try again later.');
    }

    if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')) {
      throw new Error('OpenAI API request timeout');
    }

    // Re-throw with context
    throw new Error(`OpenAI API error: ${error?.message || 'Unknown error'}`);
  }
}

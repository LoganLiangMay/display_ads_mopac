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
  temperature: 0.7,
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

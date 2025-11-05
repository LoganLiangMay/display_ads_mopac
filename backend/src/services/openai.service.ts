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

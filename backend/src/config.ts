/**
 * Centralized Configuration
 *
 * All application configuration values with environment variable support.
 * This enables easy tuning via .env file without code changes.
 */

/**
 * Application configuration object
 * All values support environment variable overrides with sensible defaults
 */
export const config = {
  openai: {
    apiKey: process.env.OPENAI_API_KEY!,
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    temperature: parseFloat(process.env.OPENAI_TEMP || '0'),
    maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS || '150'),
  },
  suggestions: {
    minSampleSize: parseInt(process.env.MIN_SAMPLE_SIZE || '100'),
    candidateLimit: parseInt(process.env.CANDIDATE_LIMIT || '100'),
    filterFirstEnabled: process.env.FILTER_FIRST_ENABLED === 'true',
  },
  variants: {
    concurrencyLimit: parseInt(process.env.VARIANT_CONCURRENCY || '10'),
    count: 3, // Fixed for MVP
  },
};

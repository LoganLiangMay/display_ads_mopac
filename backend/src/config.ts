/**
 * Centralized Configuration
 *
 * All application configuration values with environment variable support.
 * This enables easy tuning via .env file without code changes.
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from backend/.env (Epic 3+: split env files for Lambda deployment)
dotenv.config({ path: path.join(__dirname, '..', '.env') });

/**
 * Application configuration object
 * All values support environment variable overrides with sensible defaults
 */
export const config = {
  openai: {
    apiKey: process.env.OPENAI_API_KEY!,
    model: process.env.OPENAI_MODEL || 'openai/gpt-4o-mini', // OpenRouter requires 'openai/' prefix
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
  dispatcher: {
    baseUrl: process.env.DISPATCHER_BASE_URL || '',
    customerId: process.env.GOOGLE_ADS_CUSTOMER_ID || '',
    useRealData: process.env.USE_REAL_GOOGLE_ADS_DATA === 'true',
  },
  redis: {
    url: process.env.REDIS_URL, // Optional - undefined triggers in-memory fallback
    ttl: parseInt(process.env.REDIS_TTL || '86400'), // 24 hours default (matches Google Ads daily refresh)
  },
  sync: {
    // Cron syntax: minute hour day-of-month month day-of-week
    // Example: '0 2 * * *' = Every day at 2:00 AM
    interval: process.env.SYNC_INTERVAL || '0 2 * * *',
    onStartup: process.env.SYNC_ON_STARTUP === 'true', // If true, runs initial sync 30s after startup
  },
};

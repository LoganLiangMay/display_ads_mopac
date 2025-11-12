import { SecretsManagerClient, GetSecretValueCommand } from '@aws-sdk/client-secrets-manager';
import * as dotenv from 'dotenv';

dotenv.config();

interface SecretCache {
  value: string;
  timestamp: number;
}

const CACHE_TTL = 3600000; // 1 hour in milliseconds
const secretCache = new Map<string, SecretCache>();

/**
 * Retrieves a secret from AWS Secrets Manager with caching.
 * Falls back to .env in local development mode.
 *
 * @param secretName - The full path to the secret (e.g., '/sam/dev/openrouter/api-key')
 * @returns The secret value as a string
 */
export async function getSecret(secretName: string): Promise<string> {
  // Local development fallback - use .env when NODE_ENV=development or AWS_REGION not set
  const isLocalDev = process.env.NODE_ENV === 'development' || !process.env.AWS_REGION;

  if (isLocalDev) {
    console.log(`[Secrets Service] Local dev mode - using .env fallback for ${secretName}`);
    return getLocalFallback(secretName);
  }

  // Check cache first
  const cached = secretCache.get(secretName);
  if (cached && (Date.now() - cached.timestamp) < CACHE_TTL) {
    console.log(`[Secrets Service] Using cached secret: ${secretName}`);
    return cached.value;
  }

  // Fetch from AWS Secrets Manager
  try {
    console.log(`[Secrets Service] Fetching secret from AWS: ${secretName}`);

    const client = new SecretsManagerClient({
      region: process.env.AWS_REGION || 'us-east-1'
    });

    const command = new GetSecretValueCommand({ SecretId: secretName });
    const response = await client.send(command);

    if (!response.SecretString) {
      throw new Error(`Secret ${secretName} has no value`);
    }

    // Parse JSON and extract the actual secret value
    const secretData = JSON.parse(response.SecretString);
    const secretValue = extractSecretValue(secretData, secretName);

    // Cache the secret
    secretCache.set(secretName, {
      value: secretValue,
      timestamp: Date.now()
    });

    return secretValue;
  } catch (error) {
    console.error(`[Secrets Service] Error fetching secret ${secretName}:`, error);
    throw new Error(`Failed to retrieve secret ${secretName}: ${(error as Error).message}`);
  }
}

/**
 * Extracts the secret value from the JSON response.
 * Handles different secret formats (api_key, env, etc.)
 */
function extractSecretValue(secretData: any, secretName: string): string {
  // For API keys, look for 'api_key' field
  if (secretData.api_key) {
    return secretData.api_key;
  }

  // For Pinecone environment, look for 'env' field
  if (secretData.env) {
    return secretData.env;
  }

  // If secret is a simple string value, return it directly
  if (typeof secretData === 'string') {
    return secretData;
  }

  throw new Error(`Unable to extract secret value from ${secretName}. Expected 'api_key' or 'env' field in JSON.`);
}

/**
 * Provides local development fallback using .env file.
 */
function getLocalFallback(secretName: string): string {
  // Map AWS secret paths to .env variable names
  const secretToEnvMap: Record<string, string> = {
    '/sam/dev/openrouter/api-key': 'OPENROUTER_API_KEY',
    '/sam/dev/pinecone/api-key': 'PINECONE_API_KEY',
    '/sam/dev/pinecone/environment': 'PINECONE_ENVIRONMENT'
  };

  const envVar = secretToEnvMap[secretName];
  if (!envVar) {
    throw new Error(`No .env fallback mapping for secret: ${secretName}`);
  }

  const value = process.env[envVar];
  if (!value) {
    throw new Error(`Missing .env variable: ${envVar} (fallback for ${secretName})`);
  }

  return value;
}

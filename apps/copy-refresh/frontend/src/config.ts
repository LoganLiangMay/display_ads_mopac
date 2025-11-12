/**
 * Application Configuration
 *
 * Centralized config that adapts based on environment.
 * Enables seamless switching between local dev and production.
 */

interface AppConfig {
  apiBaseUrl: string;
  environment: 'development' | 'production' | 'test';
  isDevelopment: boolean;
  isProduction: boolean;
}

/**
 * Get the API base URL based on environment
 * - Development: localhost Express server
 * - Production: AWS Lambda Function URLs or API Gateway
 */
function getApiBaseUrl(): string {
  // Check for explicit override first (useful for testing)
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

  // Default based on mode
  if (import.meta.env.MODE === 'production') {
    // TODO: Update with actual production URL once backend is deployed
    // Options:
    // 1. API Gateway URL (recommended for unified routing)
    // 2. Express server on ECS/Fargate
    // 3. Direct Lambda URLs (current deployment)
    return 'https://your-api-gateway-url.execute-api.us-east-1.amazonaws.com';
  }

  // Development default
  return 'http://localhost:3001';
}

/**
 * Application configuration
 * Access via: import { config } from '@/config'
 */
export const config: AppConfig = {
  apiBaseUrl: getApiBaseUrl(),
  environment: (import.meta.env.MODE || 'development') as AppConfig['environment'],
  isDevelopment: import.meta.env.MODE === 'development',
  isProduction: import.meta.env.MODE === 'production',
};

/**
 * Lambda Function URLs (if using direct access)
 * Only used in production when not using API Gateway
 */
export const lambdaUrls = {
  fetchAssets: 'https://d7asb7n2vbh4jwv7luy65irfna0cplcf.lambda-url.us-east-1.on.aws',
  topPerformers: 'https://yda3q2skiypgcftbwy27apqbfy0vglar.lambda-url.us-east-1.on.aws',
  variants: 'https://gygnwsb2w6x2pyrtv4g5cuhgqa0xhtlk.lambda-url.us-east-1.on.aws',
  applyChanges: 'https://7vu4t5iux3zvud4apzozwwzqpa0bmcla.lambda-url.us-east-1.on.aws',
  deleteAssets: 'https://6cox7kyitm2w375i4gna7alzdy0egzlx.lambda-url.us-east-1.on.aws',
};

/**
 * Helper to build full API URL
 * @param path - API path (e.g., '/api/assets')
 * @returns Full URL
 */
export function getApiUrl(path: string): string {
  // Ensure path starts with /
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${config.apiBaseUrl}${normalizedPath}`;
}

/**
 * Helper to log config on app startup (useful for debugging)
 */
export function logConfig(): void {
  console.log('[Config]', {
    environment: config.environment,
    apiBaseUrl: config.apiBaseUrl,
    isDevelopment: config.isDevelopment,
    isProduction: config.isProduction,
  });
}

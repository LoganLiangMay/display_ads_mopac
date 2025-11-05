import dotenv from 'dotenv';
import path from 'path';
import { validateApiKey } from './services/openai.service';

// Load environment variables from project root
dotenv.config({ path: path.join(__dirname, '../..', '.env') });

/**
 * Validates environment configuration before starting server
 * @throws Error if validation fails
 */
function validateEnvironment(): void {
  const apiKey = process.env.OPENAI_API_KEY;

  console.log('🔍 Validating environment configuration...');

  if (!validateApiKey(apiKey)) {
    console.error('❌ Environment validation failed:');
    console.error('   OpenAI API key is missing or invalid');
    console.error('   Expected format: sk-...');
    console.error('   Please check your .env file');
    process.exit(1);
  }

  console.log('✅ Environment validation passed');
  console.log(`   API key format: ${apiKey?.substring(0, 7)}...`);
}

/**
 * Start the server
 */
async function startServer(): Promise<void> {
  try {
    // Validate environment before starting
    validateEnvironment();

    // TODO: Initialize Express server in future story
    console.log('🚀 Server ready to start');
    console.log('   Note: Express server initialization pending (future story)');

  } catch (error) {
    console.error('❌ Server startup failed:', error);
    process.exit(1);
  }
}

// Start server if this file is run directly
if (require.main === module) {
  startServer();
}

export { startServer, validateEnvironment };

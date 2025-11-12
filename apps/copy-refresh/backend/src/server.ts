import express, { Express } from 'express';
import cors from 'cors';
import { validateApiKey } from './services/openai.service.js';
// import { loadHeadlines, getHeadlinesCount } from './services/headlines.service.js'; // DISABLED - only using assets.json
import { loadAssets, getAssetsCount } from './services/assets.service.js';
import apiRoutes from './routes/api.js';
import { errorHandler } from './middleware/errorHandler.js';
import { CacheService } from './services/cache.service.js';
import { scheduleEmbeddingSync } from './workers/embedding-sync.js';
import { config } from './config.js';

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

    // Initialize cache service (Redis or in-memory fallback) BEFORE loading data
    console.log('🔄 Initializing cache service...');
    try {
      await CacheService.initialize();
      const healthStatus = CacheService.getHealthStatus();
      console.log('✅ Cache service initialized');
      console.log(`   Mode: ${healthStatus.mode}, Status: ${healthStatus.status}`);
      if (healthStatus.error) {
        console.log(`   Note: ${healthStatus.error} (using in-memory fallback)`);
      }
    } catch (error) {
      console.error('❌ Failed to initialize cache service:', error instanceof Error ? error.message : error);
      process.exit(1);
    }

    // Load headlines data before starting server (DISABLED - only using assets.json)
    // try {
    //   const headlinesInfo = loadHeadlines();
    //   console.log('✅ Headlines data loaded successfully');
    //   console.log(`   Loaded ${headlinesInfo.count} headlines in ${headlinesInfo.loadTime}ms`);
    //   if (headlinesInfo.loadTime >= 100) {
    //     console.warn(`   ⚠️  Load time (${headlinesInfo.loadTime}ms) exceeds target of <100ms`);
    //   }
    // } catch (error) {
    //   console.error('❌ Failed to load headlines:', error instanceof Error ? error.message : error);
    //   process.exit(1);
    // }
    console.log('ℹ️  Headlines.json loading disabled - using assets.json only');

    // Load assets data before starting server
    try {
      await loadAssets();
      const assetsCount = await getAssetsCount();
      console.log('✅ Assets data loaded successfully');
      console.log(`   Loaded ${assetsCount} assets`);
    } catch (error) {
      console.error('❌ Failed to load assets:', error instanceof Error ? error.message : error);
      process.exit(1);
    }

    // Initialize Express app
    const app: Express = express();
    const PORT = process.env.PORT || 3001;

    // Middleware
    app.use(cors());
    app.use(express.json());

    // Register routes
    app.use('/api', apiRoutes);

    // Health check endpoint
    app.get('/health', (req, res) => {
      res.json({ status: 'ok', message: 'Server is running' });
    });

    // Error handler middleware (MUST be last)
    app.use(errorHandler);

    // Start server
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);

      // Story 5.3: Schedule embedding sync worker (non-blocking)
      try {
        scheduleEmbeddingSync();
        console.log(`📅 Embedding worker scheduled (cron: ${config.sync.interval})`);
      } catch (error) {
        console.error('⚠️  Failed to schedule embedding worker:', error);
        // Don't crash server if worker scheduling fails
      }
    });

    // Graceful shutdown handlers
    const gracefulShutdown = async (signal: string) => {
      console.log(`\n${signal} received. Shutting down gracefully...`);

      // Stop accepting new connections
      server.close(async () => {
        console.log('HTTP server closed');

        // Cleanup cache connections
        await CacheService.cleanup();

        console.log('✅ Graceful shutdown complete');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        console.error('⚠️  Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    console.error('❌ Server startup failed:', error);
    process.exit(1);
  }
}

// Start server (this is the entry point)
startServer();

export { startServer, validateEnvironment };

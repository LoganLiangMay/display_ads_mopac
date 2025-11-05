import dotenv from 'dotenv';
import { openai, MODELS, CONFIG } from '../src/services/openai.service';

// Load environment variables
dotenv.config();

/**
 * Test OpenAI API connection with a simple chat completion request
 */
async function testOpenAIConnection(): Promise<void> {
  console.log('🧪 Testing OpenAI API connection...\n');

  try {
    console.log('📤 Sending test request to OpenAI API...');
    console.log(`   Model: ${MODELS.GPT_4O}`);
    console.log(`   Temperature: ${CONFIG.temperature}`);
    console.log(`   Max tokens: ${CONFIG.max_tokens}\n`);

    const startTime = Date.now();

    const response = await openai.chat.completions.create({
      model: MODELS.GPT_4O,
      messages: [
        {
          role: 'user',
          content: 'Say "Hello, OpenAI API is working!" in exactly 5 words.',
        },
      ],
      temperature: CONFIG.temperature,
      max_tokens: CONFIG.max_tokens,
    });

    const endTime = Date.now();
    const duration = endTime - startTime;

    console.log('✅ SUCCESS: OpenAI API connection working!\n');
    console.log('📊 Response details:');
    console.log(`   Response time: ${duration}ms`);
    console.log(`   Model used: ${response.model}`);
    console.log(`   Tokens used: ${response.usage?.total_tokens || 'N/A'}`);
    console.log(`   Finish reason: ${response.choices[0]?.finish_reason || 'N/A'}\n`);
    console.log('💬 API Response:');
    console.log(`   "${response.choices[0]?.message?.content?.trim() || 'No response'}"\n`);

  } catch (error: any) {
    console.error('❌ FAILED: OpenAI API connection test failed\n');

    if (error.status === 401) {
      console.error('🔑 Error: Invalid API key');
      console.error('   The API key is not authorized.');
      console.error('   Please check your OPENAI_API_KEY in .env file.\n');
    } else if (error.status === 429) {
      console.error('⏱️  Error: Rate limit exceeded');
      console.error('   You have exceeded your API rate limit.');
      console.error('   Please wait and try again later.\n');
    } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
      console.error('🌐 Error: Network failure');
      console.error('   Cannot connect to OpenAI API.');
      console.error('   Please check your internet connection.\n');
    } else {
      console.error('⚠️  Error details:');
      console.error(`   Status: ${error.status || 'N/A'}`);
      console.error(`   Code: ${error.code || 'N/A'}`);
      console.error(`   Message: ${error.message || 'Unknown error'}\n`);
    }

    process.exit(1);
  }
}

// Run test if this file is executed directly
if (require.main === module) {
  testOpenAIConnection()
    .then(() => {
      console.log('✨ Test completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Unexpected error:', error);
      process.exit(1);
    });
}

export { testOpenAIConnection };

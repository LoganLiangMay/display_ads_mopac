const { config } = require('dotenv');
const { resolve } = require('path');

const result = config({ path: resolve(__dirname, '../.env') });

console.log('Dotenv result:', result);
console.log('OPENAI_API_KEY:', process.env.OPENAI_API_KEY);
console.log('OPENAI_API_KEY type:', typeof process.env.OPENAI_API_KEY);
console.log('OPENAI_API_KEY length:', process.env.OPENAI_API_KEY?.length);
console.log('OPENAI_API_KEY starts with sk-:', process.env.OPENAI_API_KEY?.startsWith('sk-'));
console.log('First 20 chars:', JSON.stringify(process.env.OPENAI_API_KEY?.substring(0, 20)));

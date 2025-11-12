#!/usr/bin/env tsx
/**
 * Generate Industry-Specific Headlines
 *
 * This script uses OpenAI to generate realistic headlines for a specific industry,
 * complete with synthetic performance metrics (CTR, conversions).
 *
 * Usage:
 *   npm run generate-industry-headlines -- --industry "Fashion Retail" --count 5
 *   npm run generate-industry-headlines -- --industry "Tech SaaS" --count 10 --output mocks/tech-headlines.json
 *   npm run generate-industry-headlines -- --industry "Fitness" --count 20 --style promotional
 */

import { program } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import { GENERATE_INDUSTRY_HEADLINES_PROMPT } from '../src/services/prompts.service.js';

// Load environment variables
dotenv.config();

interface GeneratedHeadline {
  text: string;
  ctr: number;
  conversions: number;
}

interface TestInput {
  assets: Array<{
    id: string;
    text: string;
    metrics: {
      ctr: number;
      conversions: number;
    };
  }>;
}

/**
 * Generate headlines using OpenAI
 */
async function generateHeadlines(
  industry: string,
  count: number,
  style: 'promotional' | 'informational' | 'mixed' = 'mixed'
): Promise<GeneratedHeadline[]> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const prompt = GENERATE_INDUSTRY_HEADLINES_PROMPT(industry, count, style);

  console.error(`\n🤖 Generating ${count} headlines for "${industry}"...`);
  console.error(`   Style: ${style}`);
  console.error(`   Using: gpt-4o (temperature: 0.8)\n`);

  const startTime = Date.now();

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are an expert Google Ads copywriter. Always respond with valid JSON only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8, // Higher temperature for more creative variety
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    });

    const elapsed = Date.now() - startTime;

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    // Parse the response
    let headlines: GeneratedHeadline[];
    try {
      const parsed = JSON.parse(content);
      
      // Handle if OpenAI wraps it in an object
      headlines = Array.isArray(parsed) 
        ? parsed 
        : parsed.headlines || parsed.data || parsed.results || [];
    } catch (parseError) {
      throw new Error(`Failed to parse OpenAI response as JSON: ${content}`);
    }

    // Validate structure
    for (const headline of headlines) {
      if (!headline.text || typeof headline.ctr !== 'number' || typeof headline.conversions !== 'number') {
        throw new Error(`Invalid headline structure: ${JSON.stringify(headline)}`);
      }
      if (headline.text.length > 30) {
        console.error(`⚠️  Warning: Headline exceeds 30 chars: "${headline.text}" (${headline.text.length} chars)`);
      }
    }

    console.error(`✅ Generated ${headlines.length} headlines in ${elapsed}ms\n`);

    return headlines;
  } catch (error: any) {
    console.error(`❌ Error generating headlines: ${error.message}`);
    throw error;
  }
}

/**
 * Format headlines as test input JSON
 */
function formatAsTestInput(headlines: GeneratedHeadline[]): TestInput {
  return {
    assets: headlines.map((headline, index) => ({
      id: `gen_${Date.now()}_${index + 1}`,
      text: headline.text,
      metrics: {
        ctr: headline.ctr,
        conversions: headline.conversions,
      },
    })),
  };
}

/**
 * Display headlines summary
 */
function displaySummary(testInput: TestInput, industry: string): void {
  console.error(`\n📋 Generated Headlines for "${industry}":`);
  console.error(`   Total: ${testInput.assets.length}\n`);

  testInput.assets.forEach((asset, index) => {
    const charCount = asset.text.length;
    const charStatus = charCount <= 30 ? '✓' : '⚠️';
    console.error(
      `   ${index + 1}. "${asset.text}" (${charCount} chars ${charStatus})`
    );
    console.error(
      `      CTR: ${asset.metrics.ctr.toFixed(2)}% | Conversions: ${asset.metrics.conversions}`
    );
  });

  console.error('');
}

/**
 * Main execution
 */
async function main() {
  program
    .requiredOption('--industry <industry>', 'Industry/vertical (e.g., "Fashion Retail", "Tech SaaS")')
    .option('-c, --count <number>', 'Number of headlines to generate', '5')
    .option('-o, --output <file>', 'Output file path (optional, prints to stdout if not specified)')
    .option(
      '-s, --style <style>',
      'Headline style: promotional, informational, or mixed',
      'mixed'
    )
    .parse(process.argv);

  const options = program.opts();
  const industry = options.industry;
  const count = parseInt(options.count, 10);
  const outputFile = options.output;
  const style = options.style as 'promotional' | 'informational' | 'mixed';

  // Validate inputs
  if (count < 1 || count > 50) {
    console.error('❌ Error: Count must be between 1 and 50');
    process.exit(1);
  }

  if (!['promotional', 'informational', 'mixed'].includes(style)) {
    console.error('❌ Error: Style must be promotional, informational, or mixed');
    process.exit(1);
  }

  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ Error: OPENAI_API_KEY environment variable not set');
    process.exit(1);
  }

  try {
    // Generate headlines
    const headlines = await generateHeadlines(industry, count, style);

    // Format as test input
    const testInput = formatAsTestInput(headlines);

    // Display summary to stderr
    displaySummary(testInput, industry);

    // Output JSON
    const json = JSON.stringify(testInput, null, 2);

    if (outputFile) {
      // Save to file
      const outputPath = path.resolve(process.cwd(), outputFile);
      fs.writeFileSync(outputPath, json);
      console.error(`✅ Saved to: ${outputFile}\n`);
    } else {
      // Print to stdout
      console.log(json);
    }
  } catch (error: any) {
    console.error(`\n❌ Failed: ${error.message}\n`);
    process.exit(1);
  }
}

main();


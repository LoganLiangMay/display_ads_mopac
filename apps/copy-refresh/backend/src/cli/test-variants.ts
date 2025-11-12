#!/usr/bin/env node
/**
 * CLI Testing Interface for Variant Generation
 *
 * Usage:
 *   npm run test-variants                           # Uses default mock file
 *   npm run test-variants --input ./mocks/file.json # Uses specified file
 *   cat mock.json | npm run test-variants          # Reads from stdin
 */

import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { generateVariants } from '../services/variants.service.js';
import { loadHeadlines, getHeadlines } from '../services/headlines.service.js';
import { formatMultipleVariants } from '../utils/formatVariants.js';
import type { Headline, Variant } from '../types';

/**
 * Input schema matching AC3
 */
interface CLIInput {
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
 * Standardized variant output format
 */
interface VariantOutput {
  original: string;
  variant_1?: string;
  variant_2?: string;
  variant_3?: string;
}

/**
 * Output schema matching AC4
 */
interface CLIOutput {
  success: boolean;
  results?: VariantOutput[];
  metadata?: {
    executionTime: number;
    timestamp: string;
  };
  error?: string;
}

/**
 * Main CLI execution function
 */
async function main() {
  const startTime = Date.now();

  const program = new Command();
  program
    .name('test-variants')
    .description('CLI tool to test variant generation with mocked input')
    .option('-i, --input <path>', 'Path to JSON input file')
    .parse(process.argv);

  const options = program.opts();

  try {
    log('='.repeat(80));
    log('VARIANT GENERATION CLI TEST');
    log('='.repeat(80));
    log('');

    // Load headlines data (required for variant service)
    log('📊 Loading headlines database...');
    const headlinesInfo = loadHeadlines();
    log(`✅ Loaded ${headlinesInfo.count} headlines in ${headlinesInfo.loadTime}ms`);
    log(`   Source: ${headlinesInfo.dataPath}`);
    if (headlinesInfo.loadTime >= 100) {
      log(`   ⚠️  Load time exceeds target of <100ms`);
    }
    log('');

    // Read input (stdin, file, or default)
    let inputData: CLIInput;
    let inputSource: string;

    // Check if stdin has data (piped input)
    const stdinHasData = process.stdin.isTTY === false;

    if (stdinHasData && !options.input) {
      // Reading from stdin pipe
      log('📥 Reading input from stdin...');
      inputSource = 'stdin';
      inputData = await readStdin();
    } else if (options.input) {
      // Reading from specified file
      const absolutePath = path.isAbsolute(options.input) 
        ? options.input 
        : path.join(process.cwd(), options.input);
      log(`📥 Reading input from file: ${absolutePath}`);
      inputSource = absolutePath;
      inputData = readFile(options.input);
    } else {
      // Default file
      const defaultPath = path.join(process.cwd(), 'mocks', 'variant-generation-input.json');
      log(`📥 Using default input file: ${defaultPath}`);
      inputSource = defaultPath;
      inputData = readFile(defaultPath);
    }
    log('');

    // Validate input schema
    log('🔍 Validating input schema...');
    validateInput(inputData);
    log('✅ Input schema valid');
    log('');

    // Show input details
    log('📋 INPUT DETAILS:');
    log(`   Source: ${inputSource}`);
    log(`   Assets to process: ${inputData.assets.length}`);
    log('');

    // Show each asset
    inputData.assets.forEach((asset, idx) => {
      log(`   Asset ${idx + 1}/${inputData.assets.length}:`);
      log(`     ID: ${asset.id}`);
      log(`     Text: "${asset.text}"`);
      log(`     Length: ${asset.text.length} characters`);
      log(`     Metrics:`);
      log(`       CTR: ${asset.metrics.ctr}`);
      log(`       Conversions: ${asset.metrics.conversions}`);
      if (idx < inputData.assets.length - 1) log('');
    });
    log('');

    // Extract asset IDs
    const assetIds = inputData.assets.map(a => Number(a.id));
    log('🔄 Extracting asset IDs...');
    log(`   IDs: ${assetIds.join(', ')}`);
    log('');

    // Check if these are custom assets (not in database)
    const headlines = getHeadlines();
    const headlineMap = new Map<string, Headline>();
    headlines.forEach((h: Headline) => headlineMap.set(String(h.id), h));
    
    const hasCustomAssets = inputData.assets.some(a => !headlineMap.has(a.id));

    // Generate variants
    log('🤖 Generating variants via OpenAI...');
    const variantsStart = Date.now();
    const variantsMap = new Map<number, Variant[]>();
    
    if (hasCustomAssets) {
      // Direct generation for custom assets
      log('   (Using custom input data, bypassing database lookup)');
      const { generateVariantsForAsset } = await import('../services/variants.service.js');
      
      for (const asset of inputData.assets) {
        const assetData: any = {
          id: Number(asset.id),
          assetText: asset.text,
          assetTextId: Number(asset.id),
          assetType: 'Headline' as const,
          impressions: 1000,
          clicks: Math.round(asset.metrics.ctr * 10),
          ctr: asset.metrics.ctr,
          conversions: asset.metrics.conversions,
          cvr: (asset.metrics as any).cvr || 0,
          cpc: (asset.metrics as any).cpc || 0,
          cpa: (asset.metrics as any).cpa || 0,
          costPerConversion: (asset.metrics as any).cpa || 0,
          revenuePerConversion: 0,
          revenue: (asset.metrics as any).revenue || 0,
          cost: 0,
          roas: (asset.metrics as any).roas || 0,
          pinPosition: 'Any' as const,
          campaign: 'Test Campaign',
          adGroup: 'Test Ad Group',
          adId: 1
        };
        const variants = await generateVariantsForAsset(assetData);
        variantsMap.set(Number(asset.id), variants);
      }
    } else {
      // Standard database lookup
      variantsMap.clear();
      const serviceVariants = await generateVariants(assetIds);
      serviceVariants.forEach((variants: Variant[], id: number) => variantsMap.set(id, variants));
    }
    
    const variantsTime = Date.now() - variantsStart;
    log(`✅ Variants generated in ${variantsTime}ms`);
    log('');

    // Build originals map for formatting
    const originalsMap = new Map<number, string>();
    inputData.assets.forEach(asset => {
      originalsMap.set(Number(asset.id), asset.text);
    });

    // Format using standardized format
    const results = formatMultipleVariants(variantsMap, originalsMap);

    // Show results in detailed format for logging
    log('📝 RESULTS:');
    results.forEach((result: VariantOutput, idx: number) => {
      const assetId = assetIds[idx];
      const variants = variantsMap.get(assetId) || [];
      
      log(`   Asset: ${assetId}`);
      log(`     Original: "${result.original}" (${result.original.length} chars)`);
      log(`     Generated ${variants.length} variants:`);
      
      variants.forEach((v, vIdx) => {
        const variantKey = `variant_${vIdx + 1}` as keyof VariantOutput;
        const variantText = result[variantKey];
        log(`       ${vIdx + 1}. [${v.variantType}] "${variantText}" (${variantText?.length || 0} chars)`);
      });
      
      if (idx < results.length - 1) log('');
    });
    log('');

    const totalTime = Date.now() - startTime;
    log('⏱️  PERFORMANCE:');
    log(`   Headlines load: ${headlinesInfo.loadTime}ms`);
    log(`   Variant generation: ${variantsTime}ms`);
    log(`   Total execution: ${totalTime}ms`);
    log('');

    log('='.repeat(80));
    log('✅ SUCCESS - JSON output below:');
    log('='.repeat(80));
    log('');

    const output: CLIOutput = {
      success: true,
      results,
      metadata: {
        executionTime: totalTime,
        timestamp: new Date().toISOString()
      }
    };

    // Output to stdout only
    console.log(JSON.stringify(output, null, 2));
    process.exit(0);

  } catch (error) {
    log('');
    log('='.repeat(80));
    log('❌ ERROR OCCURRED:');
    log('='.repeat(80));
    log(`   ${error instanceof Error ? error.message : 'Unknown error'}`);
    if (error instanceof Error && error.stack) {
      log('');
      log('Stack trace:');
      log(error.stack);
    }
    log('');

    // Error output format (AC5)
    const output: CLIOutput = {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };

    console.log(JSON.stringify(output, null, 2));
    process.exit(1);
  }
}

/**
 * Log to stderr so it doesn't interfere with JSON output on stdout
 */
function log(message: string) {
  console.error(message);
}

/**
 * Read and parse input from stdin
 */
async function readStdin(): Promise<CLIInput> {
  return new Promise((resolve, reject) => {
    let data = '';

    process.stdin.setEncoding('utf8');
    process.stdin.on('data', chunk => {
      data += chunk;
    });

    process.stdin.on('end', () => {
      try {
        const parsed = JSON.parse(data);
        resolve(parsed);
      } catch (error) {
        reject(new Error('Invalid JSON from stdin'));
      }
    });

    process.stdin.on('error', error => {
      reject(error);
    });
  });
}

/**
 * Read and parse input from file
 */
function readFile(filePath: string): CLIInput {
  try {
    const absolutePath = path.isAbsolute(filePath) ? filePath : path.join(process.cwd(), filePath);
    const fileContent = fs.readFileSync(absolutePath, 'utf8');
    return JSON.parse(fileContent);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      throw new Error(`Input file not found: ${filePath}`);
    }
    throw new Error(`Failed to read input file: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Validate input matches expected schema (AC3)
 */
function validateInput(input: any): asserts input is CLIInput {
  if (!input || typeof input !== 'object') {
    throw new Error('Input must be a JSON object');
  }

  if (!Array.isArray(input.assets)) {
    throw new Error('Input must contain "assets" array');
  }

  if (input.assets.length === 0) {
    throw new Error('Assets array cannot be empty');
  }

  for (let i = 0; i < input.assets.length; i++) {
    const asset = input.assets[i];

    if (!asset.id || typeof asset.id !== 'string') {
      throw new Error(`Asset at index ${i} missing valid "id" field`);
    }

    if (!asset.text || typeof asset.text !== 'string') {
      throw new Error(`Asset at index ${i} missing valid "text" field`);
    }

    if (!asset.metrics || typeof asset.metrics !== 'object') {
      throw new Error(`Asset at index ${i} missing "metrics" object`);
    }

    if (typeof asset.metrics.ctr !== 'number') {
      throw new Error(`Asset at index ${i} missing valid "metrics.ctr" field`);
    }

    if (typeof asset.metrics.conversions !== 'number') {
      throw new Error(`Asset at index ${i} missing valid "metrics.conversions" field`);
    }
  }
}

// Execute CLI
main();

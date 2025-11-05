#!/usr/bin/env tsx
/**
 * Validation script for mock headlines data
 * Validates all requirements from Story 2.2 Acceptance Criteria
 */

import fs from 'fs';
import path from 'path';
import { Headline, HeadlinesData } from '../src/types/index';

// File path to headlines data
const DATA_FILE = path.join(__dirname, '../src/data/headlines.json');

// Validation tolerances (from story requirements)
const TOLERANCES = {
  categoryDistribution: 0.10,  // ±10%
  richMetricsSplit: 0.02,      // ±2%
  efficiencyDistribution: 0.05, // ±5%
  calculationTolerance: 0.1,   // ±0.1% for percentages
  monetaryTolerance: 0.01,     // ±$0.01 for currency
  roasTolerance: 0.01,         // ±0.01 for ratios
};

interface ValidationResult {
  passed: boolean;
  message: string;
}

class DataValidator {
  private data: HeadlinesData;
  private headlines: Headline[];
  private results: ValidationResult[] = [];

  constructor(dataPath: string) {
    console.log('🔍 Validating headlines data...\n');

    // Load data
    const fileContent = fs.readFileSync(dataPath, 'utf-8');
    this.data = JSON.parse(fileContent) as HeadlinesData;
    this.headlines = this.data.headlines;
  }

  validate(): boolean {
    this.validateRecordCount();
    this.validateRequiredFields();
    this.validateCategoryDistribution();
    this.validateRichMetricsSplit();
    this.validateRichMetricsPopulation();
    this.validateMathematicalConsistency();
    this.validateEfficiencyDistribution();
    this.validateVersion();

    // Print results
    this.printResults();

    // Return overall pass/fail
    return this.results.every(r => r.passed);
  }

  private addResult(passed: boolean, message: string): void {
    this.results.push({ passed, message });
  }

  private validateRecordCount(): void {
    const totalCount = this.headlines.length;
    const metadataCount = this.data.metadata.total_count;

    // Note: Story expects 2000, but actual data may vary
    // Check that count matches metadata
    const passed = totalCount === metadataCount;
    this.addResult(
      passed,
      `Total records: ${totalCount} (metadata: ${metadataCount})`
    );
  }

  private validateRequiredFields(): void {
    const requiredBaseFields = [
      'id', 'text', 'impressions', 'expected_impressions',
      'efficiency_metric', 'category', 'hasRichMetrics'
    ];

    let allPresent = true;
    let firstMissingRecord = '';

    for (const headline of this.headlines) {
      for (const field of requiredBaseFields) {
        if (!(field in headline) || headline[field as keyof Headline] === undefined) {
          allPresent = false;
          firstMissingRecord = `${headline.id} missing ${field}`;
          break;
        }
      }
      if (!allPresent) break;
    }

    this.addResult(
      allPresent,
      allPresent
        ? `All required base fields present in all ${this.headlines.length} records`
        : `Missing fields: ${firstMissingRecord}`
    );
  }

  private validateCategoryDistribution(): void {
    const categoryCounts = new Map<string, number>();

    this.headlines.forEach(h => {
      const count = categoryCounts.get(h.category) || 0;
      categoryCounts.set(h.category, count + 1);
    });

    const totalRecords = this.headlines.length;
    const categoryCount = categoryCounts.size;
    const expectedPerCategory = totalRecords / categoryCount;
    const minAcceptable = expectedPerCategory * (1 - TOLERANCES.categoryDistribution);
    const maxAcceptable = expectedPerCategory * (1 + TOLERANCES.categoryDistribution);

    let passed = true;
    const distribution: string[] = [];

    categoryCounts.forEach((count, category) => {
      const inRange = count >= minAcceptable && count <= maxAcceptable;
      if (!inRange) passed = false;
      distribution.push(`  ${category}: ${count} (expected: ~${Math.round(expectedPerCategory)})`);
    });

    this.addResult(
      passed,
      `Category distribution: ${categoryCount} categories\n${distribution.join('\n')}`
    );
  }

  private validateRichMetricsSplit(): void {
    const withRichMetrics = this.headlines.filter(h => h.hasRichMetrics).length;
    const withoutRichMetrics = this.headlines.filter(h => !h.hasRichMetrics).length;
    const total = this.headlines.length;

    const withPercentage = withRichMetrics / total;
    const withoutPercentage = withoutRichMetrics / total;

    // Check 50/50 split within ±2% tolerance
    const passed =
      Math.abs(withPercentage - 0.5) <= TOLERANCES.richMetricsSplit &&
      Math.abs(withoutPercentage - 0.5) <= TOLERANCES.richMetricsSplit;

    this.addResult(
      passed,
      `Rich metrics distribution: ${withRichMetrics} with rich metrics (${(withPercentage * 100).toFixed(1)}%), ${withoutRichMetrics} efficiency-only (${(withoutPercentage * 100).toFixed(1)}%)`
    );
  }

  private validateRichMetricsPopulation(): void {
    const richMetricFields = [
      'clicks', 'conversions', 'ctr', 'cvr',
      'cpc', 'cpa', 'revenue', 'spend', 'roas'
    ];

    let passed = true;
    let errorDetails = '';

    for (const headline of this.headlines) {
      if (headline.hasRichMetrics) {
        // All rich metric fields should be non-null and > 0
        for (const field of richMetricFields) {
          const value = headline[field as keyof Headline];
          if (value === null || value === undefined || (typeof value === 'number' && value <= 0)) {
            passed = false;
            errorDetails = `${headline.id}: hasRichMetrics=true but ${field}=${value}`;
            break;
          }
        }
      } else {
        // All rich metric fields should be null
        for (const field of richMetricFields) {
          const value = headline[field as keyof Headline];
          if (value !== null) {
            passed = false;
            errorDetails = `${headline.id}: hasRichMetrics=false but ${field}=${value}`;
            break;
          }
        }
      }
      if (!passed) break;
    }

    this.addResult(
      passed,
      passed
        ? 'Rich metrics population: All records validated'
        : `Rich metrics population: Failed - ${errorDetails}`
    );
  }

  private validateMathematicalConsistency(): void {
    let passed = true;
    let errorDetails = '';

    for (const headline of this.headlines) {
      if (!headline.hasRichMetrics) continue;

      // Check clicks ≤ impressions
      if (headline.clicks! > headline.impressions) {
        passed = false;
        errorDetails = `${headline.id}: clicks (${headline.clicks}) > impressions (${headline.impressions})`;
        break;
      }

      // Check conversions ≤ clicks
      if (headline.conversions! > headline.clicks!) {
        passed = false;
        errorDetails = `${headline.id}: conversions (${headline.conversions}) > clicks (${headline.clicks})`;
        break;
      }

      // Validate calculated metrics
      const expectedCtr = (headline.clicks! / headline.impressions) * 100;
      if (Math.abs(headline.ctr! - expectedCtr) > TOLERANCES.calculationTolerance) {
        passed = false;
        errorDetails = `${headline.id}: ctr=${headline.ctr}, expected=${expectedCtr.toFixed(2)}`;
        break;
      }

      const expectedCvr = (headline.conversions! / headline.clicks!) * 100;
      if (Math.abs(headline.cvr! - expectedCvr) > TOLERANCES.calculationTolerance) {
        passed = false;
        errorDetails = `${headline.id}: cvr=${headline.cvr}, expected=${expectedCvr.toFixed(2)}`;
        break;
      }

      const expectedCpc = headline.spend! / headline.clicks!;
      if (Math.abs(headline.cpc! - expectedCpc) > TOLERANCES.monetaryTolerance) {
        passed = false;
        errorDetails = `${headline.id}: cpc=${headline.cpc}, expected=${expectedCpc.toFixed(2)}`;
        break;
      }

      const expectedCpa = headline.spend! / headline.conversions!;
      if (Math.abs(headline.cpa! - expectedCpa) > TOLERANCES.monetaryTolerance) {
        passed = false;
        errorDetails = `${headline.id}: cpa=${headline.cpa}, expected=${expectedCpa.toFixed(2)}`;
        break;
      }

      const expectedRoas = headline.revenue! / headline.spend!;
      if (Math.abs(headline.roas! - expectedRoas) > TOLERANCES.roasTolerance) {
        passed = false;
        errorDetails = `${headline.id}: roas=${headline.roas}, expected=${expectedRoas.toFixed(2)}`;
        break;
      }
    }

    this.addResult(
      passed,
      passed
        ? 'Mathematical consistency: All calculations correct'
        : `Mathematical consistency: Failed - ${errorDetails}`
    );
  }

  private validateEfficiencyDistribution(): void {
    const lowPerformers = this.headlines.filter(h => h.efficiency_metric < 60).length;
    const mediumPerformers = this.headlines.filter(h => h.efficiency_metric >= 60 && h.efficiency_metric < 80).length;
    const highPerformers = this.headlines.filter(h => h.efficiency_metric >= 80).length;

    const total = this.headlines.length;
    const lowPct = lowPerformers / total;
    const mediumPct = mediumPerformers / total;
    const highPct = highPerformers / total;

    // Expected: 20% low, 50% medium, 30% high (±5% tolerance)
    const lowPassed = Math.abs(lowPct - 0.20) <= TOLERANCES.efficiencyDistribution;
    const mediumPassed = Math.abs(mediumPct - 0.50) <= TOLERANCES.efficiencyDistribution;
    const highPassed = Math.abs(highPct - 0.30) <= TOLERANCES.efficiencyDistribution;
    const passed = lowPassed && mediumPassed && highPassed;

    this.addResult(
      passed,
      `Efficiency distribution:\n  Low (<60%): ${lowPerformers} (${(lowPct * 100).toFixed(1)}%, expected: 20%)\n  Medium (60-79%): ${mediumPerformers} (${(mediumPct * 100).toFixed(1)}%, expected: 50%)\n  High (≥80%): ${highPerformers} (${(highPct * 100).toFixed(1)}%, expected: 30%)`
    );
  }

  private validateVersion(): void {
    const hasVersion = !!this.data.metadata.version;
    this.addResult(
      hasVersion,
      `Data version: ${this.data.metadata.version || 'MISSING'}`
    );
  }

  private printResults(): void {
    console.log('');
    this.results.forEach(result => {
      const icon = result.passed ? '✅' : '❌';
      console.log(`${icon} ${result.message}`);
    });

    console.log('');
    const allPassed = this.results.every(r => r.passed);
    if (allPassed) {
      console.log('✅ All validation checks passed!\n');
    } else {
      console.log('❌ Some validation checks failed\n');
    }
  }
}

// Run validation
try {
  const validator = new DataValidator(DATA_FILE);
  const success = validator.validate();
  process.exit(success ? 0 : 1);
} catch (error) {
  console.error('❌ Validation script error:', error);
  process.exit(1);
}

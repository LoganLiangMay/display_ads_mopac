/**
 * Report State Service
 *
 * Manages in-memory storage and validation of user-configured thresholds
 * for performance report generation.
 */

// TypeScript Interfaces
export interface ThresholdsConfig {
  lowPerformers: {
    minOpportunities: number;
    maxEfficiency: number;
  };
  highPerformers: {
    minOpportunities: number;
    minEfficiency: number;
  };
}

export interface GenerateReportRequest {
  thresholds: ThresholdsConfig;
}

export interface ValidationError {
  field: string;
  message: string;
}

// Module-scoped storage for thresholds
let currentThresholds: ThresholdsConfig | null = null;

/**
 * Store thresholds in memory
 */
export function setThresholds(thresholds: ThresholdsConfig): void {
  currentThresholds = thresholds;
}

/**
 * Retrieve stored thresholds
 */
export function getThresholds(): ThresholdsConfig | null {
  return currentThresholds;
}

/**
 * Check if thresholds have been set
 */
export function hasThresholds(): boolean {
  return currentThresholds !== null;
}

/**
 * Validate threshold configuration
 *
 * Validation Rules:
 * - minOpportunities must be > 0 (positive integer)
 * - maxEfficiency must be between 0-100 (inclusive)
 * - minEfficiency must be between 0-100 (inclusive)
 * - highPerformers.minEfficiency must be > lowPerformers.maxEfficiency (logical consistency)
 *
 * @throws Error with validation message if validation fails
 */
export function validateThresholds(thresholds: any): void {
  // Check if thresholds object exists
  if (!thresholds) {
    throw new Error('Thresholds object is required');
  }

  // Check if required nested objects exist
  if (!thresholds.lowPerformers) {
    throw new Error('lowPerformers configuration is required');
  }

  if (!thresholds.highPerformers) {
    throw new Error('highPerformers configuration is required');
  }

  // Validate lowPerformers.minOpportunities
  if (
    thresholds.lowPerformers.minOpportunities === undefined ||
    thresholds.lowPerformers.minOpportunities === null
  ) {
    throw new Error('lowPerformers.minOpportunities is required');
  }

  if (
    typeof thresholds.lowPerformers.minOpportunities !== 'number' ||
    thresholds.lowPerformers.minOpportunities <= 0
  ) {
    throw new Error('lowPerformers.minOpportunities must be greater than 0');
  }

  // Validate lowPerformers.maxEfficiency
  if (
    thresholds.lowPerformers.maxEfficiency === undefined ||
    thresholds.lowPerformers.maxEfficiency === null
  ) {
    throw new Error('lowPerformers.maxEfficiency is required');
  }

  if (
    typeof thresholds.lowPerformers.maxEfficiency !== 'number' ||
    thresholds.lowPerformers.maxEfficiency < 0 ||
    thresholds.lowPerformers.maxEfficiency > 100
  ) {
    throw new Error('lowPerformers.maxEfficiency must be between 0 and 100');
  }

  // Validate highPerformers.minOpportunities
  if (
    thresholds.highPerformers.minOpportunities === undefined ||
    thresholds.highPerformers.minOpportunities === null
  ) {
    throw new Error('highPerformers.minOpportunities is required');
  }

  if (
    typeof thresholds.highPerformers.minOpportunities !== 'number' ||
    thresholds.highPerformers.minOpportunities <= 0
  ) {
    throw new Error('highPerformers.minOpportunities must be greater than 0');
  }

  // Validate highPerformers.minEfficiency
  if (
    thresholds.highPerformers.minEfficiency === undefined ||
    thresholds.highPerformers.minEfficiency === null
  ) {
    throw new Error('highPerformers.minEfficiency is required');
  }

  if (
    typeof thresholds.highPerformers.minEfficiency !== 'number' ||
    thresholds.highPerformers.minEfficiency < 0 ||
    thresholds.highPerformers.minEfficiency > 100
  ) {
    throw new Error('highPerformers.minEfficiency must be between 0 and 100');
  }

  // Validate logical consistency: highPerformers.minEfficiency > lowPerformers.maxEfficiency
  if (
    thresholds.highPerformers.minEfficiency <=
    thresholds.lowPerformers.maxEfficiency
  ) {
    throw new Error(
      'highPerformers.minEfficiency must be greater than lowPerformers.maxEfficiency'
    );
  }
}

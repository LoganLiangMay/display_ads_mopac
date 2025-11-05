import { useState, FormEvent } from 'react';
import type { ThresholdConfig } from '../types';

interface ConfigureThresholdsProps {
  defaultThresholds?: ThresholdConfig;
  onGenerateReport: (thresholds: ThresholdConfig) => void;
  loading: boolean;
}

export default function ConfigureThresholds({
  defaultThresholds = {
    lowPerformers: { minOpportunities: 1000, maxEfficiency: 60 },
    highPerformers: { minOpportunities: 1000, minEfficiency: 80 },
  },
  onGenerateReport,
  loading,
}: ConfigureThresholdsProps) {
  // Form state
  const [lowMinOpp, setLowMinOpp] = useState(defaultThresholds.lowPerformers.minOpportunities);
  const [lowMaxEff, setLowMaxEff] = useState(defaultThresholds.lowPerformers.maxEfficiency);
  const [highMinOpp, setHighMinOpp] = useState(defaultThresholds.highPerformers.minOpportunities);
  const [highMinEff, setHighMinEff] = useState(defaultThresholds.highPerformers.minEfficiency);

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Validation logic
  const validateField = (name: string, value: number): string | null => {
    if (name.includes('Opp')) {
      if (value <= 0) return 'Must be a positive number greater than 0';
      if (!Number.isInteger(value)) return 'Must be a whole number';
    } else if (name.includes('Eff')) {
      if (value < 0 || value > 100) return 'Must be between 0 and 100';
    }
    return null;
  };

  const handleFieldChange = (name: string, value: string) => {
    const numValue = parseFloat(value);
    const error = validateField(name, numValue);

    setErrors((prev) => ({
      ...prev,
      [name]: error || '',
    }));

    // Update state based on field
    switch (name) {
      case 'lowMinOpp':
        setLowMinOpp(numValue);
        break;
      case 'lowMaxEff':
        setLowMaxEff(numValue);
        break;
      case 'highMinOpp':
        setHighMinOpp(numValue);
        break;
      case 'highMinEff':
        setHighMinEff(numValue);
        break;
    }
  };

  // Check if form is valid
  const isValid =
    lowMinOpp > 0 &&
    Number.isInteger(lowMinOpp) &&
    lowMaxEff >= 0 &&
    lowMaxEff <= 100 &&
    highMinOpp > 0 &&
    Number.isInteger(highMinOpp) &&
    highMinEff >= 0 &&
    highMinEff <= 100 &&
    Object.values(errors).every((err) => !err);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isValid && !loading) {
      const thresholds: ThresholdConfig = {
        lowPerformers: {
          minOpportunities: lowMinOpp,
          maxEfficiency: lowMaxEff,
        },
        highPerformers: {
          minOpportunities: highMinOpp,
          minEfficiency: highMinEff,
        },
      };
      onGenerateReport(thresholds);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Configure Performance Thresholds
        </h1>
        <p className="text-gray-600 mb-6">
          Define what "low" and "high" performance means for your ad headlines
        </p>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">
            📊 Efficiency Formula
          </h3>
          <p className="text-sm text-blue-800 mb-2">
            Efficiency is calculated as:
          </p>
          <code className="block bg-blue-100 text-blue-900 px-3 py-2 rounded text-sm font-mono">
            (Impressions / Opportunities) × 100
          </code>
          <p className="text-sm text-blue-700 mt-2">
            This shows how often your headline gets shown when it has the chance.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Low Performers Section */}
          <div className="mb-6 border border-red-200 rounded-lg p-5 bg-red-50">
            <h2 className="text-xl font-semibold text-red-700 mb-4 flex items-center gap-2">
              <span>🔴</span> Low Performers
            </h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="lowMinOpp" className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Opportunities
                </label>
                <input
                  type="number"
                  id="lowMinOpp"
                  value={lowMinOpp}
                  onChange={(e) => handleFieldChange('lowMinOpp', e.target.value)}
                  disabled={loading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  min="1"
                  step="1"
                />
                {errors.lowMinOpp && (
                  <p className="text-red-500 text-sm mt-1">{errors.lowMinOpp}</p>
                )}
              </div>

              <div>
                <label htmlFor="lowMaxEff" className="block text-sm font-medium text-gray-700 mb-1">
                  Maximum Efficiency %
                </label>
                <input
                  type="number"
                  id="lowMaxEff"
                  value={lowMaxEff}
                  onChange={(e) => handleFieldChange('lowMaxEff', e.target.value)}
                  disabled={loading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  min="0"
                  max="100"
                  step="0.1"
                />
                {errors.lowMaxEff && (
                  <p className="text-red-500 text-sm mt-1">{errors.lowMaxEff}</p>
                )}
              </div>
            </div>
          </div>

          {/* High Performers Section */}
          <div className="mb-6 border border-green-200 rounded-lg p-5 bg-green-50">
            <h2 className="text-xl font-semibold text-green-700 mb-4 flex items-center gap-2">
              <span>🟢</span> High Performers
            </h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="highMinOpp" className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Opportunities
                </label>
                <input
                  type="number"
                  id="highMinOpp"
                  value={highMinOpp}
                  onChange={(e) => handleFieldChange('highMinOpp', e.target.value)}
                  disabled={loading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  min="1"
                  step="1"
                />
                {errors.highMinOpp && (
                  <p className="text-red-500 text-sm mt-1">{errors.highMinOpp}</p>
                )}
              </div>

              <div>
                <label htmlFor="highMinEff" className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Efficiency %
                </label>
                <input
                  type="number"
                  id="highMinEff"
                  value={highMinEff}
                  onChange={(e) => handleFieldChange('highMinEff', e.target.value)}
                  disabled={loading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-green-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  min="0"
                  max="100"
                  step="0.1"
                />
                {errors.highMinEff && (
                  <p className="text-red-500 text-sm mt-1">{errors.highMinEff}</p>
                )}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!isValid || loading}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-md font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Generating Report...
              </>
            ) : (
              'Generate Report'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

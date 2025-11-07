import { useState } from 'react';
import { useAppContext } from '../../contexts/AppContext';
import { VariantTable } from './VariantTable';
import { Button } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { generateVariants } from '../../api/client';
import { DateRangePicker } from '../shared/DateRangePicker';

export function VariantGenerationPanel() {
  const { state, actions } = useAppContext();
  const [error, setError] = useState<string | null>(null);
  const [showPlaceholderModal, setShowPlaceholderModal] = useState(false);

  // Get high performers (selected headlines)
  const highPerformers = state.assets.filter((asset) =>
    state.selectedHeadlines.includes(asset.id)
  );

  // Handle "Generate More Variants" button click
  const handleGenerateMore = async () => {
    if (highPerformers.length === 0) {
      setError('Please select at least one high-performing asset first.');
      return;
    }

    setError(null);
    actions.setLoadingVariants(true);

    try {
      // Extract asset IDs from high performers
      const assetIds = highPerformers.map((asset) => asset.id);

      // Call API to generate variants
      const newVariants = await generateVariants(assetIds);

      // Append to existing variants
      actions.addGeneratedVariants(newVariants);

      console.log(`✅ Generated ${newVariants.length} new variants`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate variants';
      setError(errorMessage);
      console.error('❌ Variant generation failed:', err);
    } finally {
      actions.setLoadingVariants(false);
    }
  };

  // Handle "Start A/B Test" button click
  const handleStartABTest = () => {
    // Per Task 5: Show placeholder modal for Epic 7
    setShowPlaceholderModal(true);
  };

  // Button enable/disable logic
  const canGenerateMore = highPerformers.length > 0 && !state.loadingVariants;
  const canStartTest = state.selectedVariants.length > 0 && !state.loadingVariants;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Variant Generation</h1>
            <p className="text-sm text-gray-600 mt-1">
              Generate and manage variant copies
            </p>
          </div>
          <DateRangePicker />
        </div>
      </div>

      {/* Main Content Area - Split Panel */}
      <div className="flex-1 flex gap-6 p-6 overflow-hidden">
        {/* Left Side: High Performers Table */}
        <div className="w-1/3 flex flex-col">
          <h2 className="text-lg font-semibold mb-4">Selected High Performers</h2>
          <div className="flex-1 overflow-auto border rounded-lg bg-white">
            {highPerformers.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500 p-4 text-center">
                No high performers selected. Please select assets from the performance report.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-gray-700">Asset Text</th>
                    <th className="px-4 py-2 text-right font-medium text-gray-700">CTR</th>
                    <th className="px-4 py-2 text-right font-medium text-gray-700">CVR</th>
                  </tr>
                </thead>
                <tbody>
                  {highPerformers.map((asset) => (
                    <tr key={asset.id} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-2 text-gray-900 max-w-xs truncate">
                        {asset.assetText}
                      </td>
                      <td className="px-4 py-2 text-right text-gray-600">
                        {asset.ctr != null ? `${(asset.ctr * 100).toFixed(2)}%` : 'N/A'}
                      </td>
                      <td className="px-4 py-2 text-right text-gray-600">
                        {asset.cvr != null ? `${(asset.cvr * 100).toFixed(2)}%` : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right Side: Variant Grid */}
        <div className="flex-1 flex flex-col">
          <h2 className="text-lg font-semibold mb-4">Generated Variants</h2>
          <div className="flex-1 overflow-auto">
            {state.loadingVariants ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Generating variants...</div>
              </div>
            ) : (
              <VariantTable
                variants={state.generatedVariants}
                selectedVariants={state.selectedVariants}
                onToggleVariant={actions.toggleVariantSelection}
              />
            )}
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mx-6 mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Bottom Action Bar */}
      <div className="border-t bg-gray-50 px-6 py-4 flex items-center justify-between">
        <div className="flex gap-3">
          {/* Back button */}
          <Button
            variant="outline"
            onClick={() => actions.prevStep()}
          >
            Back
          </Button>

          {/* Generate More Variants */}
          <Button
            variant="outline"
            onClick={handleGenerateMore}
            disabled={!canGenerateMore}
          >
            Generate More Variants
          </Button>
        </div>

        {/* Right: Start A/B Test */}
        <Button
          onClick={handleStartABTest}
          disabled={!canStartTest}
        >
          Start A/B Test
        </Button>
      </div>

      {/* Placeholder Modal for Epic 7 */}
      {showPlaceholderModal && (
        <Dialog open={showPlaceholderModal} onOpenChange={setShowPlaceholderModal}>
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md shadow-xl">
              <h3 className="text-lg font-semibold mb-2">Coming Soon</h3>
              <p className="text-gray-600 mb-4">
                A/B Test functionality will be available in Epic 7.
              </p>
              <Button onClick={() => setShowPlaceholderModal(false)}>
                Close
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}

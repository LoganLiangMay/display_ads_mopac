import { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../../contexts/AppContext';
import { Button } from '../ui/button';
import { Dialog } from '../ui/dialog';
import { generateVariants } from '../../api/client';
import { DateRangePicker } from '../shared/DateRangePicker';
import { ArrowLeft } from 'lucide-react';
import { Checkbox } from '../ui/checkbox';
import type { Asset, Variant } from '../../types';

export function VariantGenerationPanel() {
  const { state, actions } = useAppContext();
  const [error, setError] = useState<string | null>(null);
  const [showPlaceholderModal, setShowPlaceholderModal] = useState(false);

  // Refs for scroll synchronization
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);

  // Get high performers (selected headlines)
  const highPerformers = state.assets.filter((asset) =>
    state.selectedHeadlines.includes(asset.id)
  );

  // Group variants by originalAssetId for display
  const variantsByAsset = new Map<number, Variant[]>();
  state.generatedVariants.forEach((variant) => {
    const existing = variantsByAsset.get(variant.originalAssetId) || [];
    existing.push(variant);
    variantsByAsset.set(variant.originalAssetId, existing);
  });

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

  // Synchronize vertical scroll between panels
  useEffect(() => {
    const leftPanel = leftPanelRef.current;
    const rightPanel = rightPanelRef.current;

    if (!leftPanel || !rightPanel) return;

    let isSyncing = false;

    const syncScroll = (source: HTMLDivElement, target: HTMLDivElement) => {
      if (isSyncing) return;
      isSyncing = true;
      target.scrollTop = source.scrollTop;
      requestAnimationFrame(() => {
        isSyncing = false;
      });
    };

    const handleLeftScroll = () => syncScroll(leftPanel, rightPanel);
    const handleRightScroll = () => syncScroll(rightPanel, leftPanel);

    leftPanel.addEventListener('scroll', handleLeftScroll);
    rightPanel.addEventListener('scroll', handleRightScroll);

    return () => {
      leftPanel.removeEventListener('scroll', handleLeftScroll);
      rightPanel.removeEventListener('scroll', handleRightScroll);
    };
  }, []);

  return (
    <div className="flex flex-col h-screen max-w-[100vw] overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 shrink-0">
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-4">
            <Button variant="ghost" size="sm" onClick={() => actions.prevStep()} className="mt-1">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Generate & Test Variations</h1>
              <p className="text-sm text-gray-600 mt-1">
                {highPerformers.length} high-performing asset{highPerformers.length !== 1 ? 's' : ''} selected
              </p>
            </div>
          </div>
          <DateRangePicker />
        </div>
      </div>

      {/* Split Panel Container with Unified Scrolling */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Panel Headers - Fixed */}
        <div className="flex shrink-0 bg-white border-b border-gray-200">
          <div className="w-[50vw] border-r border-gray-200 px-10 py-3">
            <h2 className="text-sm font-medium text-gray-900">
              CURRENT ASSET TEXT
            </h2>
          </div>
          <div className="w-[50vw] px-10 py-3">
            <h2 className="text-sm font-medium text-gray-900">
              GENERATED VARIANTS
            </h2>
          </div>
        </div>

        {/* Split Panel Container - Each panel scrolls independently */}
        <div className="flex-1 flex min-h-0">
          {/* Left Panel - Current Assets */}
          <div
            ref={leftPanelRef}
            className="w-[50vw] border-r border-gray-200 overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400"
          >
            {highPerformers.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500 p-4 text-center">
                No high performers selected. Please select assets from the balance sheet.
              </div>
            ) : (
              <table className="w-full text-sm border-collapse">
                <thead className="bg-gray-50 sticky top-0 z-10">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-gray-700 border-b">Asset Text</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-700 border-b">Campaign</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-700 border-b">Ad Group</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-700 border-b">Ad ID</th>
                    <th className="px-4 py-2 text-right font-medium text-gray-700 border-b">Impressions</th>
                    <th className="px-4 py-2 text-right font-medium text-gray-700 border-b">Clicks</th>
                  </tr>
                </thead>
                <tbody>
                  {highPerformers.map((asset) => (
                    <tr key={asset.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-2 text-gray-900">
                        {asset.assetText}
                      </td>
                      <td className="px-4 py-2 text-gray-600">
                        {asset.campaign || '--'}
                      </td>
                      <td className="px-4 py-2 text-gray-600">
                        {asset.adGroup || '--'}
                      </td>
                      <td className="px-4 py-2 text-gray-600">
                        {asset.adId}
                      </td>
                      <td className="px-4 py-2 text-right text-gray-600">
                        {asset.impressions.toLocaleString()}
                      </td>
                      <td className="px-4 py-2 text-right text-gray-600">
                        {asset.clicks.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Right Panel - Generated Variants */}
          <div
            ref={rightPanelRef}
            className="w-[50vw] overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400"
          >
            {state.loadingVariants ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-gray-500">Generating variants...</div>
              </div>
            ) : highPerformers.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500 p-4 text-center">
                No variants to display
              </div>
            ) : (
              <table className="w-full text-sm border-collapse">
                <thead className="bg-gray-50 sticky top-0 z-10">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-gray-700 border-b w-8"></th>
                    <th className="px-4 py-2 text-left font-medium text-gray-700 border-b">VARIANT 1</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-700 border-b">VARIANT 2</th>
                    <th className="px-4 py-2 text-left font-medium text-gray-700 border-b">VARIANT 3</th>
                  </tr>
                </thead>
                <tbody>
                  {highPerformers.map((asset) => {
                    const variants = variantsByAsset.get(asset.id) || [];
                    return (
                      <tr key={asset.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-2"></td>
                        {[0, 1, 2].map((index) => {
                          const variant = variants[index];
                          return (
                            <td key={index} className="px-4 py-2 align-top">
                              {variant ? (
                                <div className="flex items-start gap-2">
                                  <Checkbox
                                    checked={state.selectedVariants.includes(variant.id)}
                                    onCheckedChange={() => actions.toggleVariantSelection(variant.id)}
                                  />
                                  <span className="text-gray-900">
                                    {variant.variantText}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-gray-400 text-xs">No variant</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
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
      <div className="border-t bg-gray-50 px-6 py-4 flex items-center justify-between shrink-0">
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

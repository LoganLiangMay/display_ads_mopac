import { useState } from "react";
import { useAppContext } from "@/contexts/AppContext";
import { AssetSelectionPage } from "./balance-sheet/AssetSelectionPage";
import TopPerformersPage from "./TopPerformersPage";
import AIVariantsPage from "./AIVariantsPage";
import { AdVariationModal } from "./approval/AdVariationModal";
import type { HeadlineData } from "@/types";

export default function AppRouter() {
  const { state, actions } = useAppContext();
  const [showAdVariationModal, setShowAdVariationModal] = useState(false);

  // Get selected headlines data from AppContext assets (Story 9.1)
  // Returns INDIVIDUAL asset data (per ad) for left panel
  const getSelectedHeadlines = (): HeadlineData[] => {
    // Use selectedAssetIds from replacement flow
    const assetIds = state.selectedAssetIds.length > 0
      ? state.selectedAssetIds
      : state.selectedHeadlines;

    if (assetIds.length === 0) return [];

    // Get selected assets and convert Asset -> HeadlineData format
    return state.assets
      .filter((asset) => assetIds.includes(asset.id))
      .map((asset) => ({
        id: asset.id,
        adId: asset.adId.toString(),
        adGroup: asset.adGroup,
        campaign: asset.campaign, // Story 9.3: Include campaign field
        text: asset.assetText,
        impressions: asset.impressions,
        opportunities: 0, // Not used in replacement flow
        efficiency: 0, // Not used in replacement flow
        hasRichMetrics: true,
        clicks: asset.clicks,
        conversions: asset.conversions,
        ctr: asset.ctr,
        cvr: asset.cvr,
        cpc: asset.cpc,
        cpa: asset.cpa,
        revenue: asset.revenue,
        cost: asset.cost,
        roas: asset.roas,
      }));
  };

  // Get AGGREGATED suggestion data for right panel (grouped by assetTextId)
  // This shows combined performance across all ads for each unique headline
  const getAggregatedSuggestions = (): HeadlineData[] => {
    const assetIds = state.selectedAssetIds.length > 0
      ? state.selectedAssetIds
      : state.selectedHeadlines;

    if (assetIds.length === 0) return [];

    // Get unique assetTextIds from selected assets
    const selectedAssets = state.assets.filter((asset) => assetIds.includes(asset.id));
    const uniqueAssetTextIds = [...new Set(selectedAssets.map(a => a.assetTextId))];

    // Map aggregated data to HeadlineData format
    const results: HeadlineData[] = [];
    for (const assetTextId of uniqueAssetTextIds) {
      const aggregated = state.aggregatedAssets[assetTextId];
      if (!aggregated) continue;

      results.push({
        id: assetTextId, // Use assetTextId as ID for aggregated view
        adId: `${aggregated.adsAffected} ads`, // Show number of ads affected
        adGroup: `${aggregated.adsAffected} ad groups`, // Placeholder
        campaign: `${aggregated.adsAffected} campaigns`, // Placeholder
        text: aggregated.assetText,
        impressions: aggregated.impressions,
        opportunities: 0,
        efficiency: 0,
        hasRichMetrics: true,
        clicks: aggregated.clicks,
        conversions: aggregated.conversions,
        ctr: aggregated.ctr,
        cvr: aggregated.cvr,
        cpc: aggregated.cpc,
        cpa: aggregated.cpa,
        revenue: aggregated.revenue,
        cost: aggregated.cost,
        roas: aggregated.roas,
      });
    }
    return results;
  };

  return (
    <div className="h-full w-full min-w-0 min-h-0 max-w-full max-h-full overflow-hidden">
      {/* Step 1: Asset Selection */}
      {state.currentStep === 1 && <AssetSelectionPage />}

      {/* Step 2: Top Performers */}
      {state.currentStep === 2 && (
        <TopPerformersPage
          selectedHeadlines={getSelectedHeadlines()}
          aggregatedSuggestions={getAggregatedSuggestions()}
          onBack={() => actions.prevStep()}
          onApply={(headlineId) => {
            actions.openConfirmationModal("apply", headlineId);
          }}
          onCreateTest={(headlineId) => {
            actions.openConfirmationModal("test", headlineId);
          }}
          onGenerateVariants={(headlineId) => {
            console.log("Generate variants for:", headlineId);
          }}
          onDone={() => actions.prevStep()}
        />
      )}

      {/* Step 3: AI Variants */}
      {state.currentStep === 3 && (
        <AIVariantsPage
          selectedHeadlines={getSelectedHeadlines()}
          onBack={() => actions.setCurrentStep(1)}
          onGenerateVariants={(headlineId) => {
            console.log("Generate variants for:", headlineId);
          }}
          onCreateABTest={() => {
            setShowAdVariationModal(true);
          }}
        />
      )}

      {/* DISABLED: A/B Test flow removed */}
      {/* Ad Variation Modal (Story 9.6) */}
      {/* <AdVariationModal
        isOpen={showAdVariationModal}
        onClose={() => setShowAdVariationModal(false)}
        onSuccess={() => {
          console.log('Ad variation created successfully');
        }}
      /> */}
    </div>
  );
}

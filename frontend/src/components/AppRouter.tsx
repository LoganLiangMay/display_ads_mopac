import { useState } from "react";
import { useAppContext } from "@/contexts/AppContext";
import { BalanceSheetView } from "./balance-sheet/BalanceSheetView";
import ReplacementPanel from "./ReplacementPanel";
import HighPerformersPanel from "./HighPerformersPanel";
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
        spend: asset.cost,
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
    return uniqueAssetTextIds
      .map((assetTextId) => {
        const aggregated = state.aggregatedAssets[assetTextId];
        if (!aggregated) return null;

        return {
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
          spend: aggregated.cost,
          roas: aggregated.roas,
        };
      })
      .filter((item): item is HeadlineData => item !== null);
  };

  return (
    <>
      {/* Step 1: Balance Sheet */}
      {state.currentStep === 1 && <BalanceSheetView />}

      {/* Step 2: Replacement Panel */}
      {state.currentStep === 2 && (
        <ReplacementPanel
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

      {/* Step 3: High Performers Panel (Epic 6) */}
      {state.currentStep === 3 && (
        <HighPerformersPanel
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

      {/* Ad Variation Modal (Story 9.6) */}
      <AdVariationModal
        isOpen={showAdVariationModal}
        onClose={() => setShowAdVariationModal(false)}
        onSuccess={() => {
          console.log('Ad variation created successfully');
        }}
      />
    </>
  );
}

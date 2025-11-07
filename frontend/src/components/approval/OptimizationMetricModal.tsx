import { useState } from "react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { OptimizationMetric } from "@/types";

// Import AVAILABLE_METRICS from BalanceSheetTable
const AVAILABLE_METRICS: OptimizationMetric[] = [
  "Impressions",
  "Clicks",
  "Conversions",
  "CTR",
  "ROAS",
  "CVR",
  "CPC",
  "CPA",
  "Revenue",
  "Spend",
];

interface OptimizationMetricModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: (metric: OptimizationMetric) => void;
  selectedAssetIds: string[];
}

export function OptimizationMetricModal({
  isOpen,
  onClose,
  onContinue,
}: OptimizationMetricModalProps) {
  const [selectedMetric, setSelectedMetric] = useState<OptimizationMetric>("CTR");

  const handleContinue = () => {
    onContinue(selectedMetric);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleContinue();
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[400px] p-6">
        <div className="space-y-6" onKeyDown={handleKeyDown}>
          {/* Title and Subtitle */}
          <div>
            <div className="text-lg font-semibold text-gray-900 mb-2">
              Finding Replacements
            </div>
            <p className="text-sm text-gray-600">
              What metric do you want us to optimize for?
            </p>
          </div>

          {/* Metric Selector */}
          <div>
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value as OptimizationMetric)}
              className="w-full h-[45px] border border-gray-300 rounded px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {AVAILABLE_METRICS.map((metric) => (
                <option key={metric} value={metric}>
                  {metric}
                </option>
              ))}
            </select>
          </div>

          {/* Continue Button */}
          <Button
            onClick={handleContinue}
            className="w-full h-[45px] bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium"
          >
            Continue
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

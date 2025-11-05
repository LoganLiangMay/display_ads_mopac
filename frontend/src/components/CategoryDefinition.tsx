import React, { useState } from "react";
import { Button } from "./ui/button";
import { CustomCategoryInput } from "./CustomCategoryInput";

interface CategoryDefinitionProps {
  onAICategorizationStart?: () => void;
  onCustomCategorizationSubmit?: (categories: string[]) => void;
}

export function CategoryDefinition({
  onAICategorizationStart,
  onCustomCategorizationSubmit,
}: CategoryDefinitionProps) {
  // State management
  const [selectedOption, setSelectedOption] = useState<"ai" | "custom" | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);

  const handleAIClick = async () => {
    setSelectedOption("ai");
    setIsLoading(true);
    console.log("AI Categorization started");
    if (onAICategorizationStart) {
      onAICategorizationStart();
    }
  };

  const handleCustomSubmit = async (categories: string[]) => {
    setSelectedOption("custom");
    console.log("Custom Categorization submitted:", categories);
    if (onCustomCategorizationSubmit) {
      await onCustomCategorizationSubmit(categories);
    }
  };

  return (
    <div className="w-full max-w-[800px] mx-auto px-6 py-6">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-[28px] font-bold text-[#1a1a1a] mb-2">
          Define Your Categories
        </h1>
        <p className="text-[14px] text-[#666666]">
          Organize your assets into meaningful groups for better insights
        </p>
      </div>

      {/* Option A: AI Categories (Recommended) */}
      <div
        className={`relative bg-white rounded-lg border-2 ${
          selectedOption === "ai"
            ? "border-[#1a73e8]"
            : selectedOption === "custom"
            ? "border-[#e0e0e0] opacity-50"
            : "border-[#1a73e8]"
        } p-6 mb-5 shadow-sm transition-all ${
          selectedOption === "custom" ? "pointer-events-none" : ""
        }`}
      >
        {/* Recommended Badge */}
        <div className="absolute top-4 right-4 bg-[#e8f0fe] text-[#1a73e8] text-[10px] font-bold uppercase px-3 py-1 rounded-xl">
          Recommended
        </div>

        {/* Icon and Title */}
        <div className="flex items-center mb-4">
          <span className="text-[24px] mr-2">✨</span>
          <h2 className="text-[20px] font-bold text-[#202124]">
            Let AI Decide
          </h2>
        </div>

        {/* Description */}
        <p className="text-[14px] text-[#5f6368] leading-[1.5] mb-4">
          Our AI will analyze your assets and automatically create relevant
          categories based on content patterns and themes.
        </p>

        {/* Benefits List */}
        <ul className="text-[13px] text-[#5f6368] mb-6 space-y-2">
          <li>• Fastest option - no manual work required</li>
          <li>• Smart pattern recognition</li>
          <li>• Can be edited later</li>
        </ul>

        {/* Action Button */}
        <div className="flex justify-end">
          <Button
            onClick={handleAIClick}
            disabled={isLoading && selectedOption === "ai"}
            className="w-[180px] h-[40px] bg-[#1a73e8] hover:bg-[#1557b0] text-white font-bold text-[14px] rounded"
            aria-label="Use AI Categories"
          >
            {isLoading && selectedOption === "ai" ? (
              <span className="flex items-center">
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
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
                Analyzing assets...
              </span>
            ) : (
              "Use AI Categories"
            )}
          </Button>
        </div>

        {/* Loading Message */}
        {isLoading && selectedOption === "ai" && (
          <p className="text-[13px] text-[#5f6368] text-right mt-2">
            Analyzing assets...
          </p>
        )}
      </div>

      {/* Option B: Custom Categories */}
      <div
        className={`relative rounded-lg border ${
          selectedOption === "custom"
            ? "border-[#1a73e8] border-2"
            : selectedOption === "ai"
            ? "border-[#e0e0e0] opacity-50"
            : "border-[#e0e0e0]"
        } mb-6 transition-all ${
          selectedOption === "ai" ? "pointer-events-none" : ""
        }`}
      >
        <div className="p-6">
          {/* Description */}
          <p className="text-[14px] text-[#5f6368] leading-[1.5] mb-4">
            Create your own categories tailored to your specific business needs.
            You'll define 5-10 category names, and our AI will automatically
            assign your assets to these categories.
          </p>
        </div>

        {/* Custom Category Input Component */}
        <div className="px-6 pb-6">
          <CustomCategoryInput onSubmit={handleCustomSubmit} />
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-[#e8f0fe] border border-[#1a73e8] rounded-lg p-4 flex items-start">
        <span className="text-[16px] mr-2 flex-shrink-0">ℹ️</span>
        <p className="text-[14px] text-[#202124] leading-[1.5]">
          Don't worry - you can always edit, add, or remove categories later in
          the Category Management settings.
        </p>
      </div>
    </div>
  );
}

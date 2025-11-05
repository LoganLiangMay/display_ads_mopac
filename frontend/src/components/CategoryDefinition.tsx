import React, { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

interface CategoryDefinitionProps {
  onAICategorizationStart?: () => void;
  onCustomCategorizationSubmit?: (categories: string[]) => void;
}

export function CategoryDefinition({
  onAICategorizationStart,
  onCustomCategorizationSubmit,
}: CategoryDefinitionProps) {
  // State management
  const [categories, setCategories] = useState<string[]>(["", "", ""]);
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [selectedOption, setSelectedOption] = useState<"ai" | "custom" | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const validateCategories = useCallback(() => {
    const newErrors: Record<number, string> = {};

    categories.forEach((category, index) => {
      const trimmed = category.trim();

      if (trimmed === "") {
        return; // Empty is ok unless submitting
      }

      // Check character limit
      if (trimmed.length > 50) {
        newErrors[index] = "Maximum 50 characters";
        return;
      }

      // Check allowed characters
      if (!/^[a-zA-Z0-9\s-]+$/.test(trimmed)) {
        newErrors[index] = "Only letters, numbers, spaces, and hyphens allowed";
        return;
      }

      // Check for duplicates (case-insensitive)
      const duplicateIndex = categories.findIndex(
        (c, i) =>
          i !== index && c.trim().toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicateIndex !== -1) {
        newErrors[index] = "Category names must be unique";
      }
    });

    setErrors(newErrors);
  }, [categories]);

  // Validation with debounce
  useEffect(() => {
    const timeout = setTimeout(() => {
      validateCategories();
    }, 300);
    return () => clearTimeout(timeout);
  }, [categories, validateCategories]);

  const handleCategoryChange = (index: number, value: string) => {
    const newCategories = [...categories];
    newCategories[index] = value;
    setCategories(newCategories);
  };

  const handleAddCategory = () => {
    if (categories.length < 15) {
      setCategories([...categories, ""]);
      // Focus new input after render
      setTimeout(() => {
        inputRefs.current[categories.length]?.focus();
      }, 0);
    }
  };

  const handleRemoveCategory = (index: number) => {
    if (categories.length > 1) {
      const newCategories = categories.filter((_, i) => i !== index);
      setCategories(newCategories);
    }
  };

  const handleAIClick = async () => {
    setSelectedOption("ai");
    setIsLoading(true);
    console.log("AI Categorization started");
    if (onAICategorizationStart) {
      onAICategorizationStart();
    }
  };

  const handleCustomSubmit = async () => {
    const definedCategories = categories.filter((c) => c.trim() !== "");

    if (definedCategories.length === 0) {
      return;
    }

    setSelectedOption("custom");
    setIsLoading(true);
    console.log("Custom Categorization submitted:", definedCategories);
    if (onCustomCategorizationSubmit) {
      onCustomCategorizationSubmit(definedCategories);
    }
  };

  const isSubmitDisabled = () => {
    const definedCategories = categories.filter((c) => c.trim() !== "");
    return definedCategories.length === 0 || Object.keys(errors).length > 0;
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
        className={`relative bg-white rounded-lg border ${
          selectedOption === "custom"
            ? "border-[#1a73e8] border-2"
            : selectedOption === "ai"
            ? "border-[#e0e0e0] opacity-50"
            : "border-[#e0e0e0]"
        } p-6 mb-6 transition-all ${
          selectedOption === "ai" ? "pointer-events-none" : ""
        }`}
      >
        {/* Icon and Title */}
        <div className="flex items-center mb-4">
          <span className="text-[24px] mr-2">✏️</span>
          <h2 className="text-[20px] font-bold text-[#202124]">
            Define Custom Categories
          </h2>
        </div>

        {/* Description */}
        <p className="text-[14px] text-[#5f6368] leading-[1.5] mb-4">
          Create your own categories tailored to your specific business needs.
          You'll define 5-10 category names, and our AI will automatically
          assign your assets to these categories.
        </p>

        {/* Input Section */}
        <div className="mt-4">
          {/* Category Input Rows */}
          {categories.map((category, index) => (
            <div key={index} className="flex items-start mb-3">
              {/* Label */}
              <label
                htmlFor={`category-${index}`}
                className="text-[13px] text-[#5f6368] w-[80px] text-right pr-3 pt-2 flex-shrink-0"
              >
                Category {index + 1}:
              </label>

              {/* Input Field */}
              <div className="flex-1">
                <Input
                  id={`category-${index}`}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  value={category}
                  onChange={(e) => handleCategoryChange(index, e.target.value)}
                  placeholder={
                    index === 0
                      ? "e.g., CTAs"
                      : index === 1
                      ? "e.g., Discounts"
                      : index === 2
                      ? "e.g., Availability"
                      : ""
                  }
                  className={`w-[320px] h-[40px] border ${
                    errors[index] ? "border-red-500" : "border-[#dadce0]"
                  } rounded focus:border-[#1a73e8] text-[13px] placeholder:italic placeholder:text-[#9aa0a6]`}
                  aria-label={`Category ${index + 1} input`}
                  aria-describedby={
                    errors[index] ? `error-${index}` : undefined
                  }
                />
                {errors[index] && (
                  <div
                    id={`error-${index}`}
                    className="flex items-center mt-1 text-[11px] text-[#c5221f]"
                    role="alert"
                  >
                    <span className="mr-1">⚠️</span>
                    {errors[index]}
                  </div>
                )}
              </div>

              {/* Remove Button */}
              <button
                onClick={() => handleRemoveCategory(index)}
                disabled={categories.length === 1}
                className={`ml-2 w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                  categories.length === 1
                    ? "text-gray-300 cursor-not-allowed"
                    : "text-[#5f6368] hover:bg-[#f9fafb] hover:text-[#c5221f]"
                }`}
                aria-label={`Remove category ${index + 1}`}
                tabIndex={0}
              >
                <span className="text-[14px]">✕</span>
              </button>
            </div>
          ))}

          {/* Add Category Button */}
          <button
            onClick={handleAddCategory}
            disabled={categories.length >= 15}
            className={`ml-[80px] w-[420px] h-[40px] border border-dashed rounded flex items-center justify-center transition-colors ${
              categories.length >= 15
                ? "border-gray-200 text-gray-300 cursor-not-allowed"
                : "border-[#dadce0] text-[#1a73e8] hover:bg-[#f8f9fa] hover:border-solid"
            }`}
            aria-label="Add category"
            tabIndex={0}
          >
            <span className="text-[16px] mr-2">+</span>
            <span className="text-[14px] font-medium">Add Category</span>
          </button>

          {/* Character Limit Info */}
          <p className="ml-[80px] mt-2 text-[11px] text-[#9aa0a6]">
            Maximum 15 categories, 50 characters each
          </p>

          {/* Generate Report Button */}
          <div className="flex justify-end mt-6">
            <Button
              onClick={handleCustomSubmit}
              disabled={
                isSubmitDisabled() || (isLoading && selectedOption === "custom")
              }
              className={`w-[180px] h-[40px] font-bold text-[14px] rounded ${
                isSubmitDisabled() || (isLoading && selectedOption === "custom")
                  ? "bg-[#e0e0e0] cursor-not-allowed hover:bg-[#e0e0e0]"
                  : "bg-[#1a73e8] hover:bg-[#1557b0] text-white"
              }`}
              aria-label="Generate report with custom categories"
            >
              {isLoading && selectedOption === "custom" ? (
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
                  Categorizing assets...
                </span>
              ) : (
                "Generate Report"
              )}
            </Button>
          </div>

          {/* Loading Message */}
          {isLoading && selectedOption === "custom" && (
            <p className="text-[13px] text-[#5f6368] text-right mt-2">
              Categorizing assets...
            </p>
          )}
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

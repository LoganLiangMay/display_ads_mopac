import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createAdVariation } from "@/api/client";
import type { AdVariationRequest } from "@/types";

interface AdVariationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface AdVariationFormState {
  variationName: string;
  startDate: string;
  endDateType: "duration" | "specific";
  durationDays: number;
  endDate: string;
  experimentSplit: number;
}

export function AdVariationModal({
  isOpen,
  onClose,
  onSuccess,
}: AdVariationModalProps) {
  const [formState, setFormState] = useState<AdVariationFormState>({
    variationName: "",
    startDate: new Date().toISOString().split("T")[0],
    endDateType: "duration",
    durationDays: 30,
    endDate: "",
    experimentSplit: 50,
  });

  const [loading, setLoading] = useState(false);

  // Reset form state when modal closes
  useEffect(() => {
    if (!isOpen) {
      // Don't reset loading - let parent close modal while loading
      setFormState({
        variationName: "",
        startDate: new Date().toISOString().split("T")[0],
        endDateType: "duration",
        durationDays: 30,
        endDate: "",
        experimentSplit: 50,
      });
    }
  }, [isOpen]);

  const updateFormState = (updates: Partial<AdVariationFormState>) => {
    setFormState((prev) => ({ ...prev, ...updates }));
  };

  const calculateEndDate = (): string => {
    if (formState.endDateType === "specific") {
      return formState.endDate;
    }
    const startDate = new Date(formState.startDate);
    const endDate = new Date(
      startDate.getTime() + formState.durationDays * 86400000
    );
    return endDate.toISOString().split("T")[0];
  };

  const isFormValid = formState.variationName.length > 0;

  const handleCreateVariation = async () => {
    if (!isFormValid) return;

    setLoading(true);
    try {
      const request: AdVariationRequest = {
        campaigns: "all",
        findText: "",
        replaceWith: "",
        targetFields: "headlines",
        matchCase: false,
        matchWholeWords: false,
        variationName: formState.variationName,
        startDate: formState.startDate,
        endDate: calculateEndDate(),
        experimentSplit: formState.experimentSplit,
      };

      await createAdVariation(request);

      // Parent component handles delay, closing modal, and navigation
      await onSuccess();
    } catch (error) {
      const description =
        error instanceof Error ? error.message : "Please try again.";
      console.error("Error creating variation:", error);
      toast.error("Unable to create A/B test", { description });
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="w-[550px] max-w-[90vw] max-h-[90vh] overflow-y-auto p-0 gap-0"
        onEscapeKeyDown={() => !loading && onClose()}
        onPointerDownOutside={(e) => loading && e.preventDefault()}
      >
        {loading ? (
          /* Loading State */
          <div className="flex flex-col items-center justify-center py-16 px-6">
            <Loader2 className="h-12 w-12 text-brand animate-spin mb-4" />
            <h3 className="text-xl font-display font-semibold text-neutral-dark mb-2">
              Creating A/B Test
            </h3>
          </div>
        ) : (
          <>
            {/* Header */}
            <DialogHeader className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <DialogTitle className="text-xl font-display font-semibold text-neutral-dark">
                  Create Ad Variation
                </DialogTitle>
                <button
                  onClick={onClose}
                  disabled={loading}
                  className="text-2xl text-neutral-medium hover:text-neutral-dark transition-colors disabled:cursor-not-allowed"
                  aria-label="Close modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </DialogHeader>

            {/* Content */}
            <div className="px-6 py-6">
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">
                  Variation Details
                </h3>

                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="variationName"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Variation name <span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="variationName"
                      placeholder="Enter variation name"
                      value={formState.variationName}
                      onChange={(e) =>
                        updateFormState({ variationName: e.target.value })
                      }
                      maxLength={100}
                      className="max-w-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 max-w-sm">
                    <div>
                      <label
                        htmlFor="startDate"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Start date
                      </label>
                      <Input
                        id="startDate"
                        type="date"
                        value={formState.startDate}
                        onChange={(e) =>
                          updateFormState({ startDate: e.target.value })
                        }
                        className="w-full"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="experimentSplit"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Split %
                      </label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="experimentSplit"
                          type="number"
                          min="10"
                          max="90"
                          value={formState.experimentSplit}
                          onChange={(e) =>
                            updateFormState({
                              experimentSplit: Math.max(
                                10,
                                Math.min(90, parseInt(e.target.value) || 50)
                              ),
                            })
                          }
                          className="w-16"
                        />
                        <span className="text-xs text-gray-500">
                          {formState.experimentSplit}/
                          {100 - formState.experimentSplit}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End date
                    </label>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <label
                          className="flex items-center gap-2 cursor-pointer"
                          onClick={() =>
                            updateFormState({ endDateType: "duration" })
                          }
                        >
                          <input
                            type="radio"
                            name="endDateType"
                            checked={formState.endDateType === "duration"}
                            onChange={() =>
                              updateFormState({ endDateType: "duration" })
                            }
                            onClick={(e) => e.stopPropagation()}
                            className="w-4 h-4 text-blue-600"
                          />
                          <span className="text-sm text-gray-700">
                            Duration
                          </span>
                        </label>

                        {formState.endDateType === "duration" && (
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              min="1"
                              max="365"
                              value={formState.durationDays}
                              onChange={(e) =>
                                updateFormState({
                                  durationDays: parseInt(e.target.value) || 1,
                                })
                              }
                              className="w-16"
                            />
                            <span className="text-sm text-gray-600">days</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <label
                          className="flex items-center gap-2 cursor-pointer"
                          onClick={() =>
                            updateFormState({ endDateType: "specific" })
                          }
                        >
                          <input
                            type="radio"
                            name="endDateType"
                            checked={formState.endDateType === "specific"}
                            onChange={() =>
                              updateFormState({ endDateType: "specific" })
                            }
                            onClick={(e) => e.stopPropagation()}
                            className="w-4 h-4 text-blue-600"
                          />
                          <span className="text-sm text-gray-700">
                            Specific date
                          </span>
                        </label>

                        {formState.endDateType === "specific" && (
                          <Input
                            type="date"
                            value={formState.endDate}
                            onChange={(e) =>
                              updateFormState({ endDate: e.target.value })
                            }
                            className="w-40"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <DialogFooter className="px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between w-full gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={loading}
                  className="h-9 min-w-[100px] font-display text-sm border-gray-300 hover:bg-gray-50 hover:border-gray-400"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleCreateVariation}
                  disabled={!isFormValid || loading}
                  className="h-9 min-w-[130px] font-display text-sm font-medium bg-brand hover:bg-brand-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {loading ? "Creating..." : "Create Variation"}
                </Button>
              </div>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

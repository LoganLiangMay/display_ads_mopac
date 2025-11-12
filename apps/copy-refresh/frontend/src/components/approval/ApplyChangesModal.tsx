import { useState, useEffect, useRef } from "react";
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

interface ApplyChangesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (label?: string) => Promise<void>;
  selectedCount: number;
  itemType: "headlines" | "variants";
}

export function ApplyChangesModal({
  isOpen,
  onClose,
  onApply,
  selectedCount,
  itemType,
}: ApplyChangesModalProps) {
  const [label, setLabel] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when modal opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setLabel("");
      setError("");
      setLoading(false);
    }
  }, [isOpen]);

  // Validate label
  const validateLabel = (value: string): string => {
    const trimmed = value.trim();

    // Label is optional - skip validation if empty
    if (trimmed.length === 0) {
      return "";
    }

    if (trimmed.length > 50) {
      return "Label name cannot exceed 50 characters";
    }

    // Only allow letters, numbers, spaces, hyphens, and underscores
    const validPattern = /^[a-zA-Z0-9\s\-_]+$/;
    if (!validPattern.test(trimmed)) {
      return "Only letters, numbers, hyphens, and underscores allowed";
    }

    return "";
  };

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLabel(value);

    // Clear error on input change
    if (error) {
      setError("");
    }
  };

  // Handle input blur
  const handleInputBlur = () => {
    const validationError = validateLabel(label);
    if (validationError) {
      setError(validationError);
    }
  };

  // Handle form submission
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }

    const validationError = validateLabel(label);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      // Pass undefined if label is empty (optional)
      await onApply(label.trim() || undefined);
      // Parent component handles closing modal and navigation
    } catch (err) {
      // Error handling is done in parent component via toast
      console.error("Error applying changes:", err);
      setLoading(false);
    }
  };

  // Handle keyboard events
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  };

  const isFormValid = !error; // Label is optional

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="sm:max-w-[520px] p-0 gap-0"
        onEscapeKeyDown={() => !loading && onClose()}
        onPointerDownOutside={(e) => loading && e.preventDefault()}
      >
        {loading ? (
          /* Loading State */
          <div className="flex flex-col items-center justify-center py-16 px-6">
            <Loader2 className="h-12 w-12 text-brand animate-spin mb-4" />
            <h3 className="text-xl font-display font-semibold text-neutral-dark mb-2">
              Replacing Headlines
            </h3>
          </div>
        ) : (
          <>
            {/* Header */}
            <DialogHeader className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <DialogTitle
                  id="modal-title"
                  className="text-xl font-display font-semibold text-neutral-dark"
                >
                  Apply Changes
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
            <form onSubmit={handleSubmit} className="px-6 py-6">
              <div className="space-y-4">
                {/* Selection count */}
                <p className="text-sm text-neutral-medium">
                  Applying changes to {selectedCount} {itemType}
                </p>

                {/* Label input */}
                <div className="space-y-2">
                  <label
                    htmlFor="label-input"
                    className="text-sm font-medium text-neutral-dark block"
                  >
                    Label name <span className="text-neutral-medium">(Optional)</span>
                  </label>
                  <Input
                    id="label-input"
                    ref={inputRef}
                    type="text"
                    value={label}
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                    onKeyDown={handleKeyDown}
                    placeholder="Enter label name"
                    disabled={loading}
                    className={`h-10 ${
                      error
                        ? "border-red-500 bg-red-50 focus-visible:ring-red-500"
                        : "border-gray-300 focus-visible:border-brand focus-visible:ring-brand/20"
                    }`}
                    aria-required="false"
                    aria-invalid={!!error}
                    aria-describedby={error ? "label-error" : "label-helper"}
                    maxLength={50}
                  />
                  {error ? (
                    <p
                      id="label-error"
                      className="text-xs text-red-500"
                      role="alert"
                      aria-live="polite"
                    >
                      {error}
                    </p>
                  ) : (
                    <p
                      id="label-helper"
                      className="text-xs text-neutral-medium"
                    >
                      Add a label to track these changes in your reports
                    </p>
                  )}
                  {label.length > 40 && !error && (
                    <p className="text-xs text-neutral-medium text-right">
                      {label.length}/50 characters
                    </p>
                  )}
                </div>
              </div>
            </form>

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
                  onClick={handleSubmit}
                  disabled={!isFormValid || loading}
                  className="h-9 min-w-[130px] font-display text-sm font-medium bg-brand hover:bg-brand-600 text-white disabled:bg-gray-300 disabled:cursor-not-allowed disabled:text-gray-500"
                >
                  {loading ? "Applying..." : "Apply Changes"}
                </Button>
              </div>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

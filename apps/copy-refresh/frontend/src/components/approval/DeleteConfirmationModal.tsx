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
import { X } from "lucide-react";
import type { HeadlineData } from "@/types";

interface DeleteConfirmationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedAssets: HeadlineData[];
  onConfirm: (label?: string) => Promise<void>;
  onCancel: () => void;
}

export function DeleteConfirmationModal({
  open,
  onOpenChange,
  selectedAssets,
  onConfirm,
  onCancel,
}: DeleteConfirmationModalProps) {
  const [label, setLabel] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset state when modal closes
  useEffect(() => {
    if (!open) {
      setLabel("");
    }
  }, [open]);

  const handleConfirm = async () => {
    await onConfirm(label.trim() || undefined);
    setLabel(""); // Reset after confirmation
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] p-0 gap-0">
        {/* Header */}
        <DialogHeader className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-display font-semibold text-neutral-dark">
              Remove Headlines
            </DialogTitle>
            <button
              onClick={onCancel}
              className="text-2xl text-neutral-medium hover:text-neutral-dark transition-colors"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </DialogHeader>

        {/* Content */}
        <div className="px-6 py-6">
          <div className="space-y-4">
            {/* Warning message */}
            <p className="text-sm text-neutral-medium">
              You are about to remove {selectedAssets.length} headline
              {selectedAssets.length !== 1 ? "s" : ""}. This action cannot be
              undone.
            </p>

            {/* List of headlines to be deleted */}
            <div className="max-h-[200px] overflow-y-auto border rounded-md p-3 bg-gray-50">
              <div className="space-y-2 text-sm text-gray-700">
                {selectedAssets.map((asset) => (
                  <div key={asset.id} className="truncate">
                    {asset.text} | Ad {asset.adId}
                  </div>
                ))}
              </div>
            </div>

            {/* Optional label field */}
            <div className="space-y-2">
              <label
                htmlFor="delete-label"
                className="text-sm font-medium text-neutral-dark block"
              >
                Label ads (Optional)
              </label>
              <Input
                id="delete-label"
                ref={inputRef}
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g., removed-low-ctr, removed-duplicate"
                className="h-10 border-gray-300 focus-visible:border-brand focus-visible:ring-brand/20"
                maxLength={50}
              />
              <p className="text-xs text-neutral-medium">
                Add a label to track why these headlines were removed (for audit
                trail)
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <DialogFooter className="px-6 py-4 border-t border-gray-200">
          <div className="flex items-center justify-between w-full gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="h-9 min-w-[100px] font-display text-sm border-gray-300 hover:bg-gray-50 hover:border-gray-400"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirm}
              className="h-9 min-w-[130px] font-display text-sm font-medium bg-red-600 hover:bg-red-700 text-white"
            >
              Remove Headlines
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

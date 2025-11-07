import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { HeadlineData } from "@/types";

interface DeleteConfirmationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedAssets: HeadlineData[];
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}

export function DeleteConfirmationModal({
  open,
  onOpenChange,
  selectedAssets,
  onConfirm,
  onCancel,
}: DeleteConfirmationModalProps) {
  const handleConfirm = async () => {
    await onConfirm();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Delete Headlines?</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete {selectedAssets.length} headline
            {selectedAssets.length !== 1 ? "s" : ""}? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {/* List of headlines to be deleted */}
        <div className="px-6 py-4">
          <div className="max-h-[200px] overflow-y-auto border rounded-md p-3 bg-gray-50">
            <ul className="space-y-1 text-sm text-gray-700">
              {selectedAssets.map((asset) => (
                <li key={asset.id} className="truncate">
                  • {asset.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

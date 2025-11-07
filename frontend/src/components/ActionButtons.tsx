import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ActionButtonsProps {
  selectedCount: number;
  onDeleteHeadlines: () => void;
  onApplyReplacements: () => void;
  onStartABTest: () => void;
}

export default function ActionButtons({
  selectedCount,
  onDeleteHeadlines,
  onApplyReplacements,
  onStartABTest,
}: ActionButtonsProps) {
  return (
    <div className="flex justify-between items-center w-full px-8 py-4 bg-white border-t border-gray-300">
      {/* Left: Delete Headlines Button */}
      <Button
        onClick={onDeleteHeadlines}
        disabled={selectedCount === 0}
        className="bg-red-600 hover:bg-red-700 text-white h-11 px-6 py-2.5"
      >
        <Trash2 className="w-4 h-4 mr-2" />
        Delete Headlines
      </Button>

      {/* Right: Apply and Create buttons */}
      <div className="flex gap-4">
        <Button
          variant="outline"
          onClick={onApplyReplacements}
          disabled={selectedCount === 0}
          className="bg-white hover:bg-gray-50 border border-gray-400 h-11 px-6 py-2.5"
        >
          Apply Direct
        </Button>

        <Button
          variant="default"
          onClick={onStartABTest}
          disabled={selectedCount === 0}
          className="h-11 px-6 py-2.5"
        >
          Create A/B Tests
        </Button>
      </div>
    </div>
  );
}

import { Button } from "@/components/ui/button";

interface ActionButtonsProps {
  selectedCount: number;
  onApplyReplacements: () => void;
  onStartABTest: () => void;
}

export default function ActionButtons({
  selectedCount,
  onApplyReplacements,
  onStartABTest,
}: ActionButtonsProps) {
  return (
    <div className="flex justify-end items-center w-full px-8 py-4 bg-white border-t border-gray-300">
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

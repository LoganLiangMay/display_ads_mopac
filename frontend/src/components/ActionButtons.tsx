import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ActionButtonsProps {
  selectedCount: number;
  onApplyReplacements: () => void;
  onStartABTest: () => void;
  // Pagination props (optional - only shown if provided)
  currentPage?: number;
  totalPages?: number;
  onPreviousPage?: () => void;
  onNextPage?: () => void;
}

export default function ActionButtons({
  selectedCount,
  onApplyReplacements,
  onStartABTest,
  currentPage,
  totalPages,
  onPreviousPage,
  onNextPage,
}: ActionButtonsProps) {
  const showPagination =
    currentPage !== undefined &&
    totalPages !== undefined &&
    totalPages > 1 &&
    onPreviousPage !== undefined &&
    onNextPage !== undefined;

  return (
    <div className="flex justify-end items-center w-full px-8 py-4 bg-white border-t border-gray-300 shrink-0">
      {/* Buttons on the right */}
      <div className="flex gap-4">
        <Button
          size="lg"
          onClick={onStartABTest}
          disabled={selectedCount === 0}
          className={
            selectedCount === 0
              ? "bg-gray-300 text-gray-500 cursor-not-allowed text-base px-8 py-3"
              : "bg-blue-400 hover:bg-blue-500 text-white text-base px-8 py-3"
          }
        >
          A/B Test
        </Button>

        <Button
          size="lg"
          onClick={onApplyReplacements}
          disabled={selectedCount === 0}
          className={
            selectedCount === 0
              ? "bg-gray-300 text-gray-500 cursor-not-allowed text-base px-8 py-3"
              : "bg-blue-600 hover:bg-blue-700 text-white text-base px-8 py-3"
          }
        >
          Apply
        </Button>
      </div>
    </div>
  );
}

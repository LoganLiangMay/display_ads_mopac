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
          variant="outline"
          onClick={onApplyReplacements}
          disabled={selectedCount === 0}
          className="bg-white hover:bg-gray-50 border border-gray-400 h-11 px-6 py-2.5"
        >
          Apply
        </Button>

        <Button
          variant="default"
          onClick={onStartABTest}
          disabled={selectedCount === 0}
          className="h-11 px-6 py-2.5"
        >
          A/B Test
        </Button>
      </div>
    </div>
  );
}

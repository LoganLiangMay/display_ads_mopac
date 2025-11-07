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
    <div className="flex justify-between items-center w-full px-8 py-4 bg-white border-t border-gray-300">
      {/* Left: Pagination controls (if applicable) */}
      {showPagination ? (
        <div className="flex items-center gap-3">
          <div className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={onPreviousPage}
              disabled={currentPage === 1}
              className="h-10 w-10 p-0"
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onNextPage}
              disabled={currentPage === totalPages}
              className="h-10 w-10 p-0"
            >
              <ChevronRight className="h-6 w-6" />
            </Button>
          </div>
        </div>
      ) : (
        <div />
      )}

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

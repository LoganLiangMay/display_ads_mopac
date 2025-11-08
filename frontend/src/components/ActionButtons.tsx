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
    onPreviousPage !== undefined &&
    onNextPage !== undefined;

  return (
    <>
      {/* Pagination Bar */}
      {showPagination && (
        <div className="w-full px-8 py-2 bg-white shrink-0">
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
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onNextPage}
                disabled={currentPage === totalPages}
                className="h-10 w-10 p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons Bar */}
      <div className="flex justify-end items-center w-full px-8 py-2 bg-white shrink-0">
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
    </>
  );
}

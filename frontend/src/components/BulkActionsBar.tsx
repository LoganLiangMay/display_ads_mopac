import React from 'react';
import { Button } from './ui/button';

interface BulkActionsBarProps {
  selectedCount: number;
  onClear: () => void;
  onNext: () => void;
}

/**
 * BulkActionsBar Component
 * Sticky bottom bar that appears when assets are selected
 * Shows selection count, Clear link, and Next button
 * Story 3.5.9 AC 9, 10
 */
const BulkActionsBar: React.FC<BulkActionsBarProps> = ({
  selectedCount,
  onClear,
  onNext
}) => {
  if (selectedCount === 0) {
    return null;
  }

  return (
    <div className="sticky bottom-0 border-t border-gray-200 bg-white px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <p className="text-sm text-gray-600 font-medium">
          {selectedCount} asset{selectedCount !== 1 ? 's' : ''} selected
        </p>
        <button
          onClick={onClear}
          className="text-sm text-blue-600 hover:underline cursor-pointer"
        >
          Clear
        </button>
      </div>
      <Button
        onClick={onNext}
        disabled={selectedCount === 0}
        size="default"
        className="min-w-[120px]"
      >
        Next
      </Button>
    </div>
  );
};

export default BulkActionsBar;

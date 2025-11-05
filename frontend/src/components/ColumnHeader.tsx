/**
 * Column Header Component with Tooltips and Sorting
 * Used in AdaptivePerformanceTable for sortable column headers
 */

import React from 'react';
import { Tooltip } from './ui/tooltip';
import type { SortDirection } from '../utils/sortAssets';

interface ColumnHeaderProps {
  label: string;
  tooltip?: string;
  sortable: boolean;
  sortDirection?: SortDirection | null;
  isActive: boolean;
  onSort?: () => void;
}

export function ColumnHeader({
  label,
  tooltip,
  sortable,
  sortDirection,
  isActive,
  onSort
}: ColumnHeaderProps) {
  const handleClick = () => {
    if (sortable && onSort) {
      onSort();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (sortable && onSort && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onSort();
    }
  };

  const headerContent = (
    <div
      className={`flex items-center gap-1 ${sortable ? 'cursor-pointer select-none hover:text-gray-900' : ''}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role={sortable ? 'button' : undefined}
      tabIndex={sortable ? 0 : undefined}
      aria-label={sortable ? `Sort by ${label}` : label}
    >
      <span>{label}</span>
      {sortable && (
        <span className="flex flex-col text-xs leading-none">
          {isActive && sortDirection === 'asc' ? (
            <span className="text-gray-900">▲</span>
          ) : (
            <span className="text-gray-400">▲</span>
          )}
          {isActive && sortDirection === 'desc' ? (
            <span className="text-gray-900 -mt-1">▼</span>
          ) : (
            <span className="text-gray-400 -mt-1">▼</span>
          )}
        </span>
      )}
    </div>
  );

  if (tooltip) {
    return (
      <Tooltip content={tooltip}>
        {headerContent}
      </Tooltip>
    );
  }

  return headerContent;
}

import { X } from 'lucide-react';
import type { Filter } from '../types';

interface FilterChipProps {
  filter: Filter;
  onRemove: (filterId: number) => void;
  onEdit?: (filterId: number) => void;
}

export default function FilterChip({ filter, onRemove, onEdit }: FilterChipProps) {
  const formatFilterDisplay = (filter: Filter): string => {
    const { metric, operator, value, unit } = filter;

    if (metric === 'Category' && Array.isArray(value)) {
      if (value.length <= 3) {
        return `Category: ${value.join(', ')}`;
      }
      return `Category: ${value.length} selected`;
    }

    // Convert ROAS from decimal to percentage for display (e.g., 2.5 -> 250%)
    const displayValue = metric === 'ROAS' && typeof value === 'number'
      ? Math.round(value * 100)
      : value;

    const unitDisplay = unit || '';
    return `${metric} ${operator} ${displayValue}${unitDisplay}`;
  };

  return (
    <button
      onClick={() => onEdit?.(filter.id)}
      className="inline-flex items-center gap-2 h-8 px-3 bg-[#e8f0fe] text-[#1a73e8] rounded-full text-sm font-medium hover:bg-[#d2e3fc] transition-colors"
    >
      <span>{formatFilterDisplay(filter)}</span>
      <X
        className="h-4 w-4 cursor-pointer hover:text-[#174ea6]"
        onClick={(e) => {
          e.stopPropagation();
          onRemove(filter.id);
        }}
      />
    </button>
  );
}

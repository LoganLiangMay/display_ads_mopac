import { X } from 'lucide-react';
import type { Filter } from '../types';

interface FilterChipProps {
  filter: Filter;
  onRemove: (filterId: number) => void;
  onEdit?: (filterId: number) => void;
}

// Text-based operators (dimensions)
const TEXT_OPERATORS = ['contains', 'does not contain', 'equals', 'does not equal'];

export default function FilterChip({ filter, onRemove, onEdit }: FilterChipProps) {
  const formatFilterDisplay = (filter: Filter): string => {
    const { metric, operator, value, unit } = filter;

    if (metric === 'Category' && Array.isArray(value)) {
      if (value.length <= 3) {
        return `Category: ${value.join(', ')}`;
      }
      return `Category: ${value.length} selected`;
    }

    // Check if this is a text-based filter
    const isTextFilter = TEXT_OPERATORS.includes(operator);

    // Convert ROAS from decimal to percentage for display (e.g., 2.5 -> 250%)
    const displayValue = metric === 'ROAS' && typeof value === 'number'
      ? Math.round(value * 100)
      : value;

    const unitDisplay = unit || '';

    // Format display based on filter type
    if (isTextFilter) {
      // For text filters: "Campaign contains Brand"
      return `${metric} ${operator} ${displayValue}`;
    } else {
      // For numeric filters: "Impressions > 1000"
      return `${metric} ${operator} ${displayValue}${unitDisplay}`;
    }
  };

  return (
    <button
      onClick={() => onEdit?.(filter.id)}
      className="inline-flex items-center gap-2 h-8 px-3 bg-[#e8f0fe] text-[#1a73e8] border border-[#1a73e8]/20 rounded-full text-sm font-medium hover:bg-[#d2e3fc] hover:border-[#1a73e8]/30 transition-colors"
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

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from './ui/button';
import FilterChip from './FilterChip';
import FilterConfigModal from './FilterConfigModal';
import ResultCount from './ResultCount';
import type { Filter } from '../types';

interface FilterBarProps {
  activeFilters: Filter[];
  onAddFilter: (filter: Filter) => void;
  onRemoveFilter: (filterId: string) => void;
  onClearAllFilters: () => void;
  filteredCount: number;
  totalCount: number;
}

const AVAILABLE_METRICS = [
  'Impressions',
  'Clicks',
  'Conversions',
  'CTR',
  'ROAS',
  'Category',
  'CVR',
  'CPC',
  'CPA',
  'Revenue',
  'Spend',
];

export default function FilterBar({
  activeFilters,
  onAddFilter,
  onRemoveFilter,
  onClearAllFilters,
  filteredCount,
  totalCount,
}: FilterBarProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleMetricSelect = (metric: string) => {
    setSelectedMetric(metric);
    setIsDropdownOpen(false);
    setIsModalOpen(true);
  };

  const handleApplyFilter = (operator: string, value: string) => {
    if (!selectedMetric) return;

    const unit = ['Efficiency', 'CTR', 'CVR'].includes(selectedMetric)
      ? '%'
      : ['CPC', 'CPA', 'Revenue', 'Spend'].includes(selectedMetric)
      ? '$'
      : undefined;

    const newFilter: Filter = {
      id: `${selectedMetric}-${Date.now()}`,
      metric: selectedMetric,
      operator,
      value: parseFloat(value) || 0,
      unit,
    };

    onAddFilter(newFilter);
    setIsModalOpen(false);
    setSelectedMetric(null);
  };

  return (
    <div className="bg-[#f5f5f5] px-4 py-3 border-b border-[#dadce0]">
      <div className="flex items-center justify-between mb-3">
        <div className="relative">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="h-8 bg-white border-[#dadce0] text-[#5f6368] hover:bg-[#f8f9fa] rounded-full px-3"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add filter
          </Button>

          {isDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsDropdownOpen(false)}
              />
              <div className="absolute top-full left-0 mt-1 w-[160px] bg-white border border-[#dadce0] rounded-md shadow-lg z-20 py-1">
                {AVAILABLE_METRICS.map((metric) => (
                  <button
                    key={metric}
                    onClick={() => handleMetricSelect(metric)}
                    className="w-full text-left px-4 py-2 text-sm text-[#202124] hover:bg-[#f8f9fa] transition-colors"
                  >
                    {metric}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {activeFilters.length > 0 && (
          <button
            onClick={onClearAllFilters}
            className="text-sm text-[#1a73e8] hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {activeFilters.map((filter) => (
            <FilterChip
              key={filter.id}
              filter={filter}
              onRemove={onRemoveFilter}
            />
          ))}
        </div>
      )}

      <ResultCount filteredCount={filteredCount} totalCount={totalCount} />

      {selectedMetric && (
        <FilterConfigModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedMetric(null);
          }}
          metric={selectedMetric}
          onApply={handleApplyFilter}
        />
      )}
    </div>
  );
}

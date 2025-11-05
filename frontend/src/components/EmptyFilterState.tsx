import { Search } from 'lucide-react';
import { Button } from './ui/button';

interface EmptyFilterStateProps {
  onClearFilters: () => void;
}

export default function EmptyFilterState({ onClearFilters }: EmptyFilterStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <Search className="h-8 w-8 text-[#9aa0a6] mb-4" />
      <h3 className="text-base text-[#202124] mb-2 font-medium">
        No assets match your filters
      </h3>
      <p className="text-sm text-[#5f6368] mb-6">
        Try adjusting your filter criteria
      </p>
      <Button
        variant="outline"
        onClick={onClearFilters}
        className="bg-white"
      >
        Clear Filters
      </Button>
    </div>
  );
}

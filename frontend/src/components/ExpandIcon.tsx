import { ChevronRight, ChevronDown } from 'lucide-react';

interface ExpandIconProps {
  isExpanded: boolean;
  onClick: () => void;
}

export function ExpandIcon({ isExpanded, onClick }: ExpandIconProps) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="w-8 h-8 flex items-center justify-center text-[#5f6368] hover:text-[#202124] hover:bg-[#f8f9fa] rounded transition-colors cursor-pointer"
      aria-label={isExpanded ? 'Collapse category' : 'Expand category'}
      aria-expanded={isExpanded}
    >
      {isExpanded ? (
        <ChevronDown className="w-4 h-4" />
      ) : (
        <ChevronRight className="w-4 h-4" />
      )}
    </button>
  );
}

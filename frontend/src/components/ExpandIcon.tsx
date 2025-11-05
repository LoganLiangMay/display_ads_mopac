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
      className="w-10 h-full flex items-center justify-center text-gray-600 hover:text-gray-400 transition-colors cursor-pointer"
      aria-label={isExpanded ? 'Collapse category' : 'Expand category'}
      aria-expanded={isExpanded}
    >
      {isExpanded ? (
        <ChevronDown className="w-3.5 h-3.5" />
      ) : (
        <ChevronRight className="w-3.5 h-3.5" />
      )}
    </button>
  );
}

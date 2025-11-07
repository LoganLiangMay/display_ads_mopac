import { Card, CardContent } from '../ui/card';
import { cn } from '../../lib/utils';
import type { Variant, VariantType } from '../../types';

interface VariantCardProps {
  variant: Variant;
  isSelected: boolean;
  onToggle: () => void;
}

// Color-coded badge styles per AC3
const variantTypeBadgeStyles: Record<VariantType, string> = {
  'same-length': 'bg-gray-200 text-gray-700',
  'emotional': 'bg-pink-200 text-pink-700',
  'benefit-focused': 'bg-green-200 text-green-700',
  'question': 'bg-purple-200 text-purple-700',
  'urgency': 'bg-orange-200 text-orange-700',
};

// Display labels for variant types
const variantTypeLabels: Record<VariantType, string> = {
  'same-length': 'Same Length',
  'emotional': 'Emotional',
  'benefit-focused': 'Benefit-Focused',
  'question': 'Question',
  'urgency': 'Urgency',
};

export function VariantCard({ variant, isSelected, onToggle }: VariantCardProps) {
  return (
    <Card
      className={cn(
        'cursor-pointer transition-all hover:shadow-md',
        isSelected && 'ring-2 ring-blue-500'
      )}
      onClick={onToggle}
    >
      <CardContent className="p-4 space-y-3">
        {/* Type Badge */}
        <div className="flex items-start justify-between gap-2">
          <span
            className={cn(
              'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
              variantTypeBadgeStyles[variant.variantType]
            )}
          >
            {variantTypeLabels[variant.variantType]}
          </span>

          {/* Selection Checkbox */}
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggle}
            onClick={(e) => e.stopPropagation()} // Prevent double toggle
            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
        </div>

        {/* Variant Text (line-clamp 3) */}
        <p className="text-sm text-gray-900 line-clamp-3">
          {variant.variantText}
        </p>

        {/* Character Count */}
        <div className="text-xs text-gray-500">
          {variant.characterCount} characters
        </div>
      </CardContent>
    </Card>
  );
}

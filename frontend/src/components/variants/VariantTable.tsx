import { VariantCard } from './VariantCard';
import type { Variant } from '../../types';

interface VariantTableProps {
  variants: Variant[];
  selectedVariants: string[];
  onToggleVariant: (variantId: string) => void;
}

export function VariantTable({
  variants,
  selectedVariants,
  onToggleVariant,
}: VariantTableProps) {
  if (variants.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        No variants generated yet. Click "Generate More Variants" to start.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {variants.map((variant) => (
        <VariantCard
          key={variant.id}
          variant={variant}
          isSelected={selectedVariants.includes(variant.id)}
          onToggle={() => onToggleVariant(variant.id)}
        />
      ))}
    </div>
  );
}

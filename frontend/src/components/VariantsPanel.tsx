import { useMemo } from 'react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import type { HeadlineData, Variant } from '@/types';

interface VariantsPanelProps {
  headlines: HeadlineData[];
  variants: Variant[];
  selectedVariants: Set<number>;
  onSelectVariant: (selectedIds: Set<number>) => void;
}

export default function VariantsPanel({
  headlines,
  variants,
  selectedVariants,
  onSelectVariant,
}: VariantsPanelProps) {
  // Group variants by original asset ID
  const variantsByAsset = useMemo(() => {
    const grouped: Record<number, Variant[]> = {};

    variants.forEach(variant => {
      if (!grouped[variant.originalAssetId]) {
        grouped[variant.originalAssetId] = [];
      }
      grouped[variant.originalAssetId].push(variant);
    });

    // Sort variants within each group by ID to ensure consistent ordering
    Object.keys(grouped).forEach(assetId => {
      grouped[Number(assetId)].sort((a, b) => a.id - b.id);
    });

    return grouped;
  }, [variants]);

  // Selection handlers
  const handleSelectVariant = (variantId: number) => {
    const newSelected = new Set(selectedVariants);
    if (newSelected.has(variantId)) {
      newSelected.delete(variantId);
    } else {
      newSelected.add(variantId);
    }
    onSelectVariant(newSelected);
  };

  return (
    <div className="pr-6 pb-6">
      <Table className="w-full border-collapse">
        <TableHeader>
          <TableRow className="sticky top-0 bg-white z-30 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-gray-200 after:z-10">
            {/* Variant 1 */}
            <TableHead
              className="whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-700 text-center uppercase tracking-wide bg-white border-r border-gray-300"
              style={{ width: '33.33%' }}
            >
              Variant 1
            </TableHead>

            {/* Variant 2 */}
            <TableHead
              className="whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-700 text-center uppercase tracking-wide bg-white border-r border-gray-300"
              style={{ width: '33.33%' }}
            >
              Variant 2
            </TableHead>

            {/* Variant 3 */}
            <TableHead
              className="whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-700 text-center uppercase tracking-wide bg-white border-r border-gray-300"
              style={{ width: '33.33%' }}
            >
              Variant 3
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {headlines.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={3}
                className="text-center py-8 text-gray-500"
              >
                No variants available
              </TableCell>
            </TableRow>
          ) : (
            headlines.map((headline) => {
              const assetVariants = variantsByAsset[headline.id] || [];
              const variant1 = assetVariants[0];
              const variant2 = assetVariants[1];
              const variant3 = assetVariants[2];
              const hasAnyVariant = variant1 || variant2 || variant3;

              return (
                <TableRow
                  key={headline.id}
                  className="hover:bg-blue-50 group bg-white border-b border-gray-100 transition-colors"
                  style={{ height: '72px' }}
                >
                  {/* Variant 1 */}
                  <TableCell
                    className="px-4 py-3 text-sm text-gray-900 bg-white group-hover:bg-blue-50 border-r border-gray-300 align-top"
                    style={{ width: '33.33%', verticalAlign: 'top' }}
                  >
                    {variant1 ? (
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={selectedVariants.has(variant1.id)}
                          onCheckedChange={() => handleSelectVariant(variant1.id)}
                          aria-label={`Select variant ${variant1.id}`}
                          className="mt-0.5"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900 leading-relaxed break-words">
                            {variant1.variantText}
                          </p>
                          {variant1.variantType && (
                            <span className="inline-block mt-2 px-2 py-0.5 text-xs font-medium rounded bg-blue-100 text-blue-800">
                              {variant1.variantType}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      !hasAnyVariant && (
                        <div className="text-center py-4 text-gray-400 text-sm italic">
                          Generating variants...
                        </div>
                      )
                    )}
                  </TableCell>

                  {/* Variant 2 */}
                  <TableCell
                    className="px-4 py-3 text-sm text-gray-900 bg-white group-hover:bg-blue-50 border-r border-gray-300 align-top"
                    style={{ width: '33.33%', verticalAlign: 'top' }}
                  >
                    {variant2 && (
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={selectedVariants.has(variant2.id)}
                          onCheckedChange={() => handleSelectVariant(variant2.id)}
                          aria-label={`Select variant ${variant2.id}`}
                          className="mt-0.5"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900 leading-relaxed break-words">
                            {variant2.variantText}
                          </p>
                          {variant2.variantType && (
                            <span className="inline-block mt-2 px-2 py-0.5 text-xs font-medium rounded bg-blue-100 text-blue-800">
                              {variant2.variantType}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </TableCell>

                  {/* Variant 3 */}
                  <TableCell
                    className="px-4 py-3 text-sm text-gray-900 bg-white group-hover:bg-blue-50 border-r border-gray-300 align-top"
                    style={{ width: '33.33%', verticalAlign: 'top' }}
                  >
                    {variant3 && (
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={selectedVariants.has(variant3.id)}
                          onCheckedChange={() => handleSelectVariant(variant3.id)}
                          aria-label={`Select variant ${variant3.id}`}
                          className="mt-0.5"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900 leading-relaxed break-words">
                            {variant3.variantText}
                          </p>
                          {variant3.variantType && (
                            <span className="inline-block mt-2 px-2 py-0.5 text-xs font-medium rounded bg-blue-100 text-blue-800">
                              {variant3.variantType}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}

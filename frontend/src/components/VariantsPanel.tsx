import { useMemo } from 'react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { Radio } from '@/components/ui/radio';
import { Checkbox } from '@/components/ui/checkbox';
import type { HeadlineData, Variant } from '@/types';

interface VariantsPanelProps {
  headlines: HeadlineData[]; // Currently visible (paginated) headlines
  allHeadlines?: HeadlineData[]; // All headlines (for select all functionality)
  variants: Variant[];
  selectedVariants: Map<number, number>; // originalAssetId -> variantId
  onSelectVariant: (selectedIds: Map<number, number>) => void;
}

export default function VariantsPanel({
  headlines,
  allHeadlines,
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

  // Selection handlers - only one variant per row (originalAssetId)
  const handleSelectVariant = (variantId: number, originalAssetId: number) => {
    const newSelected = new Map(selectedVariants);
    const currentlySelected = newSelected.get(originalAssetId);

    if (currentlySelected === variantId) {
      // Clicking the same variant - deselect it
      newSelected.delete(originalAssetId);
    } else {
      // Select this variant (replaces any previous selection for this row)
      newSelected.set(originalAssetId, variantId);
    }

    onSelectVariant(newSelected);
  };

  // Handle select all for variant 1 - selects first variant for ALL headlines (including paginated)
  const handleSelectAllVariant1 = (checked: boolean) => {
    const newSelected = new Map(selectedVariants);

    // Use allHeadlines if available (for selecting across all pages), otherwise use headlines
    const headlinesToSelect = allHeadlines || headlines;

    if (checked) {
      // Select variant 1 for all headlines
      headlinesToSelect.forEach(headline => {
        const assetVariants = variantsByAsset[headline.id] || [];
        const variant1 = assetVariants[0];
        if (variant1) {
          newSelected.set(headline.id, variant1.id);
        }
      });
    } else {
      // Deselect all
      newSelected.clear();
    }

    onSelectVariant(newSelected);
  };

  // Check if all visible headlines have variant 1 selected
  const allVariant1Selected = useMemo(() => {
    return headlines.length > 0 && headlines.every(headline => {
      const assetVariants = variantsByAsset[headline.id] || [];
      const variant1 = assetVariants[0];
      return variant1 && selectedVariants.get(headline.id) === variant1.id;
    });
  }, [headlines, variantsByAsset, selectedVariants]);

  return (
    <div className="pb-6">
      <Table className="w-full border-collapse">
        <TableHeader>
          <TableRow className="sticky top-0 bg-white z-30 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-gray-200 after:z-10">
            {/* Variant 1 */}
            <TableHead
              className="whitespace-nowrap px-4 py-3 text-xs font-medium text-gray-700 text-center uppercase tracking-wide bg-white border-r border-gray-300"
              style={{ width: '33.33%' }}
            >
              <div className="flex items-center justify-center gap-2">
                <Checkbox
                  checked={allVariant1Selected}
                  onCheckedChange={handleSelectAllVariant1}
                  aria-label="Select all variant 1"
                />
                <span>Variant 1</span>
              </div>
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
            headlines.map((headline, index) => {
              const assetVariants = variantsByAsset[headline.id] || [];
              const variant1 = assetVariants[0];
              const variant2 = assetVariants[1];
              const variant3 = assetVariants[2];
              const hasAnyVariant = variant1 || variant2 || variant3;

              return (
                <TableRow
                  key={headline.id}
                  className={`hover:bg-gray-100 group ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} border-b border-gray-100 transition-colors h-[72px]`}
                >
                  {/* Variant 1 */}
                  <TableCell
                    className={`px-4 py-3 text-sm text-gray-900 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} group-hover:bg-gray-100 border-r border-gray-300 align-middle`}
                    style={{ width: '33.33%', verticalAlign: 'middle' }}
                  >
                    {variant1 ? (
                      <div className="flex items-center gap-3">
                        <Radio
                          name={`variant-row-${headline.id}`}
                          value={`${variant1.id}`}
                          checked={selectedVariants.get(headline.id) === variant1.id}
                          onCheckedChange={() => handleSelectVariant(variant1.id, headline.id)}
                          aria-label={`Select variant ${variant1.id}`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900 leading-relaxed break-words">
                            {variant1.variantText}
                          </p>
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
                    className={`px-4 py-3 text-sm text-gray-900 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} group-hover:bg-gray-100 border-r border-gray-300 align-middle`}
                    style={{ width: '33.33%', verticalAlign: 'middle' }}
                  >
                    {variant2 && (
                      <div className="flex items-center gap-3">
                        <Radio
                          name={`variant-row-${headline.id}`}
                          value={`${variant2.id}`}
                          checked={selectedVariants.get(headline.id) === variant2.id}
                          onCheckedChange={() => handleSelectVariant(variant2.id, headline.id)}
                          aria-label={`Select variant ${variant2.id}`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900 leading-relaxed break-words">
                            {variant2.variantText}
                          </p>
                        </div>
                      </div>
                    )}
                  </TableCell>

                  {/* Variant 3 */}
                  <TableCell
                    className={`px-4 py-3 text-sm text-gray-900 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} group-hover:bg-gray-100 border-r border-gray-300 align-middle`}
                    style={{ width: '33.33%', verticalAlign: 'middle' }}
                  >
                    {variant3 && (
                      <div className="flex items-center gap-3">
                        <Radio
                          name={`variant-row-${headline.id}`}
                          value={`${variant3.id}`}
                          checked={selectedVariants.get(headline.id) === variant3.id}
                          onCheckedChange={() => handleSelectVariant(variant3.id, headline.id)}
                          aria-label={`Select variant ${variant3.id}`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900 leading-relaxed break-words">
                            {variant3.variantText}
                          </p>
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

import { useMemo } from "react";
import type { MouseEvent } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Radio } from "@/components/ui/radio";
import type { HeadlineData, Variant } from "@/types";

interface AIVariantsNewHeadlinesPanelProps {
  headlines: HeadlineData[]; // Currently visible (paginated) headlines
  allHeadlines?: HeadlineData[]; // All headlines (for select all functionality)
  variants: Variant[];
  selectedVariants: Map<number, string>; // originalAssetId -> variantId (UUID string)
  onSelectVariant: (selectedIds: Map<number, string>) => void;
}

export default function AIVariantsNewHeadlinesPanel({
  headlines,
  allHeadlines,
  variants,
  selectedVariants,
  onSelectVariant,
}: AIVariantsNewHeadlinesPanelProps) {
  // Group variants by original asset ID
  const variantsByAsset = useMemo(() => {
    const grouped: Record<number, Variant[]> = {};

    variants.forEach((variant) => {
      if (!grouped[variant.originalAssetId]) {
        grouped[variant.originalAssetId] = [];
      }
      grouped[variant.originalAssetId].push(variant);
    });

    // Sort variants within each group by ID to ensure consistent ordering
    Object.keys(grouped).forEach((assetIdStr) => {
      const assetId = Number(assetIdStr);
      grouped[assetId].sort((a, b) => {
        // Handle both string (UUID) and number IDs
        const aId = String(a.id);
        const bId = String(b.id);
        return aId.localeCompare(bId);
      });
    });

    return grouped;
  }, [variants]);

  // Selection handlers - only one variant per row (originalAssetId)
  const handleSelectVariant = (variantId: string, originalAssetId: number) => {
    console.log("handleSelectVariant called:", { variantId, originalAssetId });
    const newSelected = new Map(selectedVariants);
    const currentlySelected = newSelected.get(originalAssetId);

    if (currentlySelected === variantId) {
      // Clicking the same variant - deselect it
      console.log("Deselecting variant");
      newSelected.delete(originalAssetId);
    } else {
      // Select this variant (replaces any previous selection for this row)
      console.log("Selecting variant");
      newSelected.set(originalAssetId, variantId);
    }

    onSelectVariant(newSelected);
  };

  // Select/Deselect all variants for a specific column (0 = Variant 1, 1 = Variant 2, 2 = Variant 3)
  const handleSelectAllVariants = (variantIndex: number) => {
    const newSelected = new Map(selectedVariants);
    const headlinesToSelect = allHeadlines || headlines;

    // Check if all variants in this column are already selected
    const allSelected = headlinesToSelect.every((headline) => {
      const assetVariants = variantsByAsset[headline.id] || [];
      const variant = assetVariants[variantIndex];
      if (!variant) return true; // Skip rows without this variant
      return selectedVariants.get(headline.id) === variant.id;
    });

    if (allSelected) {
      // Deselect all variants in this column
      headlinesToSelect.forEach((headline) => {
        const assetVariants = variantsByAsset[headline.id] || [];
        const variant = assetVariants[variantIndex];
        if (variant && selectedVariants.get(headline.id) === variant.id) {
          newSelected.delete(headline.id);
        }
      });
    } else {
      // Select all variants in this column
      headlinesToSelect.forEach((headline) => {
        const assetVariants = variantsByAsset[headline.id] || [];
        const variant = assetVariants[variantIndex];

        if (variant) {
          newSelected.set(headline.id, variant.id);
        }
      });
    }

    onSelectVariant(newSelected);
  };

  const handleCellMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    // Prevent text selection when clicking cells to toggle variants
    event.preventDefault();
  };

  return (
    <div className="pb-6">
      <Table className="w-full border-collapse" style={{ minWidth: "1000px" }}>
        <TableHeader>
          <TableRow className="sticky top-0 bg-white z-30 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-gray-200 after:z-10">
            {/* Variant 1 */}
            <TableHead
              className="whitespace-nowrap px-4 py-3 text-sm font-semibold text-neutral-dark text-left bg-white border-r border-gray-300"
              style={{ width: "33.33%" }}
            >
              <div className="flex items-center justify-between">
                <span>Variant 1</span>
                <button
                  onClick={() => handleSelectAllVariants(0)}
                  className="text-xs text-brand hover:text-brand-600 font-normal transition-colors"
                  style={{ cursor: "pointer" }}
                >
                  Select all
                </button>
              </div>
            </TableHead>

            {/* Variant 2 */}
            <TableHead
              className="whitespace-nowrap px-4 py-3 text-sm font-semibold text-neutral-dark text-left bg-white border-r border-gray-300"
              style={{ width: "33.33%" }}
            >
              <div className="flex items-center justify-between">
                <span>Variant 2</span>
                <button
                  onClick={() => handleSelectAllVariants(1)}
                  className="text-xs text-brand hover:text-brand-600 font-normal transition-colors"
                  style={{ cursor: "pointer" }}
                >
                  Select all
                </button>
              </div>
            </TableHead>

            {/* Variant 3 */}
            <TableHead
              className="whitespace-nowrap px-4 py-3 text-sm font-semibold text-neutral-dark text-left bg-white border-r border-gray-300"
              style={{ width: "33.33%" }}
            >
              <div className="flex items-center justify-between">
                <span>Variant 3</span>
                <button
                  onClick={() => handleSelectAllVariants(2)}
                  className="text-xs text-brand hover:text-brand-600 font-normal transition-colors"
                  style={{ cursor: "pointer" }}
                >
                  Select all
                </button>
              </div>
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {headlines.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="text-center py-8 text-gray-500">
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
                  className={`${
                    index % 2 === 0 ? "bg-brand-50" : "bg-white"
                  } border-b border-gray-100 h-[72px]`}
                >
                  {/* Variant 1 */}
                  <TableCell
                    className={`text-sm text-neutral-dark select-none ${
                      index % 2 === 0 ? "bg-brand-50" : "bg-white"
                    } hover:bg-brand-100 border-r border-gray-300 ${
                      variant1 ? "cursor-pointer" : ""
                    }`}
                    style={{ width: "33.33%", height: "72px" }}
                    onClick={
                      variant1
                        ? () => handleSelectVariant(variant1.id, headline.id)
                        : undefined
                    }
                  >
                    {variant1 ? (
                      <div
                        className="flex items-center gap-3 px-4 py-3 h-full"
                        onMouseDown={handleCellMouseDown}
                      >
                        <Radio
                          name={`variant-row-${headline.id}`}
                          value={`${variant1.id}`}
                          checked={
                            selectedVariants.get(headline.id) === variant1.id
                          }
                          onCheckedChange={() =>
                            handleSelectVariant(variant1.id, headline.id)
                          }
                          aria-label={`Select variant ${variant1.id}`}
                        />
                        <div className="flex-1">
                          <p className="text-sm text-brand font-medium whitespace-nowrap">
                            {variant1.variantText}
                          </p>
                        </div>
                      </div>
                    ) : (
                      !hasAnyVariant && (
                        <div className="text-center py-4 px-4 text-gray-400 text-sm italic h-full flex items-center justify-center">
                          Generating variants...
                        </div>
                      )
                    )}
                  </TableCell>

                  {/* Variant 2 */}
                  <TableCell
                    className={`text-sm text-neutral-dark select-none ${
                      index % 2 === 0 ? "bg-brand-50" : "bg-white"
                    } hover:bg-brand-100 border-r border-gray-300 ${
                      variant2 ? "cursor-pointer" : ""
                    }`}
                    style={{ width: "33.33%", height: "72px" }}
                    onClick={
                      variant2
                        ? () => handleSelectVariant(variant2.id, headline.id)
                        : undefined
                    }
                  >
                    {variant2 && (
                      <div
                        className="flex items-center gap-3 px-4 py-3 h-full"
                        onMouseDown={handleCellMouseDown}
                      >
                        <Radio
                          name={`variant-row-${headline.id}`}
                          value={`${variant2.id}`}
                          checked={
                            selectedVariants.get(headline.id) === variant2.id
                          }
                          onCheckedChange={() =>
                            handleSelectVariant(variant2.id, headline.id)
                          }
                          aria-label={`Select variant ${variant2.id}`}
                        />
                        <div className="flex-1">
                          <p className="text-sm text-brand font-medium whitespace-nowrap">
                            {variant2.variantText}
                          </p>
                        </div>
                      </div>
                    )}
                  </TableCell>

                  {/* Variant 3 */}
                  <TableCell
                    className={`text-sm text-neutral-dark select-none ${
                      index % 2 === 0 ? "bg-brand-50" : "bg-white"
                    } hover:bg-brand-100 border-r border-gray-300 ${
                      variant3 ? "cursor-pointer" : ""
                    }`}
                    style={{ width: "33.33%", height: "72px" }}
                    onClick={
                      variant3
                        ? () => handleSelectVariant(variant3.id, headline.id)
                        : undefined
                    }
                  >
                    {variant3 && (
                      <div
                        className="flex items-center gap-3 px-4 py-3 h-full"
                        onMouseDown={handleCellMouseDown}
                      >
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="flex justify-center"
                        >
                          <Radio
                            name={`variant-row-${headline.id}`}
                            value={`${variant3.id}`}
                            checked={
                              selectedVariants.get(headline.id) === variant3.id
                            }
                            onCheckedChange={() =>
                              handleSelectVariant(variant3.id, headline.id)
                            }
                            aria-label={`Select variant ${variant3.id}`}
                          />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-brand font-medium whitespace-nowrap">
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

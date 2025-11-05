import React, { useMemo } from 'react';
import { AdaptivePerformanceTable } from './AdaptivePerformanceTable';
import { categoriesToAssets } from '../utils/dataTransformations';
import type { CategoryData } from '../types';

interface CategoryViewTableProps {
  data: CategoryData[];
  onCategoryClick: (category: string) => void;
}

export default function CategoryViewTable({ data, onCategoryClick }: CategoryViewTableProps) {
  // Convert CategoryData to Asset format for adaptive table
  const assetData = useMemo(() => categoriesToAssets(data), [data]);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-gray-700">Performance by Category</h3>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <AdaptivePerformanceTable assets={assetData} />
      </div>

      <p className="text-sm text-gray-600 flex items-start gap-1 px-1">
        <span>💡</span>
        <span>Click a category to filter Asset View, or switch to Asset View tab to select individual headlines</span>
      </p>
    </div>
  );
}

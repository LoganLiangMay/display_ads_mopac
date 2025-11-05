import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/table';
import type { CategoryData } from '../types';

interface CategoryViewTableProps {
  data: CategoryData[];
  onCategoryClick: (category: string) => void;
}

export default function CategoryViewTable({ data, onCategoryClick }: CategoryViewTableProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-gray-700">Performance by Category</h3>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Impr.</TableHead>
              <TableHead className="text-right">Opp.</TableHead>
              <TableHead className="text-right">Efficiency</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row) => (
              <TableRow
                key={row.category}
                onClick={() => onCategoryClick(row.category)}
                className="cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <TableCell className="font-medium text-gray-900">{row.category}</TableCell>
                <TableCell className="text-right text-gray-700">{row.impressions.toLocaleString()}</TableCell>
                <TableCell className="text-right text-gray-700">{row.opportunities.toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  <span className="text-red-600 font-medium">
                    {row.efficiency.toFixed(0)}%
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <p className="text-sm text-gray-600 flex items-start gap-1 px-1">
        <span>💡</span>
        <span>Click a category to filter Asset View, or switch to Asset View tab to select individual headlines</span>
      </p>
    </div>
  );
}

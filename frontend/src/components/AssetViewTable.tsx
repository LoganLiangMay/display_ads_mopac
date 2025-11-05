import React from 'react';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/table';
import { Checkbox } from './ui/checkbox';
import { Button } from './ui/button';
import type { HeadlineData } from '../types';

interface AssetViewTableProps {
  data: HeadlineData[];
  selectedIds: string[];
  filteredCategory: string | null;
  onSelectionChange: (ids: string[]) => void;
  onNext: () => void;
  performerType: 'low' | 'high';
}

const AssetViewTable = React.memo(function AssetViewTable({
  data,
  selectedIds,
  filteredCategory,
  onSelectionChange,
  onNext,
  performerType,
}: AssetViewTableProps) {
  const filteredData = filteredCategory
    ? data.filter((item) => item.category === filteredCategory)
    : data;

  const handleToggle = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  const selectedCount = selectedIds.length;
  const efficiencyColorClass = performerType === 'low' ? 'text-red-600' : 'text-green-600';

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 px-1">
        {filteredData.length} {performerType} performers found (Efficiency {performerType === 'low' ? '<' : '>'} {performerType === 'low' ? '60' : '80'}%, Opportunities ≥ 1000)
      </p>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead className="w-12"></TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Asset Text</TableHead>
            <TableHead className="text-right">Impr.</TableHead>
            <TableHead className="text-right">Opp.</TableHead>
            <TableHead className="text-right">Efficiency</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredData.map((row) => (
            <TableRow
              key={row.id}
              className={selectedIds.includes(row.id) ? 'bg-blue-50' : 'hover:bg-gray-50'}
            >
              <TableCell>
                <Checkbox
                  checked={selectedIds.includes(row.id)}
                  onCheckedChange={() => handleToggle(row.id)}
                  aria-label={`Select ${row.text}`}
                />
              </TableCell>
              <TableCell className="text-gray-900">{row.category}</TableCell>
              <TableCell className="max-w-md text-gray-900">{row.text}</TableCell>
              <TableCell className="text-right text-gray-700">{row.impressions.toLocaleString()}</TableCell>
              <TableCell className="text-right text-gray-700">{row.opportunities.toLocaleString()}</TableCell>
              <TableCell className="text-right">
                <span className={`font-medium ${efficiencyColorClass}`}>
                  {row.efficiency.toFixed(0)}%
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>

      <div className="flex items-center justify-between pt-4 px-1">
        <p className="text-sm text-gray-700 font-medium">
          {selectedCount} headline{selectedCount !== 1 ? 's' : ''} selected
        </p>
        <Button onClick={onNext} disabled={selectedCount === 0} size="default">
          Next
        </Button>
      </div>
    </div>
  );
});

export default AssetViewTable;

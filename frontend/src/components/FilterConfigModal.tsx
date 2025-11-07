import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface FilterConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  metric: string;
  onApply: (operator: string, value: string) => void;
}

const OPERATORS = ['<', '≤', '>', '≥', '='];

const METRIC_ABBREVIATIONS: Record<string, string> = {
  Impressions: 'Impr.',
  Clicks: 'Clicks',
  Conversions: 'Conv.',
  CTR: 'CTR',
  ROAS: 'ROAS',
  CVR: 'CVR',
  CPC: 'CPC',
  CPA: 'CPA',
  Revenue: 'Rev.',
  Spend: 'Spend',
};

const METRIC_UNITS: Record<string, string> = {
  Efficiency: '%',
  CTR: '%',
  CVR: '%',
  CPC: '$',
  CPA: '$',
  Revenue: '$',
  Spend: '$',
};

export default function FilterConfigModal({
  isOpen,
  onClose,
  metric,
  onApply,
}: FilterConfigModalProps) {
  const [operator, setOperator] = useState('>');
  const [value, setValue] = useState('');

  const unit = METRIC_UNITS[metric] || '';
  const abbreviatedMetric = METRIC_ABBREVIATIONS[metric] || metric;

  const handleApply = () => {
    if (value.trim()) {
      onApply(operator, value);
      setValue('');
      setOperator('>');
    }
  };

  const handleCancel = () => {
    setValue('');
    setOperator('>');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md p-6">
        <DialogHeader className="mb-4">
          <DialogTitle>Filter by {abbreviatedMetric}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex gap-2.5">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Operator</label>
              <select
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
                className="h-10 w-[70px] rounded-md border border-[#dadce0] px-3 text-sm"
              >
                {OPERATORS.map((op) => (
                  <option key={op} value={op}>
                    {op}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Value</label>
              <div className="relative">
                <Input
                  type="text"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="Enter value"
                  className="w-[140px] pr-8"
                />
                {unit && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#5f6368]">
                    {unit}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              onClick={handleApply}
              disabled={!value.trim()}
              className="bg-[#1a73e8] hover:bg-[#174ea6]"
            >
              Apply
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

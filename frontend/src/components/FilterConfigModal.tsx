import { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface FilterConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  metric: string;
  onApply: (operator: string, value: string) => void;
  initialOperator?: string;
  initialValue?: string;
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
  ROAS: '%',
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
  initialOperator = '>',
  initialValue = '',
}: FilterConfigModalProps) {
  const [operator, setOperator] = useState(initialOperator);
  const [value, setValue] = useState(initialValue);

  // Update state when initial values change (for editing existing filters)
  useEffect(() => {
    setOperator(initialOperator);
    setValue(initialValue);
  }, [initialOperator, initialValue, isOpen]);

  const unit = METRIC_UNITS[metric] || '';
  const abbreviatedMetric = METRIC_ABBREVIATIONS[metric] || metric;

  const handleApply = () => {
    if (value.trim()) {
      onApply(operator, value);
      setValue('');
      setOperator('>');
    }
  };

  const handleCancel = useCallback(() => {
    setValue('');
    setOperator('>');
    onClose();
  }, [onClose]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleCancel();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleCancel]);

  return (
    <Dialog open={isOpen} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-[280px] p-0 border border-[#dadce0] rounded-lg shadow-lg">
        {/* Custom Header with Close Button */}
        <div className="px-5 pt-5 pb-3 flex items-center justify-between">
          <h2 className="text-sm font-normal text-[#202124]">{abbreviatedMetric}</h2>
          <button
            onClick={handleCancel}
            className="text-[#5f6368] hover:text-[#202124] text-xl leading-none -mt-1"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Form Content */}
        <div className="px-5 pb-5 pt-4 space-y-3">
          <div className="flex gap-2 items-center">
            <select
              value={operator}
              onChange={(e) => setOperator(e.target.value)}
              className="h-9 w-[60px] rounded border border-[#dadce0] px-2 text-sm bg-white focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
            >
              {OPERATORS.map((op) => (
                <option key={op} value={op}>
                  {op}
                </option>
              ))}
            </select>
            <div className="relative flex-1">
              <Input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Value"
                className="h-9 border-[#dadce0] text-sm pr-8 focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && value.trim()) {
                    handleApply();
                  }
                }}
              />
              {unit && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#5f6368]">
                  {unit}
                </span>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button
              onClick={handleApply}
              disabled={!value.trim()}
              className="h-9 px-6 bg-[#1a73e8] hover:bg-[#174ea6] text-white text-sm font-medium rounded"
            >
              Apply
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

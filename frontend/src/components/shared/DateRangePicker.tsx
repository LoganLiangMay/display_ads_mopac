import { useState, useEffect } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { CalendarIcon, Info } from 'lucide-react';
import { useAppContext } from '../../contexts/AppContext';
import type { DateRangePreset } from '../../types';
import {
  calculateToday,
  calculateYesterday,
  calculateLastNDays,
  calculateThisMonth,
  calculateLastMonth,
  calculateAllAvailable,
  MIN_DATE,
  formatDateForDisplay,
  parseDateInput,
  isValidDateRange,
} from '../../utils/dateCalculations';

interface PresetOption {
  id: DateRangePreset;
  label: string;
}

const presets: PresetOption[] = [
  { id: 'custom', label: 'Custom' },
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'last7days', label: 'Last 7 days' },
  { id: 'last14days', label: 'Last 14 days' },
  { id: 'last30days', label: 'Last 30 days' },
  { id: 'thisMonth', label: 'This month' },
  { id: 'lastMonth', label: 'Last month' },
  { id: 'allAvailable', label: 'All available data' },
];

export function DateRangePicker() {
  const { state, actions } = useAppContext();
  const [open, setOpen] = useState(false);

  // Local state for working with the date picker before applying
  const [localStartDate, setLocalStartDate] = useState<Date>(state.dateRange.startDate);
  const [localEndDate, setLocalEndDate] = useState<Date>(state.dateRange.endDate);
  const [selectedPreset, setSelectedPreset] = useState<DateRangePreset>(state.dateRange.preset);

  // Input field state
  const [startInput, setStartInput] = useState<string>('');
  const [endInput, setEndInput] = useState<string>('');

  // Validation errors
  const [validationError, setValidationError] = useState<string>('');

  // Sync local state with AppContext when modal opens
  useEffect(() => {
    if (open) {
      setLocalStartDate(state.dateRange.startDate);
      setLocalEndDate(state.dateRange.endDate);
      setSelectedPreset(state.dateRange.preset);
      setStartInput(formatDateForDisplay(state.dateRange.startDate));
      setEndInput(formatDateForDisplay(state.dateRange.endDate));
      setValidationError('');
    }
  }, [open, state.dateRange]);

  // Calculate date range based on preset selection
  const handlePresetSelect = (presetId: DateRangePreset) => {
    setSelectedPreset(presetId);
    setValidationError('');

    let dateRange: { startDate: Date; endDate: Date };

    switch (presetId) {
      case 'today':
        dateRange = calculateToday();
        break;
      case 'yesterday':
        dateRange = calculateYesterday();
        break;
      case 'last7days':
        dateRange = calculateLastNDays(7);
        break;
      case 'last14days':
        dateRange = calculateLastNDays(14);
        break;
      case 'last30days':
        dateRange = calculateLastNDays(30);
        break;
      case 'thisMonth':
        dateRange = calculateThisMonth();
        break;
      case 'lastMonth':
        dateRange = calculateLastMonth();
        break;
      case 'allAvailable':
        dateRange = calculateAllAvailable();
        break;
      case 'custom':
        // Keep current local dates when switching to custom
        return;
      default:
        dateRange = calculateAllAvailable();
    }

    setLocalStartDate(dateRange.startDate);
    setLocalEndDate(dateRange.endDate);
    setStartInput(formatDateForDisplay(dateRange.startDate));
    setEndInput(formatDateForDisplay(dateRange.endDate));
  };

  // Handle calendar date selection
  const handleCalendarSelect = (range: { from?: Date; to?: Date } | undefined) => {
    if (!range) return;

    setSelectedPreset('custom');

    if (range.from) {
      setLocalStartDate(range.from);
      setStartInput(formatDateForDisplay(range.from));
    }

    if (range.to) {
      setLocalEndDate(range.to);
      setEndInput(formatDateForDisplay(range.to));
    } else if (range.from) {
      // If only one date is selected, set both to the same date
      setLocalEndDate(range.from);
      setEndInput(formatDateForDisplay(range.from));
    }

    setValidationError('');
  };

  // Handle start date text input
  const handleStartInputChange = (value: string) => {
    setStartInput(value);
    setSelectedPreset('custom');

    const parsed = parseDateInput(value);
    if (parsed) {
      setLocalStartDate(parsed);
      setValidationError('');
    } else if (value.trim() !== '') {
      setValidationError('Invalid date format. Use MM/DD/YYYY');
    }
  };

  // Handle end date text input
  const handleEndInputChange = (value: string) => {
    setEndInput(value);
    setSelectedPreset('custom');

    const parsed = parseDateInput(value);
    if (parsed) {
      setLocalEndDate(parsed);
      setValidationError('');
    } else if (value.trim() !== '') {
      setValidationError('Invalid date format. Use MM/DD/YYYY');
    }
  };

  // Apply changes to AppContext and close modal
  const handleApply = () => {
    // Validate date range
    if (!isValidDateRange(localStartDate, localEndDate)) {
      if (localStartDate > localEndDate) {
        setValidationError('Start date must be before end date');
        return;
      }
      if (localStartDate < MIN_DATE || localEndDate < MIN_DATE) {
        setValidationError('Dates must be on or after June 5, 2025');
        return;
      }
      if (localStartDate > new Date() || localEndDate > new Date()) {
        setValidationError('Dates cannot be in the future');
        return;
      }
      setValidationError('Invalid date range');
      return;
    }

    // Apply to AppContext
    actions.setDateRange({
      preset: selectedPreset,
      startDate: localStartDate,
      endDate: localEndDate,
    });

    setOpen(false);
  };

  // Cancel and reset to current AppContext state
  const handleCancel = () => {
    setOpen(false);
  };

  // Generate button label based on current selection
  const getButtonLabel = () => {
    if (state.dateRange.preset === 'custom') {
      return `${formatDateForDisplay(state.dateRange.startDate)} - ${formatDateForDisplay(state.dateRange.endDate)}`;
    }

    const preset = presets.find((p) => p.id === state.dateRange.preset);
    return preset?.label || 'Select date range';
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4" />
          {getButtonLabel()}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-0 bg-white border border-gray-200 shadow-sm">
        <div className="flex">
          {/* Left Panel: Presets */}
          <div className="w-[160px] border-r border-gray-100 bg-white">
            <div className="flex flex-col py-2">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handlePresetSelect(preset.id)}
                  className={`px-3 py-1.5 text-left text-xs transition-colors ${
                    selectedPreset === preset.id
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Panel: Calendar + Inputs */}
          <div className="flex-1 p-4 bg-white">
            {/* Date Input Fields */}
            <div className="mb-3 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Start Date
                </label>
                <Input
                  type="text"
                  placeholder="MM/DD/YYYY"
                  value={startInput}
                  onChange={(e) => handleStartInputChange(e.target.value)}
                  className="w-full text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  End Date
                </label>
                <Input
                  type="text"
                  placeholder="MM/DD/YYYY"
                  value={endInput}
                  onChange={(e) => handleEndInputChange(e.target.value)}
                  className="w-full text-sm"
                />
              </div>
            </div>

            {/* Validation Error */}
            {validationError && (
              <div className="mb-3 text-sm text-red-600">
                {validationError}
              </div>
            )}

            {/* Calendar */}
            <div className="flex justify-center mb-3">
              <Calendar
                mode="range"
                selected={{ from: localStartDate, to: localEndDate }}
                onSelect={handleCalendarSelect}
                disabled={(date) => date < MIN_DATE || date > new Date()}
                className="rounded-md border-0"
                numberOfMonths={1}
              />
            </div>

            {/* Info Note */}
            <div className="flex items-start gap-2 text-xs text-gray-500 mb-4 bg-gray-50 px-3 py-2 rounded">
              <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>
                Full performance data available from June 5, 2025 onward
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <Button variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button onClick={handleApply}>
                Apply
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

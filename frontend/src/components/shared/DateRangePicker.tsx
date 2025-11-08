import { useState } from 'react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { CalendarIcon } from 'lucide-react';

type DateRangePreset = 'Last 7 Days' | 'Last 30 Days' | 'Last 90 Days' | 'Last Year';

const presets: DateRangePreset[] = [
  'Last 7 Days',
  'Last 30 Days',
  'Last 90 Days',
  'Last Year'
];

export function DateRangePicker() {
  const [selectedPreset, setSelectedPreset] = useState<DateRangePreset>('Last 90 Days');
  const [open, setOpen] = useState(false);

  const handleSelectPreset = (preset: DateRangePreset) => {
    setSelectedPreset(preset);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <CalendarIcon className="h-4 w-4" />
          {selectedPreset}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-48 p-0 bg-white border-gray-200">
        <div className="flex flex-col py-1">
          {presets.map((preset) => (
            <button
              key={preset}
              onClick={() => handleSelectPreset(preset)}
              className={`px-4 py-2 text-left text-sm text-gray-900 hover:bg-gray-100 transition-colors ${
                selectedPreset === preset ? 'bg-gray-50 font-medium' : ''
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

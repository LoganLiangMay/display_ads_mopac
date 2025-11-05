import { Button } from '@/components/ui/button';
import type { HeadlineData } from '@/types';

interface SelectedHeadlinesPanelProps {
  headlines: HeadlineData[];
  onBack: () => void;
}

export default function SelectedHeadlinesPanel({ headlines, onBack }: SelectedHeadlinesPanelProps) {
  return (
    <div className="flex flex-col h-full border rounded-lg bg-white shadow-sm">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">Selected Headlines ({headlines.length})</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {headlines.map((headline) => (
          <div
            key={headline.id}
            className="p-3 border rounded-md bg-gray-50"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-1 text-xs font-medium rounded bg-blue-100 text-blue-800">
                {headline.category}
              </span>
              <span
                className={`px-2 py-1 text-xs font-medium rounded ${
                  headline.efficiency < 0.5
                    ? 'bg-red-100 text-red-800'
                    : headline.efficiency < 0.8
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-green-100 text-green-800'
                }`}
              >
                {(headline.efficiency * 100).toFixed(1)}% efficiency
              </span>
            </div>
            <p className="text-sm text-gray-900">{headline.text}</p>
            <div className="mt-2 text-xs text-gray-600">
              {headline.impressions.toLocaleString()} impressions / {headline.opportunities.toLocaleString()} opportunities
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t">
        <Button variant="outline" onClick={onBack} className="w-full">
          Back
        </Button>
      </div>
    </div>
  );
}

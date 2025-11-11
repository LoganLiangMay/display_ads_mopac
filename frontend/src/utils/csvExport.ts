import type { Asset, Filter } from '@/types';

/**
 * Escapes a value for CSV format.
 * Handles quotes, commas, and line breaks according to RFC 4180.
 */
function escapeCsvValue(value: string | number | null): string {
  if (value === null || value === undefined) {
    return '';
  }

  const stringValue = String(value);

  // If value contains comma, quote, or line break, wrap in quotes and escape existing quotes
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n') || stringValue.includes('\r')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

/**
 * Generates CSV header row with all 19 Asset columns (excludes assetTextId per PRD).
 */
function generateCsvHeader(): string {
  const headers = [
    'Asset Text',
    'Campaign',
    'Ad Group',
    'Ad ID',
    'Asset ID',
    'Asset Type',
    'Pin Position',
    'Impressions',
    'Clicks',
    'CTR',
    'Conversions',
    'CVR',
    'Cost',
    'Revenue',
    'ROAS',
    'CPC',
    'CPA',
    'Cost/Conv',
    'Rev/Conv',
  ];

  return headers.map(escapeCsvValue).join(',');
}

/**
 * Converts an Asset to a CSV row with values in specified column order.
 * Order follows PRD Epic 9 specification (19 columns, excludes assetTextId).
 */
function assetToCsvRow(asset: Asset): string {
  const values = [
    asset.assetText,
    asset.campaign,
    asset.adGroup,
    asset.adId,
    asset.id,
    asset.assetType,
    asset.pinPosition,
    asset.impressions,
    asset.clicks,
    asset.ctr,
    asset.conversions,
    asset.cvr,
    asset.cost,
    asset.revenue,
    asset.roas,
    asset.cpc,
    asset.cpa,
    asset.costPerConversion,
    asset.revenuePerConversion,
  ];

  return values.map(escapeCsvValue).join(',');
}

/**
 * Formats filters into human-readable string for metadata.
 * Example: "CTR > 5% AND Impressions >= 100"
 */
function formatFilters(filters: Filter[]): string {
  if (filters.length === 0) {
    return 'None';
  }

  return filters
    .map((filter) => {
      const unit = filter.unit ? filter.unit : '';
      const value = Array.isArray(filter.value) ? filter.value.join(', ') : filter.value;
      return `${filter.metric} ${filter.operator} ${value}${unit}`;
    })
    .join(' AND ');
}

/**
 * Generates metadata header rows prefixed with # for CSV.
 * Includes export timestamp, selection count, filter details, and column count.
 */
export function generateMetadataRows(
  selectedCount: number,
  totalFiltered: number,
  filters: Filter[]
): string[] {
  const now = new Date();
  const timestamp = now.toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const filterSummary = formatFilters(filters);

  return [
    `# Export Generated: ${timestamp}`,
    `# Selected Assets: ${selectedCount} rows`,
    `# Total Filtered Assets: ${totalFiltered} rows`,
    `# Active Filters: ${filterSummary}`,
    `# Columns: 19`,
  ];
}

/**
 * Generates complete CSV content from array of Assets.
 * Includes UTF-8 BOM, header row, data rows, and metadata rows at bottom.
 * Uses Windows-style line endings (\r\n) for Excel compatibility.
 */
export function generateCSV(
  assets: Asset[],
  selectedCount: number,
  totalFiltered: number,
  filters: Filter[]
): string {
  const rows: string[] = [];

  // Add header row
  rows.push(generateCsvHeader());

  // Add data rows
  assets.forEach((asset) => {
    rows.push(assetToCsvRow(asset));
  });

  // Add empty row separator before metadata
  rows.push('');

  // Add metadata rows at bottom
  const metadataRows = generateMetadataRows(selectedCount, totalFiltered, filters);
  rows.push(...metadataRows);

  // Join with Windows-style line endings
  const csvContent = rows.join('\r\n');

  // Add UTF-8 BOM for Excel compatibility
  return '\uFEFF' + csvContent;
}

/**
 * Triggers browser download of CSV content.
 * Creates temporary Blob and anchor element to initiate download.
 */
export function downloadCSV(csvContent: string, filename: string): void {
  // Create blob with CSV MIME type
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

  // Create temporary download link
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;

  // Trigger download
  document.body.appendChild(link);
  link.click();

  // Cleanup
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates filename with timestamp in format: headline-analysis-YYYY-MM-DD-HHMMSS.csv
 */
export function generateFilename(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  return `headline-analysis-${year}-${month}-${day}-${hours}${minutes}${seconds}.csv`;
}

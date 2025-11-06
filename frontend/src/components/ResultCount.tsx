interface ResultCountProps {
  filteredCount: number;
  totalCount: number;
}

export default function ResultCount({ filteredCount, totalCount }: ResultCountProps) {
  const hasFilters = filteredCount !== totalCount;

  return (
    <div className="text-sm text-[#5f6368]">
      {hasFilters ? (
        <>Showing {filteredCount} of {totalCount} assets</>
      ) : (
        <>Showing all {totalCount} assets</>
      )}
    </div>
  );
}

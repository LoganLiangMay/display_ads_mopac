interface RadioProps {
  checked: boolean;
  onCheckedChange: () => void;
  name: string;
  value: string;
  className?: string;
  'aria-label'?: string;
}

export function Radio({
  checked,
  onCheckedChange,
  name,
  value,
  className = '',
  'aria-label': ariaLabel
}: RadioProps) {
  return (
    <input
      type="radio"
      name={name}
      value={value}
      checked={checked}
      readOnly
      onClick={(e) => {
        e.stopPropagation(); // Prevent cell onClick from also firing
        // Call parent handler for both select and deselect
        onCheckedChange();
      }}
      style={{ cursor: "pointer" }}
      className={`w-4 h-4 border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 ${className}`}
      aria-label={ariaLabel}
    />
  );
}

interface RadioProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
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
      onChange={(e) => onCheckedChange(e.target.checked)}
      className={`w-4 h-4 border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer ${className}`}
      aria-label={ariaLabel}
    />
  );
}

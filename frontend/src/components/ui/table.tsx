interface TableProps {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
  colSpan?: number;
}

export function Table({ children, className = '' }: TableProps) {
  return (
    <table className={`w-full border-collapse ${className}`}>
      {children}
    </table>
  );
}

export function TableHeader({ children, className = '' }: TableProps) {
  return <thead className={className}>{children}</thead>;
}

export function TableBody({ children, className = '' }: TableProps) {
  return <tbody className={className}>{children}</tbody>;
}

export function TableRow({ children, className = '', onClick }: TableProps) {
  return (
    <tr
      className={className}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </tr>
  );
}

export function TableHead({ children, className = '', style }: TableProps) {
  return (
    <th className={`px-4 py-2 text-left text-sm font-medium text-gray-700 ${className}`} style={style}>
      {children}
    </th>
  );
}

export function TableCell({
  children,
  className = '',
  colSpan,
  style,
  onClick
}: TableProps) {
  return (
    <td
      className={`px-4 py-3 text-sm ${className}`}
      colSpan={colSpan}
      style={style}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </td>
  );
}

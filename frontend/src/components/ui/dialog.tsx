import React, { useEffect } from "react";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export function Dialog({ open, onOpenChange, children }: DialogProps) {
  // Handle ESC key to close modal
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onOpenChange(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={() => onOpenChange(false)}
      />
      {children}
    </div>
  );
}

interface DialogContentProps {
  children: React.ReactNode;
  className?: string;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onPointerDownOutside?: (event: PointerEvent) => void;
}

export function DialogContent({
  children,
  className = "",
  onEscapeKeyDown,
  onPointerDownOutside,
}: DialogContentProps) {
  const contentRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onEscapeKeyDown) {
        onEscapeKeyDown(e);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (onPointerDownOutside && contentRef.current && !contentRef.current.contains(e.target as Node)) {
        onPointerDownOutside(e);
      }
    };

    if (onEscapeKeyDown) {
      document.addEventListener("keydown", handleKeyDown);
    }
    if (onPointerDownOutside) {
      document.addEventListener("pointerdown", handlePointerDown);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [onEscapeKeyDown, onPointerDownOutside]);

  return (
    <div ref={contentRef} className={`relative bg-white rounded-lg shadow-lg z-50 ${className}`}>
      {children}
    </div>
  );
}

interface DialogHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function DialogHeader({ children, className = "" }: DialogHeaderProps) {
  return <div className={className || "px-6 py-4 border-b"}>{children}</div>;
}

interface DialogTitleProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export function DialogTitle({ children, className = "", id }: DialogTitleProps) {
  return <h2 id={id} className={className || "text-lg font-semibold"}>{children}</h2>;
}

interface DialogDescriptionProps {
  children: React.ReactNode;
}

export function DialogDescription({ children }: DialogDescriptionProps) {
  return <p className="text-sm text-gray-600 mt-1">{children}</p>;
}

interface DialogFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function DialogFooter({ children, className = "" }: DialogFooterProps) {
  return (
    <div className={`px-6 py-4 border-t flex justify-end gap-2 ${className}`}>
      {children}
    </div>
  );
}

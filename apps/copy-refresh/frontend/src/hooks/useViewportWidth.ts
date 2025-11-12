import { useState, useEffect } from 'react';

/**
 * Custom hook to track viewport width for responsive behavior
 * Returns the current window width and updates on resize
 */
export function useViewportWidth(): number {
  const [width, setWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    const handleResize = () => {
      setWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);

    // Initial call to set width
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return width;
}

/**
 * Hook to determine if viewport is below a specific breakpoint
 */
export function useIsBreakpoint(breakpoint: 'sm' | 'md' | 'lg' | 'xl' | '2xl'): boolean {
  const width = useViewportWidth();

  const breakpoints = {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536,
  };

  return width < breakpoints[breakpoint];
}

import { useState, useCallback, RefObject } from 'react';

export interface ScrollState {
  isScrolledLeft: boolean;
  isScrolledRight: boolean;
  scrollPercentage: number;
}

/**
 * Custom hook to detect horizontal scroll position
 * Useful for showing scroll shadows and indicators
 */
export function useScrollDetection() {
  const [scrollState, setScrollState] = useState<ScrollState>({
    isScrolledLeft: false,
    isScrolledRight: true,
    scrollPercentage: 0,
  });

  const handleScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    const element = event.currentTarget;
    const scrollLeft = element.scrollLeft;
    const scrollWidth = element.scrollWidth;
    const clientWidth = element.clientWidth;

    const maxScroll = scrollWidth - clientWidth;
    const scrollPercentage = maxScroll > 0 ? (scrollLeft / maxScroll) * 100 : 0;

    setScrollState({
      isScrolledLeft: scrollLeft > 10, // 10px threshold
      isScrolledRight: scrollLeft < maxScroll - 10,
      scrollPercentage,
    });
  }, []);

  return { scrollState, handleScroll };
}

/**
 * Hook to check if element has overflow
 */
export function useHasOverflow(ref: RefObject<HTMLElement>): boolean {
  const [hasOverflow, setHasOverflow] = useState(false);

  const checkOverflow = useCallback(() => {
    if (ref.current) {
      const { scrollWidth, clientWidth } = ref.current;
      setHasOverflow(scrollWidth > clientWidth);
    }
  }, [ref]);

  return hasOverflow;
}

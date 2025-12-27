"use client";

import { useState, useEffect } from "react";

/**
 * Hook to dynamically calculate the mobile header height
 * Returns the actual height of the mobile header based on the device
 */
export const useMobileHeaderHeight = () => {
  const [headerHeight, setHeaderHeight] = useState(160); // Default fallback

  useEffect(() => {
    const calculateHeight = () => {
      // Find the mobile header element
      const mobileHeader = document.querySelector('[data-mobile-header]');

      if (mobileHeader) {
        const height = mobileHeader.getBoundingClientRect().height;
        setHeaderHeight(height);
      }
    };

    // Calculate on mount
    calculateHeight();

    // Recalculate on resize (for orientation changes, etc.)
    window.addEventListener('resize', calculateHeight);

    // Use ResizeObserver for more accurate tracking of header size changes
    const mobileHeader = document.querySelector('[data-mobile-header]');
    let resizeObserver: ResizeObserver | null = null;

    if (mobileHeader) {
      resizeObserver = new ResizeObserver(calculateHeight);
      resizeObserver.observe(mobileHeader);
    }

    return () => {
      window.removeEventListener('resize', calculateHeight);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, []);

  return headerHeight;
};

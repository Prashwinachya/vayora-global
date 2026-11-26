import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Resets the viewport to the top on every route change so that navigating
 * to a new page never leaves the reader mid-scroll.
 */
export function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
}

export default ScrollToTop;

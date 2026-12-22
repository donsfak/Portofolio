import { useEffect, useRef, useState } from 'react';

/** Start loading a section once, as it approaches the visible area. */
export function useNearViewport<T extends HTMLElement>(rootMargin = '0px') {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setNear(true);
    }, { rootMargin });
    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin]);

  return [ref, near] as const;
}

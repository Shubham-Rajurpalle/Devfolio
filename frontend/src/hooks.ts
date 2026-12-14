import { useEffect, useRef, useState } from "react";

/** True once (or while, with `once = false`) the element is on screen. */
export function useInView<T extends Element>(once = true, threshold = 0.2) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [once, threshold]);

  return [ref, inView] as const;
}

export const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

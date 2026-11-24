"use client";

import { useEffect, type RefObject } from "react";

export function useInView(ref: RefObject<Element | null>, { once }: { once: boolean }) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute("data-offscreen", !entry.isIntersecting);
      if (once && entry.isIntersecting) observer.disconnect();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, once]);
}

"use client";

import { useEffect } from "react";

const SELECTOR = "[data-reveal]";

/**
 * Fades [data-reveal] elements in when they scroll into view (styles in
 * globals.css). Also picks up elements React adds or replaces later. Does
 * nothing for visitors who prefer reduced motion.
 */
export function RevealObserver() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;

    const intersection = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          intersection.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    );
    const watch = (scope: ParentNode) =>
      scope.querySelectorAll(`${SELECTOR}:not(.is-visible)`).forEach((el) => intersection.observe(el));

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(SELECTOR) && !node.classList.contains("is-visible")) intersection.observe(node);
          watch(node);
        });
      }
    });

    root.classList.add("reveal-ready");
    watch(document);
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      mutations.disconnect();
      intersection.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, []);
  return null;
}

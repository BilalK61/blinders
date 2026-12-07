"use client";

import { useEffect } from "react";

const SELECTOR = "[data-reveal]";
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Plays the reveal on one element; the end state is held by the animation itself. */
function reveal(el: Element) {
  const i = Number.parseFloat(getComputedStyle(el).getPropertyValue("--i")) || 0;
  const draw = el.getAttribute("data-reveal") === "draw";
  el.animate(
    draw
      ? [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }]
      : [
          { opacity: 0, transform: "translateY(24px)" },
          { opacity: 1, transform: "none" },
        ],
    { duration: draw ? 1000 : 700, delay: i * 90, easing: EASE_OUT, fill: "both" },
  );
}

/**
 * Fades [data-reveal] elements in when they scroll into view (start state in
 * globals.css). Uses the Web Animations API instead of adding a class, so the
 * DOM attributes stay exactly as React rendered them: no hydration mismatch,
 * and a re-render can't undo a reveal. Also picks up elements React adds or
 * replaces later. Does nothing for visitors who prefer reduced motion.
 */
export function RevealObserver() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof Element.prototype.animate !== "function") return;
    const root = document.documentElement;
    const seen = new WeakSet<Element>();

    const intersection = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          intersection.unobserve(entry.target);
          reveal(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    );
    const observe = (el: Element) => {
      if (seen.has(el)) return;
      seen.add(el);
      intersection.observe(el);
    };
    const watch = (scope: ParentNode) => scope.querySelectorAll(SELECTOR).forEach(observe);

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(SELECTOR)) observe(node);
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

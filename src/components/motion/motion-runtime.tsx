"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

/**
 * One tiny client island that powers every scroll reveal and the pointer
 * spotlight on the marketing site. Pages stay server components and opt in
 * with data attributes:
 *
 *   data-reveal="up|fade|scale|words|stagger|draw|grow|pops"
 *   data-spotlight / data-spotlight="dark"
 *
 * Elements get `data-in` the first time they enter the viewport (one-shot).
 * Stagger containers get `--i` set on their children.
 */
export function MotionRuntime() {
  const pathname = usePathname();

  React.useEffect(() => {
    const root = document.documentElement;
    root.dataset.motionReady = "1";
    if (root.dataset.motion !== "on") return;

    const timers: number[] = [];
    const pending = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])"));
    const count = new Map<Element, number>();

    for (const el of pending) {
      const v = el.getAttribute("data-reveal");
      const items = v === "stagger" ? Array.from(el.children) : v === "pops" ? Array.from(el.querySelectorAll("[data-pop]")) : [];
      items.forEach((c, i) => (c as HTMLElement).style.setProperty("--i", String(i)));
      count.set(el, items.length || el.querySelectorAll(".w").length);
    }

    // Reveal, then mark settled once the choreography is over so the
    // element's own hover/press transitions apply without stagger delays.
    const reveal = (el: HTMLElement) => {
      el.setAttribute("data-in", "");
      const d = parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0;
      timers.push(window.setTimeout(() => el.setAttribute("data-settled", ""), 1500 + d + (count.get(el) ?? 0) * 90));
    };

    if (!("IntersectionObserver" in window)) {
      pending.forEach(reveal);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            reveal(e.target as HTMLElement);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    pending.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [pathname]);

  // Pointer spotlight: one delegated, rAF-throttled listener.
  React.useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let last: PointerEvent | null = null;
    const onMove = (e: PointerEvent) => {
      last = e;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const target = (last?.target as Element | null)?.closest?.("[data-spotlight]") as HTMLElement | null;
        if (!target || !last) return;
        const r = target.getBoundingClientRect();
        target.style.setProperty("--mx", `${last.clientX - r.left}px`);
        target.style.setProperty("--my", `${last.clientY - r.top}px`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}

/**
 * Inline, render-blocking script for <head>: turns motion on only when the
 * visitor hasn't asked for reduced motion. Failsafe: if the runtime hasn't
 * booted within 3s (slow/broken JS), drop the pre-hidden state so content
 * is never stuck invisible.
 */
export const motionBootScript = `(function(){try{var d=document.documentElement;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.dataset.motion='on';setTimeout(function(){if(!d.dataset.motionReady){d.dataset.motion='off'}},3000)}catch(e){}})();`;

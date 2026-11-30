"use client";
// Fades sections in as they scroll into view. Without JavaScript, or with reduced motion,
// everything is simply visible (the CSS only hides .reveal once the "js" class is set).
import { useEffect } from "react";

export function Reveal() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("js");
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { rootMargin: "0px 0px -10% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}

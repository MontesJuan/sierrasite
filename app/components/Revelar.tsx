"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { renglones } from "./renglones";

// Marca como "visto" cada [data-reveal] al entrar en pantalla. Sin JavaScript, todo queda visible.
export default function Revelar() {
  const path = usePathname();
  useEffect(() => {
    document.documentElement.classList.add("js");
    document.fonts.ready.then(() => renglones());
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visto");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    document.querySelectorAll("[data-reveal]:not(.visto)").forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [path]);
  return null;
}

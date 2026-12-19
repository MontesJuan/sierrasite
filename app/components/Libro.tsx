"use client";
import { useEffect, useRef, useState } from "react";

// La portada como un cuaderno (pedido de Juan, 18/12/2026): cada sección es una hoja.
// Dentro de una hoja se baja como siempre; al llegar al final, el gesto siguiente la da vuelta.
// Sin JavaScript o con movimiento reducido, la portada se lee de corrido como antes.
const ESTADOS = ["h-antes", "h-actual", "h-despues", "h-abajo", "h-gira"];
const PAUSA = 200; // ms sin rueda: ahí empieza un gesto nuevo

export default function Libro({ en = false }: { en?: boolean }) {
  const [folio, setFolio] = useState<[number, number] | null>(null);
  const mover = useRef<(k: number) => void>(() => {});

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const raiz = document.documentElement;
    const pie = document.querySelector<HTMLElement>("footer.footer");
    const hojas = [...document.querySelectorAll<HTMLElement>(".pagina > .hoja")];
    if (pie) hojas.push(pie);
    if (hojas.length < 2) return;
    pie?.classList.add("hoja");
    const capa = (c: string) => document.body.appendChild(Object.assign(document.createElement("div"), { className: c }));
    const sombra = capa("libro-sombra"); // la hoja que se levanta oscurece la de abajo
    const brillo = capa("libro-brillo"); // luz que corre por el papel al curvarse
    const medir = () => raiz.style.setProperty("--cabecera", (document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 72) + "px");
    medir();

    let i = 0, anim = false, esperar = false, prev = -1e9, enBorde = false, acum = 0;
    const estado = (h: HTMLElement, c: string) => { h.classList.remove(...ESTADOS); h.classList.add(c); };
    const asentar = () => hojas.forEach((h, j) => estado(h, j < i ? "h-antes" : j > i ? "h-despues" : "h-actual"));
    const avisar = () => {
      raiz.style.setProperty("--avance", String(i / (hojas.length - 1)));
      setFolio([i + 1, hojas.length]);
      dispatchEvent(new Event("sierra:hoja"));
    };
    const abajoDel = (h: HTMLElement) => h.scrollTop + h.clientHeight >= h.scrollHeight - 2;
    const arribaDel = (h: HTMLElement) => h.scrollTop <= 1;
    const quieto = () => raiz.classList.contains("menu-abierto") || !!document.querySelector("dialog[open]");

    // La hoja se levanta desde el lomo (borde izquierdo) y deja ver la siguiente.
    const ir = (k: number, y?: number) => {
      k = Math.max(0, Math.min(hojas.length - 1, k));
      if (k === i || anim) return;
      anim = esperar = true;
      const de = hojas[i], a = hojas[k], adelante = k > i;
      const gira = adelante ? de : a, debajo = adelante ? a : de;
      estado(debajo, "h-abajo");
      estado(gira, "h-gira");
      a.scrollTop = y ?? (adelante ? 0 : a.scrollHeight);
      // Como el papel: primero se levanta la esquina (un poco de giro y de altura), después la hoja cae hacia el lomo.
      const P = `perspective(${Math.round(innerWidth * 2.4)}px) `;
      const paso = (y: number, z: number, d: number, b: number, offset: number) =>
        ({ offset, transform: `${P}translateZ(${d}px) rotateY(${y}deg) rotateZ(${z}deg)`, filter: `brightness(${b})` });
      const vuelta = [paso(0, 0, 0, 1, 0), paso(-7, -0.8, 18, 0.98, 0.22), paso(-38, -1.3, 34, 0.9, 0.55), paso(-72, -0.6, 16, 0.78, 0.82), paso(-90, 0, 0, 0.7, 1)];
      const luz = [{ opacity: 0 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }];
      const reflejo = vuelta.map((k, j) => ({ ...k, filter: "none", backgroundPosition: `${[110, 80, 45, 10, -20][j]}% 0`, opacity: [0, 0.9, 1, 0.7, 0][j] }));
      const llano = [{ transform: "scale(.985)", filter: "brightness(.86)" }, { transform: "none", filter: "none" }];
      const t = { duration: 1250, easing: "cubic-bezier(.55,.06,.3,1)" };
      const ida = (k: Keyframe[]) => (adelante ? k : [...k].reverse().map((x) => ({ ...x, offset: 1 - Number(x.offset ?? 0) })));
      sombra.animate(luz, t);
      brillo.animate(ida(reflejo), t);
      debajo.animate(adelante ? llano : [...llano].reverse(), t);
      const g = gira.animate(ida(vuelta), { ...t, fill: "forwards" });
      g.onfinish = () => {
        i = k;
        asentar();
        g.cancel();
        anim = false;
        avisar();
      };
    };
    mover.current = (k) => ir(k, 0);

    const llevar = (el: Element | null) => {
      if (!el) return;
      const k = hojas.findIndex((h) => h.contains(el));
      const h = hojas[Math.max(0, k)];
      const y = k < 0 ? 0 : Math.max(0, el.getBoundingClientRect().top - h.getBoundingClientRect().top + h.scrollTop - 72);
      if (Math.max(0, k) === i) h.scrollTo({ top: y, behavior: "smooth" });
      else ir(Math.max(0, k), y);
    };

    const rueda = (e: WheelEvent) => {
      const gap = e.timeStamp - prev;
      prev = e.timeStamp;
      if (anim) return e.preventDefault();
      if (e.ctrlKey || quieto() || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const t = e.target as Element;
      const h = hojas[i];
      if (!h.contains(t) && !t.closest?.(".header,.folio")) return;
      if (esperar) {
        if (gap < PAUSA) return e.preventDefault(); // la inercia del gesto anterior no da vuelta otra hoja
        esperar = false;
      }
      const baja = e.deltaY > 0;
      const borde = baja ? abajoDel(h) : arribaDel(h);
      if (gap >= PAUSA) { enBorde = borde; acum = 0; }
      if (!borde) return; // se baja dentro de la hoja, como siempre
      e.preventDefault();
      acum += e.deltaY;
      if (enBorde && Math.abs(acum) >= 24) ir(i + (baja ? 1 : -1));
    };

    let x0 = 0, y0 = 0, toca = false, finAbajo = false, finArriba = false;
    const tocar = (e: TouchEvent) => {
      const h = hojas[i];
      toca = !anim && e.touches.length === 1 && !quieto() && h.contains(e.target as Node);
      if (!toca) return;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
      finAbajo = abajoDel(h); finArriba = arribaDel(h);
    };
    const arrastrar = (e: TouchEvent) => {
      if (!toca) return;
      const dy = y0 - e.touches[0].clientY;
      if (e.cancelable && (anim || (dy > 0 && finAbajo) || (dy < 0 && finArriba))) e.preventDefault();
    };
    const soltar = (e: TouchEvent) => {
      if (!toca) return;
      toca = false;
      const dx = x0 - e.changedTouches[0].clientX, dy = y0 - e.changedTouches[0].clientY;
      if (Math.abs(dx) > Math.abs(dy) * 1.4 && Math.abs(dx) > 60) ir(i + (dx > 0 ? 1 : -1), 0); // como en un libro
      else if (dy > 50 && finAbajo) ir(i + 1);
      else if (dy < -50 && finArriba) ir(i - 1);
    };

    const tecla = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || quieto()) return;
      const t = e.target as HTMLElement;
      if (t.closest("input,textarea,select,[contenteditable],video")) return;
      const h = hojas[i];
      const pagina = h.clientHeight * 0.85;
      const pasos: Record<string, [number, number]> = {
        ArrowDown: [1, 90], ArrowUp: [-1, 90], PageDown: [1, pagina], PageUp: [-1, pagina],
      };
      if (e.key === " " && !t.closest("a,button")) pasos[" "] = [e.shiftKey ? -1 : 1, pagina];
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        return ir(i + (e.key === "ArrowRight" ? 1 : -1), 0);
      }
      const p = pasos[e.key];
      if (!p) return;
      e.preventDefault();
      if (anim) return;
      const [d, paso] = p;
      if (d > 0 ? abajoDel(h) : arribaDel(h)) ir(i + d);
      else h.scrollBy({ top: d * paso, behavior: "smooth" });
    };

    // Tabular hasta otra hoja la trae; los enlaces a #secciones dan vuelta hasta la suya.
    const foco = (e: FocusEvent) => {
      const k = hojas.findIndex((h) => h.contains(e.target as Node));
      if (k >= 0 && k !== i) ir(k, Math.max(0, (e.target as Element).getBoundingClientRect().top - hojas[k].getBoundingClientRect().top - 120));
    };
    const clic = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const u = new URL(a.href, location.href);
      if (u.pathname !== location.pathname || !u.hash) return;
      const el = document.getElementById(decodeURIComponent(u.hash.slice(1)));
      if (!el) return;
      e.preventDefault();
      llevar(el);
    };
    const trailer = () => llevar(document.querySelector(".trailer-player"));
    const marcaNueva = () => llevar(location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null);

    raiz.classList.add("libro");
    scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    const marca = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (marca) i = Math.max(0, hojas.findIndex((h) => h.contains(marca)));
    asentar();
    avisar();
    if (marca) marca.scrollIntoView();

    addEventListener("resize", medir);
    const op = { passive: false };
    addEventListener("wheel", rueda, op);
    addEventListener("touchstart", tocar, { passive: true });
    addEventListener("touchmove", arrastrar, op);
    addEventListener("touchend", soltar);
    addEventListener("keydown", tecla);
    addEventListener("focusin", foco);
    addEventListener("click", clic);
    addEventListener("sierra:trailer", trailer);
    addEventListener("hashchange", marcaNueva);
    return () => {
      removeEventListener("hashchange", marcaNueva);
      removeEventListener("wheel", rueda);
      removeEventListener("touchstart", tocar);
      removeEventListener("touchmove", arrastrar);
      removeEventListener("touchend", soltar);
      removeEventListener("keydown", tecla);
      removeEventListener("focusin", foco);
      removeEventListener("click", clic);
      removeEventListener("sierra:trailer", trailer);
      hojas.forEach((h) => { h.classList.remove(...ESTADOS); h.getAnimations().forEach((x) => x.cancel()); });
      pie?.classList.remove("hoja");
      removeEventListener("resize", medir);
      sombra.remove();
      brillo.remove();
      raiz.style.removeProperty("--cabecera");
      raiz.classList.remove("libro");
      raiz.style.removeProperty("--avance");
      dispatchEvent(new Event("sierra:hoja"));
    };
  }, []);

  if (!folio) return null;
  const [n, total] = folio;
  return (
    <nav className="folio" aria-label={en ? "Pages" : "Páginas"}>
      <button type="button" onClick={() => mover.current(n - 2)} disabled={n === 1} aria-label={en ? "Previous page" : "Página anterior"}>←</button>
      <span aria-live="polite">{n} / {total}</span>
      <button type="button" onClick={() => mover.current(n)} disabled={n === total} aria-label={en ? "Next page" : "Página siguiente"}>→</button>
    </nav>
  );
}

"use client";
import {useCart} from "./CartProvider";
import Link from "next/link";
import Icon from "./Icon";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
export default function Nav() {
  const {count}=useCart();
  const path = usePathname() || "/";
  const en = path.startsWith("/en");
  const home = path === "/" || path === "/en";
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);

  // La barra se esconde al bajar y vuelve al subir; sobre la portada queda transparente.
  // En la portada-libro se mira la hoja abierta (Libro.tsx), no la ventana.
  useEffect(() => {
    const h = header.current!;
    let last = scrollY;
    const mirar = (e?: Event) => {
      const hoja = document.querySelector<HTMLElement>(".libro .h-actual");
      const y = hoja ? hoja.scrollTop : scrollY;
      const u = home ? document.querySelector(".universo") : null;
      h.classList.toggle("header-sobre", hoja ? hoja.matches(".oscura,.footer") : !!u && u.getBoundingClientRect().bottom > 80);
      h.classList.toggle("header-solido", y > 4);
      if (e?.type === "sierra:hoja") {
        h.classList.remove("header-oculto");
        last = y;
      } else if (Math.abs(y - last) > 6) {
        h.classList.toggle("header-oculto", y > last && y > 160);
        last = y;
      }
    };
    mirar();
    addEventListener("scroll", mirar, { passive: true, capture: true });
    addEventListener("sierra:hoja", mirar);
    return () => {
      removeEventListener("scroll", mirar, { capture: true });
      removeEventListener("sierra:hoja", mirar);
    };
  }, [home]);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-abierto", open);
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  const links = [
    [en ? "/en/synopsis" : "/sinopsis", en ? "The film" : "La película"],
    [en ? "/en/trailer" : "/trailer", en ? "Trailer" : "Tráiler"],
    [en ? "/en/gallery" : "/galeria", en ? "Images" : "Imágenes"],
    [en ? "/en/press" : "/prensa", en ? "Press" : "Prensa"],
    ["/tienda", en ? "Shop" : "Tienda"],
    ["/jugar", en ? "Play" : "Jugar"],
    [en ? "/en/contact" : "/contacto", en ? "Contact" : "Contacto"],
  ];
  return (
    <>
      <a className="skip-link" href="#contenido">
        {en ? "Skip to content" : "Saltar al contenido"}
      </a>
      <header ref={header} className={home ? "header header-casa header-sobre" : "header"}>
        <Link href={en ? "/en" : "/"} aria-label="SIERRA — inicio">
          <img className="nav-logo" src="/editorial/logo.webp" alt="SIERRA" width="124" height="25" />
        </Link>
        <Link className="nav-cart" href="/tienda/carrito" aria-label={"Carrito, " + count + " productos"}>
          {en ? "Cart" : "Carrito"} <span>{count}</span>
        </Link>
        <div id="assistant-entry" />
        <button className="menu-toggle" aria-expanded={open} aria-controls="navigation" onClick={() => setOpen(!open)}>
          {open ? (en ? "Close" : "Cerrar") : en ? "Menu" : "Menú"} <Icon name={open ? "minus" : "plus"} />
        </button>
        <nav id="navigation" className={open ? "nav-open" : ""} aria-label={en ? "Main navigation" : "Navegación principal"}>
          {links.map(([href, label], i) =>
            href === "/jugar" ? (
              <a key={href} href={href} style={{ "--i": i } as React.CSSProperties}>{label}</a>
            ) : (
              <Link key={href} href={href} aria-current={path === href ? "page" : undefined} style={{ "--i": i } as React.CSSProperties}>
                {label}
              </Link>
            ),
          )}
          <Link className="language" href={en ? "/" : "/en"} lang={en ? "es" : "en"}>
            {en ? "ES" : "EN"}
          </Link>
          <div className="menu-pie">
            <button className="text-button" onClick={() => { setOpen(false); document.querySelector<HTMLButtonElement>("#assistant-entry button")?.click(); }} aria-haspopup="dialog">
              {en ? "Ask SIERRA" : "Conversar sobre SIERRA"}
            </button>
            <a href="https://www.instagram.com/sierra.docu/" target="_blank" rel="noreferrer">@sierra.docu <Icon name="arrow" /></a>
          </div>
          <img className="menu-reyes" src="/editorial/reyesescribe.webp" alt="" aria-hidden="true" loading="lazy" />
        </nav>
      </header>
    </>
  );
}

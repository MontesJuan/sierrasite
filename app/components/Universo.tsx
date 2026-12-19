"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import capas from "../../public/portada/capas.json";
import Icon from "./Icon";
import { profundidad } from "./profundidad";

type Capa = { src: string; x: number; y: number; w: number; h: number };
const C = capas as unknown as Record<string, Capa>;

// Punto del afiche donde entra la cámara: el valle y el río.
const FX = 0.44;
const FY = 0.4;

// A: cuánto se corre lo más cercano del valle (px, con el mouse al borde); el valle gira alrededor de su centro.
const A = 30;
// d: paralaje de cada capa (px), en la misma escala que el valle: la escuela y los arrieros pisan su suelo,
// los rostros flotan delante. ex, ey: hacia dónde sale cada capa al entrar (fracción del afiche). es: cuánto crece.
const PERSONAS = [
  { k: "ladislao", d: 22, ex: 0, ey: -0.75, es: 0.5, t: 3.3 },
  { k: "rosalia", d: 28, ex: -0.85, ey: 0.05, es: 0.6, t: 3.0 },
  { k: "margarita", d: 30, ex: 0.85, ey: 0.12, es: 0.6, t: 3.6 },
  { k: "escuela", d: 12, ex: -0.5, ey: 0.6, es: 0.8, t: 3.95 },
  { k: "arrieros", d: 15, ex: 0.45, ey: 0.65, es: 0.9, t: 4.15 },
];

const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function Img({ k }: { k: string }) {
  const c = C[k];
  return (
    <img
      src={c.src}
      alt=""
      decoding="async"
      draggable={false}
      style={{ left: c.x * 100 + "%", top: c.y * 100 + "%", width: c.w * 100 + "%" }}
    />
  );
}

export default function Universo({ en = false }: { en?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const dust = useRef<HTMLCanvasElement>(null);
  const prof = useRef<HTMLCanvasElement>(null);
  const tween = useRef<number>(0);

  useEffect(() => {
    const el = root.current!, st = stage.current!, wo = world.current!, vid = video.current!;
    const skip = () => st.classList.add("sin-intro");
    if (sessionStorage.getItem("sierra-entrada")) skip();
    sessionStorage.setItem("sierra-entrada", "1");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      skip();
      return;
    }
    const touch = matchMedia("(hover: none)").matches;
    const valle = profundidad(prof.current!, C.fondo.src, "/portada/profundidad.webp", [FX, FY], () => st.classList.add("con-profundidad"));
    let W = 1, H = 1, sw = 1, sh = 1, cover = 1;
    const measure = () => {
      W = wo.offsetWidth; H = wo.offsetHeight; sw = st.clientWidth; sh = st.clientHeight;
      cover = Math.max(sw / W, sh / H) * 1.08;
    };
    measure();
    let tx = 0, ty = 0, mx = 0, my = 0, raf = 0, on = false;
    const last: Record<string, string> = {};
    const set = (k: string, v: number) => {
      const s = v.toFixed(4);
      if (last[k] !== s) { last[k] = s; st.style.setProperty(k, s); }
    };
    const frame = (time: number) => {
      raf = requestAnimationFrame(frame);
      const r = el.getBoundingClientRect();
      const run = r.height - sh;
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
      // La sierra respira sola: un giro lento que el mouse acompaña.
      const k = touch ? 1 : 0.55;
      mx += (tx + Math.sin(time / 4200) * 0.5 * k - mx) * 0.05;
      my += (ty + Math.cos(time / 5300) * 0.35 * k - my) * 0.05;
      const z = ss(0.03, 0.9, p);
      const S = 1 + z * (cover - 1);
      const lx = Math.max(0, (W * S - sw) / 2), ly = Math.max(0, (H * S - sh) / 2);
      set("--s", S);
      set("--tx", Math.min(lx, Math.max(-lx, -(FX - 0.5) * W * S * z)));
      set("--ty", Math.min(ly, Math.max(-ly, -(FY - 0.5) * H * S * z)));
      set("--o", ss(0.02, 0.62, p));
      set("--of", ss(0.2, 0.56, p));
      set("--g", ss(0, 0.14, p));
      const v = ss(0.58, 0.85, p);
      set("--v", v);
      set("--c", ss(0.8, 0.97, p));
      set("--mx", mx); set("--my", my);
      valle?.draw((-mx * A) / W, (-my * A) / H, z * 0.22, S);
      if (p > 0.01) skip();
      st.classList.toggle("adentro", p > 0.1);
      st.classList.toggle("final", p > 0.84);
      if (v > 0.001 && vid.paused) vid.play().catch(() => {});
      else if (v <= 0.001 && !vid.paused) vid.pause();
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; raf = requestAnimationFrame(frame); }
      else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); vid.pause(); }
    });
    io.observe(el);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2;
    };
    const stop = () => cancelAnimationFrame(tween.current);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("resize", measure);
    addEventListener("wheel", stop, { passive: true });
    addEventListener("touchstart", stop, { passive: true });
    addEventListener("keydown", skip);
    st.addEventListener("pointerdown", skip);

    // Polvo en la luz: partículas cálidas, lentas, del tamaño de una mota.
    const cv = dust.current!, ctx = cv.getContext("2d")!;
    const dpr = Math.min(2, devicePixelRatio || 1);
    let motes: { x: number; y: number; r: number; a: number; s: number; f: number }[] = [];
    let draw = 0;
    const size = () => {
      cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
      const n = Math.round(Math.min(90, (cv.clientWidth * cv.clientHeight) / 16000));
      motes = Array.from({ length: n }, () => ({
        x: Math.random() * cv.width, y: Math.random() * cv.height,
        r: (0.5 + Math.random() * 1.8) * dpr, a: 0.08 + Math.random() * 0.32,
        s: (0.08 + Math.random() * 0.3) * dpr, f: Math.random() * 6.28,
      }));
    };
    size();
    addEventListener("resize", size);
    const paint = (t: number) => {
      draw = requestAnimationFrame(paint);
      if (!on) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const m of motes) {
        m.y -= m.s; m.x += Math.sin(t / 2400 + m.f) * 0.18 * dpr + m.s * 0.35;
        if (m.y < -10) { m.y = cv.height + 10; m.x = Math.random() * cv.width; }
        if (m.x > cv.width + 10) m.x = -10;
        const tw = 0.6 + 0.4 * Math.sin(t / 900 + m.f * 3);
        ctx.beginPath();
        ctx.fillStyle = `rgba(236,214,170,${(m.a * tw).toFixed(3)})`;
        ctx.arc(m.x - mx * m.r * 6, m.y - my * m.r * 4, m.r, 0, 6.283);
        ctx.fill();
      }
    };
    draw = requestAnimationFrame(paint);

    return () => {
      io.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(draw); stop(); valle?.fin();
      removeEventListener("pointermove", move); removeEventListener("resize", measure);
      removeEventListener("resize", size); removeEventListener("wheel", stop);
      removeEventListener("touchstart", stop); removeEventListener("keydown", skip);
      st.removeEventListener("pointerdown", skip);
    };
  }, []);

  // "Entrar": la cámara recorre sola el camino hasta el valle.
  const entrar = () => {
    const el = root.current!;
    stage.current!.classList.add("sin-intro");
    const hoja = el.closest<HTMLElement>(".libro .hoja"); // en la portada-libro se baja dentro de la hoja
    const from = hoja ? hoja.scrollTop : scrollY;
    const to = from + el.getBoundingClientRect().bottom - innerHeight;
    const t0 = performance.now(), dur = 3200;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      const y = from + (to - from) * e;
      if (hoja) hoja.scrollTop = y;
      else scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
      if (k < 1) tween.current = requestAnimationFrame(step);
    };
    cancelAnimationFrame(tween.current);
    tween.current = requestAnimationFrame(step);
  };
  const trailer = () => window.dispatchEvent(new Event("sierra:trailer"));

  return (
    <section
      ref={root}
      className="universo"
      aria-label={en ? "SIERRA, a documentary by Juan F. Montes" : "SIERRA, un documental de Juan F. Montes"}
    >
      <div ref={stage} className="escenario">
        <img className="u-ambiente" src={C.fondo.src} alt="" aria-hidden="true" />
        <div ref={world} className="mundo">
          <p className="sr-only">
            {en
              ? "The official SIERRA poster: Ladislao Reyes, Rosalía and Margarita over the mountains; below, the school and the arrival on mules."
              : "Afiche oficial de SIERRA: Ladislao Reyes, Rosalía y Margarita sobre la sierra; abajo, la escuela y la llegada en mula."}
          </p>
          <div className="capa capa-fondo" style={{ "--d": 0, "--ex": 0, "--ey": 0, "--es": 0 } as CSSProperties}>
            <Img k="fondo" />
            <canvas ref={prof} className="u-prof" aria-hidden="true" />
          </div>
          {PERSONAS.map((p) => (
            <div
              key={p.k}
              className={"capa persona capa-" + p.k}
              style={{ "--d": p.d, "--ex": p.ex, "--ey": p.ey, "--es": p.es, "--t": p.t + "s" } as CSSProperties}
            >
              <Img k={p.k} />
            </div>
          ))}
          <div className="capa capa-luz" style={{ "--d": 4, "--ex": 0, "--ey": 0, "--es": 0 } as CSSProperties}>
            <Img k="luz" />
          </div>
          <div className="capa grafica capa-titulo" style={{ "--d": 24, "--ex": 0, "--ey": 0.3, "--es": 0.2 } as CSSProperties}>
            <Img k="titulo" />
          </div>
          <div className="capa grafica capa-creditos" style={{ "--d": 20, "--ex": 0, "--ey": 0.4, "--es": 0.1 } as CSSProperties}>
            <Img k="creditos" />
          </div>
        </div>
        <video
          ref={video}
          className="u-video"
          src="/media/sierra-valle-bucle.mp4"
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
        />
        <canvas ref={dust} className="u-polvo" aria-hidden="true" />
        <div className="u-grano" aria-hidden="true" />
        <div className="u-intro" aria-hidden="true">
          <p>{en ? "Do you want to see another country?" : "¿Quieren conocer otro país?"}</p>
          <p>{en ? "Go to Vallecito." : "Vayan a Vallecito."}</p>
        </div>
        <div className="u-acciones">
          <button type="button" className="u-entrar" onClick={entrar}>
            <span className="u-linea" aria-hidden="true" />
            {en ? "Enter the sierra" : "Entrar a la sierra"}
          </button>
          <button type="button" className="u-trailer" onClick={trailer}>
            <Icon name="play" /> {en ? "Trailer · 2:30" : "Tráiler · 2:30"}
          </button>
        </div>
        <div className="u-final">
          <span className="rotulo">Sierra de Elizondo · Valle Fértil · San Juan</span>
          <p className="u-cita">
            {en ? "“All roads lead to Vallecito.”" : "“Todos los caminos conducen hasta Vallecito.”"}
          </p>
          <div className="u-final-botones">
            <button type="button" className="button button-light" onClick={trailer}>
              <Icon name="play" /> {en ? "Watch the trailer" : "Ver el tráiler"}
            </button>
            <a className="button button-light" href="#pelicula">
              {en ? "The film" : "La película"} <Icon name="arrow" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

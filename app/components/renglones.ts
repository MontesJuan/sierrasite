// Renglones (regla de Juan, 18/12/2026): lo que se lee junto queda en el mismo renglón
// y ningún párrafo termina con una palabra sola. Espacios duros (U+00A0) sobre el texto ya dibujado.
const NB = "\u00A0";
const FRASES = [
  "Juan F. Montes", "Ladislao Reyes", "San Juan", "Valle Fértil", "Sierra de Elizondo", "Mercado Pago",
  "Correo Argentino", "Hermanos Kutter", "Nielsen Expediciones", "Trovador Vallisto", "Antología Poética",
];
// Palabras que no terminan un renglón: van con la que sigue (artículos, preposiciones, conjunciones, determinantes, números)
const CORTAS = [
  "a|al|de|del|el|la|las|lo|los|en|y|e|o|u|ni|que|con|por|sin|su|sus|un|una|se|no|mi|mis|tu|le|les|me|te|nos|es|ya|tan|más|muy",
  "desde|hasta|entre|sobre|hacia|para|según|como|cada|ante|bajo|tras|otra|otras|otro|otros|este|esta|estos|estas|ese|esa|todo|toda|todos|todas",
  "dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|mil",
  "the|an|of|to|in|and|by|for|on|at|its|his|her|is|or|as|from|into|with|our|your|their|this|that|these|every|two|three",
].join("|");
const TRAS_CORTA = new RegExp(`(?<=^|[\\s${NB}(“"¿¡—])(${CORTAS}) (?=\\S)`, "giu");
// Los títulos no entran: ahí manda text-wrap: balance, y un bloque largo de letra grande no cabría en el teléfono.
const BLOQUES = "p,li,dd,dt,figcaption,.puerta-texto";

export function ligar(t: string) {
  for (const f of FRASES) t = t.split(f).join(f.replaceAll(" ", NB));
  return t
    .replace(TRAS_CORTA, "$1" + NB)
    .replace(/(\d) (?=(?:cm|ARS|×|días)(?!\p{L}))/gu, "$1" + NB)
    .replace(/(ARS|×) (?=\d)/g, "$1" + NB)
    .replace(/ ·/g, NB + "·");
}

export function renglones(raiz: ParentNode = document) {
  const saltar = (n: Node) => !!n.parentElement?.closest("script,style,textarea,input,code,.lugares,.chat-dialog");
  for (const zona of raiz.querySelectorAll("main,footer,header nav")) {
    const w = document.createTreeWalker(zona, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (saltar(n)) continue;
      const v = n.nodeValue!, l = ligar(v);
      if (l !== v) n.nodeValue = l;
    }
    // Sin viudas: las dos últimas palabras de cada bloque van juntas
    for (const b of zona.querySelectorAll(BLOQUES)) {
      const w2 = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
      if (b.closest("h1,h2,h3,.u-cita")) continue;
      let ult: Node | null = null;
      for (let n = w2.nextNode(); n; n = w2.nextNode()) if (n.nodeValue!.trim() && !saltar(n)) ult = n;
      const m = ult?.nodeValue!.match(/^([\s\S]*\S) (\S{1,12}\s*)$/);
      if (m && m[1].split(/\s/).pop()!.length + m[2].length <= 18) ult!.nodeValue = m[1] + NB + m[2];
    }
    // Si algo unido no entra en la pantalla (letra grande en el teléfono), ese bloque vuelve a cortarse normal
    for (const b of zona.querySelectorAll<HTMLElement>("h1,h2,h3," + BLOQUES)) {
      if (!b.clientWidth || !b.textContent!.includes(NB)) continue;
      // el borde es el de su hoja (portada-libro: hojas guardadas a los costados) o el de la ventana
      const c = b.closest<HTMLElement>(".hoja") ?? document.documentElement;
      const W = c.getBoundingClientRect().left + c.clientWidth;
      let ancho = b.scrollWidth > b.clientWidth + 1;
      for (let x: HTMLElement | null = b; !ancho && x && x !== zona; x = x.parentElement) ancho = x.getBoundingClientRect().right > W + 1;
      if (!ancho) continue;
      const w3 = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
      for (let n = w3.nextNode(); n; n = w3.nextNode()) if (n.nodeValue!.includes(NB)) n.nodeValue = n.nodeValue!.replaceAll(NB, " ");
    }
  }
}

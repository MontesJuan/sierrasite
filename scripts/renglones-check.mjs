// node --experimental-strip-types scripts/renglones-check.mjs
import { ligar } from "../app/components/renglones.ts";
const NB = " ";
const casos = [
  ["Llevemos SIERRA a otras pantallas.", "Llevemos SIERRA a" + NB + "otras" + NB + "pantallas."],
  ["Un documental de Juan F. Montes", "Un" + NB + "documental de" + NB + "Juan" + NB + "F." + NB + "Montes"],
  ["en la escuela rural", "en" + NB + "la" + NB + "escuela rural"],
  ["Cine 60 × 90 cm, ARS 50.000", "Cine 60" + NB + "×" + NB + "90" + NB + "cm, ARS" + NB + "50.000"],
  ["Tráiler oficial · 2:30", "Tráiler oficial" + NB + "· 2:30"],
  ["Desde San Juan, a toda Argentina.", "Desde" + NB + "San" + NB + "Juan, a" + NB + "toda" + NB + "Argentina."],
  ["pasan a otras manos", "pasan a" + NB + "otras" + NB + "manos"],
  ["Sola", "Sola"],
];
for (const [a, b] of casos) if (ligar(a) !== b) { console.error("FALLA", JSON.stringify(a), "→", JSON.stringify(ligar(a))); process.exit(1); }
console.log("renglones ok", casos.length);

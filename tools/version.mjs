// Pone una versión nueva (?v=...) a styles.css, data.js y app.js en index.html
// para que los navegadores no usen copias antiguas en caché.
// Ejecutar antes de cada publicación:  node tools/version.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const file = fileURLToPath(new URL("../index.html", import.meta.url));
const v = new Date().toISOString().replace(/\D/g, "").slice(0, 12);
const html = readFileSync(file, "utf8").replace(
  /(href|src)="(styles\.css|data\.js|app\.js)(\?v=\w+)?"/g,
  (_, attr, name) => `${attr}="${name}?v=${v}"`
);
writeFileSync(file, html);
console.log("Versión", v);

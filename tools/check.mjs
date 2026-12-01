// Comprueba data.js: nombres de equipos, calendario completo y que la
// clasificación oficial cuadra con los resultados introducidos.
// Uso:  node tools/check.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const file = fileURLToPath(new URL("../data.js", import.meta.url));
const ctx = { window: {} };
vm.runInNewContext(readFileSync(file, "utf8"), ctx);
const D = ctx.window.LIGA;

let errores = 0;
const err = (m) => { errores++; console.log("  ✗ " + m); };

for (const [g, grupo] of Object.entries(D.grupos)) {
  console.log(`Grupo ${g}`);
  const equipos = Object.keys(grupo.equipos);
  const ok = (t, donde) => { if (!equipos.includes(t)) err(`${donde}: equipo desconocido "${t}"`); };

  // Cada equipo aparece exactamente una vez por jornada (jugando o descansando)
  for (const j of grupo.jornadas) {
    const vistos = [];
    for (const p of j.partidos) {
      ok(p.l, `J${j.n}`); ok(p.v, `J${j.n}`);
      vistos.push(p.l, p.v);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(p.f)) err(`J${j.n} ${p.l}-${p.v}: fecha mal "${p.f}"`);
      if (!/^\d{1,2}:\d{2}$/.test(p.h)) err(`J${j.n} ${p.l}-${p.v}: hora mal "${p.h}"`);
    }
    if (j.descansa) { ok(j.descansa, `J${j.n} descansa`); vistos.push(j.descansa); }
    for (const t of equipos) {
      const n = vistos.filter((x) => x === t).length;
      if (n !== 1) err(`J${j.n}: ${t} aparece ${n} veces`);
    }
  }

  // Recalcular clasificación desde resultados + ajustes
  const calc = Object.fromEntries(equipos.map((t) => [t, { pts: 0, j: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0 }]));
  for (const j of grupo.jornadas) for (const p of j.partidos) {
    if (!p.r) continue;
    const [a, b] = p.r, L = calc[p.l], V = calc[p.v];
    L.j++; V.j++; L.gf += a; L.gc += b; V.gf += b; V.gc += a;
    if (a > b) { L.g++; V.p++; L.pts += 3; }
    else if (a < b) { V.g++; L.p++; V.pts += 3; }
    else { L.e++; V.e++; L.pts++; V.pts++; }
  }
  for (const a of grupo.ajustes || []) calc[a.equipo].pts += a.pts;

  const oficial = grupo.clasificacion;
  if (oficial.length !== equipos.length) err(`la clasificación tiene ${oficial.length} filas, hay ${equipos.length} equipos`);
  for (const [t, pts, jj, g_, e, p, gf, gc] of oficial) {
    ok(t, "clasificación");
    const c = calc[t]; if (!c) continue;
    const of = { pts, j: jj, g: g_, e, p, gf, gc };
    const dif = Object.keys(of).filter((k) => of[k] !== c[k]);
    if (dif.length) err(`${t}: PDF ${JSON.stringify(of)} ≠ calculado ${JSON.stringify(c)}`);
  }
}

// Goleadores de miEquipo: cada jornada debe sumar lo que marcó en el partido
if (D.goleadores) {
  console.log(`Goleadores de ${D.miEquipo}`);
  const g = Object.keys(D.grupos).find((k) => D.miEquipo in D.grupos[k].equipos);
  for (const j of D.grupos[g].jornadas) {
    const p = j.partidos.find((x) => x.l === D.miEquipo || x.v === D.miEquipo);
    const suma = Object.values(D.goleadores.jugadores).reduce((s, gj) => s + (gj[j.n] || 0), 0) + (D.goleadores.enPropia?.[j.n] || 0);
    const marcados = p?.r ? (p.l === D.miEquipo ? p.r[0] : p.r[1]) : 0;
    if (suma !== marcados) err(`J${j.n}: los goleadores suman ${suma} pero ${D.miEquipo} marcó ${marcados}`);
  }
}

console.log(errores ?`\n${errores} problema(s).` : "\nTodo cuadra ✓");
process.exit(errores ? 1 : 0);

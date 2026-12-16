(() => {
  const D = window.LIGA;
  const MI = D.miEquipo;

  // ---------- fechas ----------
  const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const parse = (f) => { const [y, m, d] = f.split("-").map(Number); return new Date(y, m - 1, d); };
  const fmt = (f) => { const d = parse(f); return `${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()]}`; };
  const hoy = (() => {
    const q = new URLSearchParams(location.search).get("hoy"); // ?hoy=2026-12-20 para probar
    if (q) return parse(q);
    const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate());
  })();
  const key = (p) => p.f + " " + p.h.padStart(5, "0");

  // ---------- helpers ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const grupoDe = (t) => Number(Object.keys(D.grupos).find((g) => t in D.grupos[g].equipos));
  const partidosDe = (g) => D.grupos[g].jornadas.flatMap((j) => j.partidos.map((p) => ({ ...p, j: j.n })));

  function estado(p) {
    if (p.r) return "jugado";
    if (p.estado === "aplazado") return "aplazado";
    return parse(p.f) < hoy ? "pendiente" : "proximo";
  }

  function jornadaActual(g) {
    const js = D.grupos[g].jornadas;
    // Fin de la jornada según `fechas` ("16-21/11/2026" o "30/11-12/12/2026"). Los partidos
    // aplazados a una fecha posterior no la mantienen "en curso".
    const fin = (j) => { const m = /(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/.exec(j.fechas || ""); return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null; };
    const j = js.find((j) => j.partidos.some((p) => (estado(p) === "proximo" || estado(p) === "pendiente") && !(fin(j) && p.f > fin(j))));
    return (j || js[js.length - 1]).n;
  }

  function resultadoPara(p, t) {
    if (!p.r) return null;
    const [a, b] = p.l === t ? p.r : [p.r[1], p.r[0]];
    return a > b ? "G" : a < b ? "P" : "E";
  }

  // ---------- colores de camiseta ----------
  const COLORES = [
    ["AZUL OSCURO", "#1e2f6b"], ["GRANATE", "#7a1e2c"], ["MORADO", "#6d3fc0"],
    ["AMARILLO", "#f4c430"], ["BLANCO", "#ffffff"], ["BLANCA", "#ffffff"], ["NEGRO", "#141414"],
    ["ROJO", "#d11f2f"], ["VERDE", "#1f9d55"], ["AZUL", "#2563c9"],
  ];
  function camiseta(txt) {
    let s = " " + txt.toUpperCase().replace(/[-,]/g, " ") + " ";
    const cols = [];
    for (const [n, c] of COLORES) {
      const i = s.indexOf(" " + n + " ");
      if (i >= 0) { cols.push([i, c]); s = s.replace(" " + n + " ", " # ".padEnd(n.length + 2)); }
    }
    cols.sort((a, b) => a[0] - b[0]);
    const c = cols.map((x) => x[1]);
    let bg = c[0] || "#999";
    if (/CUADROS/.test(txt) && c.length > 1) bg = `repeating-conic-gradient(${c[0]} 0 25%, ${c[1]} 0 50%) 0 0 / 8px 8px`;
    else if (c.length > 1) bg = `repeating-linear-gradient(90deg, ${c[0]} 0 4px, ${c[1]} 4px 8px)`;
    const borde = /DORAD/.test(txt) ? "box-shadow: inset 0 0 0 2px #d4a017;" : "";
    return `<span class="shirt" style="background:${bg};${borde}" title="${esc(txt)}" aria-label="Camiseta ${esc(txt.toLowerCase())}"></span>`;
  }

  // ---------- estado / navegación ----------
  const st = { g: D.grupoPorDefecto, tab: "clasificacion", j: null, e: MI };
  function leerHash() {
    const h = new URLSearchParams(location.hash.slice(1));
    const g = Number(h.get("g")); if (D.grupos[g]) st.g = g;
    const t = h.get("t"); if (["clasificacion", "jornadas", "equipo", "destacados", "estadisticas"].includes(t)) st.tab = t;
    const j = Number(h.get("j")); st.j = j || null;
    const e = h.get("e"); st.e = e && grupoDe(e) ? e : null;
  }
  function ir(cambios) {
    Object.assign(st, cambios);
    const h = new URLSearchParams({ g: st.g, t: st.tab });
    if (st.tab === "jornadas" && st.j) h.set("j", st.j);
    if (st.tab === "equipo" && st.e) h.set("e", st.e);
    location.hash = h.toString();
  }
  window.addEventListener("hashchange", () => { leerHash(); render(); window.scrollTo({ top: document.getElementById("groups").offsetTop - 8, behavior: "smooth" }); });

  // ---------- componentes ----------
  const nombre = (t) => `<span class="tn${t === MI ? " me" : ""}">${esc(t)}</span>`;
  const linkEquipo = (t, g) => `<a class="tlink" href="#${new URLSearchParams({ g, t: "equipo", e: t })}">${nombre(t)}</a>`;

  function partido(p, g, { conJornada = false } = {}) {
    const e = estado(p);
    const mio = p.l === MI || p.v === MI;
    let centro;
    if (e === "jugado") centro = `<span class="score">${p.r[0]}<i>–</i>${p.r[1]}</span>`;
    else if (e === "aplazado") centro = `<span class="tag warn">Aplazado</span>`;
    else if (e === "pendiente") centro = `<span class="tag">Sin resultado</span>`;
    else centro = `<span class="time">${esc(p.h)}</span>`;
    const ganaL = p.r && p.r[0] > p.r[1], ganaV = p.r && p.r[1] > p.r[0];
    const meta = [conJornada ? `J${p.j}` : null, fmt(p.f), e !== "proximo" ? p.h : null].filter(Boolean).join(" · ");
    return `<article class="match${mio ? " mine" : ""} ${e}">
      <div class="meta">${esc(meta)}</div>
      <div class="row">
        <div class="side home${ganaL ? " win" : ""}">${linkEquipo(p.l, g)}${camiseta(D.grupos[g].equipos[p.l])}</div>
        <div class="mid">${centro}</div>
        <div class="side away${ganaV ? " win" : ""}">${camiseta(D.grupos[g].equipos[p.v])}${linkEquipo(p.v, g)}</div>
      </div>
      ${p.nota ? `<div class="note">${esc(p.nota)}</div>` : ""}
    </article>`;
  }

  function tarjetaMiEquipo() {
    const g = grupoDe(MI), G = D.grupos[g];
    const pos = G.clasificacion.findIndex((r) => r[0] === MI) + 1;
    const fila = G.clasificacion[pos - 1];
    const ps = partidosDe(g).filter((p) => p.l === MI || p.v === MI).sort((a, b) => key(a).localeCompare(key(b)));
    const ultimo = ps.filter((p) => p.r).pop();
    const pendiente = ps.find((p) => estado(p) === "pendiente");
    const proximo = ps.find((p) => estado(p) === "proximo");
    const rival = (p) => (p.l === MI ? p.v : p.l);
    const linea = (lbl, p, extra) => p ? `<div class="mline"><span class="lbl">${lbl}</span><span>${extra}</span></div>` : "";
    const res = ultimo ? (() => { const r = resultadoPara(ultimo, MI); return `<b class="pill ${r}">${r}</b> ${esc(ultimo.l)} ${ultimo.r[0]}–${ultimo.r[1]} ${esc(ultimo.v)}`; })() : "";
    const el = document.getElementById("mine");
    el.href = "#" + new URLSearchParams({ g, t: "equipo", e: MI });
    el.innerHTML = `
      <div class="mhead">
        ${camiseta(G.equipos[MI])}<strong>${esc(MI)}</strong>
        <span class="mpos">${pos}º <small>Grupo ${g}</small></span>
        <span class="mpts">${fila[1]} <small>pts</small></span>
      </div>
      ${linea("Último", ultimo, res)}
      ${linea("Pendiente", pendiente, pendiente ? `vs ${esc(rival(pendiente))} · ${fmt(pendiente.f)} · ${esc(pendiente.h)}` : "")}
      ${linea("Próximo", proximo, proximo ? `vs ${esc(rival(proximo))} · ${fmt(proximo.f)} · ${esc(proximo.h)}` : "")}`;
  }

  // ---------- vistas ----------
  function vistaClasificacion(g) {
    const G = D.grupos[g];
    const aj = Object.fromEntries((G.ajustes || []).map((a) => [a.equipo, a]));
    const forma = (t) => partidosDe(g).filter((p) => p.r && (p.l === t || p.v === t))
      .sort((a, b) => key(a).localeCompare(key(b)))
      .map((p) => `<i class="dot ${resultadoPara(p, t)}" title="${resultadoPara(p, t)}"></i>`).join("");
    const filas = G.clasificacion.map(([t, pts, j, gg, e, p, gf, gc], i) => `
      <tr class="${t === MI ? "me" : ""}">
        <td class="pos">${i + 1}</td>
        <td class="team">${linkEquipo(t, g)}${aj[t] ? `<sup title="${esc(aj[t].motivo)}">*</sup>` : ""}<div class="form">${forma(t)}</div></td>
        <td class="pts">${pts}</td><td>${j}</td><td>${gg}</td><td>${e}</td><td>${p}</td>
        <td class="wide">${gf}</td><td class="wide">${gc}</td><td>${gf - gc > 0 ? "+" : ""}${gf - gc}</td>
      </tr>`).join("");
    const notas = (G.ajustes || []).map((a) => `<p class="fn">* ${esc(a.equipo)}: ${a.pts > 0 ? "+" : ""}${a.pts} pts (${esc(a.motivo)}).</p>`).join("");
    return `<div class="card table-card">
      <table class="standings">
        <thead><tr><th>#</th><th class="team">Equipo</th><th>Pts</th><th>J</th><th>G</th><th>E</th><th>P</th><th class="wide">GF</th><th class="wide">GC</th><th>Dif</th></tr></thead>
        <tbody>${filas}</tbody>
      </table>
    </div>${notas}
    <p class="fn">Clasificación oficial tras la jornada ${D.actualizado.jornada}. Toca un equipo para ver sus partidos.</p>`;
  }

  function vistaJornadas(g) {
    const G = D.grupos[g];
    const actual = jornadaActual(g);
    const n = st.j && G.jornadas.some((j) => j.n === st.j) ? st.j : actual;
    const J = G.jornadas.find((j) => j.n === n);
    const chips = G.jornadas.map((j) => {
      const jugada = j.partidos.every((p) => p.r || p.estado === "aplazado");
      return `<a href="#${new URLSearchParams({ g, t: "jornadas", j: j.n })}" class="chip${j.n === n ? " on" : ""}${j.n === actual ? " now" : ""}${jugada ? " done" : ""}">${j.n}</a>`;
    }).join("");
    const ps = J.partidos.map((p) => ({ ...p, j: J.n })).sort((a, b) => key(a).localeCompare(key(b)));
    return `<div class="chips" role="tablist" aria-label="Jornada">${chips}</div>
      <h2 class="sec">Jornada ${n} <small>${esc(J.fechas)}${n === actual ? " · en curso" : ""}</small></h2>
      ${ps.map((p) => partido(p, g)).join("")}
      ${J.descansa ? `<p class="bye">Descansa: ${linkEquipo(J.descansa, g)}</p>` : ""}`;
  }

  function vistaEquipo(g) {
    const t = st.e && grupoDe(st.e) === g ? st.e : (grupoDe(MI) === g ? MI : D.grupos[g].clasificacion[0][0]);
    const G = D.grupos[g];
    const idx = G.clasificacion.findIndex((r) => r[0] === t);
    const [, pts, j, gg, e, p, gf, gc] = G.clasificacion[idx];
    const opciones = Object.keys(G.equipos).sort((a, b) => a.localeCompare(b, "es"))
      .map((x) => `<option${x === t ? " selected" : ""}>${esc(x)}</option>`).join("");
    const items = G.jornadas.map((J) => {
      if (J.descansa === t) return `<p class="bye">J${J.n} · ${esc(J.fechas)} · Descansa</p>`;
      const m = J.partidos.find((x) => x.l === t || x.v === t);
      return partido({ ...m, j: J.n }, g, { conJornada: true });
    }).join("");
    return `<div class="card team-head${t === MI ? " me" : ""}">
        <label class="picker">${camiseta(G.equipos[t])}
          <select id="pick" aria-label="Elegir equipo">${opciones}</select>
        </label>
        <p class="kit">Camiseta: ${esc(G.equipos[t].toLowerCase())}</p>
        <div class="stats">
          <div><b>${idx + 1}º</b><span>Puesto</span></div>
          <div><b>${pts}</b><span>Puntos</span></div>
          <div><b>${gg}-${e}-${p}</b><span>G-E-P</span></div>
          <div><b>${gf}:${gc}</b><span>Goles</span></div>
        </div>
      </div>
      ${items}`;
  }

  // Goleadores de mi equipo, ordenados por goles y luego por partidos con gol (menos = más eficaz)
  function goleadoresMiEquipo() {
    const G = D.goleadores; if (!G) return null;
    const lista = Object.entries(G.jugadores).map(([n, porJ]) => {
      const goles = Object.values(porJ).reduce((s, x) => s + x, 0);
      return { n, porJ, goles, partidos: Object.values(porJ).filter((x) => x > 0).length };
    }).filter((x) => x.goles > 0).sort((a, b) => b.goles - a.goles || a.partidos - b.partidos || a.n.localeCompare(b.n, "es"));
    const propia = Object.values(G.enPropia || {}).reduce((s, x) => s + x, 0);
    const total = lista.reduce((s, x) => s + x.goles, 0) + propia;
    return { lista, propia, total };
  }

  function seccionGoleadoresMiEquipo() {
    const datos = goleadoresMiEquipo(); if (!datos || !datos.lista.length) return "";
    const g = grupoDe(MI), J = D.grupos[g].jornadas;
    const jugada = Object.fromEntries(J.map((j) => [j.n, j.partidos.some((p) => p.r && (p.l === MI || p.v === MI))]));
    const celdas = (porJ) => J.map((j) => {
      const n = porJ[j.n] || 0;
      return `<td class="gj${n ? " si" : ""}${jugada[j.n] ? "" : " fut"}">${n || (jugada[j.n] ? "·" : "")}</td>`;
    }).join("");
    let pos = 0, prev = null;
    const filas = datos.lista.map((x, i) => {
      if (x.goles !== prev) { pos = i + 1; prev = x.goles; }
      return `<tr><td class="pos">${pos}</td><td class="team"><span class="player">${esc(x.n)}</span><small>${x.partidos} ${x.partidos === 1 ? "partido" : "partidos"} con gol</small></td>${celdas(x.porJ)}<td class="pts">${x.goles}</td></tr>`;
    }).join("");
    const propia = datos.propia ? `<tr class="extra"><td></td><td class="team"><span class="player">En propia puerta</span><small>del rival</small></td>${celdas(D.goleadores.enPropia)}<td class="pts">${datos.propia}</td></tr>` : "";
    const cab = J.map((j) => `<th class="gj">J${j.n}</th>`).join("");
    return `<h2 class="sec">Goleadores de ${esc(MI)} <small>${datos.total} goles · ${datos.lista.length} goleadores</small></h2>
      <div class="card table-card scroll-x"><table class="standings scorers">
        <thead><tr><th>#</th><th class="team">Jugador</th>${cab}<th>Goles</th></tr></thead>
        <tbody>${filas}${propia}</tbody>
      </table></div>`;
  }

  function vistaDestacados() {
    const pich = D.pichichi.map(([n, t, goles], i) => `<tr class="${t === MI ? "me" : ""}"><td class="pos">${i + 1}</td><td class="team"><span class="player">${esc(n)}</span><small>${esc(t)}</small></td><td class="pts">${goles}</td></tr>`).join("");
    const mvp = [...D.mvp].reverse().map(([j, n, t]) => `<li class="${t === MI ? "me" : ""}"><span class="jn">J${j}</span><span><span class="player">${esc(n)}</span><small>${esc(t)}</small></span></li>`).join("");
    const av = D.avisos.map((a) => `<li><b>${esc(a.ref)}:</b> ${esc(a.texto)}</li>`).join("");
    return `${seccionGoleadoresMiEquipo()}
      <h2 class="sec">Trofeo Pichichi <small>Toda la Segunda División</small></h2>
      <div class="card table-card"><table class="standings"><thead><tr><th>#</th><th class="team">Jugador</th><th>Goles</th></tr></thead><tbody>${pich}</tbody></table></div>
      <h2 class="sec">MVP de la jornada</h2>
      <ul class="card list">${mvp}</ul>
      <h2 class="sec">Avisos y sanciones</h2>
      <ul class="card list avisos">${av || "<li>Sin avisos.</li>"}</ul>`;
  }

  // ---------- estadísticas de mi equipo ----------
  const dec = (x) => (Math.round(x * 10) / 10).toFixed(1).replace(".", ",");
  const MEDALLAS = { 1: ["🥇", "oro"], 2: ["🥈", "plata"], 3: ["🥉", "bronce"] };
  const medalla = (pos) => MEDALLAS[pos] ? `<span class="medal" role="img" aria-label="Medalla de ${MEDALLAS[pos][1]}" title="${pos}º puesto">${MEDALLAS[pos][0]}</span>` : "";
  const tile = (valor, etiqueta, sub = "", pos = 0) =>
    `<div class="tile">${medalla(pos)}<b>${valor}</b><span>${etiqueta}</span>${sub ? `<small>${sub}</small>` : ""}</div>`;
  const marcador = (p) => `${esc(p.l)} ${p.r[0]}–${p.r[1]} ${esc(p.v)}`;

  function barras(filas, titulo, { val = (v) => v, tip = (t, v, j) => `${t}: ${v} goles en ${j} partidos` } = {}) {
    const max = Math.max(...filas.map((f) => f[1]), 1);
    return `<div class="card bars" role="table" aria-label="${esc(titulo)}">
      ${filas.map(([t, v, j, extra]) => `<div class="bar-row${t === MI ? " me" : ""}${extra ? " gap" : ""}" role="row" title="${esc(tip(t, v, j))}">
        <span class="bar-name" role="cell">${extra ? `<small>${esc(extra)}</small> ` : ""}${esc(t)}</span>
        <span class="bar-track" role="cell"><i style="width:${(v / max) * 100}%"></i></span>
        <span class="bar-val" role="cell">${val(v)}</span>
      </div>`).join("")}
    </div>`;
  }

  // Ranking de toda la división por partido. Devuelve {pos, empate, total}
  // Rachas de un equipo a partir de sus partidos jugados, en orden de fecha
  function rachasDe(g, t) {
    const rs = partidosDe(g).filter((p) => p.r && (p.l === t || p.v === t))
      .sort((a, b) => key(a).localeCompare(key(b))).map((p) => resultadoPara(p, t));
    const actual = (ok) => { let n = 0; for (let i = rs.length - 1; i >= 0 && ok(rs[i]); i--) n++; return n; };
    const mejor = (ok) => { let m = 0, n = 0; for (const r of rs) { n = ok(r) ? n + 1 : 0; m = Math.max(m, n); } return m; };
    const v = (r) => r === "G", sp = (r) => r !== "P";
    return { curV: actual(v), bestV: mejor(v), curSP: actual(sp), bestSP: mejor(sp) };
  }

  function todosLosEquipos() {
    return Object.entries(D.grupos).flatMap(([g, G]) => G.clasificacion.map(([t, pts, j, , , , gf, gc]) =>
      ({ t, g, pts, j, gf, gc, ppp: pts / j, gfp: gf / j, gcp: gc / j, difp: (gf - gc) / j, ...rachasDe(g, t) })));
  }
  function rango(lista, campo, asc) {
    const yo = lista.find((x) => x.t === MI)[campo];
    const mejor = (x) => (asc ? x[campo] < yo : x[campo] > yo);
    const pos = lista.filter(mejor).length + 1;
    const con = lista.filter((x) => x.t !== MI && Math.abs(x[campo] - yo) < 1e-9).map((x) => x.t);
    return { pos, empate: con.length > 0, con, total: lista.length };
  }
  // Top N de una métrica + la fila de mi equipo si no está en el top
  function topConMiEquipo(lista, campo, asc, n = 5) {
    const ord = [...lista].sort((a, b) => (asc ? a[campo] - b[campo] : b[campo] - a[campo]));
    const filas = ord.slice(0, n).map((x) => [x.t, x[campo], x.j]);
    const i = ord.findIndex((x) => x.t === MI);
    if (i >= n) filas.push([MI, ord[i][campo], ord[i].j, `${i + 1}º`]);
    return filas;
  }

  function graficoPuesto(evo, nEquipos, nJornadas) {
    const W = 340, H = 180, L = 30, R = 16, T = 14, B = 26;
    const x = (j) => L + ((j - 1) / (nJornadas - 1)) * (W - L - R);
    const y = (p) => T + ((p - 1) / (nEquipos - 1)) * (H - T - B);
    const grid = [1, Math.ceil(nEquipos / 2), nEquipos].map((p) =>
      `<line x1="${L}" x2="${W - R}" y1="${y(p)}" y2="${y(p)}" class="gl"/><text x="${L - 8}" y="${y(p) + 4}" class="ax" text-anchor="end">${p}º</text>`).join("");
    const xs = Array.from({ length: nJornadas }, (_, i) => i + 1).map((j) =>
      `<text x="${x(j)}" y="${H - 6}" class="ax" text-anchor="middle">J${j}</text>`).join("");
    const linea = evo.map(([j, p], i) => `${i ? "L" : "M"}${x(j)},${y(p)}`).join(" ");
    const puntos = evo.map(([j, p, pts]) =>
      `<g class="pt"><circle cx="${x(j)}" cy="${y(p)}" r="12" class="hit"/><circle cx="${x(j)}" cy="${y(p)}" r="4.5" class="dotm"/><title>Jornada ${j}: ${p}º · ${pts} pts</title></g>`).join("");
    const [uj, up] = evo[evo.length - 1];
    return `<div class="card chart">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Puesto de ${esc(MI)} tras cada jornada: ${evo.map(([j, p]) => `J${j} ${p}º`).join(", ")}">
        ${grid}${xs}
        <path d="${linea}" class="ln"/>
        ${puntos}
        <text x="${x(uj) + 8}" y="${y(up) + 4}" class="lbl">${up}º</text>
      </svg>
    </div>`;
  }

  function vistaEstadisticas() {
    const g = grupoDe(MI), G = D.grupos[g], tabla = G.clasificacion;
    const ps = partidosDe(g).filter((p) => p.r && (p.l === MI || p.v === MI))
      .sort((a, b) => key(a).localeCompare(key(b)))
      .map((p) => { const [gf, gc] = p.l === MI ? p.r : [p.r[1], p.r[0]]; return { p, gf, gc, d: gf - gc, res: resultadoPara(p, MI) }; });
    if (!ps.length) return `<p class="fn">Aún no hay partidos jugados.</p>`;

    // rachas
    const racha = (ok) => { let n = 0; for (let i = ps.length - 1; i >= 0 && ok(ps[i]); i--) n++; return n; };
    const mejor = (ok) => { let m = 0, n = 0; for (const x of ps) { n = ok(x) ? n + 1 : 0; m = Math.max(m, n); } return m; };
    const actualV = racha((x) => x.res === "G"), actualSP = racha((x) => x.res !== "P");
    const mejorV = mejor((x) => x.res === "G"), mejorSP = mejor((x) => x.res !== "P");
    const ceros = ps.filter((x) => x.gc === 0).length, sinMarcar = ps.filter((x) => x.gf === 0).length;

    // ataque / defensa
    const fila = tabla.find((r) => r[0] === MI);
    const [, pts, j, , , , gf, gc] = fila;
    const totJ = tabla.reduce((s, r) => s + r[2], 0), totG = tabla.reduce((s, r) => s + r[6], 0);
    const media = totG / totJ;
    const delGrupo = todosLosEquipos().filter((x) => Number(x.g) === g);
    const gAtq = rango(delGrupo, "gfp", false), gDef = rango(delGrupo, "gcp", true);
    const porGF = [...tabla].sort((a, b) => b[6] - a[6] || a[2] - b[2]).map((r) => [r[0], r[6], r[2]]);
    const porGC = [...tabla].sort((a, b) => a[7] - b[7] || b[2] - a[2]).map((r) => [r[0], r[7], r[2]]);
    const distintosJ = new Set(tabla.map((r) => r[2])).size > 1;

    // resultados
    const top = [...ps].sort((a, b) => b.d - a.d || b.gf - a.gf)[0];
    const peor = [...ps].sort((a, b) => a.d - b.d || b.gc - a.gc)[0];
    const minima = ps.filter((x) => x.d === 1).length, goleadas = ps.filter((x) => x.d >= 3).length;

    // clasificación y calendario
    const pos = tabla.indexOf(fila) + 1;
    const ventaja = pos === 1
      ? [tile(`+${pts - tabla[1][1]}`, "Sobre el 2º", esc(tabla[1][0])), tile(`+${pts - tabla[2][1]}`, "Sobre el 3º", esc(tabla[2][0]))]
      : [tile(`−${tabla[0][1] - pts}`, "Al líder", esc(tabla[0][0])), tile(`${pos}º`, "Puesto actual", `${pts} pts`)];
    const restantes = partidosDe(g).filter((p) => !p.r && (p.l === MI || p.v === MI)).sort((a, b) => key(a).localeCompare(key(b)));
    const puestoDe = (t) => tabla.findIndex((r) => r[0] === t) + 1;
    const rivales = restantes.map((p) => {
      const r = p.l === MI ? p.v : p.l, pr = puestoDe(r);
      return `<li><span class="jn">J${p.j}</span><span class="grow">${camiseta(G.equipos[r])} ${esc(r)}<small>${fmt(p.f)}${estado(p) === "pendiente" ? " · sin resultado" : ""}</small></span><span class="rk ${pr <= 3 ? "hard" : pr >= tabla.length - 2 ? "easy" : ""}">${pr}º</span></li>`;
    }).join("");
    const mediaRival = restantes.length ? restantes.reduce((s, p) => s + puestoDe(p.l === MI ? p.v : p.l), 0) / restantes.length : 0;

    // líderes
    const lideres = Object.keys(D.grupos).map((k) => {
      const t = D.grupos[k].clasificacion[0];
      return { g: k, t: t[0], pts: t[1], j: t[2], dif: t[6] - t[7] };
    });
    if (!lideres.some((l) => l.t === MI)) lideres.push({ g, t: MI, pts, j, dif: gf - gc });
    lideres.sort((a, b) => b.pts / b.j - a.pts / a.j);
    const filasLid = lideres.map((l) => `<tr class="${l.t === MI ? "me" : ""}"><td class="team"><span class="player">${esc(l.t)}</span><small>Grupo ${l.g}</small></td><td>${l.j}</td><td class="pts">${l.pts}</td><td>${dec(l.pts / l.j)}</td><td>${l.dif > 0 ? "+" : ""}${l.dif}</td></tr>`).join("");

    // toda la división
    const todos = todosLosEquipos();
    const rDef = rango(todos, "gcp", true), rAtq = rango(todos, "gfp", false);
    const rPpp = rango(todos, "ppp", false), rDif = rango(todos, "difp", false);
    const rCurV = rango(todos, "curV", false), rBestV = rango(todos, "bestV", false);
    const rCurSP = rango(todos, "curSP", false), rBestSP = rango(todos, "bestSP", false);
    const yo = todos.find((x) => x.t === MI);
    // "A", "A y B", "A, B y C", "A, B, C y 2 más"
    const nombres = (ts) => esc(ts.length <= 3 ? ts.join(", ").replace(/, ([^,]*)$/, " y $1") : `${ts.slice(0, 3).join(", ")} y ${ts.length - 3} más`);
    const conQuien = (r) => (r.empate ? ` (empatado con ${nombres(r.con)})` : "");
    // Si no somos los primeros, quién tiene el récord
    const record = (campo, r) => {
      if (r.pos === 1) return "";
      const max = Math.max(...todos.map((x) => x[campo]));
      return ` · Récord: ${max} (${nombres(todos.filter((x) => x[campo] === max).map((x) => x.t))})`;
    };
    const ord = (r) => `${r.pos}º${r.empate ? "<sup>=</sup>" : ""}`;
    const unaDec = { val: dec };

    const evo = D.evolucion || [];
    return `
      <h2 class="sec">Rachas <small>${esc(MI)} · tras la jornada ${D.actualizado.jornada}</small></h2>
      <div class="tiles">
        ${tile(actualV, actualV === 1 ? "Victoria seguida" : "Victorias seguidas", `Mejor: ${mejorV}`)}
        ${tile(actualSP, "Partidos sin perder", `Mejor: ${mejorSP}`)}
        ${tile(ceros, "Porterías a cero", `de ${ps.length} partidos`)}
        ${tile(sinMarcar, "Partidos sin marcar", `de ${ps.length} partidos`)}
      </div>
      <div class="card formline">${ps.map((x) => `<span class="pill ${x.res}" title="J${x.p.j}: ${marcador(x.p)}">${x.res}</span>`).join("")}<small>Todos los partidos, del primero al último</small></div>

      <h2 class="sec">Ataque y defensa</h2>
      <div class="tiles">
        ${tile(dec(gf / j), "Goles a favor / partido", `Media del grupo: ${dec(media)}`)}
        ${tile(dec(gc / j), "Goles en contra / partido", `Media del grupo: ${dec(media)}`)}
        ${tile(ord(gAtq), "Ataque del grupo", `de ${tabla.length} equipos${conQuien(gAtq)}`, gAtq.pos)}
        ${tile(ord(gDef), "Defensa del grupo", `de ${tabla.length} equipos${conQuien(gDef)}`, gDef.pos)}
      </div>
      <h3 class="sub">Goles a favor · Grupo ${g}</h3>
      ${barras(porGF, "Goles a favor por equipo")}
      <h3 class="sub">Goles en contra · Grupo ${g}</h3>
      ${barras(porGC, "Goles en contra por equipo")}
      ${distintosJ ? `<p class="fn">Totales. No todos los equipos han jugado los mismos partidos; el puesto de ataque y defensa se calcula por partido.</p>` : ""}

      ${(() => {
        const gd = goleadoresMiEquipo(); if (!gd || !gd.lista.length) return "";
        const max = gd.lista[0].goles, top = gd.lista.filter((x) => x.goles === max).map((x) => x.n);
        const topTxt = esc(top.length <= 3 ? top.join(", ").replace(/, ([^,]*)$/, " y $1") : `${top.slice(0, 2).join(", ")} y ${top.length - 2} más`);
        const enlace = `#${new URLSearchParams({ g: grupoDe(MI), t: "destacados" })}`;
        return `<h2 class="sec">Goleadores <small><a class="more" href="${enlace}">Ver todos →</a></small></h2>
        <div class="tiles">
          ${tile(max, top.length > 1 ? "Máximos goleadores" : "Máximo goleador", topTxt)}
          ${tile(gd.lista.length, "Jugadores con gol", `${gd.total} goles en total`)}
          ${tile(`${Math.round((max / gd.total) * 100)}%`, "Goles del máximo goleador", top.length > 1 ? "cada uno" : "del total del equipo")}
          ${tile(gd.propia, "En propia puerta", "goles a favor del rival")}
        </div>`;
      })()}

      <h2 class="sec">En toda la Segunda División <small>${rDef.total} equipos · por partido</small></h2>
      <div class="tiles">
        ${tile(ord(rDef), "Defensa", `${dec(gc / j)} goles en contra / partido${conQuien(rDef)}`, rDef.pos)}
        ${tile(ord(rAtq), "Ataque", `${dec(gf / j)} goles a favor / partido${conQuien(rAtq)}`, rAtq.pos)}
        ${tile(ord(rPpp), "Puntos por partido", `${dec(pts / j)} pts / partido${conQuien(rPpp)}`, rPpp.pos)}
        ${tile(ord(rDif), "Diferencia de goles", `${gf - gc > 0 ? "+" : ""}${dec((gf - gc) / j)} / partido${conQuien(rDif)}`, rDif.pos)}
      </div>
      <h3 class="sub">Rachas en la división</h3>
      <div class="tiles">
        ${tile(yo.curV, "Victorias seguidas · ahora", `${rCurV.pos}º de la división${conQuien(rCurV)}${record("curV", rCurV)}`, rCurV.pos)}
        ${tile(yo.bestV, "Victorias seguidas · racha más larga de la temporada", `${rBestV.pos}º de la división${conQuien(rBestV)}${record("bestV", rBestV)}`, rBestV.pos)}
        ${tile(yo.curSP, "Partidos sin perder · ahora", `${rCurSP.pos}º de la división${conQuien(rCurSP)}${record("curSP", rCurSP)}`, rCurSP.pos)}
        ${tile(yo.bestSP, "Partidos sin perder · racha más larga de la temporada", `${rBestSP.pos}º de la división${conQuien(rBestSP)}${record("bestSP", rBestSP)}`, rBestSP.pos)}
      </div>
      <h3 class="sub">Menos goles en contra por partido</h3>
      ${barras(topConMiEquipo(todos, "gcp", true), "Mejores defensas de la división", { ...unaDec, tip: (t, v, jj) => `${t}: ${dec(v)} goles en contra por partido (${jj} partidos)` })}
      <h3 class="sub">Más goles a favor por partido</h3>
      ${barras(topConMiEquipo(todos, "gfp", false), "Mejores ataques de la división", { ...unaDec, tip: (t, v, jj) => `${t}: ${dec(v)} goles a favor por partido (${jj} partidos)` })}

      <h2 class="sec">Resultados</h2>
      <div class="tiles">
        ${tile(`${top.gf}–${top.gc}`, "Mayor victoria", `vs ${esc(top.p.l === MI ? top.p.v : top.p.l)} · J${top.p.j}`)}
        ${tile(`${peor.gf}–${peor.gc}`, peor.res === "P" ? "Peor derrota" : "Peor resultado", `vs ${esc(peor.p.l === MI ? peor.p.v : peor.p.l)} · J${peor.p.j}`)}
        ${tile(minima, "Victorias por la mínima", "por 1 gol")}
        ${tile(goleadas, "Goleadas", "por 3 goles o más")}
      </div>

      ${evo.length ? `<h2 class="sec">Evolución en la clasificación</h2>${graficoPuesto(evo, tabla.length, G.jornadas.length)}` : ""}

      <h2 class="sec">Lo que queda</h2>
      <div class="tiles two">${ventaja.join("")}</div>
      ${restantes.length ? `<ul class="card list rivals">${rivales}</ul>
      <p class="fn">Puesto actual de cada rival. Puesto medio de los rivales que quedan: ${dec(mediaRival)}º.</p>` : ""}

      <h2 class="sec">Líderes de cada grupo</h2>
      <div class="card table-card"><table class="standings">
        <thead><tr><th class="team">Equipo</th><th>J</th><th>Pts</th><th>Pts/P</th><th>Dif</th></tr></thead>
        <tbody>${filasLid}</tbody>
      </table></div>
      <p class="fn">Ordenados por puntos por partido.</p>`;
  }

  // ---------- render ----------
  function render() {
    const global = st.tab === "destacados" || st.tab === "estadisticas";
    document.getElementById("groups").innerHTML = Object.keys(D.grupos).map((g) =>
      `<a href="#${new URLSearchParams({ g, t: global ? "clasificacion" : st.tab })}" class="${Number(g) === st.g && !global ? "on" : ""}">Grupo ${g}${Number(g) === grupoDe(MI) ? ' <span class="star" title="Grupo de ' + esc(MI) + '">●</span>' : ""}</a>`).join("");
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === st.tab));
    const v = document.getElementById("view");
    v.innerHTML =
      st.tab === "jornadas" ? vistaJornadas(st.g) :
      st.tab === "equipo" ? vistaEquipo(st.g) :
      st.tab === "destacados" ? vistaDestacados() :
      st.tab === "estadisticas" ? vistaEstadisticas() :
      vistaClasificacion(st.g);
    const pick = document.getElementById("pick");
    if (pick) pick.addEventListener("change", () => ir({ tab: "equipo", e: pick.value }));
  }

  document.getElementById("tabs").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    ir({ tab: b.dataset.tab, j: null, e: b.dataset.tab === "equipo" ? (grupoDe(MI) === st.g ? MI : null) : st.e });
  });

  // cabecera
  document.getElementById("liga").textContent = D.liga;
  document.getElementById("competicion").textContent = D.competicion;
  document.getElementById("actualizado").textContent = `Temporada ${D.temporada} · Actualizado tras la jornada ${D.actualizado.jornada}`;
  leerHash();
  tarjetaMiEquipo();
  render();
})();

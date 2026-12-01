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
    const j = js.find((j) => j.partidos.some((p) => estado(p) === "proximo" || estado(p) === "pendiente"));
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
    const t = h.get("t"); if (["clasificacion", "jornadas", "equipo", "destacados"].includes(t)) st.tab = t;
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
      .sort((a, b) => key(a).localeCompare(key(b))).slice(-5)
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

  function vistaDestacados() {
    const pich = D.pichichi.map(([n, t, goles], i) => `<tr class="${t === MI ? "me" : ""}"><td class="pos">${i + 1}</td><td class="team"><span class="player">${esc(n)}</span><small>${esc(t)}</small></td><td class="pts">${goles}</td></tr>`).join("");
    const mvp = [...D.mvp].reverse().map(([j, n, t]) => `<li class="${t === MI ? "me" : ""}"><span class="jn">J${j}</span><span><span class="player">${esc(n)}</span><small>${esc(t)}</small></span></li>`).join("");
    const av = D.avisos.map((a) => `<li><b>${esc(a.ref)}:</b> ${esc(a.texto)}</li>`).join("");
    return `<h2 class="sec">Trofeo Pichichi <small>Toda la Segunda División</small></h2>
      <div class="card table-card"><table class="standings"><thead><tr><th>#</th><th class="team">Jugador</th><th>Goles</th></tr></thead><tbody>${pich}</tbody></table></div>
      <h2 class="sec">MVP de la jornada</h2>
      <ul class="card list">${mvp}</ul>
      <h2 class="sec">Avisos y sanciones</h2>
      <ul class="card list avisos">${av || "<li>Sin avisos.</li>"}</ul>`;
  }

  // ---------- render ----------
  function render() {
    document.getElementById("groups").innerHTML = Object.keys(D.grupos).map((g) =>
      `<a href="#${new URLSearchParams({ g, t: st.tab === "destacados" ? "clasificacion" : st.tab })}" class="${Number(g) === st.g && st.tab !== "destacados" ? "on" : ""}">Grupo ${g}${Number(g) === grupoDe(MI) ? ' <span class="star" title="Grupo de ' + esc(MI) + '">●</span>' : ""}</a>`).join("");
    document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === st.tab));
    const v = document.getElementById("view");
    v.innerHTML =
      st.tab === "jornadas" ? vistaJornadas(st.g) :
      st.tab === "equipo" ? vistaEquipo(st.g) :
      st.tab === "destacados" ? vistaDestacados() :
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

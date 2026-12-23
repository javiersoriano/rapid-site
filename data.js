// =====================================================================
//  DATOS DE LA LIGA — este es el único archivo que hay que actualizar
//  cada semana con el PDF nuevo.
//
//  Partido:  { l: local, v: visitante, f: "AAAA-MM-DD", h: "HH:MM",
//              r: [goles local, goles visitante],   // solo si se ha jugado
//              estado: "aplazado",                  // solo si está aplazado sin fecha
//              nota: "texto libre" }                // opcional
//
//  Clasificación: copiada TAL CUAL del PDF (es la oficial, incluye sanciones).
//  Formato: [equipo, PTS, J, G, E, P, GF, GC]
//
//  Después de editar, ejecuta:  node tools/check.mjs
// =====================================================================

window.LIGA = {
  liga: "Liga Antiguos Alumnos El Pilar",
  competicion: "Segunda División · Primera fase",
  temporada: "2026-27",
  miEquipo: "RAPID",
  grupoPorDefecto: 3,
  actualizado: { jornada: 8, fecha: "2026-12-20" },

  // Puesto y puntos de miEquipo tras cada jornada (de la clasificación de cada PDF)
  // [jornada, puesto, puntos] — añadir una línea cada semana
  evolucion: [
    [1, 4, 3],
    [2, 3, 4],
    [3, 3, 7],
    [4, 2, 10],
    [5, 1, 13],
    [6, 1, 16],
    [7, 1, 19],
    [8, 2, 19],
  ],

  // Goleadores de miEquipo: { "nombre a mostrar": { jornada: goles } }
  // ¡Solo motes o nombres cortos, nunca nombres completos! (el repo es público)
  // enPropia: goles en propia puerta de rivales a favor de miEquipo, por jornada.
  // check.mjs comprueba que cada jornada suma los goles del resultado.
  goleadores: {
    jugadores: {
      "Javi Mur":      { 1: 1, 3: 2 },
      "Juan Mur":      { 7: 1 },
      "Charly":        { 1: 1, 2: 1, 4: 1, 7: 1 },
      "Juan B":        { 1: 1, 5: 1 },
      "Yago":          { 4: 1, 6: 1, 7: 1 },
      "Juan Calderón": { 4: 1, 6: 1 },
      "Azca":          { 1: 1, 7: 1 },
      "Diego":         { 5: 1 },
      "Carlos B":      { 6: 1 },
    },
    enPropia: { 5: 1 },
  },

  grupos: {
    // ------------------------------------------------------------------
    1: {
      equipos: {
        "BORDER'S FC": "BLANCO",
        "BUNGA": "BLANCO",
        "CICLOGÉNESIS FC": "NEGRO",
        "HURACÁN 90 ARTIC": "AZUL",
        "INSERSO": "VERDE",
        "LA MAFIA": "VERDE Y BLANCO A CUADROS",
        "SCHALKE TEMETO": "AZUL OSCURO",
        "SEBAGO": "BLANCO",
        "ZENIT DE SP": "AMARILLO",
      },
      ajustes: [],
      clasificacion: [
        ["ZENIT DE SP",      17, 8, 5, 2, 1, 46, 16],
        ["BORDER'S FC",      14, 6, 4, 2, 0, 18, 10],
        ["BUNGA",            13, 6, 4, 1, 1, 18, 15],
        ["SEBAGO",           11, 7, 3, 2, 2, 24, 17],
        ["LA MAFIA",         10, 7, 3, 1, 3, 23, 22],
        ["HURACÁN 90 ARTIC", 10, 7, 3, 1, 3, 22, 22],
        ["CICLOGÉNESIS FC",   7, 7, 2, 1, 4, 16, 26],
        ["INSERSO",           4, 7, 1, 1, 5, 15, 41],
        ["SCHALKE TEMETO",    1, 7, 0, 1, 6, 14, 27],
      ],
      jornadas: [
        { n: 1, fechas: "01-06/10/2026", descansa: "SEBAGO", partidos: [
          { l: "CICLOGÉNESIS FC", v: "LA MAFIA", f: "2026-10-02", h: "19:15", r: [2, 4] },
          { l: "INSERSO", v: "BORDER'S FC", f: "2026-10-03", h: "11:25", r: [1, 6] },
          { l: "HURACÁN 90 ARTIC", v: "SCHALKE TEMETO", f: "2026-11-16", h: "20:45", r: [6, 3], nota: "Aplazado (previsto el 03/10). Jugado el 16/11." },
          { l: "BUNGA", v: "ZENIT DE SP", f: "2026-10-05", h: "20:00", r: [1, 4] },
        ]},
        { n: 2, fechas: "13-19/10/2026", descansa: "BUNGA", partidos: [
          { l: "LA MAFIA", v: "INSERSO", f: "2026-10-13", h: "20:00", r: [2, 3] },
          { l: "ZENIT DE SP", v: "CICLOGÉNESIS FC", f: "2026-10-15", h: "20:45", r: [9, 0] },
          { l: "BORDER'S FC", v: "HURACÁN 90 ARTIC", f: "2026-10-17", h: "13:55", r: [1, 0] },
          { l: "SCHALKE TEMETO", v: "SEBAGO", f: "2026-10-17", h: "16:25", r: [0, 2] },
        ]},
        { n: 3, fechas: "19-24/10/2026", descansa: "CICLOGÉNESIS FC", partidos: [
          { l: "INSERSO", v: "ZENIT DE SP", f: "2026-10-20", h: "20:45", r: [1, 13] },
          { l: "HURACÁN 90 ARTIC", v: "LA MAFIA", f: "2026-10-24", h: "10:35", r: [6, 2] },
          { l: "SCHALKE TEMETO", v: "BORDER'S FC", f: "2026-10-24", h: "13:55", r: [3, 3] },
          { l: "SEBAGO", v: "BUNGA", f: "2026-10-24", h: "14:45", r: [1, 3] },
        ]},
        { n: 4, fechas: "03-14/11/2026", descansa: "INSERSO", partidos: [
          { l: "BORDER'S FC", v: "SEBAGO", f: "2026-11-03", h: "20:45", r: [3, 2] },
          { l: "ZENIT DE SP", v: "HURACÁN 90 ARTIC", f: "2026-11-05", h: "20:00", r: [6, 1] },
          { l: "LA MAFIA", v: "SCHALKE TEMETO", f: "2026-11-13", h: "18:30", r: [4, 2] },
          { l: "BUNGA", v: "CICLOGÉNESIS FC", f: "2026-11-14", h: "10:35", r: [3, 2] },
        ]},
        { n: 5, fechas: "16-21/11/2026", descansa: "HURACÁN 90 ARTIC", partidos: [
          { l: "INSERSO", v: "BUNGA", f: "2026-11-17", h: "20:45", r: [3, 5] },
          { l: "SCHALKE TEMETO", v: "ZENIT DE SP", f: "2026-11-20", h: "18:30", r: [2, 6] },
          { l: "SEBAGO", v: "CICLOGÉNESIS FC", f: "2026-11-21", h: "10:35", r: [4, 2], nota: "Aplazado (previsto el 21/11). Resultado publicado en la jornada 7, sin fecha." },
          { l: "BORDER'S FC", v: "LA MAFIA", f: "2026-11-21", h: "14:45", r: [3, 2] },
        ]},
        { n: 6, fechas: "23-28/11/2026", descansa: "SCHALKE TEMETO", partidos: [
          { l: "LA MAFIA", v: "SEBAGO", f: "2026-11-23", h: "20:00", r: [3, 3] },
          { l: "CICLOGÉNESIS FC", v: "INSERSO", f: "2026-11-27", h: "19:15", r: [2, 2] },
          { l: "BUNGA", v: "HURACÁN 90 ARTIC", f: "2026-11-28", h: "11:25", r: [3, 3] },
          { l: "ZENIT DE SP", v: "BORDER'S FC", f: "2026-11-28", h: "15:35", r: [2, 2] },
        ]},
        { n: 7, fechas: "30/11-11/12/2026", descansa: "BORDER'S FC", partidos: [
          { l: "HURACÁN 90 ARTIC", v: "CICLOGÉNESIS FC", f: "2026-12-01", h: "20:45", r: [2, 5] },
          { l: "SCHALKE TEMETO", v: "BUNGA", f: "2026-12-03", h: "20:00", r: [2, 3] },
          { l: "SEBAGO", v: "INSERSO", f: "2026-12-10", h: "20:00", r: [9, 3] },
          { l: "LA MAFIA", v: "ZENIT DE SP", f: "2026-12-11", h: "19:15", r: [6, 3] },
        ]},
        { n: 8, fechas: "14-19/12/2026", descansa: "LA MAFIA", partidos: [
          { l: "ZENIT DE SP", v: "SEBAGO", f: "2026-12-15", h: "20:45", r: [3, 3] },
          { l: "BUNGA", v: "BORDER'S FC", f: "2027-01-12", h: "20:00", nota: "Aplazado (previsto el 18/12). Nueva fecha: 12/01/2027." },
          { l: "CICLOGÉNESIS FC", v: "SCHALKE TEMETO", f: "2026-12-19", h: "10:35", r: [3, 2] },
          { l: "INSERSO", v: "HURACÁN 90 ARTIC", f: "2026-12-19", h: "14:45", r: [2, 4] },
        ]},
        { n: 9, fechas: "18-23/01/2027", descansa: "ZENIT DE SP", partidos: [
          { l: "SEBAGO", v: "HURACÁN 90 ARTIC", f: "2027-01-19", h: "20:00" },
          { l: "LA MAFIA", v: "BUNGA", f: "2027-01-21", h: "20:45" },
          { l: "SCHALKE TEMETO", v: "INSERSO", f: "2027-01-23", h: "9:45" },
          { l: "BORDER'S FC", v: "CICLOGÉNESIS FC", f: "2027-01-23", h: "14:45" },
        ]},
      ],
    },

    // ------------------------------------------------------------------
    2: {
      equipos: {
        "CHICHARRITOS FC": "ROJO",
        "BADEN BOYS": "AMARILLO",
        "BUEN INTENTO": "VERDE",
        "HABANEROS FR": "ROJO Y NEGRO",
        "INGLORIUS": "MORADO",
        "INTER MITENTE": "BLANCO",
        "MAPO FC": "AZUL CON DETALLES DORADOS",
        "NEW TEAM": "BLANCO-AZUL",
        "TME WEST HAM-ON": "GRANATE",
        "WASP": "NEGRO",
      },
      ajustes: [],
      clasificacion: [
        ["CHICHARRITOS FC", 19, 8, 6, 1, 1, 41, 13],
        ["BADEN BOYS",      13, 7, 4, 1, 2, 22, 11],
        ["WASP",            13, 8, 4, 1, 3, 32, 25],
        ["BUEN INTENTO",    13, 8, 4, 1, 3, 25, 20],
        ["MAPO FC",         12, 7, 4, 0, 3, 29, 24],
        ["INTER MITENTE",   11, 8, 3, 2, 3, 30, 22],
        ["INGLORIUS",       11, 8, 3, 2, 3, 22, 25],
        ["NEW TEAM",        10, 8, 3, 1, 4, 23, 31],
        ["TME WEST HAM-ON",  9, 8, 2, 3, 3, 22, 27],
        ["HABANEROS FR",     0, 8, 0, 0, 8, 16, 64],
      ],
      jornadas: [
        { n: 1, fechas: "01-06/10/2026", partidos: [
          { l: "MAPO FC", v: "WASP", f: "2026-10-01", h: "20:45", r: [3, 4] },
          { l: "BUEN INTENTO", v: "INTER MITENTE", f: "2026-10-03", h: "9:45", r: [2, 2] },
          { l: "HABANEROS FR", v: "INGLORIUS", f: "2026-10-03", h: "13:55", r: [4, 7] },
          { l: "TME WEST HAM-ON", v: "NEW TEAM", f: "2026-10-03", h: "16:25", r: [2, 8] },
          { l: "CHICHARRITOS FC", v: "BADEN BOYS", f: "2026-10-06", h: "20:00", r: [3, 2] },
        ]},
        { n: 2, fechas: "13-19/10/2026", partidos: [
          { l: "INTER MITENTE", v: "HABANEROS FR", f: "2026-10-13", h: "20:45", r: [9, 0] },
          { l: "BADEN BOYS", v: "BUEN INTENTO", f: "2026-10-16", h: "18:30", r: [3, 1] },
          { l: "NEW TEAM", v: "MAPO FC", f: "2026-10-17", h: "9:45", r: [4, 3] },
          { l: "WASP", v: "CHICHARRITOS FC", f: "2026-10-17", h: "10:35", r: [2, 5] },
          { l: "INGLORIUS", v: "TME WEST HAM-ON", f: "2026-10-17", h: "14:45", r: [3, 3] },
        ]},
        { n: 3, fechas: "19-24/10/2026", partidos: [
          { l: "HABANEROS FR", v: "BADEN BOYS", f: "2026-10-19", h: "20:45", r: [1, 7] },
          { l: "TME WEST HAM-ON", v: "INTER MITENTE", f: "2026-10-22", h: "20:00", r: [5, 2] },
          { l: "NEW TEAM", v: "INGLORIUS", f: "2026-10-23", h: "19:15", r: [1, 1] },
          { l: "MAPO FC", v: "CHICHARRITOS FC", f: "2026-10-24", h: "11:25", r: [0, 4] },
          { l: "BUEN INTENTO", v: "WASP", f: "2026-10-24", h: "15:35", r: [3, 5] },
        ]},
        { n: 4, fechas: "03-14/11/2026", partidos: [
          { l: "INGLORIUS", v: "MAPO FC", f: "2026-11-04", h: "20:45", r: [4, 5] },
          { l: "BADEN BOYS", v: "TME WEST HAM-ON", f: "2026-11-05", h: "20:45", r: [2, 0] },
          { l: "INTER MITENTE", v: "NEW TEAM", f: "2026-11-10", h: "20:45", r: [3, 4] },
          { l: "WASP", v: "HABANEROS FR", f: "2026-11-12", h: "20:00", r: [4, 0] },
          { l: "CHICHARRITOS FC", v: "BUEN INTENTO", f: "2026-11-13", h: "19:15", r: [2, 3] },
        ]},
        { n: 5, fechas: "16-21/11/2026", partidos: [
          { l: "MAPO FC", v: "BUEN INTENTO", f: "2026-11-16", h: "20:00", r: [3, 1] },
          { l: "NEW TEAM", v: "BADEN BOYS", f: "2026-11-19", h: "20:00", r: [1, 4] },
          { l: "TME WEST HAM-ON", v: "WASP", f: "2026-11-20", h: "19:15", r: [3, 3] },
          { l: "INGLORIUS", v: "INTER MITENTE", f: "2026-11-21", h: "11:25", r: [1, 2] },
          { l: "HABANEROS FR", v: "CHICHARRITOS FC", f: "2026-11-21", h: "15:35", r: [1, 12] },
        ]},
        { n: 6, fechas: "23-28/11/2026", partidos: [
          { l: "WASP", v: "NEW TEAM", f: "2026-11-24", h: "20:00", r: [9, 1] },
          { l: "CHICHARRITOS FC", v: "TME WEST HAM-ON", f: "2026-11-26", h: "20:45", r: [1, 1], nota: "Aplazado (previsto el 26/11). Resultado publicado en la jornada 8, sin fecha." },
          { l: "INTER MITENTE", v: "MAPO FC", f: "2026-11-28", h: "9:45", r: [2, 3] },
          { l: "BUEN INTENTO", v: "HABANEROS FR", f: "2026-11-28", h: "13:55", r: [8, 1] },
          { l: "BADEN BOYS", v: "INGLORIUS", f: "2026-11-28", h: "16:25", r: [1, 2] },
        ]},
        { n: 7, fechas: "30/11-14/12/2026", partidos: [
          { l: "MAPO FC", v: "HABANEROS FR", f: "2026-11-30", h: "20:00", r: [12, 5] },
          { l: "NEW TEAM", v: "CHICHARRITOS FC", f: "2026-12-02", h: "20:00", r: [3, 6] },
          { l: "INGLORIUS", v: "WASP", f: "2026-12-03", h: "20:45", r: [3, 1] },
          { l: "TME WEST HAM-ON", v: "BUEN INTENTO", f: "2026-12-10", h: "20:45", r: [3, 4] },
          { l: "INTER MITENTE", v: "BADEN BOYS", f: "2026-12-14", h: "20:00", r: [3, 3] },
        ]},
        { n: 8, fechas: "14-19/12/2026", partidos: [
          { l: "BUEN INTENTO", v: "NEW TEAM", f: "2026-12-14", h: "20:45", r: [3, 1] },
          { l: "CHICHARRITOS FC", v: "INGLORIUS", f: "2026-12-17", h: "20:00", r: [8, 1] },
          { l: "BADEN BOYS", v: "MAPO FC", f: "2026-12-18", h: "19:15", estado: "aplazado", nota: "Pendiente de fecha." },
          { l: "HABANEROS FR", v: "TME WEST HAM-ON", f: "2026-12-19", h: "11:25", r: [4, 5] },
          { l: "WASP", v: "INTER MITENTE", f: "2026-12-19", h: "15:35", r: [4, 7] },
        ]},
        { n: 9, fechas: "18-23/01/2027", partidos: [
          { l: "MAPO FC", v: "TME WEST HAM-ON", f: "2027-01-19", h: "20:45" },
          { l: "INGLORIUS", v: "BUEN INTENTO", f: "2027-01-22", h: "18:30" },
          { l: "INTER MITENTE", v: "CHICHARRITOS FC", f: "2027-01-23", h: "10:35" },
          { l: "NEW TEAM", v: "HABANEROS FR", f: "2027-01-23", h: "12:15" },
          { l: "BADEN BOYS", v: "WASP", f: "2027-01-23", h: "13:05" },
        ]},
      ],
    },

    // ------------------------------------------------------------------
    3: {
      equipos: {
        "ADE 71": "AZUL",
        "AMERICAN PIE": "ROJO",
        "DEGENERACIÓN DEL 96": "AZUL",
        "ESCOTO FC": "AMARILLO",
        "ESPAÑA": "ROJO",
        "NERI": "ROJO-NEGRO",
        "RAPID": "ROJO-NEGRO",
        "RED BULLS": "NEGRO",
        "SPARTAK 94": "VERDE",
        "SQUADRA AZZURRA": "AZUL Y BLANCA",
      },
      ajustes: [
        { equipo: "AMERICAN PIE", pts: -4, motivo: "No presentado en J6" },
      ],
      clasificacion: [
        ["SQUADRA AZZURRA",     21, 8, 7, 0, 1, 48, 19],
        ["RAPID",               19, 7, 6, 1, 0, 20,  7],
        ["DEGENERACIÓN DEL 96", 18, 8, 6, 0, 2, 34, 16],
        ["ADE 71",              15, 7, 5, 0, 2, 26, 17],
        ["RED BULLS",            9, 7, 3, 0, 4, 23, 22],
        ["ESPAÑA",               9, 7, 3, 0, 4, 16, 19],
        ["AMERICAN PIE",         6, 7, 3, 1, 3, 20, 18],
        ["NERI",                 4, 8, 1, 1, 6, 13, 33],
        ["SPARTAK 94",           4, 7, 1, 1, 5, 14, 38],
        ["ESCOTO FC",            0, 8, 0, 0, 8, 14, 39],
      ],
      jornadas: [
        { n: 1, fechas: "01-06/10/2026", partidos: [
          { l: "DEGENERACIÓN DEL 96", v: "ESCOTO FC", f: "2026-10-01", h: "20:00", r: [6, 2] },
          { l: "ADE 71", v: "RAPID", f: "2026-10-02", h: "18:30", r: [2, 4] },
          { l: "ESPAÑA", v: "RED BULLS", f: "2026-10-03", h: "10:35", r: [5, 3] },
          { l: "NERI", v: "SPARTAK 94", f: "2026-10-03", h: "14:45", r: [3, 3] },
          { l: "AMERICAN PIE", v: "SQUADRA AZZURRA", f: "2026-10-06", h: "20:45", r: [2, 5] },
        ]},
        { n: 2, fechas: "13-19/10/2026", partidos: [
          { l: "RED BULLS", v: "NERI", f: "2026-10-15", h: "20:00", r: [4, 2] },
          { l: "SQUADRA AZZURRA", v: "ESPAÑA", f: "2026-10-16", h: "19:15", r: [5, 3] },
          { l: "RAPID", v: "AMERICAN PIE", f: "2026-10-17", h: "11:25", r: [1, 1] },
          { l: "SPARTAK 94", v: "DEGENERACIÓN DEL 96", f: "2026-10-17", h: "15:35", r: [2, 10] },
          { l: "ESCOTO FC", v: "ADE 71", f: "2026-10-19", h: "20:00", r: [3, 4] },
        ]},
        { n: 3, fechas: "19-24/10/2026", partidos: [
          { l: "NERI", v: "SQUADRA AZZURRA", f: "2026-10-20", h: "20:00", r: [1, 10] },
          { l: "DEGENERACIÓN DEL 96", v: "RED BULLS", f: "2026-10-22", h: "20:45", r: [2, 1] },
          { l: "ESPAÑA", v: "RAPID", f: "2026-10-23", h: "18:30", r: [0, 2] },
          { l: "ESCOTO FC", v: "SPARTAK 94", f: "2026-11-23", h: "20:45", r: [0, 4], nota: "Aplazado (previsto el 24/10). Jugado el 23/11." },
          { l: "ADE 71", v: "AMERICAN PIE", f: "2026-10-24", h: "16:25", r: [3, 1] },
        ]},
        { n: 4, fechas: "03-14/11/2026", partidos: [
          { l: "SPARTAK 94", v: "ADE 71", f: "2026-11-03", h: "20:00", r: [1, 6] },
          { l: "SQUADRA AZZURRA", v: "DEGENERACIÓN DEL 96", f: "2026-11-04", h: "20:00", r: [2, 4] },
          { l: "RAPID", v: "NERI", f: "2026-11-10", h: "20:00", r: [3, 1] },
          { l: "AMERICAN PIE", v: "ESPAÑA", f: "2026-11-12", h: "20:45", r: [4, 0] },
          { l: "RED BULLS", v: "ESCOTO FC", f: "2026-11-14", h: "9:45", r: [4, 1] },
        ]},
        { n: 5, fechas: "16-21/11/2026", partidos: [
          { l: "NERI", v: "AMERICAN PIE", f: "2026-11-17", h: "20:00", r: [0, 4] },
          { l: "DEGENERACIÓN DEL 96", v: "RAPID", f: "2026-11-19", h: "20:45", r: [0, 3] },
          { l: "ESCOTO FC", v: "SQUADRA AZZURRA", f: "2026-11-21", h: "9:45", r: [4, 8] },
          { l: "SPARTAK 94", v: "RED BULLS", f: "2026-11-21", h: "13:55", r: [1, 8] },
          { l: "ADE 71", v: "ESPAÑA", f: "2027-01-12", h: "20:45", nota: "Aplazado (previsto el 21/11). Nueva fecha: 12/01/2027." },
        ]},
        { n: 6, fechas: "23-28/11/2026", partidos: [
          { l: "RED BULLS", v: "ADE 71", f: "2026-11-24", h: "20:45", r: [1, 5] },
          { l: "SQUADRA AZZURRA", v: "SPARTAK 94", f: "2026-11-26", h: "20:00", r: [7, 1] },
          { l: "RAPID", v: "ESCOTO FC", f: "2026-11-27", h: "18:30", r: [3, 1] },
          { l: "AMERICAN PIE", v: "DEGENERACIÓN DEL 96", f: "2026-11-28", h: "10:35", r: [0, 6], nota: "No presentado American Pie: partido perdido 0-6 y -4 puntos." },
          { l: "ESPAÑA", v: "NERI", f: "2026-11-28", h: "14:45", r: [3, 1] },
        ]},
        { n: 7, fechas: "30/11-12/12/2026", partidos: [
          { l: "SPARTAK 94", v: "RAPID", f: "2026-11-30", h: "20:45", r: [2, 4] },
          { l: "ADE 71", v: "NERI", f: "2026-12-01", h: "20:00", r: [4, 2] },
          { l: "ESCOTO FC", v: "AMERICAN PIE", f: "2026-12-02", h: "20:45", r: [3, 8] },
          { l: "DEGENERACIÓN DEL 96", v: "ESPAÑA", f: "2026-12-11", h: "18:30", r: [4, 3] },
          { l: "RED BULLS", v: "SQUADRA AZZURRA", f: "2026-12-12", h: "10:35", r: [2, 6] },
        ]},
        { n: 8, fechas: "14-19/12/2026", partidos: [
          { l: "SQUADRA AZZURRA", v: "ADE 71", f: "2026-12-15", h: "20:00", r: [5, 2] },
          { l: "AMERICAN PIE", v: "SPARTAK 94", f: "2026-12-17", h: "20:45", estado: "aplazado", nota: "Pendiente de fecha." },
          { l: "ESPAÑA", v: "ESCOTO FC", f: "2026-12-19", h: "9:45", r: [2, 0] },
          { l: "NERI", v: "DEGENERACIÓN DEL 96", f: "2026-12-19", h: "13:55", r: [3, 2] },
          { l: "RAPID", v: "RED BULLS", f: "2027-01-16", h: "13:05", nota: "Aplazado (previsto el 19/12). Nueva fecha: 16/01/2027." },
        ]},
        { n: 9, fechas: "18-23/01/2027", partidos: [
          { l: "ADE 71", v: "DEGENERACIÓN DEL 96", f: "2027-01-18", h: "20:00" },
          { l: "SPARTAK 94", v: "ESPAÑA", f: "2027-01-21", h: "20:00" },
          { l: "RED BULLS", v: "AMERICAN PIE", f: "2027-01-22", h: "19:15" },
          { l: "SQUADRA AZZURRA", v: "RAPID", f: "2027-01-23", h: "11:25" },
          { l: "ESCOTO FC", v: "NERI", f: "2027-01-23", h: "13:55" },
        ]},
      ],
    },
  },

  // Trofeo Pichichi (toda la Segunda División) — tal cual el último PDF
  pichichi: [
    ["MIGUEL NORIEGA ARROYO", "SQUADRA AZZURRA", 14],
    ["ANTONIO GARCÍA MORALES", "ZENIT DE SP", 14],
    ["ALEJANDRO PRIETO CEPEDA", "INTER MITENTE", 13],
  ],

  // MVP de cada jornada: [jornada, jugador, equipo]
  mvp: [
    [1, "PABLO URBINA CASCO", "ESPAÑA"],
    [2, "ANTONIO GARCÍA MORALES", "ZENIT DE SP"],
    [3, "JAVIER OTAMENDI RODRÍGUEZ", "HURACÁN 90 ARTIC"],
    [4, "ÍÑIGO FUERTES SIERRA", "RED BULLS"],
    [5, "ALEJANDRO PRIETO CEPEDA", "INTER MITENTE"],
    [6, "LUIS ORTEGA GORDILLO", "INGLORIUS"],
    [8, "ANTONIO GARCÍA MORALES", "ZENIT DE SP"],
  ],

  // Avisos y sanciones — tal cual el último PDF
  avisos: [
    { ref: "G2, J6. CHICHARRITOS FC - TME WEST HAM-ON", texto: "1 - 1" },
    { ref: "G3, J5. ADE 71 - ESPAÑA", texto: "Martes 12 de enero de 2027, 20:45 horas." },
    { ref: "G1, J8. BUNGA - BORDER'S FC", texto: "Martes 12 de enero de 2027, 20:00 horas." },
    { ref: "G3, J8. RAPID - RED BULLS", texto: "Sábado 16 de enero de 2027, 13:05 horas." },
    { ref: "G2, J8. BADEN BOYS - MAPO FC", texto: "Pendiente de fecha." },
    { ref: "G3, J8. AMERICAN PIE - SPARTAK 94", texto: "Pendiente de fecha." },
  ],
};

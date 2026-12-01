# Rapid Tracker

Web estática (sin build) con resultados, clasificación, calendario y estadísticas de la
**Segunda División de la Liga Antiguos Alumnos El Pilar** (fútbol sala). El equipo del
usuario es **RAPID** (Grupo 3). Se publica en GitHub Pages desde la rama `main`:
https://javiersoriano.github.io/rapid-site/

Habla con el usuario en **español**.

## Archivos

- `data.js`: **todos los datos**. Es lo único que cambia cada semana. El formato está documentado en la cabecera del archivo.
- `index.html`, `styles.css`, `app.js`: la página. Las estadísticas, rachas, medallas y rankings se calculan solos a partir de `data.js`.
- `tools/check.mjs`: valida `data.js` y recalcula la clasificación desde los resultados para compararla con la oficial.
- `tools/version.mjs`: cambia el `?v=` de los archivos en `index.html` para que los navegadores no usen copias en caché.

## Actualización semanal (la tarea habitual)

El usuario adjunta el PDF semanal («Primera fase Segunda División - jornada N»), o capturas de pantalla del PDF, y pide algo como «actualiza con la jornada N».

**Página 1 del PDF:** resultados de la jornada N y clasificación de cada grupo.
**Página 2 del PDF:** Pichichi, MVP de la jornada, avisos y sanciones, y el horario de la jornada N+1.

Pasos en `data.js`:

1. **Resultados de la jornada N:** añade `r: [goles local, goles visitante]` a cada partido jugado. El orden local/visitante del PDF es el mismo que en `data.js`.
2. **Aplazados:**
   - Sin nueva fecha: `estado: "aplazado"`, con `nota: "Pendiente de fecha."` si el PDF lo dice.
   - Con nueva fecha: cambia `f`/`h`, quita `estado` y deja una nota.
   - Cuando por fin se juegue: pon `r`, la fecha real en `f`/`h` y `nota: "Aplazado (previsto el DD/MM). Jugado el DD/MM."`.
3. **Clasificación:** copia la de cada grupo **tal cual** el PDF, en el mismo orden. Es la oficial: incluye sanciones y el criterio de desempate de la liga.
4. **Sanciones de puntos** (por ejemplo, «-4 puntos»): añádelas a `ajustes` del grupo. Un «no presentado» se registra con el resultado que diga el PDF (p. ej. 0-6) y una `nota`.
5. **`evolucion`:** añade `[N, puesto de RAPID, puntos de RAPID]` según la clasificación de esta jornada.
6. **`pichichi`:** reemplázalo por la tabla del PDF. **`mvp`:** añade `[N, jugador, equipo]`. **`avisos`:** reemplázalos por los del PDF.
6b. **`goleadores`** (si el usuario manda la tabla de goleadores de RAPID, con columnas F1J1, F1J2…): añade los goles de la jornada a cada jugador en `goleadores.jugadores` (`{ jornada: goles }`). Los goles en propia puerta de un rival van en `goleadores.enPropia`. `check.mjs` comprueba que cada jornada suma los goles de RAPID en el resultado; si no cuadra, pregunta al usuario (normalmente es un gol en propia).
7. **Próxima jornada:** compara el horario de la página 2 con los partidos de la jornada N+1 en `data.js` y corrige fechas y horas si han cambiado.
8. **`actualizado`:** `{ jornada: N, fecha: "AAAA-MM-DD" }`. La fecha es la del lunes de publicación del PDF, aproximadamente.

Después:

```sh
node tools/check.mjs     # debe terminar en «Todo cuadra ✓»
node tools/version.mjs
git add -A && git commit -m "Jornada N" && git push
```

Si el entorno no permite subir a `main`, crea una rama y una pull request, y díselo al usuario para que la apruebe.

Al terminar, resume para el usuario:
- el resultado de RAPID y su puesto;
- cualquier anomalía o decisión que hayas tomado.

## Errores conocidos del PDF (compruébalos siempre)

- **El PDF trae erratas.** Ejemplo: en J6 el horario de J7 del Grupo 1 decía que descansaba HURACÁN 90 ARTIC, pero Huracán jugaba; el que descansaba era BORDER'S FC. `check.mjs` detecta si un equipo aparece 0 o 2 veces en una jornada. Ante la duda, manda el calendario original.
- **Resultados de aplazados que no se publican.** A veces un aplazado se juega y el PDF no da el marcador, pero la clasificación ya lo incluye. Dedúcelo de la diferencia de GF/GC de ambos equipos entre jornadas (así se obtuvo Escoto FC 0-4 Spartak 94, G3 J3). Si no se puede deducir con seguridad, pregunta al usuario.
- **Si `check.mjs` falla,** **no** cambies la clasificación para que cuadre. Busca el error de transcripción o el resultado que falta. Si la discrepancia es del propio PDF, explícasela al usuario.
- **Los nombres de equipo** deben coincidir exactamente con las claves de `equipos`, incluidos acentos y apóstrofos («BORDER'S FC», «CICLOGÉNESIS FC», «DEGENERACIÓN DEL 96», «ESPAÑA»).

## Nombres de jugadores de RAPID

La tabla que manda el usuario trae nombres completos, pero **nunca escribas nombres completos ni en la web ni en el repo** (es público). Solo se muestran los jugadores que han marcado. El nombre que se muestra sigue estas reglas, por orden:

1. **Mote, si lo tiene.** Están identificados por nombre e inicial del primer apellido:
   - Javier M. → **Javi Mur**
   - Carlos M. → **Charly**
   - Javier A. → **Azca**
   - Javier S. → **Chori**
   - Javier E. → **Condi**
   - Juan Vicente → **Janvi**
   - Benigno → **Beni**
   - Francisco → **Francis**
   - Gonzalo L. → **Rioboo**
   - Gonzalo M. → **Maroto**
   - Carlos B. → **Carlos B**
   - Juan B. → **Juan B**
2. **Solo el nombre**, si ningún otro jugador sin mote se llama igual (p. ej. «Yago», «Diego»).
3. **Nombre y primer apellido**, si el nombre se repite (p. ej. «Juan Calderón»).

Si aparece un jugador nuevo y hay dudas, pregunta al usuario.

## Reglas

- **No pongas en la web la dirección del colegio** ni datos de contacto. El usuario la quitó a propósito, incluso del historial de git.
- **No subas los PDFs** al repo (están en `.gitignore`; el repo es público).
- **Identidad de git:** `javiersoriano <javiersoriano@users.noreply.github.com>`. Nunca uses el email personal del usuario.
- Mensajes de commit en español. Termínalos con la línea de coautoría habitual de Claude.
- Para probar la página como si fuera otro día: `index.html?hoy=AAAA-MM-DD`.

## Pendiente: segunda fase

Hay una segunda fase después de la jornada 9 (enero de 2027). El formato todavía no se conoce, y `data.js` solo modela la primera fase. Cuando llegue, hay que hablar con el usuario de cómo estructurarla antes de cambiar nada. Para la segunda fase el usuario quiere añadir **estadísticas por jugador de RAPID** (goles, partidos jugados, etc.), y él pasará esos datos.

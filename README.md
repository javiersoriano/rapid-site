# Rapid Tracker

Web (móvil) con resultados, clasificación y calendario de la Segunda División de la Liga Antiguos Alumnos El Pilar.

- `index.html`, `styles.css`, `app.js`: la página (no hace falta tocarlos).
- `data.js`: **todos los datos**. Es lo único que se actualiza cada semana.
- `tools/check.mjs`: comprueba que los resultados cuadran con la clasificación oficial.

## Actualización semanal

1. Con el PDF nuevo de la jornada N, en `data.js`:
   - Añadir `r: [goles local, goles visitante]` a los partidos jugados de la jornada N.
   - Aplazados: `estado: "aplazado"`. Si se recoloca, cambiar `f`/`h` y quitar `estado`.
   - Copiar la clasificación de cada grupo tal cual el PDF.
   - Sanciones de puntos: añadirlas en `ajustes` del grupo.
   - Actualizar `pichichi`, añadir el `mvp` de la jornada, reemplazar `avisos`.
   - Añadir a `evolucion` el puesto y los puntos de RAPID tras la jornada.
   - Cambiar `actualizado.jornada` y `actualizado.fecha`.
2. Ejecutar `node tools/check.mjs` → debe decir «Todo cuadra ✓».
   Después `node tools/version.mjs` para que los navegadores no usen la versión antigua en caché.
3. Abrir `index.html` en el navegador para revisar y publicar.

Para probar la página como si fuera otro día: `index.html?hoy=2026-12-20`.

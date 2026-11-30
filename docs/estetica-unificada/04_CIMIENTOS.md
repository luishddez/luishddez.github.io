# Estética unificada · Fase 4 · Cimientos (borrador del 2026-11-30)

Estado: Fase 3 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 3"); los detalles abiertos quedan con la propuesta (chip de Temple en su lima, botón secundario con borde de acento). Esta fase solo prepara. **No se cambió ningún archivo de las apps.**

## Lo que se verificó hoy (solo lectura)
- **Ningún nombre `--e-` existe** en las apps ni en `shared/`: el prefijo no pisa nada.
- `shared/` se publica en la raíz del sitio y las tres apps ya lo usan con `../shared/feedback.js`. Hoy solo tiene ese archivo.
- La regla de publicación (`scripts/publicar.sh`) deja que cada rama cambie su carpeta, `shared/` y `docs/`. **Un cambio en `shared/` sale con la próxima publicación de cualquiera de las tres apps y llega a todas.**
- **Offline:** ningún service worker lista `shared/` en su caché inicial. Los archivos del mismo sitio sí se guardan solos tras la primera carga con internet. Un archivo de estilos nuevo que falte sin internet no debe romper nada: por eso cada app usará `var(--e-x, valor-actual)` con el valor que ya usa como respaldo, y se agregará el archivo a la caché inicial de cada app.
- Los nombres de variables de color son propios de cada app (Mi día `--bg --card --ink --now`; Hungry `--bg --card --tx --ac`; Temple `--bg --surface --ink --accent --gain`): el mapa `--e-*` apunta a ellos sin renombrarlos.

## Lista de autorizaciones (sí o no)

**RESPUESTA DE LUIS el 2026-11-30: "Sí a todo" (todas las autorizaciones de esta lista). Falta su "APRUEBO fase 4" para pasar a la Fase 5.**
1. **Crear `shared/tokens.css` y `shared/componentes.css`** (archivos nuevos; no cambian nada hasta que una app los use).
2. **Que cada app agregue su `<link>` y su bloque `--e-*`** (el mapa de color apunta a sus variables; no cambia ningún valor).
3. **Agregar los dos archivos a la caché inicial** de cada app (sube la versión de caché de cada una).
4. **Orden y publicación:** Hungry primero, luego Mi día, al final Temple; cada una con su punto de regreso y captura antes y después.
5. **Temple:** se editan solo medidas y componentes (botón, campo, aviso, diálogo) por partes; fuente, negro y lima no se tocan. Se respeta su formato de archivo (CRLF).
6. **Cómo se deshace:** `regresar.sh <app> <punto>` por app; los archivos de `shared/` pueden quedarse porque no hacen nada sin el `<link>`.

## Cómo se comprobará (Fase 5 y 6)
- **Medición automática** reutilizable (la misma de la auditoría UX, guardada como script en el repo): cuenta elementos tocables bajo 44 px, textos bajo 12 px, botones sin nombre y desbordes, en celular y escritorio, para cada app.
- **Capturas antes y después** de cada pantalla cambiada: el fondo y el acento deben ser idénticos.
- **Criterio de aceptación:** ninguna variable existente se renombró o eliminó (se verifica con una búsqueda automática de las variables antes y después).

## Riesgos
- `shared/` mueve las tres apps a la vez: se prueba la medición y las capturas antes de publicar.
- Temple es un solo HTML de unos 650 KB: cambios pequeños y verificables.
- Nada probado en iPhone real; las capturas del navegador del panel no sustituyen tu iPhone.

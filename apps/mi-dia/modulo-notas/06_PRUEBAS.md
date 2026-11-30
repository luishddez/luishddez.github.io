# 06 · Notas inteligentes · Pruebas (Fase 6, 2026-11-30)

Estado: **FASE 6 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 6")**. Fase 5 (5.1, 5.2, 5.3) publicada. Esta fase verifica contra las 5 pruebas de éxito de `02_PLANOS.md`. **Lo único probado por mí es el analizador (node). Nada se probó aún en iPhone ni en navegador con sesión.**

## Hecho (verificado por Claude)
- Analizador: `node apps/mi-dia/modulo-notas/pruebas-notas.js` → 16 de 16 casos pasan (fecha, hora, duración, prioridad, tipo, "mensual" no es fecha, hora ambigua pregunta, fecha pasada pregunta, texto vacío no crea nada).
- Revisión de sintaxis (`scripts/revisar.sh`) en cada publicación.
- Supabase: ruta nueva `notas-log/*` cubierta por la regla "own docs" (solo tus filas).

## Para probar en iPhone (Luis)
1. **Prueba 1:** escribe `llamar al proveedor mañana a las 5pm 20 min`. Debe salir la tarjeta con Mañana · 5:00 pm · 20 min y la tarea en tu día de mañana a esa hora.
2. **Prueba 2:** `idea: curso de implantes` queda en Ideas (mapa de Proyectos). `reunión viernes 10` hace una pregunta con botones.
3. **Prueba 3 (offline):** modo avión, escribe 3 notas, apaga el modo avión. Las 3 deben subir (Claude lo verifica en `tareas/*` y `notas-log/*`).
4. **Prueba 4:** en la siguiente sesión, Claude lee `notas-log` y dice en una línea qué entendió la app.
5. **Prueba 5:** Deshacer devuelve el texto a la barra y no deja tarea fantasma.
6. Extras: bandeja 📝 Por completar (una nota sin fecha), ✎ Editar una tarea, ✓ Listo en Inicio y en "Pendientes sin hora hoy" (libreta).

## Pendientes conocidos
- Una nota recién creada que aún no sube a la cuenta y se marca ✓ Listo no avisa al buzón (solo lo hacen las tareas ya cargadas de la cuenta).
- `trabajo:` queda como tarea, sin columna Trabajo propia.
- Falta el botón Editar dentro de la tarjeta "Entendí" (se edita desde el Plan o Inicio).
- La nota "Casa de vane" que no se podía mover: causa sin confirmar.
- "Por revisar" no tiene contador en el Menú; lo cubre la bandeja de Inicio.

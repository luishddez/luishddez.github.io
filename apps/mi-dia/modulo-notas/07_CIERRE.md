# 07 · Notas inteligentes · Cierre y entrega (Fase 7, borrador del 2026-11-30)

Estado: **MÓDULO CERRADO. FASE 7 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 7").** Fase 6 aprobada el mismo día. En vivo: commit 5151eb2 (punto/mi-dia/2026-11-30-1308). Las 5 pruebas de éxito siguen sin marcarse como cumplidas hasta que Luis las pruebe en el iPhone.

## Qué quedó construido
- **Analizador de reglas** (`notas-parse.js`, sin IA ni internet): fecha, hora, duración, prioridad y tipo. 16 de 16 casos de `pruebas-notas.js` pasan.
- **Tarjeta "Entendí"** con fichas y Deshacer (8 s); **pregunta en pantalla** con botones y "Después".
- **Proyecto e idea** desde la nota (`idea: …`, `proyecto: …`); `trabajo:` o MegaGen queda como tarea marcada.
- **Bandeja 📝 Por completar** en Inicio (cuándo, hora, cuánto) y **🕐 Pendientes sin hora hoy**.
- **Editar** actividades ya creadas (Plan o Inicio) y **✓ Listo** en Inicio, Plan y "No caben hoy".
- **Bitácora** `notas-log/<id>` en Supabase con cola offline; regla en el Sheet (pestaña Reglas) para que Claude la lea al empezar cada sesión.

## Cómo usarlo (Luis)
1. Escribe o dicta la nota con fecha y hora si las sabes: "llamar al proveedor mañana a las 5pm 20 min".
2. Si falta algo, sale una pregunta o la nota queda en 📝 Por completar.
3. Para corregir: ✎ Editar. Para cerrar: ✓ Listo. Para deshacer en 8 s: Deshacer.
4. Claude, al empezar sesión, resume en una línea qué entendió la app y completa lo que falte.

## Cómo volver atrás (rollback)
`bash scripts/regresar.sh mi-dia <punto>`. Puntos de esta fase: antes de 5.1 = punto/mi-dia/2026-11-30-1213 menos uno (commit 8334051); 5.1 = …-1213; 5.2 y bandeja = …-1227; editar = …-1232; 5.3 = …-1237; Listo = …-1241 y …-1243; sin hora = …-1248; actual = …-1253.
Quitar la bitácora: borrar solo las filas de `docs` cuya ruta empiece con `notas-log/`.

## Pruebas de éxito (de 02_PLANOS.md): estado
1. Nota con fecha, hora y duración correctas sin esperar a Claude: analizador verificado en node; **falta probar en iPhone**.
2. Idea y pregunta con botones: construido; **falta probar en iPhone**.
3. 3 notas en modo avión llegan a Supabase y a la bitácora: construido; **falta probar**.
4. Claude resume al empezar sesión: regla escrita; **se verifica en la próxima sesión**.
5. Deshacer sin tarea fantasma: construido; **falta probar**.
Ninguna se marca como cumplida hasta que Luis la pruebe en el iPhone.

## Pendientes conocidos
- Nota recién creada (aún sin subir) marcada ✓ Listo no avisa al buzón.
- `trabajo:` no tiene columna propia; sigue como tarea.
- Sin botón Editar dentro de la tarjeta "Entendí" ni contador "por revisar" en el Menú.
- "Casa de vane": no se pudo reproducir que no se moviera; causa sin confirmar.
- La app abierta no se actualiza sola: hay que cerrarla y volver a abrirla tras cada publicación.

## Lecciones
- Probar el análisis con frases reales y genéricas antes de publicar evitó errores como "mensual" tomado por fecha.
- Una acción que no se ve (Listo) es una acción que no existe: toda tarea pendiente debe tener su botón en cada pantalla donde aparece.
- Nada de esto se probó en iPhone dentro de la sesión; la verificación real es del usuario.

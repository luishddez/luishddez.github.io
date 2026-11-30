# 04 · Notas inteligentes · Cimientos (Fase 4, borrador del 2026-11-30)

Estado: Fase 3 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 3"). Esta fase solo prepara los datos. **Nada se escribió en Supabase.** Los 2 detalles de diseño que quedaron abiertos se tomaron con la propuesta (tarjeta "Entendí" de 8 segundos y se puede reabrir; "por revisar" en el Menú); Luis puede cambiarlos al revisar.

## Lo que se verificó hoy (solo lectura)
- Supabase tiene una sola tabla de datos, `docs` (user_id, path, data, updated_at). Raíces actuales: `app` (21), `comida` (349), `dia` (12), `feedback` (2), `inicio` (1), `proyectos` (28), `tareas` (15). No existe `notas-log`.
- Seguridad: una sola regla ("own docs") para todas las operaciones: cada usuario solo lee y escribe sus filas. **No se necesita migración ni tabla nueva**: una ruta nueva es solo un documento con otra ruta.
- La app ya escribe `tareas/<id>` (notas) y `proyectos/<id>`, y ya tiene cola offline para cada una.

## Rutas y formas (todo aditivo)
**`notas-log/<id>`** (nueva; el id es el mismo de la nota, 'n…'):
`{ id, original, entendido, tipo, estado_lectura, posible_evento, titulo, fecha, hora, minutos, prioridad, area, ts, revisada_por_claude: false, actualizado }`
- `estado_lectura`: entendida | preguntada | por_revisar.
- Sin datos personales extra: solo lo que Luis escribió.

**`tareas/<id>`**: sin campos nuevos. La app llena `fecha`, `hora`, `minutos`, `prioridad`, `bloque`, `proyecto` y `origen` con lo entendido (hoy los manda con valores por defecto).
**`proyectos/<id>`** (cuando la nota es proyecto o idea): mismos campos que ya usa `iniCrear()`, con `origen: "nota app <fecha>"`.

## Reglas de datos
- Gana el cambio más reciente según `data.actualizado` (misma regla de siempre). Todo cambio con SQL a `notas-log/*` debe actualizar `data.actualizado` en milisegundos.
- La cola offline de la bitácora vive junto a la cola de notas (`est.notasTarea`): una nota se marca enviada solo cuando tarea (o proyecto) **y** bitácora subieron. Si falla una, se reintenta solo la que falta (sin duplicar por el mismo id).
- Limpieza: igual que hoy, lo enviado y con más de 7 días se quita del aparato; la bitácora en Supabase se queda.
- Claude: lee `notas-log` con `revisada_por_claude` falso al empezar sesión; escribe solo para marcarla revisada y para completar `tareas/*`. Nunca borra.
- Deshacer en los primeros 8 segundos: borra solo la nota local y, si ya subió, esa tarea y su bitácora por su id (es la única excepción de borrado y solo ocurre si Luis toca Deshacer).

## Lista de autorizaciones (sí o no)
1. Crear la colección `notas-log/*` (documentos nuevos; nada existente se toca). **Ya autorizada en Fase 1.**
2. Que la app escriba `tareas/*` y `proyectos/*` con los campos entendidos (ya lo hace; cambia solo el contenido). Se considera cubierta por Fase 0 ("todo menos Calendar").
3. Que Claude marque `revisada_por_claude` en la bitácora al leerla. **AUTORIZADA por Luis el 2026-11-30 ("Sí a las dos").**
4. Que Deshacer pueda borrar la tarea o bitácora de esa nota. **AUTORIZADA por Luis el 2026-11-30 ("Sí a las dos").**
5. Sin siembra: no hay datos previos que cargar. Si algo sale mal se quitan las filas `notas-log/` por su ruta.

## Frases de prueba para el checkpoint 5.1 (genéricas, sin datos personales)
- "llamar al proveedor mañana a las 5pm 20 min" → tarea, mañana, 17:00, 20 min.
- "idea: curso de implantes" → idea.
- "revisar reporte mensual" → tarea, **sin fecha** ("mensual" no es fecha).
- "pagar luz el 5" → tarea, día 5 (próximo).
- "reunión urgente viernes 10" → tarea, viernes, hora ambigua → pregunta; prioridad 1; posible evento.
- "comprar café" → tarea, sin pistas, valores por defecto.
- "trabajo: preparar presentación para MegaGen" → trabajo.
- "en 3 días revisar contrato" → tarea, fecha en 3 días.
- "ayer pagar renta" → fecha pasada → pregunta.
- Frase vacía o solo espacios → no crea nada.
Los casos reales de Luis se agregan al probar; esos textos no se guardan en este repositorio público.

## Pendientes
- Falta solo "APRUEBO fase 4" de Luis para pasar a la Fase 5.
- Aún no probado en el iPhone real: las notas con y sin internet publicadas el 2026-11-30 (commit 8334051).

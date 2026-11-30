# 03 · Notas inteligentes · Diseño pantalla por pantalla (Fase 3, borrador del 2026-11-30)

Estado: FASE 3 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 3"); los 2 detalles abiertos quedan con la propuesta. Son especificaciones; no hay maqueta guardada ni nada construido.

Principios (los de Luis en el diseño de Mi día): un solo foco a la vez, sin rojo ni culpa, color siempre con nombre o icono, zonas de toque de 44 px o más, escritorio y celular (corte 900 px), estilo oscuro con los tokens que ya usa la app, funciona sin internet.

La barra de notas actual (`#cap`: botón redondo 🎤/➤/⏹, campo, Borrar, "Guardar ↵") **no cambia de lugar ni de uso**. Las tres entradas (nota, ＋ Nuevo, ＋ Agregar) se quedan como están; unificarlas queda para después.

## Pantalla 1 · Tarjeta "Entendí" (después de guardar una nota)
Aparece justo encima de la barra, 8 segundos o hasta el siguiente toque, sin tapar el día.
- Línea 1: el título limpio, ejemplo "Llamar al proveedor".
- Línea 2, en fichas con icono: **📅 Mañana · 🕔 17:00 · ⏱ 20 min · ⭐ Prioridad 2 · 📌 Tarea**. Solo salen las fichas que la app entendió; las que usó por defecto salen apagadas.
- Botones: **Deshacer** (devuelve el texto a la barra y quita la tarea) y **Editar** (abre el formulario de ＋ Nuevo ya lleno).
- Mensaje de cierre sin culpa: "Listo. Ya está en tu día."
- Escritorio: tarjeta de ancho de la barra, junto a ella. Celular: tarjeta de ancho completo sobre la barra.

## Pantalla 2 · Pregunta en pantalla (solo si hay duda)
Una sola pregunta por nota, con botones grandes, en la misma posición que la tarjeta.
- Ejemplos: "¿5 de la tarde o de la mañana?" [5:00 pm] [5:00 am]; "¿Qué es esto?" [💼 Trabajo] [🚀 Proyecto] [💡 Idea] [📌 Tarea]; "Esa fecha ya pasó, ¿para cuándo?" [Mañana] [Este viernes] [Sin fecha].
- Siempre hay un botón **Después** (deja la nota como tarea, marcada "por revisar", sin bloquear nada).
- Si hay 2 dudas, se pregunta una y se asume lo más probable para la otra, mostrándola apagada en la tarjeta "Entendí".
- Varias notas con duda: se encolan y se muestran de una en una. Un contador chico "1 de 3".

## Pantalla 3 · Aviso de pendientes por revisar
- En Menú, una línea: "Notas por revisar: N" (con Mi día abierto). Al tocar, lista corta de notas que quedaron sin entender, cada una con **Aclarar** (abre la pregunta) o **Dejar así**.
- Nunca se muestra como alarma ni en rojo; solo un número tranquilo.

## Pantalla 4 · Estado de envío (ya existe, solo se afina)
- Hoy: "Anotado. Ya está en tu día; se envía sola." Se conserva. Se agrega el contador de "notas en camino" que ya sale en la franja superior; sin cambios de diseño.

## Lo que ve Claude (no es pantalla)
- Bitácora `notas-log/<id>` (campos de Fase 2). Al empezar sesión Claude lee las no revisadas y dice en una línea: "La app entendió N notas; M quedaron por revisar; K parecen eventos de Calendar."

## Datos de las pantallas
- La tarjeta y la pregunta leen de `est.notasTarea` (los campos nuevos de Fase 2); nada se guarda aparte.
- Deshacer quita la nota local (y la marca `enviada` si ya subió: se borra `tareas/<id>` solo si Luis lo pide con Deshacer dentro de los 8 segundos; después se corrige con Editar).

## Pendiente de decidir (con Luis)
1. Si la tarjeta "Entendí" dura 8 segundos o se queda hasta el siguiente toque (propuesta: 8 segundos, y se puede reabrir desde la última nota).
2. Si el contador "por revisar" vive en Menú (propuesta) o junto a "notas en camino" en la franja superior.

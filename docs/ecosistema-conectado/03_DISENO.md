# Ecosistema conectado · Fase 3 · Diseño (borrador del 2026-11-30)

Estado: Fase 2 APROBADA por Luis el 2026-11-30. Este diseño espera "APRUEBO fase 3". Es especificación; no hay maqueta propia (los componentes salen de `docs/estetica-unificada/maqueta-componentes.html`).

## Principio
Lo conectado se ve como una línea tranquila, nunca como una alarma. Siempre dice de dónde viene y de cuándo es el dato. Sin culpa y sin rojo.

## Pantalla 1 · Hungry, Hoy: banda de entrenamiento
- Arriba de la lista: ficha "Hoy toca gym · Pierna A · 19:00" (la hora solo si hay dato).
- Debajo se muestran la comida previa y la cena de días de gym (las marcadas como "días de gym" en tu régimen). En día sin gym: una línea quieta "Día de descanso" y esas dos comidas no aparecen.
- Si ya entrenaste hoy: "Hoy ya entrenaste · Pierna A" (la previa se oculta, la cena sigue).
- Dato de más de 36 horas: la ficha dice "Dato de ayer" y apagada; no decide nada.
- Sin resumen de Temple: no sale la banda y Hungry se comporta como hoy (con su casilla manual de gym).

## Pantalla 2 · Hungry, Perfil: peso desde Temple
- Tarjeta: "Tu último peso en Temple: X kg · 28 nov". Botones **Usar** y **Ahora no**.
- Si lo usas, el perfil guarda el peso con su origen y fecha. Nunca se cambia solo.
- Si el peso del perfil es más reciente que el de Temple, no se muestra nada.

## Pantalla 3 · Temple, Inicio: línea de comida de hoy
- Una línea bajo el saludo: "Hoy: 1,650 de 2,400 kcal · 110 de 140 g de proteína".
- Sin resumen de Hungry o con dato viejo: la línea no aparece (o dice "dato de ayer").

## Pantalla 4 · Mi día, Hoy
- El gym del día muestra la rutina como subtítulo: "Gym (Temple) · Pierna A".
- Una línea de comida con kcal y proteína de hoy en la sección de rutina, tomada de `resumen/hungry`.
- Lee `resumen/temple` en lugar de las sesiones crudas; si no existe, usa lo de hoy.

## Estados comunes
| Estado | Qué se ve |
|---|---|
| Con internet y dato fresco | La línea normal |
| Sin internet | La línea con el último dato y "sin conexión" |
| Dato de más de 36 h | "Dato de ayer", apagado, no decide |
| Sin resumen | No se muestra nada; cada app funciona como hoy |

## Escritorio y celular
Corte en 900 px. Escritorio: la banda y las líneas van en la columna principal junto a sus tarjetas. Celular: una columna; las líneas de resumen van arriba y miden lo mismo que una tarjeta.

## Datos de las pantallas
Solo `resumen/temple` y `resumen/hungry` (campos de `02_PLANOS.md`). Ninguna pantalla lee los datos crudos de otra app.

## Pendiente de decidir con Luis
1. Si la ficha de gym en Hungry muestra también la hora (propuesta: sí, si Temple la tiene).
2. Si la línea de comida en Temple va en Inicio (propuesta) o dentro de la pantalla de la sesión.

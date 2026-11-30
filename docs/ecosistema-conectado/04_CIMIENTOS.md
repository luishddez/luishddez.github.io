# Ecosistema conectado · Fase 4 · Cimientos (borrador del 2026-11-30)

Estado: Fase 3 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 3"); los 4 detalles abiertos quedan con la propuesta (hora del gym en Hungry sí, línea de comida de Temple en Inicio). Esta fase solo prepara. **No se escribió nada en Supabase.**

## Lo que se verificó hoy (solo lectura)
- La bodega es una sola tabla, `docs`, con una sola regla de seguridad ("own docs", todas las operaciones): cada usuario solo lee y escribe **sus** filas. Hay 2 usuarios. **No se necesita tabla, columna ni migración nueva.**
- **No existe ninguna ruta `resumen/*`.** Todo lo de este módulo es aditivo.
- Fuentes reales de cada campo del resumen:
  - Temple: sesiones terminadas en `app/sessions/*` (con `day`, `start`, `end`); sesión en curso en `app.active`; días por semana en `app.config.profile.days`; peso en `app.body.w` como lista de `{ d (fecha), kg }`; nombres de rutinas en `app.config.days` (en tu cuenta no hay nombres: el resumen usará solo la letra A a E).
  - Hungry: comidas registradas en `comida/registro/*` (`fecha`, `kcal`, `prot`, `omitida`), agua en `comida/agua/*` (`fecha`, `ml`), metas en `comida/perfil/datos` (`meta_kcal`, `meta_prot`), régimen en `comida/regimen/*` (campo `dias`: "gym" o todos).
- **Límite honesto:** la regla de seguridad separa usuarios, no apps. Que "una app solo escriba su propio resumen" es una regla del código, no de la base de datos.

## Cómo se calcula cada campo (con datos inventados se prueba en node, no con los tuyos)
- `sesiones_semana`: sesiones terminadas con inicio de lunes a domingo de la fecha actual.
- `hoy_entrenaste`: hay sesión terminada hoy o una sesión en curso que empezó hoy.
- `rutina_hoy`: la letra siguiente a la de la última sesión terminada (A, B, C, D, E y vuelve a A). Sin sesiones: A.
- `hora_gym`: mediana de la hora de inicio de las últimas 5 sesiones, redondeada a 30 min; vacío con menos de 3.
- `peso`: el registro de `app.body.w` con fecha más reciente. `tendencia_peso`: con 3 o más registros, compara el promedio de los últimos 3 contra los 3 anteriores (o contra el primero); diferencia menor a 0.3 kg = estable.
- `kcal_hoy`, `prot_hoy`: suma de las comidas de hoy en `comida/registro/*` que no estén omitidas; `agua_ml`: suma de `comida/agua` de hoy; metas desde el perfil.
- `actualizado`: milisegundos al escribir. Dato viejo: más de 36 horas.

## Lista de autorizaciones (sí o no)

**RESPUESTA DE LUIS el 2026-11-30: "Sí a todo" (todas las autorizaciones de esta lista). Falta su "APRUEBO fase 4" para pasar a la Fase 5.**
1. **Crear la ruta `resumen/temple`** (documento nuevo; nada existente se toca).
2. **Que Temple la escriba** con tu sesión: al abrir y al terminar una sesión, máximo una vez cada 10 minutos, con cola si no hay internet.
3. **Crear `resumen/hungry`** y que Hungry la escriba al registrar comida o agua, con el mismo tope.
4. **Que Mi día lea `resumen/temple`** en lugar de las sesiones crudas (con respaldo al método actual si no existe).
5. **Que Hungry lea `resumen/temple`** para mostrar la ficha de gym y decidir qué comidas de días de gym aparecen. No cambia metas de calorías ni de proteína.
6. **Peso:** que Hungry muestre el peso de Temple con **Usar / Ahora no** y solo cambie tu perfil si tocas Usar.
7. **Que Claude lea `resumen/*`** al empezar sesión (solo lectura) para decirte en una línea cómo vas. Claude no escribe resúmenes.
8. **Cómo se deshace:** borrar solo las filas de `docs` cuya ruta empiece con `resumen/`. Cada app se regresa con su punto (`regresar.sh <app> <punto>`).

## Orden de publicación (cada app por separado)
1. Temple: publica su resumen (checkpoint 5.1). Mi día lo lee.
2. Hungry: lee `resumen/temple` y muestra la ficha y el peso (5.2).
3. Hungry publica `resumen/hungry`; Temple y Mi día lo muestran (5.3).

## Pruebas planeadas (Fase 5, con datos inventados en node)
Semana nueva sin sesiones, semana cumplida, sesión en curso hoy, cambio de ciclo E a A, menos de 3 sesiones (sin hora), menos de 3 pesos (sin tendencia), dato de más de 36 horas (no decide), sin resumen (cada app funciona como hoy). Las pruebas reales con tu cuenta se hacen leyendo (solo lectura) en el navegador del panel.

## Riesgos
- Temple es un solo archivo de unos 650 KB, con finales de línea CRLF: se edita con cuidado.
- Los diálogos y la cola offline de Temple tienen su propia forma de guardar: la escritura del resumen usa la misma que ya usa para sus sesiones.
- Un segundo usuario de Temple también escribirá su propio `resumen/temple` (con sus datos, en sus filas); no se mezcla con el tuyo.
- Nada se probó en iPhone real.

# Ecosistema conectado · Fase 7 · Cierre y entrega (borrador del 2026-11-30)

Estado: **MÓDULO CERRADO. FASE 7 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 7").** Fase 6 aprobada el mismo día. En vivo: commit a26124f (punto `…-1407` de las tres apps). **Las 5 pruebas de éxito no se marcan cumplidas hasta que Luis las pruebe en su iPhone.**

## Qué quedó construido
- **`resumen/temple`**: Temple publica días por semana, sesiones de la semana, si hoy entrenaste, la rutina que toca, la hora habitual y tu peso con su tendencia (al abrir y al terminar una sesión, máximo cada 10 minutos).
- **`resumen/hungry`**: Hungry publica kcal, proteína, agua y metas de hoy (máximo cada 10 minutos). **Ya existe en tu bodega y está verificado.**
- **Mi día** lee `resumen/temple` (si es de hoy y de esta semana, con respaldo a las sesiones) y muestra tu comida de hoy en Personal y rutina.
- **Hungry** lee `resumen/temple`: ficha "Hoy toca gym · rutina · hora", comidas de días de gym, meta de agua y peso con **Usar / Ahora no**. Tu interruptor manual manda.
- **Temple** muestra una línea con tus kcal y proteína de hoy.
- **Reglas:** una app solo escribe su propio resumen; dato de más de un día no decide; sin internet usan el último con su fecha; nada cambia tus metas de calorías ni tu perfil sin tu sí.

## Cómo se usa
1. Abre Temple con tu cuenta de vez en cuando: publica su resumen. Abre Hungry y Mi día como siempre.
2. Si quieres decidir tú el gym de hoy en Hungry, mueve el interruptor "Hoy entreno": lo manual gana.
3. En Hungry, Dieta, Datos: si aparece "Tu último peso en Temple", toca **Usar** o **Ahora no**.
4. Cierra y reabre cada app tras una publicación (la caché de GitHub tarda hasta 10 minutos).

## Cómo volver atrás
`bash scripts/regresar.sh <app> <punto>`. Puntos de este módulo: antes de todo `…-1308`; 5.1 `…-1354`; 5.2 `…-1400`; 5.3 `…-1407` (mi-dia, temple y hungry).
Quitar los resúmenes: borrar solo las filas de `docs` cuya ruta empiece con `resumen/`.

## Pruebas de éxito (de `02_PLANOS.md`): estado
1. Entreno en Temple y Hungry muestra "Hoy toca gym" en menos de 1 minuto: construido y probado en node; **falta probar (necesita que se cree `resumen/temple`)**.
2. Día sin gym o semana cumplida: Hungry no muestra la previa: construido y probado en node; **falta probar**.
3. Sin internet se usa el último resumen con su fecha: construido; **falta probar**.
4. El peso de Temple aparece con Usar / Ahora no y no cambia el perfil solo: construido; **falta probar**.
5. Temple y Mi día muestran kcal y proteína de hoy: **Mi día verificado con tu sesión real**; Temple falta probar.

## Pendientes conocidos
- **`resumen/temple` aún no existe en Supabase:** se crea al abrir Temple con tu cuenta.
- Mi día calcula el gym solo para hoy.
- Sin ajuste automático de calorías ni resumen de Mi día (fuera de alcance, para después).
- El segundo usuario de Temple publica su propio resumen en sus filas.
- La regla de seguridad separa usuarios, no apps: "una app solo escribe su resumen" es una regla del código.

## Lecciones
- Probar con tu sesión real, en solo lectura, encontró un error mío antes de que se acumulara (el refresco de datos de Mi día falló unos 2 minutos).
- Un resumen por app evita que una app se rompa cuando otra cambia por dentro.
- Los datos de hoy deben decir de cuándo son: "dato de ayer" evita decisiones con información vieja.
- Nada de esto se probó en iPhone dentro de la sesión; la verificación real es tuya.

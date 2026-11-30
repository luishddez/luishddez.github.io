# Tu ecosistema, explicado desde cero (propuesta) · 2026-11-30

## La pregunta
¿Temple, Mi día y Hungry ya comparten información? **Sí, en parte.** Viven en la misma casa y con la misma llave, pero solo dos de las tres habitaciones se hablan entre sí.

## La idea en una frase
Una sola bodega de datos (Supabase) con un solo login. Tres apps que entran a esa bodega. Claude como cerebro que también entra. Muse, en prueba, por fuera.

## Las piezas
- **Bodega común (Supabase):** una tabla `docs`, un documento por ruta. Hoy hay unos 430 documentos: tareas, proyectos (27), comida, calendario, orden de Inicio, comentarios y la bitácora de notas. Cada fila es solo tuya. Plan gratis: se pausa tras una semana sin actividad.
- **Mi día (el centro):** tu día completo. Lee tareas, proyectos, calendario y el régimen de comida; escribe tareas, notas, registro de comida y compras.
- **Hungry (comida):** escribe el régimen, la alacena y las compras. Mi día lee eso.
- **Temple (entrenamiento):** guarda tus sesiones en la misma bodega (`app`, `app/sessions/*`).
- **Claude (cerebro):** lee y escribe la bodega, lee el buzón de notas y la bitácora, y mantiene copias en hojas de Google.
- **Muse (en prueba hasta el 2026-12-04):** otro asistente de IA que trabaja desde una hoja compartida. No entra a la bodega.

## Qué se comparte hoy (verificado)
- Misma cuenta y misma bodega en las tres apps.
- Hungry → Mi día: régimen y lista de compras. Sí.
- Mi día → Hungry: compras y registro de comida. Sí.
- Claude ↔ bodega y buzón: sí.
## Qué NO se comparte todavía (verificado)
- Temple → Mi día: construido el 2026-11-30 (solo lectura): "toca gym" sale de tus sesiones reales de Temple y de sus días por semana (en tu cuenta: 3). Falta publicar y probar.
- Temple ↔ Hungry: **no.** Hungry pide a mano si hoy es día de gym.
- Muse ↔ bodega: **no.** Solo conversa con Claude por una hoja y por ti.
- "Cloud": interpreté que es Claude. Si te referías a la nube, es Supabase.

## Propuesta de siguiente paso
1. Conectar Temple con Mi día: que "toca gym" salga de tus sesiones reales (ya acordado: "toca gym si me faltan sesiones").
2. Después, Temple con Hungry: calorías según el día de gym.
3. Darle a cada app su propia versión (hoy las tres comparten un número).
4. Decidir con la revisión del 2026-12-04 cómo entra Muse.

## Límites honestos
Nada de esto está probado en tu iPhone. Pendiente de Hungry: la clave de IA para analizar fotos y activar avisos. Los datos de Muse sobre el plan de noviembre siguen por verificar.

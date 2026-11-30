# Ecosistema conectado · Fase 1 · Investigación en 4 cajas (2026-11-30)
n**FASE 1 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 1").**

Etiquetas: **verificado** (visto en código o en tus datos), **por confirmar** (fuente de terceros o sin probar).

## Caja 1 · Competencia
- MacroFactor no lee entrenamientos: estima el gasto con lo que comes y tu tendencia de peso, y ajusta cada semana. Permite macros distintos por día a mano (por confirmar: lo dice su ficha y un foro).
- FoodCoach dice sincronizar con Garmin, Strava y otros para ajustar objetivos según el entrenamiento (afirmación del fabricante, sin verificación independiente).
- MyFitnessPal: sin evidencia de ajustar objetivos por entrenamiento; comparte datos vía Apple Health solo para mostrarlos (por confirmar).
- **Conclusión:** ninguna app une tu entrenamiento propio, tu comida y tu agenda en un solo lugar de forma privada y offline. Lo que más se parece (ajustar por día de entreno) lo hacen apps ajenas y cerradas. Se construye dentro de tu ecosistema, con el patrón de resumen que elegiste.

## Caja 2 · Dolor y datos de hoy (verificado)
- **Mi día ya lee Temple** (publicado ef680a2): "toca gym" sale de tus sesiones reales y de los días por semana de Temple.
- **Hungry no sabe nada de Temple.** En tu perfil de Hungry guardas aparte los días de gym, la hora del gym, el peso y las metas de calorías y proteína: lo capturaste a mano y puede quedar distinto a lo que Temple registra.
- **El peso vive en dos lugares:** el registro de peso de Temple (1 registro) y el perfil de Hungry. No hay una regla de cuál manda.
- Temple guarda: configuración y rutina (A a E), la sesión activa y cada sesión terminada con día, inicio y fin. Hungry guarda 13 familias de datos en `comida/*` (perfil, régimen, registro, alacena, agua, suplementos, compras…).

## Caja 3 · Viabilidad y datos
- Todo está en la misma tabla `docs` con la misma regla de seguridad por usuario: **no se necesita tabla nueva ni migración.** Una ruta nueva es un documento más.
- Patrón elegido: cada app publica **un documento de resumen** y las demás solo lo leen (`resumen/temple`, `resumen/hungry`, `resumen/mi-dia`).
- Resumen de Temple (propuesta): días por semana, sesiones de esta semana, si hoy entrenaste, rutina que toca (A a E y su nombre), hora habitual del gym, último peso y su fecha, tendencia. Todo derivado de lo que Temple ya guarda.
- Temple es la única app que escribiría su resumen; Hungry lo lee. Mi día hoy lee las sesiones directo; cambiaría a leer el resumen para no depender de cómo Temple guarda por dentro.
- Offline: cada app guarda el último resumen leído y lo usa sin internet, con su fecha.
- Escribir el resumen desde Temple exige cambiar Temple (un solo archivo de unos 650 KB): se hace con punto de regreso.

## Caja 4 · Reglas, privacidad, costos
- Costo adicional: 0. Sin servidor, sin llaves, sin IA.
- Privacidad: el repositorio es público, así que **ningún valor personal** (peso, edad, medidas) se escribe en documentos del repo; solo la estructura. Cada fila de la bodega es solo tuya; hay otro usuario invitado en Temple y sus datos nunca se mezclan.
- Una app **nunca escribe dentro de otra**: solo su propio resumen.
- Regla de conflicto para el peso (propuesta): manda el registro con fecha más reciente, mostrando de dónde viene.
- Escribir rutas nuevas (`resumen/*`) en Supabase necesita autorización expresa de Luis (Fase 4).
- Falta probar todo en iPhone real.

## 3 funciones ganadoras (propuesta)
1. **Resumen de Temple publicado** (días, sesiones de la semana, hoy hecho, rutina que toca, hora del gym, último peso).
2. **Hungry lee ese resumen** y ajusta comida previa, cena y calorías según el día de gym y la rutina, sin preguntarte a mano.
3. **Resumen de Hungry** (kcal y proteína de hoy, agua) para que Temple y Mi día lo muestren en una línea.

Después: peso con tendencia compartido, y resumen de Mi día (tareas y tiempo libre).

## Decisión que necesita Luis
Aprobar las 3 funciones y la regla del peso ("el más reciente manda"), escribiendo **"APRUEBO fase 1"**.

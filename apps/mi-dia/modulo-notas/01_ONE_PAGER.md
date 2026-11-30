# 01 · Notas inteligentes · Investigación en 4 cajas (Fase 1, 2026-11-30)

**FASE 1 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 1"), incluida la ruta `notas-log/*` en Supabase.**

Etiquetas: **verificado** (visto en el código o los datos de Luis), **por confirmar** (fuente de terceros o sin probar).

## Caja 1 · Competencia: ¿ya existe algo?
- Todoist tiene "Quick Add": de una línea de texto saca fecha, hora, prioridad (p1 a p3), etiquetas y proyecto, con reglas fijas, sin IA. Su fallo conocido: confunde palabras normales con fechas (ejemplo "monthly") y deja que el usuario las vuelva texto. Es justo el patrón que queremos (verificado en su ayuda oficial).
- ClickUp tiene pedidos abiertos de sus usuarios para lo mismo, señal de que es una función valorada (por confirmar: solo foros).
- Things y TickTick: no se pudo confirmar su sintaxis con las fuentes leídas (por confirmar).
- Librerías: chrono-node entiende fechas en lenguaje natural y dice tener español parcial (por confirmar que sirva sin internet y con "mañana a las 5", "el viernes"). Meterla pesa y su español es incompleto.
- **Conclusión:** ninguna app resuelve nuestro caso (nota → tarea/proyecto/idea/trabajo dentro de Mi día, sin servidor, con bitácora para Claude). Se construye un analizador propio de reglas, copiando lo bueno de Todoist: marcar visible lo que se entendió y permitir deshacerlo.

## Caja 2 · Dolor y datos de hoy (verificado)
- Hoy la nota entra al día al instante, pero con valores por defecto (30 min, prioridad 3, "En mis manos", sin fecha) hasta que Claude la completa en una sesión (`app.js`, `anotar()`).
- Hay 3 entradas parecidas: barra de notas, ＋ Nuevo (proyecto/idea/trabajo con área) y ＋ Agregar.
- El buzón (Google Form) ya recibe la nota marcada "Ya creada como tarea" y Claude la completa a mano.
- Dolor central: Claude es el cuello de botella; Luis quiere que funcione sin esperarlo.

## Caja 3 · Viabilidad y datos
- Campos ya existentes de una tarea en Supabase `tareas/<id>`: titulo, minutos, prioridad, esencial, bloque, estado, facilitador, fecha, hora, proyecto, origen. El analizador solo necesita rellenar los que ya hay: **no cambia el esquema**.
- Reglas fijas viables sin IA: fecha (hoy, mañana, pasado mañana, día de la semana, "el 5", "en 3 días"), hora ("a las 5", "5pm", "17:30"), duración ("30 min", "1 h"), prioridad (palabras "urgente", "importante" o p1 a p3), tipo (palabras como "idea:", "proyecto", "trabajo", "MegaGen") y área (nombres de áreas existentes).
- Cuando no alcance: una pregunta en pantalla con botones (decisión de Fase 0), todo en el aparato, funciona sin internet.
- Bitácora: ruta nueva `notas-log/<id>` en Supabase con texto original, qué entendió la app, qué preguntó y qué eligió Luis. Claude la lee al empezar sesión y resume en una línea. Se sincroniza con la misma cola offline de las notas.
- Eventos de Calendar: fuera. Si la nota suena a cita (fecha + hora + persona o lugar), se crea tarea con fecha/hora y la bitácora la marca "posible evento" para que Claude reconfirme.

## Caja 4 · Reglas, privacidad, costos
- Costo adicional: 0. Sin servidor, sin llaves, sin IA en la app. Un archivo JS pequeño.
- Privacidad: el repositorio es público; ningún texto de notas va al repo ni a documentos. Las notas viven en el aparato y en Supabase (con login de Luis). La bitácora igual.
- Escribir una ruta nueva (`notas-log/*`) en Supabase necesita autorización expresa de Luis (hoy Claude solo escribe en tareas y comida; la app ya escribe proyectos y feedback).
- Riesgo principal: entender mal y equivocarse en silencio. Mitigación: mostrar siempre un resumen de una línea ("Mañana 17:00 · 30 min · prioridad 2") con botón Deshacer/Editar, y preguntar cuando la confianza sea baja.
- Pruebas: solo se ha verificado con `node --check`; las pruebas reales con casos de frases de Luis se harán en Fase 5.

## 3 funciones ganadoras (propuesta)
1. **Entender fecha, hora, duración y prioridad** de la frase y mostrarlo en una línea con Deshacer.
2. **Clasificar el tipo** (tarea, proyecto, idea, trabajo) y preguntar en pantalla con botones solo cuando haya duda.
3. **Bitácora para Claude** en Supabase, con cola offline, que Claude lee al empezar sesión.

Después: aprender de las correcciones de Luis, y unificar las tres entradas (Fase 3).

## Decisión que necesita Luis
Autorizar la ruta nueva `notas-log/*` en Supabase (Caja 4), y aprobar las 3 funciones ganadoras escribiendo **"APRUEBO fase 1"**.

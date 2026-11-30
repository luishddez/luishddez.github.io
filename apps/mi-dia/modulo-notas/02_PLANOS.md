# 02 · Notas inteligentes · Planos (Fase 2, 2026-11-30)

**FASE 2 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 2").**

Los 7 datos del encargo, armados con lo que Luis decidió en las Fases 0 y 1. Nada de esto está construido.

## 1. Qué quiere lograr
Que escribir o dictar una nota la convierta sola, en el momento y sin internet, en lo correcto (tarea, proyecto, idea o trabajo) con fecha, hora, duración y prioridad; y que Claude sepa todo lo que la app decidió sin ser el cuello de botella.

## 2. Quién lo usa
Solo Luis, con login, en iPhone y computadora. Claude lee la bitácora al empezar sesión.

## 3. Qué datos maneja
**Nota entendida** (se guarda en `est.notasTarea`, como hoy, con campos nuevos):
- `titulo` (texto limpio, sin las palabras de fecha/hora), `original` (lo que Luis escribió).
- `tipo` (tarea, proyecto, idea, trabajo), `area` (si es proyecto o idea), `fecha`, `hora`, `minutos`, `prioridad` (1 a 3).
- `estado_lectura`: `entendida` (la app estuvo segura), `preguntada` (Luis eligió en pantalla), `por_revisar` (Luis tocó Deshacer o la app no pudo).
- `posible_evento` (verdadero si suena a cita; solo es una marca para Claude).

**Se escribe en las rutas que ya existen** (sin cambiar el esquema): `tareas/<id>` para tarea y trabajo, `proyectos/<id>` para proyecto e idea. Las tareas siguen con sus campos actuales.

**Bitácora nueva** `notas-log/<id>` en Supabase (autorizada en Fase 1): `original`, `entendido` (resumen de una línea), `tipo`, `estado_lectura`, `posible_evento`, `ts`, `revisada_por_claude` (falso al crearse).

## 4. Qué documentos produce
Ninguno. El resumen de una línea sale en pantalla ("Mañana 17:00 · 30 min · prioridad 2 · Deshacer").

## 5. Reglas
- **Sin IA, sin servidor, sin llaves**: reglas fijas de texto.
- **Fecha y hora**: hoy, mañana, pasado mañana, días de la semana, "el 5", "en 3 días", "a las 5", "5pm", "17:30". Cuando la hora es ambigua (sin am/pm), se pregunta en pantalla. Fecha pasada: se pregunta.
- **Duración**: "30 min", "1 h"; si no dice, 30 min (como hoy).
- **Prioridad**: "urgente" e "importante" suben; "p1" a "p3" explícito; por defecto 3.
- **Tipo**: prefijos o palabras claras ("idea:", "proyecto", "trabajo", "MegaGen"); nombres de áreas existentes. Sin pista = tarea.
- **Preguntar solo si hay duda**: una pregunta corta, con botones, en pantalla. Nunca bloquea: si Luis no contesta, la nota queda como tarea por defecto y `por_revisar`.
- **Siempre mostrar y deshacer**: el resumen de una línea con botón Deshacer/Editar (Deshacer devuelve el texto a la barra).
- **Calendar**: nunca crea ni mueve eventos. Si suena a cita, crea tarea con fecha y hora y marca `posible_evento` para que Claude reconfirme.
- **Palabras que parecen fecha pero no** (ejemplo "mensual" en "reporte mensual"): se deja en el título si no hay un número o día claro.
- **Offline**: todo el entendimiento corre en el aparato; el envío usa la cola actual, y la bitácora se sube igual.
- **Claude**: al empezar sesión lee `notas-log` con `revisada_por_claude` falso, resume en una línea, completa lo que haga falta (por ejemplo Calendar) y marca revisada. Claude escribe solo en `notas-log` (marcar revisada) y `tareas/*`, con la autorización de Fase 1.
- **Privacidad**: el repositorio es público; nada de texto de notas va al repositorio ni a documentos.

## 6. Qué NO incluye
- Eventos de Calendar solos.
- IA dentro de la app.
- Unificar visualmente las tres entradas (se decide en Fase 3).
- Resumen diario automático por tarea programada.
- Aprender de las correcciones de Luis (queda para después).

## 7. Cómo sabrá que funciona (5 pruebas de éxito)
1. Escribo "llamar al proveedor mañana a las 5pm 20 min" y la nota queda con fecha, hora y duración correctas, sin esperar a Claude.
2. Escribo "idea: curso de implantes" y queda como idea; una frase rara hace una sola pregunta con botones.
3. En modo avión escribo 3 notas; al volver el internet las 3 aparecen en Supabase y en la bitácora.
4. Al empezar sesión, Claude dice en una línea qué entendió la app y qué quedó por revisar.
5. Deshacer devuelve el texto a la barra y no deja una tarea fantasma.

Criterios de aceptación (se revisan en el checkpoint 5.2): una nota que suena a cita nunca crea evento; una nota mal entendida se puede corregir con un toque.

## Checkpoints propuestos (para la Fase 5)
- **5.1**: analizador de fecha, hora, duración y prioridad con frases de prueba reales de Luis, y el resumen de una línea con Deshacer.
- **5.2**: clasificación de tipo, pregunta en pantalla y escritura a `tareas/*` y `proyectos/*`.
- **5.3**: bitácora `notas-log`, cola offline y lectura por Claude al empezar sesión.

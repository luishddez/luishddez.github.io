# Ecosistema conectado · Fase 2 · Planos (borrador del 2026-11-30)

Estado: FASE 2 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 2"). Fase 1 aprobada el mismo día (3 funciones y regla del peso: "el registro más reciente manda"). Nada de esto está construido.

## 1. Qué quiere lograr
Que Hungry sepa, sin que se lo digas, si hoy toca gym y qué rutina; que Temple y Mi día sepan qué comiste; y que ninguna app se rompa si otra cambia por dentro.

## 2. Quién lo usa
Solo Luis, con su login, en iPhone y computadora. Cada usuario de Temple solo ve sus propias filas.

## 3. Qué datos maneja (todo aditivo, en la tabla `docs` que ya existe)
**`resumen/temple`** (lo escribe solo Temple):
`{ id:'temple', actualizado, semana_inicio, dias_semana, sesiones_semana, hoy_entrenaste, rutina_hoy:{ clave, nombre }, hora_gym, peso:{ kg, fecha }, tendencia_peso }`
- `rutina_hoy`: la que sigue en el ciclo después de la última sesión terminada (A, B, C, D, E y su nombre).
- `hora_gym`: mediana de la hora de inicio de las últimas 5 sesiones, redondeada a 30 min; vacío si hay menos de 3.
- `peso`: el registro de peso más reciente de Temple; `tendencia_peso`: sube, baja, estable o vacío (con menos de 3 registros no se calcula).

**`resumen/hungry`** (lo escribe solo Hungry):
`{ id:'hungry', actualizado, fecha, kcal_hoy, meta_kcal, prot_hoy, meta_prot, agua_ml }`

**Lo que ya existe y no cambia:** `app` y `app/sessions/*` (Temple), `comida/*` (Hungry), `tareas/*`, `proyectos/*` (Mi día).

## 4. Qué documentos produce
Ninguno para ti. Los resúmenes son internos; en pantalla aparecen como una línea ("Hoy toca gym · Pierna A", "1,650 de 2,400 kcal").

## 5. Reglas
- **Una app solo escribe su propio resumen.** Nunca escribe dentro de otra.
- **Gana el más reciente** según `actualizado` (milisegundos). Todo cambio con SQL debe actualizar ese campo.
- **Cuándo se publica:** Temple, al abrir y al terminar una sesión (máximo una vez cada 10 minutos). Hungry, al registrar comida o agua (mismo tope).
- **Dato viejo:** si un resumen tiene más de 36 horas, se muestra con la etiqueta "dato de ayer" y no se usa para decidir.
- **Offline:** cada app guarda el último resumen leído y su fecha; sin internet lo usa con esa fecha a la vista. Los resúmenes pendientes de subir esperan en la cola de la app, como las notas.
- **Hungry y el gym:** con el resumen de Temple decide solo qué comidas de su régimen aparecen hoy (las marcadas "días de gym": previa y cena) y muestra "Hoy toca gym · rutina". **No cambia tus metas de calorías ni de proteína por su cuenta.**
- **Peso:** Hungry muestra "Tu último peso en Temple: X kg (fecha)" y pregunta si lo usas. **Nunca sobrescribe tu perfil sin tu sí.** Mi día y Hungry guardan de dónde vino el dato.
- **Mi día** deja de leer las sesiones crudas de Temple y pasa a leer `resumen/temple`; si no existe, usa lo que ya hace hoy.
- **Privacidad:** ningún valor personal se escribe en el repositorio público; solo estructura.
- Escribir `resumen/*` en Supabase necesita autorización expresa de Luis en la Fase 4.

## 6. Qué NO incluye
- Que una app escriba dentro de otra.
- IA en las apps.
- Ajuste automático de calorías o proteína.
- Resumen de Mi día (tareas y tiempo libre): queda para después.
- Avisos o notificaciones nuevos.

## 7. Cómo sabrá que funciona (5 pruebas de éxito)
1. Entreno en Temple y, sin marcar nada, Hungry muestra "Hoy toca gym" con su rutina en menos de 1 minuto con internet.
2. En un día sin gym (o con la semana cumplida), Hungry no muestra la previa ni la cena de días de gym.
3. Sin internet, Hungry y Mi día usan el último resumen con su fecha visible.
4. Hungry muestra mi peso más reciente de Temple con su fecha y no cambia mi perfil sin preguntar.
5. Temple y Mi día muestran en una línea las kcal y la proteína de hoy tomadas del resumen de Hungry.

Criterios de aceptación (checkpoint 5.2): un resumen de más de 36 horas nunca decide; ningún resumen lo escribe una app ajena.

## Checkpoints propuestos (Fase 5)
- **5.1** Temple publica `resumen/temple` y Mi día lo lee (con respaldo al método actual).
- **5.2** Hungry lee `resumen/temple`: día de gym, rutina y peso con pregunta.
- **5.3** Hungry publica `resumen/hungry`; Temple y Mi día lo muestran en una línea.

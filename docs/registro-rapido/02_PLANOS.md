# Registro rápido de comidas (Hungry) · Fase 2 · Planos (borrador del 2026-11-30)

Estado: espera "APRUEBO fase 2". Fase 1 aprobada por Luis el 2026-11-30. Nada de esto está construido.

## 1. Qué quiere lograr
Que Luis registre lo que comió **en pocos toques**, eligiendo los ingredientes por separado de una lista ya cargada, aunque no siga el plan; con sus 3 comidas del plan arriba y una opción "Otra". Aproximado está bien.

## 2. Quién lo usa
Solo Luis, con su login, en el iPhone (y computadora), dentro de Hungry.

## 3. Qué datos maneja
**Lee (ya existen):** el catálogo de alimentos (`alimentos.js`, 303), las comidas del plan de hoy, y los registros de hoy (`comida/registro/*`).

**Cambio en el catálogo (datos genéricos, sin nada personal):** dos campos nuevos por alimento, **`gu`** (gramos por unidad natural) y **`un`** (nombre de la unidad: huevo, rebanada, tortilla, taza…), sacados de la porción ya escrita (jamón: "2 rebanadas = 40 g" → 20 g por rebanada). Los 132 alimentos que hoy están en gramos con porción en piezas quedan contables.

**Escribe (rutas de Luis en Supabase, con su login):**
| Documento | Para qué | Contenido |
|---|---|---|
| `comida/registro/<id>` | El registro de la comida (el mismo que ya usa Hungry) | momento, nombre, kcal, proteína, carbohidratos, grasa, `aprox: true`, `origen: 'rapido'`, `items: [{id, nombre, cantidad, unidad, gramos}]` |
| `comida/propios/<id>` (nuevo) | Alimentos propios de Luis | nombre, porción, kcal, proteína, y opcionales carbohidratos y grasa. **Solo en su cuenta** |
| `comida/habitos/datos` (nuevo, un solo documento) | Memoria: variante elegida por alimento ("jamón" → de pavo) y los alimentos más usados por momento | ids y conteos, sin texto libre |

**Se calcula en pantalla:** kcal y macros por alimento = valor por 100 g × (cantidad × `gu`) / 100; total de la comida.

**Ejemplo (verificar al construir):** 4 huevos + 3 rebanadas de jamón de pavo + 4 tortillas de maíz ≈ **611 kcal y 41 g de proteína** (286 + 64 + 262 kcal; con jamón de cerdo, ≈ 646 kcal).

## 4. Qué documentos produce
`comida/registro/*` (ya existía), `comida/propios/*` y `comida/habitos/datos` (nuevos). `resumen/hungry` no cambia: sigue sumando kcal y proteína de hoy, así que **Salud en Mi día y Temple lo reflejan solos**.

## 5. Reglas
- **Aproximado y dicho como tal:** `aprox: true`; cada alimento muestra su valor, y todo se puede corregir.
- **Pantalla "Qué comí":** arriba las comidas del plan de hoy y **"Otra"** (sin plan, solo "Otra"); al elegir una, se agregan ingredientes y se guarda con **un solo toque**.
- **Elegir ingredientes:** primero **recientes y más usados de ese momento**, buscador y por grupo. Botones **+ y −** en la unidad natural; la cantidad también se puede escribir.
- **Variantes:** si hay dos o más (jamón de pavo o de cerdo, tortilla de maíz o de harina) se elige **la que Luis usó la última vez**; se cambia en un toque.
- **Total y confirmar:** muestra cada alimento con cantidad y kcal, y el total, antes de guardar. **Deshacer** quita todo lo guardado en esa operación.
- **No inventar:** lo que no esté en el catálogo ni en sus propios **no se suma**; se ofrece "Agregar alimento propio" o "Calorías a mano" (ya existe).
- **Un solo registro por operación:** una comida con varios ingredientes se guarda como un registro con sus `items`, para poder deshacerlo completo.
- **Sin internet:** se guarda en el aparato y sale por la cola de Hungry (como hoy).
- **Dato de otra persona:** no aplica; todo vive en las filas de Luis. Ningún alimento ni hábito suyo en el repositorio público.
- **Sin culpa ni juicio:** sin colores de alarma ni "te pasaste".
- **Accesibilidad:** letra mínima 12 px, toque de 44 px, botones con nombre, cantidades legibles para lector de pantalla.

## 6. Qué NO incluye
- Reconocer comida por foto o código de barras.
- Escribir la frase completa: **atajo opcional que se decide después** (si el tiempo alcanza en un checkpoint aparte).
- Copiar la tabla mexicana del INCMNSZ (licencia sin confirmar).
- Cambiar el plan de comidas ni las metas.
- Compartir alimentos propios con otras personas.
- Recetas, restaurantes con marca, escaneo de etiquetas.

## 7. Cómo sabrá que funciona (5 pruebas de éxito)
1. **"4 huevos, 3 rebanadas de jamón y 4 tortillas"** queda registrado en **6 toques o menos** (momento, tres alimentos con su cantidad, guardar).
2. Con el **total correcto** (± lo que dé el catálogo), y a los pocos minutos **Salud en Mi día y Temple** muestran las kcal nuevas.
3. **Deshacer** quita la comida completa.
4. La **segunda vez** que registro jamón o tortilla, ya sale **la variante que elegí la primera vez**.
5. Un alimento que no está lo agrego como **propio** (nombre, porción, kcal) y queda disponible la próxima vez, **solo en mi cuenta**.

Criterios de aceptación: ningún alimento sin reconocer suma calorías; con internet apagado se puede registrar y sale al volver; `resumen/hungry` mantiene su forma.

## Checkpoints propuestos (Fase 5)
- **5.1** Datos: campos `gu` y `un` en los 132 alimentos + **pruebas con tu ejemplo** y con otras frases.
- **5.2** Pantalla "Qué comí": comidas del plan + "Otra", selector de ingredientes con + y −, total, Guardar y Deshacer.
- **5.3** Recientes y habituales por comida, variantes recordadas.
- **5.4** Alimentos propios y los alimentos nuevos que falten (los que Luis mande).

## Autorizaciones que se pedirán en la Fase 4
1. Añadir `gu` y `un` al catálogo de Hungry. 2. Escribir `comida/propios/*` y `comida/habitos/datos`. 3. Publicar Hungry (solo con "Publica").

## Qué necesito de ti antes de construir
La **lista de 15 a 20 alimentos que comes seguido**, con sus variantes (la de 5.4).

## Siguiente
Escribir **"APRUEBO fase 2"**; después la Fase 3 (diseño pantalla por pantalla, con prototipo).

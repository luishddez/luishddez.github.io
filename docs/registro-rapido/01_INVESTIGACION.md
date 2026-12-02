# Registro rápido de comidas (Hungry) · Fase 1 · Investigación (4 cajas)

Fecha: 2026-11-30 · Estado: respondidas las 3 preguntas; espera "APRUEBO fase 1". Fase 0 aprobada por Luis el 2026-11-30 (ingredientes por separado, tus 3 comidas + "Otra", más alimentos, aproximado está bien).

## Caja 1 · Cómo lo hacen otras apps de registro de comida
Evidencia sobre todo cualitativa (documentación de las apps y foros de usuarios), no estudios.
- **Listas "Recientes" y "Más comidos" que se llenan solas** ([FatSecret](https://www.fatsecret.com/articles/lifestyle/make-food-logging-easier-to-stick-to)). Los usuarios de [Cronometer](https://forums.cronometer.com/discussion/comment/21632/) se quejan cuando los recientes salen mezclados entre todas las comidas: **funcionan mejor por comida (desayuno, comida…) y siempre en el mismo lugar**.
- **Valores que se aprenden por hora**: [MacroFactor](https://macrofactor.com/new-food-logger/) aprende tus alimentos de cada hora y los agrega todos con una acción.
- **Agregar varios a la vez ("multi-add")**: elegir varios alimentos de una búsqueda y confirmar juntos ([Cronometer](https://cronometer.com/blog/log-food-fast)).
- **"Quick add"** con solo calorías para lo raro ([MacroFactor](https://help.macrofactorapp.com/en/articles/215-how-to-log-food-in-macrofactor)).
- **Medida de fricción**: el número de toques desde buscar hasta confirmar ([Bevel](https://bevel.canny.io/feature-requests/p/reduce-clicks-for-adding-food), [MacroFactor FLSI](https://macrofactor.com/fastest-food-logger-2025/)).
- **Idea clave de un artículo de práctica**: el registro debe [preservar el impulso, no exigir precisión](https://dev.to/johns23424234324234/food-logging-ux-should-preserve-momentum-not-demand-precision-2d0g). Coincide con lo que pide Luis.

**Lo que se adopta:** recientes y más usados **por comida**; agregar varios alimentos y confirmar una vez; botones + y −; "Otra" con calorías a mano; el valor elegido la última vez como predeterminado.

## Caja 2 · Qué reconoce hoy el catálogo de Hungry (revisado en el código)
- **303 alimentos** en 8 grupos (Abarrotes 100, Frutas y verduras 93, Carnes y pescados 33, Lácteos y huevo 28, Congelados 24, Panadería y tortillas 10, Refrigerados 8, Comida preparada 7). Cada uno trae kcal, proteína, carbohidratos, grasa y fibra por 100 g, una porción típica, alérgenos y su **fuente (USDA, dominio público)**; 12 son aproximados de restaurante o marca.
- **Tu ejemplo sí existe:** `huevo` (pieza, 50 g), `tortilla-maiz` (pieza, 30 g), `tortilla-harina`, `jamon-pavo` y `jamon-cerdo`.
- **Falta una pieza técnica importante:** 132 alimentos están en gramos pero su porción habla de piezas, rebanadas, tazas o cucharadas (por ejemplo, jamón: "2 rebanadas = 40 g"). **No hay un dato de "gramos por unidad"**, y sin él no se puede contar "3 rebanadas". Se puede sacar de la porción ya escrita (40 g / 2 = 20 g por rebanada) y guardarlo como campo nuevo.
- Ya existen: buscador, registro por gramos, "calorías a mano", platillos y registros en `comida/registro/*`.

## Caja 3 · Qué falta y de dónde sacar datos
**Huecos reales del catálogo** (revisados sin acentos): tortas, barbacoa, carnitas, pan tostado, chilaquiles, tacos genéricos, hamburguesa, pizza, sándwich, ensaladas y complementos como creatina. Lo demás de lo básico mexicano (frijol, nopal, aguacate, tamal, elote, bolillo, yogur…) ya está. Lo más útil no es agregar cientos sino **agregar lo que Luis come de verdad**.

**Fuentes de datos para agregar:**
| Fuente | Licencia | Veredicto |
|---|---|---|
| [USDA FoodData Central](https://fdc.nal.usda.gov/) | CC0 (dominio público); piden citarla, no es obligatorio | **Seguir usándola** |
| [Open Food Facts](https://wiki.openfoodfacts.org/ODBL_License) | ODbL: exige atribución y compartir lo derivado | **Solo para productos con etiqueta**, con la atribución; revisar antes si compartir lo derivado es un problema |
| Tabla de composición de alimentos mexicanos del INCMNSZ ([CONABIO](https://siagro.conabio.gob.mx/nutricion/download/Detalles_tecnicos.pdf)) | **No pude confirmar la licencia**: el PDF no se pudo leer y la página nueva carga con JavaScript | **No copiar datos hasta confirmar su licencia** (pendiente: revisarla en el navegador) |
| **Alimento propio de Luis** (nombre, porción, kcal, proteína) | Datos de Luis | **Siempre disponible**, es la salida cuando algo falta |

## Caja 4 · Privacidad y riesgos
- Lo que comes es dato de salud: queda solo en tus filas (`comida/registro/*`), con tu login. Ningún alimento tuyo ni valor personal en el repositorio público; en el repo solo van los catálogos genéricos.
- Si usamos **Open Food Facts** o consultas externas, el nombre de un alimento no revela quién eres, pero **no se enviaría nada ligado a tu cuenta**.
- Los **alimentos propios** y la **memoria de "lo que elegiste"** (por ejemplo, tortilla de maíz) viven en tu cuenta, no en el código.
- Valores aproximados: se muestran como aproximados (aceptado por Luis).
- Sin juicio ni culpa, igual que el resto de Hungry.

## Riesgos técnicos (y cómo se cuidan)
- Hungry es una app aparte con su propia rama (`dev/hungry`): los cambios no tocan Mi día ni Temple; el resumen que publica (`resumen/hungry`) sigue igual.
- Se toca el registro de comidas: cada guardado debe poder deshacerse, y se prueba con tus frases reales (ejemplo: "4 huevos, 3 rebanadas de jamón y 4 tortillas" ≈ 4×72 + 3×~21 + 4×~65 kcal, a verificar con el catálogo).
- Tus 3 comidas del plan dependen del cuestionario; sin él, solo "Otra".

## Preguntas para ti (Fase 2)
1. ¿Me pasas una lista de **15 a 20 alimentos que comes seguido** para cargarlos primero (y marcar sus variantes: jamón de pavo o de cerdo, tortilla de maíz o de harina)?
2. ¿Autorizas que revise la licencia de la tabla mexicana del INCMNSZ en el navegador para decidir si se usa?
3. ¿Los alimentos propios que agregues deben **quedarse solo en tu cuenta** (propuesta) o quieres poder compartirlos?

## Respuestas de Luis (2026-11-30: "Uso tus propuestas")
- **Alimentos propios:** quedan **solo en su cuenta**.
- **Licencia del INCMNSZ:** la revisé en el navegador: la página de descarga (`nutricion-siagro.conabio.gob.mx`) **exige registrarse con cuenta** para descargar los datos y no muestra la licencia. Crear la cuenta lo hace Luis, no Claude. **Mientras tanto no se copia nada de esa tabla**; se usa USDA y los alimentos propios.
- **Lista de 15 a 20 alimentos que come seguido:** **pendiente de que Luis la mande** (se puede mandar en la Fase 2 o 5; no bloquea la aprobación).

## Siguiente
Escribir **"APRUEBO fase 1"**; después la Fase 2 (planos: datos, reglas, 5 pruebas de éxito).

# Registro rápido de comidas (Hungry) · Fase 5 · Avance (2026-11-30)

Fase 4 aprobada por Luis el 2026-11-30 ("APRUEBO fase 4"). **Nada publicado.** Código en `dev/hungry`, commit `4551bd3`.

## 5.1 · Datos y pruebas (HECHO en la Fase 4)
Gramos por unidad en el catálogo, módulo de datos y 48 pruebas.

## 5.2 · Pantalla "Qué comí" (HECHO, sin publicar)
- **Botón "🍽️ Qué comí"** arriba de **Hoy** y de **Registro** (se agrega sin tocar el código de esas pantallas).
- **Pantalla completa:** momento arriba (tus comidas del plan con su hora y "Otra"; **ya viene puesta la que toca por la hora**), **bandeja** con − / +, fichas de cantidad 1·2·3·4·6 y "↻ cambiar tipo"; lista con buscador y pestañas; **barra fija** con el total y **Guardar**.
- **Guardar** escribe un solo registro con todos los alimentos (aproximado, origen "rápido"); sale un aviso con **Deshacer** (6 s) y Deshacer queda también en "Lo que llevas hoy". Lo guardado actualiza el resumen que ven Salud (Mi día) y Temple.
- Sin plan de comidas: solo "Otra" y un aviso para hacer el cuestionario.
- Accesibilidad: toques de 44 px, botones con nombre, Escape cierra, respeta los colores de Hungry (claro y oscuro).

## 5.3 · Recientes, variantes y cantidades (HECHO, sin publicar)
- **Lo de siempre** por comida: con historial manda lo que realmente registras; sin historial, una lista base.
- **Variantes:** al cambiar jamón de pavo a cerdo, la próxima vez sale de cerdo. **Cantidades:** la última que usaste.

## 5.4 · Alimentos propios (HECHO la mecánica; faltan los alimentos nuevos de Luis)
- "+ Agregar un alimento propio" (nombre, porción, calorías, proteína); queda en la pestaña **Míos**, solo en su cuenta.
- **Pendiente:** cargar al catálogo los alimentos que Luis come seguido (esperamos su lista) y los huecos detectados (tortas, barbacoa, carnitas, pan tostado, chilaquiles…).

## Cómo se revisó (panel, datos inventados y un HDB simulado, sin tocar Supabase)
- Tu ejemplo: 4 huevos + 3 rebanadas de jamón + 4 tortillas = **≈ 623 kcal y 36 g de proteína**, registrado en **7 toques** (con el momento elegido a mano; por hora serían 7 también si ya viene puesto) y **5 la segunda vez** con una variante cambiada, **4 sin cambiar nada**.
- Deshacer quita la comida completa y deja la memoria; el alimento propio queda en "Míos" y suma bien; búsqueda sin resultados ofrece agregarlo; sin desbordes a 390 px; 48 pruebas y la revisión de las 3 apps pasan.
- **No verificado:** en tu iPhone, con tu Supabase real ni con tu plan de comidas real (aún no haces el cuestionario).
- Detalle visual menor: el botón flotante de comentarios (💬) queda encima de la pantalla; no estorba los botones pero se ve.

## Falta
- Tu **lista de 15 a 20 alimentos** y los alimentos nuevos al catálogo (5.4).
- **Fase 6:** pruebas tuyas con datos reales (docs: `06_PRUEBAS.md` al llegar ahí) y **Fase 7**.
- Publicar Hungry solo con "Publica" (con punto de regreso).

## CAMBIO del 2026-11-30 (Luis probó lo publicado)
**Lo que dijo:** el botón "Qué comí" de arriba era un acceso directo que **duplicaba funciones** y no era intuitivo; lo que debía existir es que, en cada comida (opción A, B, C), el apartado **"Otra cosa"** sea donde vive todo lo de "Qué comí".

**Lo que cambió (commit en `dev/hungry`, sin publicar todavía):**
- **Se quitó el botón de arriba** en Hoy y en Registro.
- **"Otra cosa"** de cada comida (y el de la tarjeta "Sigue") **abre la pantalla Qué comí con esa comida ya elegida**. Se eliminó la ventanita vieja de "Registrar un alimento": ya no hay dos formas de hacer lo mismo.
- **"Escribir calorías a mano"** quedó dentro de la misma pantalla (con Deshacer).
- En **Registro**, el atajo "🔎 Buscar" ahora es "🍽️ Qué comí" y abre la misma pantalla (la comida la elige por la hora).
- Revisado en el panel con un plan de ejemplo: "Otra cosa" de Comida abre con "Comida" activa, sin ventana vieja y sin botón de arriba; las calorías a mano se guardan en esa comida.

## CORRECCIÓN del 2026-11-30 (2): Luis dijo "no quedó como te dije"
**Lo que había entendido mal:** abrí "Qué comí" como una pantalla aparte desde "Otra cosa". Luis pidió algo distinto desde el principio: *"que aparezcan mis tres opciones de comidas y aparezca otra, y ahí pueda agregar esa parte"*, o sea **una opción más dentro de la comida**, no otra pantalla ni otro botón.

**Cómo quedó (commit en `dev/hungry`, SIN publicar):**
- En cada comida de Hoy (y en la tarjeta "Sigue") aparece, después de A, B y C, la opción **"D. Otra"** ("lo que comiste fuera de estas opciones"). Al tocarla se abre **ahí mismo**: bandeja, lista de alimentos con buscador, alimento propio, calorías a mano, total y **"✓ Comí esto"**, igual que "✓ Comí esta" de las otras opciones.
- Se quitaron los botones **"Otra cosa"** de cada comida y de "Sigue": ya no hay dos formas de hacer lo mismo.
- La comida queda marcada hecha (✓) al guardar; el registro lleva la comida elegida.
- La pantalla completa solo queda en la pestaña **Registro** ("🍽️ Qué comí"), para lo que está fuera del plan.
- Revisado en el panel con un plan de ejemplo: tu ejemplo (4 huevos, 3 rebanadas de jamón y 4 tortillas) guardado dentro de la comida = **≈ 623 kcal**; la opción sigue abierta mientras agregas; sin desbordes a 390 px.
- **No publiqué**: el mensaje de Luis decía "no tienes autorización de hacer todo", lo cual leí literalmente; para publicar necesito su "Publica".

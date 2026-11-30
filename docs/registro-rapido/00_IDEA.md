# Registro rápido de comidas (Hungry) · Fase 0 · Chispa

Fecha: 2026-11-30 · Estado: ajustado con las respuestas de Luis (2026-11-30); espera "APRUEBO fase 0". Antecedente: Estado de salud con avatar (publicado); Luis lo probó y notó que en Hungry registrar lo que comió es demasiado paso a paso.

## Idea en una frase
Escribir (o dictar) **una sola frase** con lo que comiste y que Hungry la entienda, la convierta en alimentos con cantidades y calorías, y la guarde en un toque, sin armarlo alimento por alimento.

## Lo que dijo Luis
- No siempre come de forma lineal (no sigue el plan al pie), así que necesita poder **agregar fácilmente lo que comió, sin complicarlo**.
- Ejemplo real de hoy: **"4 huevos con 3 rebanadas de jamón y 4 tortillas"**.

## Cómo lo veo hoy (lo que ya existe en Hungry)
- Catálogo de 303 alimentos con calorías y proteína por 100 g y su porción típica (huevo, tortilla de maíz o de harina, jamón de pavo o de cerdo, pan, queso, frijoles, arroz…).
- Registrar hoy es: buscar un alimento, escribir los gramos, elegir el momento, guardar; y repetir por cada alimento. Hay "calorías a mano" y platillos prediseñados.
- Los registros alimentan `resumen/hungry`, y de ahí el agua/comida de la pestaña Salud.

## Respuestas de Luis (2026-11-30) · CAMBIAN la propuesta
1. **Las calorías aproximadas están bien**: "es mejor que no contar nada". Más cercano es suficiente.
2. **Marcaje fácil y rápido**, pero **un poco más específico**: **elegir los ingredientes por separado, ya cargados**, en vez de depender solo de escribir una frase.
3. **Sus tres comidas del plan aparecen arriba, y una opción "Otra"** donde agrega lo que comió fuera del plan.
4. **Agregar más alimentos al catálogo, con su información** (calorías, proteína, porción).
5. **Va a volver a hacer el cuestionario de Hungry** (nunca lo ha usado de verdad). El plan y sus tres comidas salen de ahí.

## Propuesta ajustada (a validar en la Fase 1)
1. **Pantalla "Qué comí":** arriba tus comidas del plan (las tres) y "Otra". Tocas la que corresponde.
2. **Elegir ingredientes por separado:** una lista de alimentos ya cargados (los más usados primero, y buscador) con **botones + y −** para la cantidad en sus unidades naturales (huevos, rebanadas, tortillas…). Para "4 huevos, 3 rebanadas de jamón y 4 tortillas" serían tres alimentos con 4, 3 y 4 en un par de toques.
3. **Tarjeta de confirmación** con cada alimento, cantidad y kcal, el total y **Guardar** (con Deshacer). Si hay variantes (jamón de pavo o de cerdo, tortilla de maíz o de harina) se elige en un toque y se **recuerda tu elección** para la próxima vez.
4. **Escribir la frase se queda como atajo opcional** (con el micrófono): llena la lista por ti y tú confirmas.
5. **Más alimentos:** ampliar el catálogo (hoy 303) con valores de fuentes públicas (USDA y tablas mexicanas), cada uno con su fuente, y poder **agregar uno propio** (nombre, porción, kcal y proteína) cuando falte.
6. Lo que no esté en el catálogo no se pierde: "Otra comida" con calorías a mano.

## Pendiente de decidir (Fase 1)
- Qué alimentos nuevos agregar primero (propuesta: partir de lo que Luis come seguido; él me lo dice o se saca de sus registros cuando existan).
- Mientras no rehaga el cuestionario, no hay plan de tres comidas: "Otra" funciona sola.

## Fuera de alcance (por ahora)
- Reconocer comida por foto (la función existe pero falta la llave ANTHROPIC_API_KEY de Supabase; es un módulo aparte).
- IA dentro de la app para entender frases raras.
- Recetas completas y platillos de restaurante con marca.
- Cambiar el plan de comidas o las metas.

## Riesgos y reglas a cuidar
- **Las calorías de la frase son estimaciones** (valores USDA del catálogo): se muestran como aproximadas y siempre se pueden corregir.
- No inventar: si no entiende algo, lo dice; nunca suma calorías de un alimento que no reconoció.
- Mismas reglas de Hungry: sin culpa, sin juicio; solo tus filas; ningún dato personal en el repositorio público.
- Prueba con tus frases reales, no solo con la de ejemplo.

## Siguiente
Contestar las 3 preguntas y escribir **"APRUEBO fase 0"**; después la Fase 1 (investigación en 4 cajas: cómo lo hacen otras apps, qué reconoce el catálogo, qué falta, privacidad).

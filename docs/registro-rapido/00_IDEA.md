# Registro rápido de comidas (Hungry) · Fase 0 · Chispa

Fecha: 2026-11-30 · Estado: borrador, espera "APRUEBO fase 0". Antecedente: Estado de salud con avatar (publicado); Luis lo probó y notó que en Hungry registrar lo que comió es demasiado paso a paso.

## Idea en una frase
Escribir (o dictar) **una sola frase** con lo que comiste y que Hungry la entienda, la convierta en alimentos con cantidades y calorías, y la guarde en un toque, sin armarlo alimento por alimento.

## Lo que dijo Luis
- No siempre come de forma lineal (no sigue el plan al pie), así que necesita poder **agregar fácilmente lo que comió, sin complicarlo**.
- Ejemplo real de hoy: **"4 huevos con 3 rebanadas de jamón y 4 tortillas"**.

## Cómo lo veo hoy (lo que ya existe en Hungry)
- Catálogo de 303 alimentos con calorías y proteína por 100 g y su porción típica (huevo, tortilla de maíz o de harina, jamón de pavo o de cerdo, pan, queso, frijoles, arroz…).
- Registrar hoy es: buscar un alimento, escribir los gramos, elegir el momento, guardar; y repetir por cada alimento. Hay "calorías a mano" y platillos prediseñados.
- Los registros alimentan `resumen/hungry`, y de ahí el agua/comida de la pestaña Salud.

## Propuesta (a validar en la Fase 1)
1. Un cuadro "¿Qué comiste?" (con micrófono del teléfono) donde escribes la frase tal cual.
2. Hungry **reconoce cantidades y alimentos** con reglas y el catálogo propio (sin IA, sin costo): "4 huevos" = 4 piezas; "3 rebanadas de jamón" = 3 rebanadas; "4 tortillas" = 4 piezas.
3. Muestra **una tarjeta de confirmación**: cada alimento con su cantidad y kcal, total de la comida y un toque para **Guardar**. Cuando algo es ambiguo (jamón de pavo o de cerdo, tortilla de maíz o de harina, huevo revuelto o frito) usa lo **más común o lo que tú eliges casi siempre** y lo deja cambiable en un toque.
4. Lo que no reconoce no se pierde: queda como "no encontré: ___" para ponerle calorías a mano o buscarlo.
5. Se guarda en el mismo registro de comida de hoy (momento "extra" o el que toque), con **Deshacer**.
6. **Memoria de lo habitual:** lo que ya elegiste antes (por ejemplo, tortilla de maíz) se vuelve el valor por defecto.

## Decisiones que necesito de Luis (para la Fase 1)
1. ¿Eliges el momento (desayuno, comida…) o lo deduce por la hora?
2. Para los casos ambiguos: ¿que pregunte cada vez, o que use lo más común y se cambie con un toque? (propuesta: lo segundo)
3. ¿Quieres poder escribir también cantidades en gramos o tazas ("200 g de arroz", "una taza de frijoles")? (propuesta: sí)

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

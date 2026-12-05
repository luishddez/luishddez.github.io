# Hungry · Asistente "Planear mi compra" · Fase 3 · Diseño (borrador 2026-12-05)

Estado: BORRADOR, espera "APRUEBO fase 3" de Luis. Nada construido. Fases 0 a 2 resumidas en la conversación del 5 dic:
- Problema (Luis, por voz): la lista dice QUÉ comprar pero no CUÁNTO (hoy 18 de 18 faltantes dicen solo "comprar").
- Idea de Luis: una serie de decisiones: qué quiero comer en la semana, si quiero opciones extra, y que me diga cuánto comprar.
- Estética: la de Mi día (ya publicada en Hungry). Se abre desde Comprar con el botón "Planear mi compra".

## Cómo compra Luis (flujo real)
1. En casa: decide qué va a comer esta semana. 2. Revisa qué le queda. 3. En la tienda, con una mano: marca lo que va metiendo. 4. Al volver: la alacena se actualiza sola (ya existe).
El asistente cubre 1 y 2 y le da cantidad a 3.

## Pantallas (una decisión por pantalla, "Paso X de 5", botón ‹ Atrás, avance guardado aunque salga)
1. **¿Para cuántos días compras?** 3 · 7 · 14 (7 ya marcado).
2. **Qué quieres comer** (una pantalla por comida: Desayuno, Comida, Cena, Licuado previo): tarjetas de cada opción con interruptor y "× veces" (− 2 +). Ya vienen marcadas todas, repartidas por igual (si hay 4 opciones y 7 días: ~2 veces cada una). Luis solo ajusta lo que quiere distinto. El licuado de gym cuenta solo los días de gym.
3. **Extras por si acaso:** chips de "+ otro platillo" (cualquiera de los platillos del catálogo, con veces) y "+ un ingrediente suelto" con cantidad. Se puede saltar.
4. **¿Qué ya tienes?** Solo de lo que hace falta: Tengo suficiente · Tengo poco · No tengo (la alacena hoy no guarda cantidades exactas). Suficiente descuenta todo; poco descuenta la mitad.
5. **Tu lista:** agrupada por pasillo/lugar. Cada renglón trae DOS cantidades (pedido de Luis, 5 dic): **Comes** (la porción por comida, ej. 130 g) y **Compras** (el total de la semana en CRUDO, ej. "Carne molida ≈ 900 g"). Botón grande abajo: "Guardar en Comprar". Tocar la cantidad de compra la edita.
**"Pregúntale" (lo que Luis pidió):** en la lista, tocar un renglón abre "¿Por qué esta cantidad?" con el desglose (ej. 130 g × 3 comidas × 2 veces + extras − lo que tienes). Así se le puede preguntar a la app cualquier cantidad.

## Reglas de diseño
- Mismas medidas y colores de Mi día en claro/oscuro; botones de 44 px; letra mínima 12 px; botón principal abajo (una mano).
- Valores por defecto inteligentes: Luis termina en 3 toques si no cambia nada.
- Funciona sin internet y sincroniza después (como el resto de Hungry).
- Redondea a lo que se compra (kg, piezas), no a gramos sueltos.

## Qué NO incluye
Precios, pedido al súper, IA, ni cambiar el régimen.

## Compra en crudo (Luis, 5 dic: "yo tengo que comprar en crudo")
De los 33 ingredientes del régimen, 28 ya están en crudo en el catálogo (USDA, "raw"). Solo 5 están guardados COCIDOS: arroz blanco cocido, pasta cocida, frijol pinto cocido, frijol negro cocido y papa cocida. Para esos la lista debe convertir a lo que se compra (arroz y pasta secos, frijol seco, papa cruda). Hace falta un factor por ingrediente.
- Estado: los factores NO están verificados (la Guía de compras del USDA no trae esas filas). Hasta verificarlos con fuente (valores de USDA FoodData Central crudo vs cocido), esos 5 renglones salen marcados "≈ por confirmar".
- Alternativa simple si Luis prefiere: guardar esos 5 en el régimen ya en crudo (ej. "arroz seco 70 g") y quitar la conversión.

## Hater (3 hallazgos, el más grave primero)
1. SERIO: 5 ingredientes cocidos necesitan factor de conversión sin verificar (ver arriba). Solo afecta a 5 de 33.
2. SERIO: son hasta 8 pantallas (4 comidas + 4). Mitigación: todo viene prellenado y se puede "Usar lo de siempre" desde el paso 1.
3. MENOR: la alacena por niveles (tengo/poco/no) no resta con precisión; se explica en la pantalla 4.

## Pruebas de éxito (5)
1. Termina un plan de 7 días en menos de 2 minutos sin cambiar nada (3 toques).
2. 100% de los renglones traen las dos cantidades (comes y compras), en crudo.
3. Cada cantidad tiene su desglose.
4. Funciona sin internet.
5. Luis lo usa en una compra real con el iPhone y la lista le alcanzó.

## Decisión de Luis (2026-12-05, voz)
Lo crudo vive en alacena y lista de compras (en crudo). En las comidas se muestra **crudo y cocido** juntos: cuánto servirse cocido y a cuánto crudo equivale, para saber qué y cuánto servirse. Sustituye la opción "≈ por confirmar". Pendiente: "APRUEBO fase 3" y verificar factores cocido→crudo.

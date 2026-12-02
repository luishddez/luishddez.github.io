# Registro rápido de comidas (Hungry) · Fase 3 · Diseño pantalla por pantalla (borrador del 2026-11-30)

Estado: **FASE 3 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 3").** Las 3 decisiones pendientes no se contestaron: **se adoptan las propuestas** (momento puesto por la hora, fichas de cantidad 1·2·3·4·6, huevo revuelto primero); Luis puede cambiarlas cuando quiera. Prueba de éxito 1 queda en **7 toques la primera vez y 4 la segunda**. Fase 2 aprobada por Luis el 2026-11-30. **Prototipo interactivo** (Artifact privado): https://claude.ai/artifact/1VyRqd5cWqScv81ud7jA4k · copia de referencia: `prototipo-que-comi.html` (misma carpeta). Usa el catálogo real de Hungry (303 alimentos) y datos de ejemplo; **nada se guarda de verdad**.

## Pantalla "Qué comí" (se abre desde Hungry; un solo flujo, de arriba abajo)
1. **Momento.** Fichas: tus 3 comidas del plan (con su hora) y **Otra**. **Ya viene puesta la que toca por la hora**, así no cuesta un toque. Sin plan (aún no haces el cuestionario) solo aparece "Otra".
2. **Tu comida (bandeja).** Cada alimento elegido con: cantidad en su unidad natural ("4 huevos", "3 rebanadas"), kcal y proteína, un **− / +**, **fichas de cantidad rápida (1 · 2 · 3 · 4 · 6)** y **"↻ cambiar tipo"** cuando hay variantes (jamón de pavo o de cerdo, tortilla de maíz, de harina o integral, huevo revuelto, frito o cocido, pan, leche).
3. **Elige lo que comiste.** Buscador y pestañas: **Lo de siempre** (los más usados en esa comida; la lista cambia con el momento), **Míos** (alimentos propios, aparece cuando hay) y los grupos. Un toque agrega con **la última cantidad que usaste**; otro toque suma uno.
4. **+ Agregar un alimento propio.** Nombre, porción, calorías y proteína; queda en "Míos". Dice "Solo queda en tu cuenta".
5. **Lo que llevas hoy.** Lo ya registrado con **Deshacer** y el total del día contra tus metas.
6. **Barra fija abajo.** "≈ 623 kcal · 36 g de proteína · 3 alimentos" y **Guardar**. Tras guardar sale un aviso con **Deshacer** (6 segundos) y, además, Deshacer queda en "Lo que llevas hoy".

## Qué hace la memoria (todo en la cuenta de Luis)
- **Variante:** si cambias "jamón de pavo" por "de cerdo", la próxima vez sale de cerdo y el aviso lo dice.
- **Cantidad:** la última que usaste para ese alimento (4 huevos hoy, 4 mañana con un toque).
- **Lo de siempre por comida:** se arma con lo que registras.

## Verificado en el prototipo (con tu ejemplo)
- **4 huevos (revueltos) + 3 rebanadas de jamón de pavo + 4 tortillas de maíz = ≈ 623 kcal y 36 g de proteína** (298 + 64 + 262). En la Fase 2 escribí 611: la diferencia es que el huevo revuelto aporta más kcal que el crudo (149 contra 143 por 100 g). **Con huevo crudo sería ≈ 611.**
- **Primera vez: 7 toques** con el momento ya puesto por la hora (3 alimentos × [elegir + cantidad] + Guardar). **Segunda vez: 4 toques** (3 alimentos con la cantidad que recuerda + Guardar).
- Probado en escritorio y con 375 px de ancho (sin desbordes). Revisé el código y las cuentas; **no lo probé en tu iPhone.**

## Estados
| Estado | Qué se ve |
|---|---|
| Sin plan | Solo "Otra" y un aviso suave para hacer el cuestionario |
| Bandeja vacía | "Toca lo que comiste en la lista de abajo"; Guardar apagado |
| Alimento no encontrado | "No encontré '…'. Puedes agregarlo como alimento propio." |
| Sin internet | Se guarda en el aparato y sale al volver (como hoy en Hungry) |
| Guardado | Aviso con Deshacer; la comida aparece en "Lo que llevas hoy" |

## Reglas de este diseño
- Valores **aproximados y dichos como tal** ("≈"). Sin culpa: sin colores de alarma ni "te pasaste".
- Letra mínima 12 px, toques de 44 px, botones con nombre; usa los colores de Hungry (papel cálido y verde bosque, y oscuro de noche); respeta "reducir movimiento".
- Lo que no está en el catálogo ni en tus alimentos **no suma calorías**.

## Cambio propuesto a los planos (Fase 2) por lo que mostró el prototipo
Prueba de éxito 1: **"7 toques o menos la primera vez y 4 la segunda"** (antes "6 toques"), porque pedir la cantidad también es un toque. Con un atajo de teclado numérico se podría bajar, pero no vale la pena.

## Decisiones pendientes
1. ¿Te sirve que el momento venga **puesto por la hora** (y cambiarlo con un toque)?
2. ¿Dejamos las fichas de cantidad **1·2·3·4·6** o prefieres otra serie?
3. El huevo: ¿qué preparación sale primero, **revuelto** (como el prototipo), frito o cocido?

## Siguiente
Escribir **"APRUEBO fase 3"**; después la Fase 4 (cimientos y autorizaciones: campos nuevos del catálogo, documentos nuevos, publicar solo con "Publica").

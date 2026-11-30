# Estado de salud con avatar · Fase 1 · Investigación en 4 cajas (2026-11-30)

**FASE 1 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 1").** Fase 0 aprobada con la pestaña nueva "Salud" en Mi día.

Etiquetas: **verificado** (visto en el código o en tus datos), **por confirmar** (fuente de terceros o sin probar).

## Caja 1 · Competencia
- **Habitica** (personaje de RPG): la "vida" del avatar baja con hábitos malos y sube al subir de nivel; no lee sensores, todo es manual. Una reseña dice que perder vida se siente demasiado (por confirmar: reseñas y ficha de la tienda).
- **Finch** (una mascota que representa tu autocuidado): crece y se alegra al cumplir metas como beber agua o hacer ejercicio; es por metas, no por sensores, y se le reconoce que nunca avergüenza (por confirmar: reseñas).
- **Pokémon Sleep**: gamifica el sueño; una reseña duda de que no añada presión (por confirmar).
- Fitbit y Apple Health: no encontré un avatar de personaje que refleje sus datos (la búsqueda no fue concluyente; por confirmar con su documentación).
- **Conclusión:** lo común es premiar o castigar hábitos con puntos; ninguna reúne tus datos reales de comida, agua, entrenamiento y perfil en un personaje, de forma privada y sin juicio. Lo que sí vale copiar: la figura como idea central (Finch) y **no castigar** (Habitica es la contraria).

## Caja 2 · Dolor y datos de hoy (verificado)
- Hoy tu salud está repartida: comida y agua en Hungry, entrenamiento y peso en Temple, y el perfil (edad, estatura, peso) en Hungry. En Mi día solo ves una línea de comida.
- **Temple ya tiene una figura humana** (anatomía de frente y espalda) en su propio archivo; Mi día no puede reutilizarla directamente, así que su figura se dibuja nueva en Mi día, con otro propósito.
- **Datos que ya existen:** `resumen/hungry` (kcal, proteína, agua, metas) y `resumen/temple` (sesiones de la semana, rutina, peso y tendencia). Perfil de Hungry: edad, estatura, peso, sexo, actividad, objetivo, metas.
- **Datos que aún no existen:** sueño y reloj inteligente. Quedan como "por conectar", sin inventar valores.

## Caja 3 · Viabilidad
- No hace falta tabla ni migración: todo se lee de documentos que ya existen en la misma bodega con tu login.
- Mi día ya lee `resumen/temple` y `resumen/hungry`; solo falta leer el perfil (`comida/perfil/datos`), un documento más, en solo lectura.
- El avatar es un dibujo vectorial dentro de la página, sin imágenes pesadas ni librerías; funciona sin internet con el último dato guardado.
- La figura cambia con reglas simples (sin IA): por ejemplo, el agua llena una franja, el entrenamiento ilumina zonas, la comida enciende el centro. Se definen en la Fase 3.
- El reloj inteligente y el sueño entrarán después como nuevos resúmenes (`resumen/sueno`, `resumen/reloj`), sin cambiar el avatar: solo se "encienden" sus espacios.

## Caja 4 · Reglas, privacidad, costos
- Costo adicional: 0. Sin servidor, sin llaves, sin IA.
- Privacidad: son datos sensibles. Viven solo en tus filas con tu login. El repositorio es público: **ningún valor tuyo** (peso, edad, medidas) en documentos del repo, solo estructura.
- **No es un médico:** sin diagnósticos, sin consejos clínicos, sin "índices" con juicio (por ejemplo, no se muestra un IMC con etiquetas).
- **Sin culpa:** sin rojo, sin rachas, sin puntos que bajen. El avatar nunca se "debilita": a lo sumo se ve en calma. Un dato de más de un día se muestra "de ayer" y no cambia el avatar.
- Lo que Mi día escribe: nada. Solo lee.
- Falta probar todo en iPhone real.

## 3 funciones ganadoras (propuesta)
1. **Avatar de forma humana, estilo RPG**, que refleja agua, comida y entrenamiento de hoy y de la semana, con espacios apagados para sueño y reloj.
2. **Ficha de perfil físico:** peso con su tendencia, edad, estatura y medidas, tomadas de tus datos.
3. **Lectura corta del día** en lenguaje amable, sin juicio ("Llevas la mitad de tu comida y 1.5 L de agua").

Después: sueño y reloj inteligente, historial semanal y comparación sin presión.

## Decisión que necesita Luis
Aprobar las 3 funciones y que el apartado no dé consejos médicos ni castigue ("sin culpa"), escribiendo **"APRUEBO fase 1"**.

Fuentes de la competencia (por confirmar): [Habitica en la App Store](https://apps.apple.com/app/id994882113), [Habitica en Wikipedia](https://www.wikipedia.org/wiki/Habitica), [comparativa de apps de autoayuda con juego](https://www.yahoo.com/tech/want-to-build-a-better-1351798905954358.html).

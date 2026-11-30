# Estado de salud con avatar · Fase 3 · Diseño pantalla por pantalla (borrador del 2026-11-30)

Estado: FASE 2 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 2"). Este diseño espera "APRUEBO fase 3". La maqueta está en `maqueta-avatar.svg` (misma carpeta); los números de la maqueta son **datos de ejemplo**, no tuyos.

## Principio
La figura cuenta cómo vas sin necesidad de leer números. Todo es calma: nada baja, nada se pone en rojo, lo que falta se ve como espacio libre. Los colores son los de Mi día (agua azul, comida menta, entreno violeta).

## Pantalla única · Salud (pestaña nueva junto a Proyectos)
1. **Encabezado:** "Salud" y la fecha. Si el dato es de ayer, una ficha apagada "Datos de ayer".
2. **La figura** (centro, lo más grande), de forma humana y estilo RPG:
   - **Agua:** un líquido azul que sube dentro de la figura según la meta del día.
   - **Comida:** una esfera menta en el pecho que crece con tus kcal del día (y su anillo marca la meta).
   - **Entreno:** brazos y pecho se iluminan en violeta; la intensidad es el avance de la semana (por ejemplo 1 de 3). Si hoy ya entrenaste, brilla completo.
   - **Sueño:** un halo punteado gris alrededor de la cabeza, rotulado "Sueño · por conectar".
   - **Reloj:** un círculo punteado gris en la muñeca, rotulado "Reloj · por conectar".
3. **Lectura corta** debajo de la figura, con frases fijas y tus números: "Llevas 500 de 2,400 kcal y 0.6 L de agua." y, en la segunda línea, el entreno: "Hoy toca gym · ventana 18:00 a 21:00" o "Hoy ya entrenaste · 3 de 3 esta semana".
4. **Perfil físico** (tarjeta debajo): peso más reciente con su tendencia ("sube", "baja", "estable") y su origen y fecha; edad; estatura. Sin índices ni etiquetas médicas.
5. **Ver detalle** (plegado por defecto): una lista con los números de cada zona (agua, comida, proteína, entreno), para quien quiera el dato exacto. Así la figura no depende de leer números, y los lectores de pantalla tienen texto para cada zona.

## Estados
| Estado | Qué se ve |
|---|---|
| Datos de hoy | La figura con sus zonas llenas según el avance |
| Sin internet | El último dato con su fecha ("sin conexión · dato de las 10:30") |
| Dato de ayer o más viejo | La zona queda en calma (sin relleno) y dice "de ayer"; no cambia la figura |
| Sin datos de ninguna app | La figura en calma con un mensaje: "Abre Hungry o Temple para ver tu estado" |
| Sueño y reloj | Zonas apagadas con "Por conectar"; sin números |

## Escritorio y celular
Corte en 900 px. **Escritorio:** la figura a la izquierda y, a la derecha, lectura, perfil físico y detalle. **Celular:** una columna: figura, lectura, perfil físico, "Ver detalle". La figura mide hasta 280 px de alto en celular y 340 en escritorio.

## Accesibilidad
- Cada zona tiene nombre y texto: la figura lleva una descripción para lectores de pantalla ("Agua 25 %, comida 20 %, entreno 1 de 3") y el detalle lo repite en lista.
- Ningún significado depende solo del color (cada zona tiene nombre en la leyenda).
- Letra mínima 12 px; botones de 44 px; respeta "reducir movimiento" (las transiciones de llenado se apagan).

## Datos de la pantalla
Solo los del plan (`resumen/hungry`, `resumen/temple`, perfil de Hungry). La pestaña no escribe nada.

## Lo que NO aparece
Rojo, puntos que bajan, rachas, IMC, consejos médicos, alertas.

## Pendiente de decidir con Luis
1. **La figura:** una sola, neutra y de forma humana (propuesta), o que siga el sexo de tu perfil.
2. **Dónde va el detalle:** plegado debajo (propuesta) o siempre visible.
3. **Nombre de la pestaña:** "Salud" (propuesta) u otro.

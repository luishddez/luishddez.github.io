# Ecosistema conectado · Fase 6 · Pruebas (2026-11-30)

Estado: FASE 6 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 6"). Fases 0 a 4 aprobadas el mismo día. Fase 5 (checkpoints 5.1, 5.2 y 5.3) publicada. En vivo: commit a26124f (punto `…-1407` de las tres apps). **Ninguna de las 5 pruebas de éxito se marca cumplida hasta que Luis las pruebe en su iPhone.**

## Verificado por Claude
- **53 pruebas en node con datos inventados, todas pasan:**
  - `pruebas-resumen-temple.js`: 12 (semana nueva, semana cumplida, sesión en curso, cambio de ciclo E a A, hora mediana, peso y tendencia).
  - `pruebas-resumen-mi-dia.js`: 7 (el resumen de hoy manda; el de ayer o de otra semana no; sin Temple vuelve al método de antes).
  - `pruebas-hungry-gym.js`: 9 (toca gym, ya entrenaste, descanso, dato viejo, manual manda).
  - `pruebas-hungry-publica.js`: 5 (tope de 10 minutos, sin sesión no publica).
  - `pruebas-temple-linea-hungry.js`: 4 (línea de hoy, dato de ayer, sin meta).
  - Más las 16 del analizador de notas.
- **Con tu sesión real, solo lectura:**
  - Mi día lee Temple (3 días por semana, 10 sesiones en 21 días) y muestra "Gym (Temple) · 0 de 3 esta semana".
  - **Hungry escribió `resumen/hungry`** con los campos correctos y Mi día lo muestra en Personal y rutina.
  - Hungry carga con tu sesión, régimen de 4 comidas y sin errores.
- **Regla de la bodega:** una sola regla de seguridad por usuario; no hubo migración ni tabla nueva.

## NO verificado todavía
- **`resumen/temple` no existe en Supabase.** Se crea al abrir Temple con tu cuenta. Por eso Hungry aún no muestra la ficha de gym ni el peso con Usar y Ahora no, y Mi día aún no muestra el nombre de la rutina.
- Nada probado en iPhone.

## Para probar tú (Luis)
1. **Abre Temple** con tu cuenta (iPhone o computadora) unos segundos. Después Claude verifica `resumen/temple`.
2. **Prueba 1:** entrena (o termina una sesión) en Temple; sin marcar nada, Hungry debe mostrar "Hoy toca gym" con su rutina en menos de 1 minuto.
3. **Prueba 2:** en un día sin gym o con la semana cumplida, Hungry no muestra la previa y dice "Día de descanso".
4. **Prueba 3 (modo avión):** abre Hungry y Mi día sin internet; deben usar el último resumen con su fecha.
5. **Prueba 4:** en Hungry, Dieta, Datos: "Tu último peso en Temple" con **Usar** y **Ahora no**; tu perfil no debe cambiar solo.
6. **Prueba 5:** Temple y Mi día muestran una línea con tus kcal y proteína de hoy; regístrate una comida en Hungry y comprueba que sube en 10 minutos o menos.
7. Cierra cada app del todo y ábrela de nuevo después de cada publicación (la caché de GitHub tarda hasta 10 minutos).

## Pendientes conocidos
- La ficha de gym depende de que Temple haya publicado hoy: si abres Hungry antes que Temple, no aparece hasta abrir Temple.
- Mi día solo calcula el gym de hoy; los demás días usan la regla fija.
- Un segundo usuario de Temple publica su propio resumen (sus filas); no se mezcla con el tuyo.
- Nada del ajuste automático de calorías (fuera de alcance).

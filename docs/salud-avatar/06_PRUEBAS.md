# Estado de salud con avatar · Fase 6 · Pruebas (2026-11-30)

Fase 5 aprobada por Luis el 2026-11-30. Las pruebas con datos reales necesitan **publicar** antes. Orden: **1) Hungry** (lleva `meta_agua_ml` y la ventana de entreno), **2) Mi día** (pestaña Salud). Solo con "Publica" de Luis. Punto de regreso en cada publicación (`scripts/regresar.sh`).

## Ya verificado por Claude (panel, datos inventados)
- 35 pruebas automáticas de datos (citas, peso, dato viejo, lectura, botón que guarda solo la fecha) y 16 de Notas.
- Pestaña en escritorio y celular 375 px; hombre y mujer; estados normal, sin internet (simulado), dato viejo, sin nada; botón de cita guarda y deshace. Sin errores de consola.

## Las 8 pruebas de éxito (las hace Luis en su iPhone y computadora)
| # | Prueba | Cómo | Pasó |
|---|---|---|---|
| 1 | En 5 segundos sé cómo voy hoy (comida, agua, entreno) | Abre Mi día > Salud y mira la figura | |
| 2 | Al registrar agua en Hungry, la figura cambia en 10 min o menos | Registra agua en Hungry; en Salud espera y recarga | |
| 3 | Sin internet veo el último dato con su fecha; un dato de ayer no cambia la figura | Modo avión y abre Salud | |
| 4 | El perfil muestra peso más reciente (origen y fecha), edad y estatura, sin etiquetas médicas | Mira la tarjeta Perfil físico | |
| 5 | Sueño, estrés y reloj dicen "Por conectar" sin números inventados | Mira fichas y panel Mente | |
| 6 | Veo cuántas citas llevo en 30 días y cuánto hace de la última, con el Calendar y mi botón | Mira "Antes de tu próxima cita" (necesita un evento con "psicóloga" en el Calendar) | |
| 7 | "Fui a mi cita" guarda solo la fecha y se puede deshacer | Tócalo, luego "Deshacer" | |
| 8 | Cuando exista el reloj veo el estrés de cada tramo | **Pendiente: depende del reloj** | no aplica aún |

## Preguntas que solo se contestan con datos reales
- ¿El Calendar trae eventos pasados con "psicóloga" y cuántos días hacia atrás llegan?
- ¿La figura se parece a ti con tu estatura y peso reales?
- ¿Mi día pinta la pestaña bien en tu iPhone (barra de abajo con 6 pestañas)?

## Regla
Las pruebas no se marcan cumplidas hasta que Luis las pruebe él mismo.

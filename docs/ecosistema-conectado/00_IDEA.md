# Ecosistema conectado (Temple, Hungry, Mi día) · Fase 0 · Chispa

Fecha: 2026-11-30 · Estado: FASE 0 APROBADA por Luis el 2026-11-30. Hecho antes: Mi día ya lee Temple (publicado ef680a2, solo lectura).

## Idea en una frase
Que cada app pueda saber lo que otra sabe, sin preguntarte a mano: Hungry sabe si hoy toca gym y qué entrenas; Temple y Mi día saben qué comiste; todo funciona sin internet y sin romperse entre apps.

## Decisiones de Luis (Fase 0)
1. **Cada app publica un resumen** que las otras leen (no leen los datos crudos de las otras).
2. **Hungry sabe de Temple:** si hoy toca gym y a qué hora, qué rutina toca (pierna, torso…), y tu peso y su tendencia.
3. Orden y alcance de lo demás (qué resumen publican Hungry y Mi día): se define en la Fase 1.

## Idea de arquitectura (a validar en Fases 1 y 2)
Rutas nuevas en la bodega, una por app, de solo escritura de su dueño y solo lectura para las demás: \`resumen/temple\`, \`resumen/hungry\`, \`resumen/mi-dia\`. Cada una con campos simples y una fecha de actualización.

## Fuera de alcance (por ahora)
- Que una app escriba datos dentro de otra.
- IA dentro de las apps.
- Cambiar la estética (módulo aparte: \`docs/estetica-unificada\`).

## Pendientes y riesgos conocidos
- Escribir rutas nuevas en Supabase necesita autorización expresa de Luis (Fase 4).
- Peso: hay que confirmar de dónde se toma y qué app manda si difieren (Temple, Hungry, hojas).

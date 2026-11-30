# Módulo Notas inteligentes (Mi día) · Fase 0 · Chispa

Fecha: 2026-11-30 · Estado: FASE 0 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 0")

## Idea en una frase
Que escribir o dictar una nota en Mi día la convierta sola, en la app y sin esperar a Claude, en lo correcto (tarea, proyecto, idea o trabajo) con fecha, hora, duración y prioridad, aunque no haya internet; y que Claude lea una bitácora de lo que la app decidió para estar al tanto.

## Por qué
Hoy (publicado 2026-11-30, commit 8334051) la nota ya entra al día al instante y se sincroniza, pero queda con valores por defecto hasta que Claude la complete en una sesión: Claude es el cuello de botella y hay tres entradas parecidas (nota, ＋ Nuevo, ＋ Agregar).

## Decisiones de Luis (Fase 0)
1. Si la app no entiende una nota: **pregunta en pantalla** (1 pregunta corta con botones), sin esperar a Claude.
2. Visibilidad de Claude: **bitácora en Supabase que Claude lee al empezar sesión** y resume en una línea. (Resumen diario por tarea programada: no por ahora.)
3. Alcance sin confirmar: **todo menos Calendar** (tareas, proyectos, ideas y trabajo). Eventos de Calendar siguen con texto final y reconfirmación.

## Fuera de alcance (por ahora)
- Crear o mover eventos de Calendar solos.
- Usar IA dentro de la app: el entendimiento es con reglas fijas (fecha, hora, duración, prioridad, palabras clave), sin servidor y sin llaves.
- Unificar visualmente las tres entradas (se decide en Fase 3).

## Siguiente
Fase 1 (Investigación en 4 cajas) en 9:00-12:00, tras "APRUEBO fase 0".

# Estado de salud con avatar · Fase 2 · Planos (borrador del 2026-11-30)

Estado: FASE 2 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 2"). Fase 1 aprobada el mismo día (3 funciones: avatar de forma humana estilo RPG, ficha de perfil físico y lectura corta del día; sin juicio y sin consejos médicos). Nada de esto está construido.

## 1. Qué quiere lograr
Abrir la pestaña **Salud** de Mi día y ver, de un vistazo y sin números pesados, cómo vas hoy y esta semana, en la forma de un personaje; con tu peso, edad y estatura a la mano, y con espacios listos para sueño y reloj inteligente.

## 2. Quién lo usa
Solo Luis, con su login, en iPhone y computadora.

## 3. Qué datos maneja (Mi día solo LEE; no escribe nada)
**Se leen documentos que ya existen:**
- `resumen/hungry`: `kcal_hoy`, `meta_kcal`, `prot_hoy`, `meta_prot`, `agua_ml`, `fecha`, `actualizado`.
- `resumen/temple`: `sesiones_semana`, `dias_semana`, `hoy_entrenaste`, `rutina_hoy`, `peso { kg, fecha }`, `tendencia_peso`, `actualizado`.
- Perfil de Hungry (`comida/perfil/datos`): `edad`, `estatura`, `peso`, `sexo`, `objetivo`, `actividad`, `ts`.

**Cambio aditivo en Hungry (necesita tu autorización en la Fase 4):** agregar `meta_agua_ml` a `resumen/hungry`, con la misma meta de agua que Hungry ya calcula, para que Mi día no copie esa regla.

**Se calcula en pantalla (no se guarda):**
- Comida: `kcal_hoy / meta_kcal`; proteína: `prot_hoy / meta_prot`; agua: `agua_ml / meta_agua_ml`.
- Entrenamiento: `sesiones_semana / dias_semana` y `hoy_entrenaste`.
- Peso mostrado: el más reciente por fecha entre el de Temple y el del perfil, con su origen.

**Espacios futuros (no existen, no se inventan):** `resumen/sueno` y `resumen/reloj`, se definen cuando existan.
**Medidas corporales** (hombro, cintura…): fuera de la v1; entrarían después si Temple las publica en su resumen.

## 4. Qué documentos produce
Ninguno.

## 5. Reglas
- **Solo lectura.** Mi día nunca escribe estos datos.
- **La figura:** un dibujo vectorial de forma humana. Cada zona tiene tres estados suaves: en calma, activa y llena. Agua llena una franja; comida enciende el centro; entrenamiento ilumina brazos y pecho según las sesiones de la semana. Sueño y reloj son zonas apagadas con la etiqueta "Por conectar".
- **Sin juicio:** nada baja, nada se pone en rojo, no hay rachas ni puntos que se pierdan. Lo que falta se ve como "espacio libre", no como falta.
- **Dato viejo:** si un dato es de ayer o más, se muestra "de ayer" con la zona en calma; no cambia la figura.
- **Offline:** se usa el último dato guardado con su fecha visible.
- **Lectura corta del día:** frases fijas con tus números (plantillas), sin IA y sin consejos médicos. Ejemplo: "Llevas 1,200 de 2,400 kcal y 1.5 L de agua."
- **Sin índices con etiquetas** (nada de IMC con "bajo" o "alto"). El peso se muestra con su tendencia ("sube", "baja", "estable"), sin valorarla.
- **Privacidad:** son datos sensibles; viven solo en tus filas. Ningún valor personal se escribe en documentos del repositorio público.
- **Accesibilidad:** toda zona tiene nombre y texto (no solo color); letra mínima 12 px; zonas de toque de 44 px; respeta "reducir movimiento".
- Escribir `meta_agua_ml` en el resumen de Hungry necesita tu autorización en la Fase 4.

## 6. Qué NO incluye
- Diagnósticos, consejos médicos o alertas de salud.
- IA en la app.
- Conectar el reloj inteligente o medir el sueño (módulos aparte).
- Historial de semanas y comparaciones (después).
- Medidas corporales (después).
- Compartir estos datos con otras personas.

## 7. Cómo sabrá que funciona (5 pruebas de éxito)
1. Abro Salud y en 5 segundos sé cómo voy hoy (comida, agua y entreno) mirando la figura.
2. Al registrar agua en Hungry, la figura cambia en 10 minutos o menos con internet.
3. Sin internet veo el último dato con su fecha; un dato de ayer no cambia la figura.
4. El perfil físico muestra mi peso más reciente (con su origen y fecha), mi edad y mi estatura, sin etiquetas médicas ni colores de alarma.
5. Sueño y reloj aparecen como "Por conectar", sin números inventados.

Criterios de aceptación (checkpoint 5.2): Mi día no escribe ningún dato de salud; ninguna zona usa rojo.

## Checkpoints propuestos (Fase 5)
- **5.1** Pestaña Salud con la figura y las zonas de agua, comida y entrenamiento (con la meta de agua publicada por Hungry).
- **5.2** Perfil físico y lectura corta del día.
- **5.3** Estados de dato viejo y sin internet, y zonas apagadas de sueño y reloj.

## ADENDA del 2026-11-30: Salud mental (pedida por Luis tras ver la v1 del diseño)
Luis pidió agregar un módulo de salud mental dentro de Salud, medido con **frecuencia de citas con la psicóloga**, **estrés del reloj** y **sueño**; en cada cita se ve cómo estuvo el estrés desde la anterior. Cambia estas partes de los planos (el resto queda igual):

- **Datos nuevos que se LEEN:** eventos del Calendar (`dia/calendario`, ya existe) cuyo título lleve la palabra clave (propuesta: "psicóloga"); y, cuando exista el reloj, `resumen/reloj` con el estrés por día y `resumen/sueno` con las horas de sueño. Hoy no existen: esas zonas dicen "Por conectar".
- **Un dato nuevo que Mi día ESCRIBE (rompe la regla de "solo lectura"; necesita tu autorización en la Fase 4):** al tocar **"Fui a mi cita"**, Mi día guarda `salud/citas/<fecha>` con **solo la fecha** (sin notas ni títulos). Sirve para corregir lo que no detecte el Calendar.
- **Se calcula en pantalla:** citas en 30 días, días desde la última, estrés promedio y días de estrés alto por tramo entre citas, y sueño promedio desde la última cita.
- **Reglas:** sin diagnósticos ni etiquetas clínicas; lo "alto" lo define la escala del propio reloj; nada baja ni se pone en rojo; solo tus filas; ningún valor tuyo en el repositorio público.
- **Qué NO incluye:** notas de las sesiones, contenido de lo que hablas con tu psicóloga, recordatorios o alertas, y cualquier consejo terapéutico.
- **Pruebas de éxito añadidas:** (6) Veo cuántas citas llevo en 30 días y cuánto hace de la última, solo con el Calendar y mi botón, sin reloj. (7) El botón "Fui a mi cita" guarda solo la fecha y se puede deshacer. (8) Cuando exista el reloj, veo el estrés de cada tramo entre citas sin rojo ni juicio.
- **Checkpoints:** 5.1 figura de energía con agua, comida y entreno; 5.2 panel Mente con citas (Calendar y botón) y perfil físico; 5.3 estados de dato viejo y sin internet, y zonas de sueño, estrés y reloj apagadas.

# Estado de salud con avatar · Fase 5 · Avance (2026-11-30)

Fase 4 aprobada por Luis el 2026-11-30 ("APRUEBO fase 4"). **Nada publicado.**

## 5.1 · Pestaña Salud con la figura (HECHO, sin publicar)
- Pestaña **Salud** junto a Proyectos (barra de arriba y barra de abajo del celular; las 6 caben a 375 px).
- La **figura de energía** viene del prototipo aprobado: agua (líquido, arena con sed, burbujas llena), comida (fuego interno), entreno (energía por brazos y pecho), colores bien / ámbar / coral, silueta hombre o mujer ajustada a estatura y peso del perfil.
- **Lectura corta** con frases fijas, **fichas con palabra y color** y **Ver detalle** plegado.
- **Reglas aplicadas:** dato de ayer o viejo no mueve la figura (la zona queda en calma, la ficha dice "de ayer"); sin dato de hoy dice "sin dato de hoy"; sin sexo, estatura o peso la figura es neutra y lo avisa; sin internet usa lo último guardado; Mente y Sueño salen **"por conectar"** (grises, punteadas) porque no existe el reloj; respeta "reducir movimiento".
- Archivos: `apps/mi-dia/salud-figura.js` (dibujo), `salud-vista.js` (pestaña), `salud-datos.js` (Fase 4), cambios mínimos en `app.js`, `index.html`, `sw.js`.

## Cómo se revisó
- Navegador del panel con datos INVENTADOS inyectados (no con tus datos reales): escritorio y celular 375 px; hombre y mujer; agua baja, comida bien, entreno en marcha; lleno y hoy entrenaste; dato de ayer; sin nada. Sin errores de código en consola.
- 33 pruebas de la capa de datos y 16 de Notas siguen pasando.
- **No verificado:** lectura contra tus datos reales de Supabase, ni en tu iPhone.

## 5.2 · Mente y perfil físico (HECHO, sin publicar)
- **Perfil físico:** peso más reciente con su origen y fecha (y tendencia si Temple la manda), edad y estatura. Sin IMC ni etiquetas.
- **Mente:** línea de tiempo con tus citas de los últimos 90 días (Calendar con "psicóloga" + botón). "Estrés entre citas" dice "por conectar".
- **Antes de tu próxima cita:** citas en 30 días, última cita, y sueño y estrés "por conectar".
- **"Fui a mi cita":** guarda solo `salud/citas/<fecha de hoy>` ({id, fecha}); "Deshacer" la borra. Sin internet avisa y no cambia nada. Si el Calendar ya detectó la cita de hoy, el botón se oculta.
- Revisado en el panel con datos y escritura simulados (no se tocó Supabase): el botón guardó solo la fecha y Deshacer borró ese documento; escritorio y celular 375 px; 35 pruebas de datos pasan.

## 5.3 · Estados pulidos (HECHO, sin publicar)
- **Dato de ayer o viejo:** la zona queda en calma y la ficha dice "de ayer" o "dato viejo"; una nota aclara que no mueve la figura.
- **Sin internet:** muestra lo último guardado con su día y hora.
- **Sin dato de hoy:** "sin dato de hoy"; sin meta de agua: "sin meta".
- **Zonas apagadas:** Mente y Sueño "por conectar" (grises, punteadas) hasta que exista el reloj.
- **Accesibilidad:** la etiqueta del dibujo se actualiza con la lectura y el estado de cada zona.
- **Refresco:** la pestaña se actualiza sola cada 2 minutos mientras está visible, y "Ver detalle" no se cierra al refrescar.
- Revisado en el panel con datos inventados: normal, sin internet (fallo simulado), datos de hace 4 días y sin nada; sin errores en consola.

## Falta
- **Fase 6** (pruebas con tus datos reales y tu iPhone: las pruebas de éxito de 01_ONE_PAGER / 02_PLANOS) y **Fase 7**.
- Publicar: **Hungry primero** (meta_agua_ml + ventana de entreno), luego Mi día. Nada publicado todavía.

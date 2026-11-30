# Estética unificada · Fase 6 · Pruebas (2026-11-30)

Estado: FASE 6 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 6"). Fases 0 a 4 aprobadas el mismo día. Fase 5 (checkpoints 5.1, 5.2 y 5.3 parciales) publicada, commit a26124f. **Ninguna de las 5 pruebas de éxito se marca cumplida sin la revisión visual de Luis en su iPhone.**

## Verificado por Claude
- **Criterio de aceptación (ninguna variable existente renombrada o eliminada):** comparé las variables de cada app contra el punto anterior al módulo (`…-1308`): Mi día 57 a 65, Hungry 14 a 22, Temple 57 a 67. **Variables quitadas: 0.** Las nuevas son solo las `--e-*`. Cambios en líneas de colores de Hungry y Temple: 0.
- **Temple conserva** sus variables (`--bg`, `--surface`, `--ink`, `--accent`, `--gain`, `--font-display`), su fuente Barlow y su negro (verificado en el código).
- **Medición en vivo de Mi día** (tu sesión, navegador del panel):
  - Texto menor a 12 px: **0 en todas las pantallas** (antes 5 a 14 por pantalla).
  - Celular: **0 botones menores a 44 px** en las 5 pantallas.
  - Escritorio: Inicio pasó de 9 a 1 (el aviso de comida, ya arreglado en un commit sin publicar); Proyectos de 28 a 23 (las pastillas del mapa de 27 px, a propósito).
  - Sin desbordes horizontales y sin botones sin nombre.
- **Medición estática:** Hungry 14 nombres accesibles (antes 1) y 0 imágenes sin descripción; los tres con `lang="es"`; Mi día 9 reglas de enfoque (antes 3).
- **Archivos comunes:** `shared/tokens.css` y `shared/componentes.css` responden 200 y los usan Mi día, Hungry y Temple (diálogos).

## NO verificado todavía
- Temple: texto menor a 12 px sigue en 15 reglas; botones, campos y avisos no adoptan aún los componentes comunes. Solo sus diálogos usan los tokens.
- Hungry: 4 reglas bajo 12 px.
- Capturas antes y después comparadas con tus ojos, y todo en iPhone real.
- Prueba 2 (mismas medidas de botón, diálogo y aviso en las tres) se cumple solo para los diálogos.

## Para probar tú (Luis)
1. **Prueba 1:** abre las tres apps y comprueba que sus colores son los de siempre (Mi día menta sobre negro, Hungry crema y verde, Temple negro con lima).
2. **Prueba 2:** abre un diálogo en Hungry ("Regresar al plan anterior") y en Temple ("Cerrar sesión"): deben verse hermanos (mismo tamaño de botones, esquinas y espacios) con los colores de cada una.
3. **Prueba 3:** en el iPhone, ningún botón difícil de tocar en Mi día.
4. **Prueba 4:** ningún texto diminuto en Mi día.
5. **Prueba 5:** Temple se ve igual de "Temple": Barlow en los títulos, negro, lima.

## Pendientes conocidos
- Temple por partes: botones, campos, avisos y piso de 12 px (sin tocar fuente ni colores).
- Pastillas del mapa de Proyectos (27 px).
- Hungry: 4 reglas bajo 12 px.

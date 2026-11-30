# Estética unificada · Fase 2 · Planos (borrador del 2026-11-30)

Estado: FASE 2 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 2"). Fase 1 aprobada el mismo día (3 funciones y prefijo `--e-`). Nada de esto está construido.

## 1. Qué quiere lograr
Que las tres apps se sientan de la misma familia (mismos espacios, letra, botones, tarjetas, diálogos y avisos) sin que ninguna pierda sus colores ni su carácter. Temple conserva su esencia.

## 2. Quién lo usa
Solo Luis, en iPhone y computadora.

## 3. Qué "datos" maneja (archivos y variables, no base de datos)
**`shared/tokens.css`** (solo estructura, todo con prefijo `--e-`):
- Espacios: `--e-space-1` a `--e-space-6` = 4, 8, 12, 16, 24, 32 px.
- Esquinas: `--e-radius-s` 8, `--e-radius-m` 12, `--e-radius-l` 16, `--e-radius-pill` 999.
- Letra: `--e-text-xs` 12, `--e-text-s` 13, `--e-text-m` 15, `--e-text-l` 17, `--e-text-xl` 22 (piso de 12 px).
- Toque: `--e-touch` 44 px. Enfoque: `--e-focus-w` 2 px y `--e-focus-offset` 2 px.
- Movimiento: `--e-dur` corto y `--e-dur-reducido` 0 (respeta "reducir movimiento").

**Mapa de color por app** (cada app lo define en su propio archivo, apuntando a sus variables actuales; no cambia ningún valor):
`--e-bg`, `--e-surface`, `--e-ink`, `--e-muted`, `--e-line`, `--e-accent`, `--e-on-accent`, `--e-danger`, y `--e-font-display` / `--e-font-text`.
- Mi día: `--e-bg: var(--bg)`, `--e-surface: var(--card)`, `--e-ink: var(--ink)`, `--e-accent: var(--now)`…
- Hungry: `--e-bg: var(--bg)`, `--e-surface: var(--card)`, `--e-ink: var(--tx)`, `--e-accent: var(--ac)`…
- Temple: `--e-bg: var(--bg)`, `--e-surface: var(--surface)`, `--e-ink: var(--ink)`, `--e-accent: var(--accent)` y `--e-font-display: var(--font-display)` (Barlow Condensed).

**`shared/componentes.css`**: botón, tarjeta, diálogo, aviso y campo (`.e-btn`, `.e-card`, `.e-dialog`, `.e-toast`, `.e-field`), escritos solo con variables `--e-*`.

## 4. Qué documentos produce
Ninguno para ti. Sí una hoja de comparación antes y después (capturas) para cada app.

## 5. Reglas
- **No cambia ningún color, fuente, logo ni acento de ninguna app.** El mapa de color solo apunta a lo que ya existe.
- **No pisa nada:** todo lleva prefijo `--e-` y clases `.e-`. No se borra ni renombra ninguna variable de una app.
- **Se adopta por componente y por app**, con punto de regreso en cada publicación y captura antes y después.
- **Orden por riesgo:** Hungry, Mi día, Temple (un solo archivo grande; por partes).
- **`shared/` llega a las tres apps:** un archivo nuevo ahí no cambia nada hasta que una app lo use.
- **Piso común:** letra mínima 12 px, zona de toque de 44 px, anillo de enfoque uniforme, diálogos con foco y Esc.
- **Temple:** su fuente (Barlow), su negro y su acento lima no se tocan; solo se alinean medidas y componentes.
- Las decisiones de forma de componentes se afinan en la Fase 3 (con o sin el Diseñador de estética, a decidir ahí).

## 6. Qué NO incluye
- Una paleta única, nuevos colores, nuevos logos o fotos.
- Rediseñar pantallas completas ni cambiar la distribución propia de cada app.
- Tema claro y oscuro nuevo en Temple (conserva el que tiene).

## 7. Cómo sabrá que funciona (5 pruebas de éxito)
1. Cada app conserva sus colores: en las capturas antes y después, el fondo y el acento de cada una son idénticos.
2. El mismo botón, diálogo y aviso tienen las mismas medidas en las tres (se comprueba con una medición automática).
3. En celular, 0 elementos tocables menores de 44 px en las tres apps.
4. 0 textos menores de 12 px en las tres apps.
5. Temple conserva Barlow, su negro y su acento lima (revisión visual con Luis).

Criterio de aceptación (checkpoint 5.2): ninguna variable existente fue renombrada o eliminada.

## Checkpoints propuestos (Fase 5)
- **5.1** `shared/tokens.css` y `shared/componentes.css`; Hungry los adopta (diálogos, botones, campos).
- **5.2** Mi día los adopta, empezando por avisos, tarjetas y botones.
- **5.3** Temple los adopta por partes, sin tocar fuente ni colores.

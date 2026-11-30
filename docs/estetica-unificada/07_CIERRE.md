# Estética unificada · Fase 7 · Cierre y entrega (borrador del 2026-11-30)

Estado: **MÓDULO CERRADO. FASE 7 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 7").** Fase 6 aprobada el mismo día. En vivo: commit a26124f (punto `…-1407`). **Las 5 pruebas de éxito no se marcan cumplidas sin la revisión visual de Luis en su iPhone.** El módulo cierra su primera entrega; Temple queda por partes.

## Qué quedó construido
- **`shared/tokens.css`** (espacios, esquinas, letra con piso de 12 px, 44 px de toque, enfoque, movimiento) y **`shared/componentes.css`** (botón, tarjeta, campo, ficha, aviso, diálogo). Solo estructura, prefijo `--e-`, sin colores.
- **Mapa de color por app** que apunta a sus variables de hoy sin cambiar ningún valor: Mi día, Hungry y Temple.
- **Mi día:** avisos y botones nuevos con los tokens; letra mínima 12 px en toda la app; 44 px de toque en celular.
- **Hungry:** diálogos propios con los tokens; 14 nombres accesibles en botones e imágenes.
- **Temple:** diálogos propios con los tokens; `lang="es"`. Conserva Barlow, su negro y su lima.
- **Caché:** las tres apps guardan los archivos comunes sin que la instalación falle si faltaran.
- **Maqueta:** `maqueta-componentes.html` (los mismos componentes con los colores de cada app).

## Cómo se usa
Cualquier pantalla nueva usa las clases `.e-btn`, `.e-card`, `.e-field`, `.e-chip`, `.e-toast`, `.e-dialog` y las variables `--e-*`; cada app pone sus colores en su mapa. No hace falta tocar `shared/` para cambiar un color.

## Cómo volver atrás
`bash scripts/regresar.sh <app> <punto>` por app. Puntos: antes del módulo `…-1308`; 5.1 `…-1354`; 5.2 `…-1400`; 5.3 `…-1407`. Los archivos de `shared/` pueden quedarse: no hacen nada sin el `<link>`.

## Pruebas de éxito (de `02_PLANOS.md`): estado
1. Cada app conserva sus colores: **verificado en el código** (0 variables quitadas, 0 líneas de color cambiadas en Hungry y Temple); **falta tu ojo** con capturas en iPhone.
2. Mismas medidas de botón, diálogo y aviso en las tres: **parcial** (solo diálogos).
3. 0 elementos tocables menores de 44 px en celular: **cumplido en Mi día** (medido); Hungry y Temple faltan por medir.
4. 0 textos menores de 12 px: **cumplido en Mi día** (medido); Hungry tiene 4 reglas y Temple 15 pendientes.
5. Temple conserva Barlow, negro y lima: **verificado en el código**; falta tu ojo.

## Pendientes conocidos
- Temple por partes: botones, campos, avisos y el piso de 12 px, sin tocar fuente ni colores.
- Hungry: 4 reglas de letra bajo 12 px.
- Pastillas del mapa de Proyectos de Mi día (27 px de alto).
- El aviso de comida de Mi día a 44 px está construido y **sin publicar** (commit aef2778 en `dev/mi-dia`).
- Medir Hungry y Temple en vivo con la misma medición.

## Lecciones
- Medir antes y después con el mismo método dio números comparables (texto bajo 12 px de 5 a 14 por pantalla a 0).
- Prefijo propio (`--e-`) permitió adoptar sin pisar ninguna variable.
- Valores de respaldo en cada `var()` evitan que una app se rompa si el archivo común no carga.
- Nada se probó en iPhone dentro de la sesión; la verificación visual real es tuya.

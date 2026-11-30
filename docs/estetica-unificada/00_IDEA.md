# Estética unificada (Temple, Hungry, Mi día) · Fase 0 · Chispa

Fecha: 2026-11-30 · Estado: FASE 0 APROBADA por Luis el 2026-11-30. Antecedente: auditoría UX/UI (apps/mi-dia/auditorias/2026-11-30_ux-ui.md); diálogos propios ya en Hungry y Temple.

## Idea en una frase
Una sola estructura visual para las tres apps (espacios, tamaños de letra, botones, tarjetas, diálogos, avisos, enfoque de teclado, zonas de toque) donde cada app conserva sus colores y su carácter; Temple mantiene su esencia.

## Decisión de Luis (Fase 0)
**Estructura común, colores de cada app.** No hay paleta única.

## Cómo se haría (a validar)
- Un archivo común de "tokens" en \`shared/\` con lo estructural: escala de espacios, radios, tipografía, alturas mínimas de 44 px, anillo de enfoque, estilo de diálogos y avisos.
- Cada app define solo sus colores y mapea sus variables actuales a los tokens, sin renombrar nada de su identidad. Temple conserva sus variables (por ejemplo \`--bg\`, \`--surface\`, \`--accent\`) y su acento.
- Cambios por app, de menor a mayor riesgo: Hungry, Mi día, Temple (un solo archivo de unos 650 KB: se cambia con cuidado y por partes).

## Fuera de alcance (por ahora)
- Cambiar los colores, logos o la distribución propia de cada app.
- Rediseñar pantallas completas; se hace por componentes.
- Usar el Diseñador de estética: se decide en la Fase 3 si Luis lo quiere.

## Riesgos
- Temple es un solo HTML grande; un cambio mal hecho afecta todo. Se publica con punto de regreso y se prueba pantalla por pantalla.
- Nada se prueba aún en iPhone real.

# Estética unificada · Fase 3 · Diseño (borrador del 2026-11-30)

Estado: Fase 2 APROBADA por Luis el 2026-11-30. Este diseño espera "APRUEBO fase 3". La maqueta está en `maqueta-componentes.html` (misma carpeta): los mismos componentes pintados con los colores de cada app. Los colores de la maqueta son los reales de hoy; el acento de Temple en la maqueta es su lima (`--gain`).

## Principio
Misma forma, distinto color. Lo que se iguala es la estructura; lo que no se toca es el carácter de cada app.

## Componentes comunes (medidas iguales en las tres apps)
| Componente | Forma común | Lo que cambia por app |
|---|---|---|
| Botón | 44 px de alto, pastilla, 20 a 24 px de relleno lateral, letra 15 px en peso 600. Principal = relleno de acento; secundario = solo borde de acento | El color de acento y su texto |
| Tarjeta | Esquina 16 px, relleno 16 px, borde de 1 px | Color de superficie y de borde |
| Campo | 44 px de alto, esquina 12 px, etiqueta arriba o `aria-label` | Color de borde y de texto |
| Ficha (chip) | Pastilla, 4 px por 12 px, letra 13 px, peso 600 | Color de acento |
| Aviso (toast) | Pastilla abajo, 4 s (5.5 s los largos), `role="status"` | Fondo = tinta de la app |
| Diálogo | Esquina 16 px, hasta 420 px de ancho, botones de 44 px, foco automático y Esc | Colores de la app |
| Enfoque | Anillo de 2 px a 2 px de distancia, color de acento | Color de acento |

## Lo que cada app conserva (no se toca)
- **Mi día:** su verde menta sobre negro (y su tema claro), su tipografía del sistema.
- **Hungry:** su crema y verde bosque (y su tema oscuro).
- **Temple:** su negro, su acento lima, **Barlow Condensed en los títulos** (la maqueta usa una condensada de respaldo si no está instalada) y su estructura propia.

## Escala (de `shared/tokens.css`)
Espacios 4, 8, 12, 16, 24, 32. Esquinas 8, 12, 16 y pastilla. Letra 12, 13, 15, 17, 22 (mínimo 12). Toque 44. Enfoque 2.

## Pantallas que cambian primero (Fase 5)
- **5.1 Hungry:** diálogos (ya existen), botones, campos y avisos con la forma común.
- **5.2 Mi día:** avisos, tarjetas y botones (ya cumple 44 px y 12 px; se alinean esquinas y relleno).
- **5.3 Temple:** botones, campos y avisos, por partes; sin tocar fuente ni colores; sube el piso de letra de 10 a 12 px donde sea posible.

## Escritorio y celular
Corte en 900 px. Escritorio: tarjetas en columnas, mismos componentes. Celular: una columna, botones de ancho completo cuando haya un solo botón principal.

## Diseñador de estética
No hace falta para este módulo: los colores quedan como están y la estructura se define aquí. Si Luis quiere explorar otras direcciones visuales más adelante, sería un módulo aparte.

## Pendiente de decidir con Luis
1. Si la ficha de acento (chip) en Temple usa su lima (propuesta, como en la maqueta) o su blanco hueso.
2. Si los botones secundarios van con borde de acento (propuesta) o gris neutro.

# Estética unificada · Fase 1 · Investigación en 4 cajas (2026-11-30)
n**FASE 1 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 1").**

Etiquetas: **verificado** (visto en el código) o **por confirmar**.

## Caja 1 · Competencia / estándares
- El formato de tokens de diseño del grupo comunitario del W3C (versión 2025.10, 28 oct 2025) cubre justo este caso: capas con alias (paleta base, capa de marca, tokens semánticos que apuntan a la marca) y variantes por marca o modo sin duplicar archivos. **No es un estándar W3C**, es un informe de grupo comunitario (por confirmar el módulo "Resolver": su fuente trae versiones contradictorias).
- **Conclusión:** el patrón correcto es "estructura común + tokens de marca por app". No hace falta ninguna herramienta externa: bastan variables CSS en un archivo compartido.

## Caja 2 · Estado actual (verificado en el código)
| | Mi día | Hungry | Temple |
|---|---|---|---|
| Colores | Crema/verde (claro) y negro/verde (oscuro): `--bg`, `--card`, `--ink`, `--now` | Crema/verde (claro) y gris oscuro/verde suave: `--bg`, `--card`, `--tx`, `--ac` | Negro con acento lima: `--bg`, `--surface`, `--ink`, `--accent`, `--gain` |
| Tipografía | La del sistema | La del sistema | Barlow Condensed (títulos) y Barlow: parte de su identidad |
| Esquinas | Por variables (`--r-*`) | 14, 16, 20 px y pastilla | 12, 16 px y pastilla |
| Nombres de variables | Propios | Propios | Propios y más completos |
- Los nombres de variables de color **son distintos en cada app**: se puede mapear sin renombrar, pero hoy no hay un nombre común.
- Ya compartido: botón 💬 y diálogos propios (Hungry y Temple), anillo de enfoque (Mi día), zonas de toque de 44 px (solo Mi día).
- Diferencias que sí se sienten: tamaños de letra mínimos distintos (Temple tiene 15 reglas bajo 12 px), alturas de botones, forma de tarjetas y avisos.

## Caja 3 · Viabilidad
- Un archivo `shared/tokens.css` con **solo estructura**: escala de espacios, radios, escala de letra con piso de 12 px, alto mínimo de 44 px, anillo de enfoque, formato de diálogos y avisos.
- Cada app mantiene sus colores y sus variables actuales y las mapea a los nombres estructurales con `var()`; no se borra ni renombra nada de lo suyo. **Temple conserva su fuente, su negro y su acento lima.**
- `shared/` ya se publica con cada app (la regla de publicación lo permite); un cambio ahí llega a las tres, por eso se prueba antes.
- Orden por riesgo: Hungry, Mi día, Temple (un solo HTML grande: se cambia por partes, con punto de regreso).

## Caja 4 · Reglas, riesgos, costos
- Costo: 0. Sin dependencias nuevas.
- Riesgo principal: un cambio en `shared/` mueve las tres apps a la vez. Mitigación: tokens con nombre nuevo (prefijo `--e-`) que no pisan ninguna variable existente, y cada app los adopta cuando Luis lo apruebe.
- Principio de Luis: colores y carácter de cada app se respetan; **no hay paleta única**.
- Nada probado en iPhone real; la comparación visual antes y después se hace con capturas.

## 3 funciones ganadoras (propuesta)
1. **Tokens estructurales compartidos** (`shared/tokens.css`, prefijo `--e-`) sin tocar colores.
2. **Componentes comunes:** botón, tarjeta, diálogo, aviso y campo con la misma forma y el mismo tamaño en las tres apps, pintados con los colores de cada una.
3. **Piso de accesibilidad común:** letra mínima 12 px, 44 px de toque, anillo de enfoque uniforme.

## Decisión que necesita Luis
Aprobar las 3 funciones y el prefijo `--e-` para no pisar nada, escribiendo **"APRUEBO fase 1"**. Se decide en Fase 3 si se usa el Diseñador de estética.

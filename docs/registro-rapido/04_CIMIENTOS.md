# Registro rápido de comidas (Hungry) · Fase 4 · Cimientos (2026-11-30)

Estado: autorizada por Luis el 2026-11-30 ("Sí a las 6"). Construida y probada; **nada publicado** y **sin pantalla** (la pantalla es la Fase 5). Código en la rama `dev/hungry`, commit `e175cdc`.

## Las 6 autorizaciones y qué quedó hecho
| # | Autorización | Resultado |
|---|---|---|
| 1 | Campos `gu` y `un` en el catálogo | Los **303** alimentos ya traen gramos por unidad y nombre de la unidad, calculados de la porción ya escrita (jamón: 20 g por rebanada; tortilla de maíz: 30 g; huevo: 50 g). 35 quedan como "porción" porque no tienen unidad natural |
| 2 | Escribir `comida/registro/*` | `RapidoDatos.guardar` escribe el mismo formato de registro que ya usa Hungry, aproximado (`aprox: true`, `origen: 'rapido'`) y con sus `items` para deshacer completo |
| 3 | Documentos nuevos solo en tu cuenta | `comida/propios/*` (alimentos propios) y `comida/habitos/datos` (variante, última cantidad y uso por comida; solo ids y números) |
| 4 | Solo la rama de Hungry | Cambios únicamente en `apps/hungry`; Mi día y Temple intactos; `resumen/hungry` sin cambios |
| 5 | Pruebas automáticas | `apps/hungry/modulo-rapido/pruebas-rapido.js`: **48 pruebas con datos inventados, todas pasan** |
| 6 | Publicar solo con "Publica" | **No se ha publicado nada** |

## Reglas que quedaron en código
- **No inventar:** un alimento que no está en el catálogo ni en los propios, o con cantidad 0 o negativa, **no suma calorías**; si no hay nada reconocible, no se guarda nada.
- **Un registro por operación** con todos sus alimentos, para que Deshacer quite la comida completa.
- **Solo 3 rutas de escritura:** `comida/registro/*`, `comida/propios/*` y `comida/habitos/datos` (una prueba lo verifica).
- **Variantes:** jamón (pavo, cerdo), tortilla (maíz, harina, integral), huevo (revuelto, frito, cocido, crudo), pan y leche; el registro recuerda la última que elegiste.
- **Momento:** `momentoPorHora(plan, 'HH:MM')` toma la comida del plan de hora más cercana; sin plan, "extra".
- **Alimento propio:** nombre y calorías obligatorios; se cuenta por porción.

## Con tu ejemplo (verificado con el catálogo)
4 huevos revueltos + 3 rebanadas de jamón de pavo + 4 tortillas de maíz = **≈ 623 kcal y 36 g de proteína** (con huevo crudo ≈ 611; con jamón de cerdo ≈ 657).

## Archivos
- `apps/hungry/alimentos.js` (campos `gu` y `un`), `apps/hungry/rapido-datos.js` (nuevo), `apps/hungry/modulo-rapido/pruebas-rapido.js` (nuevo)
- `apps/hungry/index.html` y `sw.js` (cargan el módulo; caché `hungry-v8`)
- Revisión de las 3 apps (`scripts/revisar.sh`): sin errores

## Para publicar (cuando Luis diga "Publica")
Solo Hungry. Con punto de regreso (`scripts/regresar.sh hungry <punto>`). Como aún no hay pantalla, publicarlo ahora no cambia nada visible.

## Qué falta
- **Fase 5:** 5.1 (datos y pruebas) **ya está hecho aquí**; faltan **5.2** pantalla "Qué comí", **5.3** recientes y habituales conectados a la pantalla, **5.4** alimentos propios y los que Luis mande.
- Tu lista de **15 a 20 alimentos que comes seguido**, para 5.4.
- Rehacer el cuestionario de Hungry (tus 3 comidas salen de ahí).

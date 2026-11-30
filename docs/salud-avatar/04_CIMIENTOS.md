# Estado de salud con avatar · Fase 4 · Cimientos (2026-11-30)

Estado: autorizada por Luis el 2026-11-30 ("Sí a las 6"). Construida y probada; **nada publicado** y **sin pantalla** (la pestaña es Fase 5).

## Las 6 autorizaciones y qué quedó hecho
| # | Autorización | Resultado |
|---|---|---|
| 1 | Leer perfil de Hungry (sexo, estatura, peso, edad) | `salud-datos.js` lee `comida/perfil/datos`; si falta sexo, estatura o peso la figura es neutra y se invita a completarlos |
| 2 | Leer Calendar | Usa el `dia/calendario` ya cargado en Mi día; cita = título con "psicóloga" ya ocurrida (las de hoy cuentan al pasar su hora de fin) |
| 3 | Escribir `salud/citas/<fecha>` | `marcarCita` guarda solo `{id, fecha}`; `deshacerCita` la borra. Es la única escritura de Salud |
| 4 | `meta_agua_ml` en `resumen/hungry` | Hecho en dev/hungry (commit 905b0b7), misma meta que usa la app; **sin publicar** (espera "Publica") |
| 5 | Palabra clave "psicóloga" | Sin distinguir mayúsculas ni acentos |
| 6 | Pestaña "Salud" | Nombre decidido; la pestaña se construye en Fase 5 |

## Reglas que quedaron en código
- Dato que no es de hoy (ayer o más viejo) no decide la figura: `avance()` devuelve null y la lectura dice "de ayer".
- Sin `meta_agua_ml` (Hungry sin publicar) el agua queda en null: no se inventa una meta.
- Sin internet: se usa el último dato guardado (`miDia.salud.ultimo`) y se marca `sinInternet`.
- Peso mostrado: el más reciente por fecha entre Temple y Hungry, con su origen.
- Sueño, estrés y reloj: no existen; no hay lectura ni números inventados.
- Estrés alto = el nivel "alto" que marque el reloj cuando exista.

## Archivos
- `apps/mi-dia/salud-datos.js` (nuevo, cargado en index.html y sw.js)
- `apps/mi-dia/modulo-salud/pruebas-salud.js`: 33 pruebas con datos inventados, pasan
- `apps/hungry/app.js`: `meta_agua_ml` (rama dev/hungry)

## Para publicar (cuando Luis diga "Publica")
Orden: **Hungry primero** (para que exista `meta_agua_ml`), luego Mi día en Fase 5 con la pestaña. Publicar Hungry también lleva la ventana de entreno (cc0dd69).

## Pendiente
Fase 5: pestaña Salud con la figura (5.1 figura con agua, comida y entreno; 5.2 panel Mente y perfil físico; 5.3 dato viejo, sin internet y zonas apagadas).

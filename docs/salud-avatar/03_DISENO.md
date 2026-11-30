# Estado de salud con avatar · Fase 3 · Diseño pantalla por pantalla (v2, borrador del 2026-11-30)

Estado: **FASE 3 APROBADA por Luis el 2026-11-30 ("APRUEBO fase 3", sobre la v4 del prototipo con colores de estado y figura adaptada a sexo, estatura y peso).** La v1 de este diseño NO fue aprobada ("muy simple, la figura escueta"); esta versión usa **figura de energía** y el apartado de **Mente**. Maqueta: `maqueta-avatar-v2.svg` (misma carpeta); todos los números son **datos de ejemplo**.

## Decisiones de Luis (2026-11-30, sobre la v1)
1. Le gusta que sea dinámico (agua, comida…), pero la figura de la v1 era demasiado básica.
2. **Estilo elegido: figura de energía** (cuerpo luminoso hecho de líneas y partículas, con una constelación en la cabeza).
3. **Salud mental:** se mide con **qué tan seguido va con la psicóloga**, los **niveles de estrés del reloj** y el **sueño**. En cada cita se ve cómo estuvo el estrés desde la anterior. **Forma: un símbolo en la figura + una línea entre citas.**
4. **Cómo sabe de la cita:** las dos: desde el **Calendar** y con un botón **"Fui a mi cita"** para corregir.

## Pantalla Salud (pestaña nueva, junto a Proyectos)
### La figura de energía
- **Cuerpo:** contorno de líneas finas con un resplandor suave en capas; dentro, flujos de energía. Partículas pequeñas flotan alrededor.
- **Agua:** flujos azules que suben por piernas y torso; una línea ondulada marca el nivel del día. Más agua, más flujos y más arriba.
- **Comida:** un núcleo menta en el pecho con rayos y un anillo orbital; crece con tus kcal del día.
- **Entreno:** arcos violeta en brazos y hombros, chevrón en el pecho y chispas; brillan según las sesiones de la semana (y completos si hoy ya entrenaste).
- **Mente:** una **constelación** en la cabeza. En calma, todas las estrellas conectadas y estables; activa, las líneas se vuelven punteadas y las estrellas se separan un poco, con un halo cálido. Nunca rojo.
- **Sueño:** un arco (media luna) sobre la cabeza; apagado y punteado hasta que exista el dato.
- **Reloj:** un anillo en la muñeca; apagado y punteado hasta que exista el reloj.
- **Movimiento:** los flujos y partículas se animan suavemente; se apagan con "reducir movimiento".

### Debajo de la figura
- **Lectura corta** con frases fijas: "Llevas 2,150 de 2,400 kcal y 2.3 L de agua." y la línea de entrenamiento ("Hoy toca gym · ventana 18:00 a 21:00" o "Hoy ya entrenaste · 3 de 3 esta semana").
- **Perfil físico:** peso más reciente con su tendencia y su origen y fecha, edad, estatura.
- **Ver detalle** plegado: números exactos de cada zona (también para lectores de pantalla).

## Panel Mente (debajo de la figura en celular; a la derecha en escritorio)
- **Tres estados de la constelación** como guía: En calma, Activa y Por conectar.
- **Estrés entre tus citas:** una línea de tiempo con tus citas como puntos y, entre ellas, barras suaves con el estrés de cada día del tramo (todas del mismo color, sin rojo; barra más alta = más estrés). Debajo, una frase descriptiva sin juicio ("Tu estrés estuvo más tranquilo en este tramo.").
- **Antes de tu próxima cita:** una tarjeta con "Citas en 30 días", "Sueño promedio desde la última", "Días de estrés alto: N de M" y el botón **"Fui a mi cita"** (con "o desde tu Calendar").
- Sin reloj conectado: se ve la frecuencia de citas; estrés y sueño dicen "Por conectar".

## Estados
| Estado | Qué se ve |
|---|---|
| Datos de hoy | La figura con sus zonas llenas según el avance |
| Sin internet | El último dato con su fecha |
| Dato de ayer o más viejo | La zona queda en calma y dice "de ayer"; no cambia la figura |
| Sin datos | Figura en calma con "Abre Hungry o Temple para ver tu estado" |
| Sueño, reloj y estrés | Apagados con "Por conectar", sin números |

## Reglas de este diseño
- Nada baja, nada en rojo, sin rachas ni puntos; no es un médico; sin consejos clínicos; sin IMC con etiquetas.
- **Salud mental, extra cuidado:** solo tus filas con tu login; el botón guarda **solo la fecha** de la cita (sin notas); ningún título de Calendar ni valor tuyo va al repositorio.
- Letra mínima 12 px, 44 px de toque, nombre y texto en cada zona (el color nunca es lo único que informa).

## Escritorio y celular
Corte en 900 px. Escritorio: figura a la izquierda; a la derecha lectura, Mente, perfil físico y detalle. Celular: una columna en ese orden.

## Pendiente de decidir con Luis
1. **Palabra clave** del Calendar para detectar la cita (propuesta: "psicóloga", sin distinguir mayúsculas).
2. **Cuándo cuenta como "estrés alto":** se define con la escala del reloj cuando exista (propuesta: el propio nivel "alto" que marque el reloj).
3. Nombre de la pestaña: "Salud" (propuesta).

## CAMBIO del 2026-11-30 (Luis vio el prototipo animado y lo aprobó "mucho mejor" con ajustes)
Prototipo: página privada en claude.ai (Artifact "Avatar de salud"); el código de referencia queda en la sesión y se rehará dentro de Mi día.

**Lo que pidió:** que cada animación se parezca a lo que representa y que **los colores cambien según el estado**; que cuando el estrés esté alto se entienda visualmente que algo anda mal.

**Este cambio SUSTITUYE la regla anterior de "sin rojo"** (decisión explícita de Luis): ahora hay colores de estado, con tres niveles. Sigue sin haber castigo: nada se pierde, no hay rachas ni puntos que bajen, y el coral no es un "game over" sino una señal clara.

| Nivel | Color | Significado |
|---|---|---|
| Bien | Azul, menta, violeta, dorado y plata (propios de cada zona) | Va bien |
| Atención | Ámbar | Pide atención |
| Alto o bajo | Coral | Alto (estrés) o bajo (agua, comida, sueño) |

**Cómo se mueve cada zona (la animación explica el dato):**
- **Agua:** un líquido que sube. Con sed se vuelve arena, con olas lentas, polvo y líneas de sequedad; llena, es cian con burbujas.
- **Comida:** un fuego interno. Con hambre es una brasa fría y lenta; bien alimentado arde parejo en menta; lleno, brilla dorado con chispas.
- **Entreno:** energía por los músculos. En reposo respira suave en violeta apagado; en marcha corre energía; a tope, descargas de rayos; si hoy entrenaste, una onda de destello.
- **Mente (estrés):** una constelación. En calma, estrellas firmes y dorado suave; con estrés vibra, las líneas se rompen y el color pasa a ámbar y luego a coral, con un halo que late y, si está alto, una **señal de alerta** junto a la cabeza.
- **Sueño:** una luna con "z". Si duermes poco, se apaga, parpadea y se ve cansada; si duermes bien, brilla plateada con "z" que suben.
- **Reloj:** un latido en la muñeca con un trazo de electrocardiograma; se acelera y se vuelve cálido con el estrés.
- **Todo el cuerpo:** el contorno y el aura de fondo pasan de azul a ámbar y a coral cuando hay algo que atender (sed, sueño corto o estrés alto).
- **Fichas de estado** con **palabra y color** ("Agua · sed", "Mente · alto"): el color nunca es lo único que informa.

**Accesibilidad:** con "reducir movimiento" la figura se queda quieta con sus colores de estado; la lectura y las fichas dan el mismo dato en texto.

## CAMBIO del 2026-11-30 (2): la figura se adapta a cada persona
Luis aprobó la silueta y pidió: (1) que la figura se **asemeje a su peso y estatura** para que los cambios se reflejen, **sin pedir medidas exactas**, con una plantilla; (2) un **módulo de hombre y mujer**; (3) que esto sirva para **otras personas**, cada una conectando su propia información.

**Cómo funciona (diseño):**
- **Plantillas de silueta:** dos (hombre y mujer), tomadas del **sexo del perfil** de cada persona. La de mujer tiene hombros más angostos, cintura marcada, caderas más anchas, pecho sutil y cabello que enmarca el rostro. La de hombre tiene hombros más anchos y forma en V.
- **Estatura y peso del perfil** ajustan la figura con una escala suave: la estatura cambia el alto y el peso (frente a lo esperable para esa estatura) cambia el ancho. **No se muestran medidas, ni IMC, ni etiquetas** ("delgado", "con sobrepeso", etc.). Un cambio de peso se nota como un ajuste gradual de la figura.
- **Sin medidas del cuerpo:** nadie escribe cinturas, caderas ni brazos. Solo sexo, estatura y peso, que ya existen en el perfil.
- **Cada persona, su información:** la figura y el panel leen los datos de **su** cuenta (su perfil, su comida, su agua, su entrenamiento). Nadie ve los datos de otra persona.
- **Prototipo:** actualizado en el mismo Artifact, con interruptor Hombre/Mujer y controles de estatura y peso de ejemplo.

**Pendientes que esto abre (para las fases siguientes):**
- Si el perfil no tiene sexo, estatura o peso: se usa una figura neutra (plantilla de hombre sin ajustes) y se invita a completarlos.
- **Uso por otras personas:** el diseño no asume que sea solo Luis, pero hoy **Mi día y Hungry no tienen invitaciones** (solo Temple las tiene). Abrirlos a otras personas (alta, invitación, límites del plan gratuito, aviso de privacidad) es un proyecto aparte y se decide después.
- Más opciones de cuerpo (por ejemplo una plantilla neutra) se pueden agregar después.

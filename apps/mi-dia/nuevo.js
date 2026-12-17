/* Mi día · Rediseño 17-dic (pedido de Luis: "rediseña TODA LA APLICACION").
   Cinco pestañas: Inicio · Hoy · Te espera · Proyectos · Salud. (17-dic, Luis: el Inicio regresa tal cual, es de las más importantes.)
   - Hoy junta el Inicio y la Agenda: una sola tarjeta "Ahora", tu día en una línea de tiempo y lo que no tiene hora. Trabajo y Personal son un filtro.
   - Te espera junta lo que necesita tu decisión o tu respuesta: Por aprobar, De Claude, Esperando, Citas de otros y Parados.
   - Proyectos es una lista por área (con su siguiente paso y hace cuánto lo tocaste); Ideas y Mapa son vistas dentro de Proyectos.
   - Un proyecto se abre como página completa (sin tarjeta lateral). La liga va en la actividad misma.
   Se carga después de inicio.js y antes de app.js: aquí solo se declaran funciones que app.js llama al pintar. */

// safe vive en app.js (se carga después): lo guardado se lee la primera vez que se pinta
let hoyFil = null;    // 'todo' | 'trabajo' | 'personal' (se recuerda)
let proyVer = null;   // 'lista' | 'ideas' | 'mapa' (se recuerda)
function nuevoLee() { if (hoyFil === null) hoyFil = safe.get('tablero-hoy-fil', 'todo'); if (proyVer === null) proyVer = safe.get('tablero-proy-ver', 'lista'); }
let hoySinMas = false, hoyHechoAb = false;

// Las vistas viejas (Inicio, Agenda › Hoy, Ideas) caen en su lugar nuevo
function vistaNorm(v) {
  nuevoLee();
  if (v === 'ide') { proyVer = 'ideas'; return 'proy'; }
  return v;
}
const vistaPestana = vs => (vs === 'hoy' || vs === 'man' || vs === 'sem' || String(vs).startsWith('d:')) ? 'hoy' : vs;

// ---------- Te espera: lo que necesita tu decisión o tu respuesta ----------
function esperaCuenta() {
  const apr = typeof Aprobar === 'undefined' ? 0 : tareasVivas().filter(t => !['hecho', 'prueba', 'archivada'].includes(t.estado) && Aprobar.de(t) && !Aprobar.hecho(t)).length;
  const dc = typeof dcLista === 'function' ? dcLista().length : 0;
  const hoy = hoyKey();
  const esp = proyTareasLista().filter(t => t.estado === 'bloqueada' && t.raw && t.raw.espera_a);
  const espVence = esp.filter(t => t.raw.espera_recordar && String(t.raw.espera_recordar) <= hoy).length;
  const par = typeof iniParados === 'function' ? iniParados().length : 0;
  return { apr, dc, esp: esp.length, espVence, par, total: apr + dc + espVence };
}
function navBadge() {
  const b = document.querySelector('#seg button[data-v="esp"]'); if (!b) return;
  const n = esperaCuenta().total;
  let s = b.querySelector('.tb-n');
  if (!n) { if (s) s.remove(); b.setAttribute('aria-label', 'Te espera'); return; }
  if (!s) { s = document.createElement('span'); s.className = 'tb-n'; b.appendChild(s); }
  s.textContent = n; b.setAttribute('aria-label', `Te espera: ${n}`);
}
function vistaEspera() {
  const c = esperaCuenta();
  const par = typeof iniParados === 'function' ? iniParados() : [];
  let h = `<div class="vh"><h2>Te espera</h2><div class="nota">${c.total ? `${c.total} ${c.total > 1 ? 'cosas esperan' : 'cosa espera'} tu decisión o tu respuesta.` : 'Nada espera tu decisión ahorita.'}</div></div>`;
  h += porAprobarHtml();
  h += dcHtml();
  h += typeof Esperando !== 'undefined' ? Esperando.html() : '';
  h += typeof CitasOtras !== 'undefined' ? CitasOtras.html() : '';
  if (par.length) h += `<section class="bcard" aria-label="Parados"><div class="bc-h"><b>⏳ Parados (${par.length})</b> <span class="nota">Llevan tiempo sin tocarse. Mantener te lo vuelve a preguntar más adelante; archivar no borra nada.</span></div>${par.map(({ p, d }) => `<div class="bc-n"><div class="bc-t">${esc(p.nombre)} <span class="nota">· sin tocar hace ${d} días</span></div><div class="bc-r"><button type="button" class="pfil" data-a="iniMantener" data-v="${esc(p.id)}">Mantener</button><button type="button" class="pfil" data-a="proyArchivar" data-v="${esc(p.id)}">🗄 Archivar</button><button type="button" class="pfil" data-a="proySel" data-v="${esc(p.id)}">Abrir ›</button></div></div>`).join('')}</section>`;
  h += pendientesHtml();
  return `<div class="esp-v">${h}</div>` + panelesHtml();
}

// ---------- Paneles (página completa): proyecto, Compras, Parados y Archivados ----------
function panelesHtml(sinProy) {
  if (iniArchAb) return iniArchHtml();
  if (iniParAb) return iniParHtml();
  if (iniCompAb) { const toca = new Date().getDay() === 0; return `<aside class="ipanel" aria-label="Compras"><section class="pcard"><div class="ptop"><div><b class="pt">🛒 Compras</b><div class="nota">${toca ? 'Hoy toca el súper' : 'El súper es el domingo'}</div></div><button class="pcls2" data-a="iniCompras" aria-label="Cerrar">✕</button></div>${comprasHtml()}</section></aside>`; }
  const sel = !sinProy && proySel && proyPorId(proySel);
  if (sel) return `<aside class="ipanel" aria-label="Proyecto">${proyTarjeta(sel)}${iniFilaPrioridad(sel)}</aside>`;
  return '';
}
// Cambiar de pestaña cierra lo que esté abierto encima (antes la tarjeta del proyecto se quedaba tapando el Inicio)
function cierraCapas() {
  if (proySel && typeof proyBloquea === 'function' && proyBloquea()) return false;
  proySel = null; iniCompAb = false; iniArchAb = false; iniParAb = false;
  return true;
}

// ---------- Hoy: Inicio + Agenda en una sola pantalla ----------
const esDeTrabajo = i => !!(i && i.trabajo);
const pasaFiltro = i => hoyFil === 'todo' || (hoyFil === 'trabajo' ? esDeTrabajo(i) : !esDeTrabajo(i));
function pasoTarea(p) {   // la tarea abierta del proyecto que se llama igual que su paso (si trae liga, el paso mismo es la liga)
  const paso = String(p.siguiente_paso || '').trim();
  return paso && typeof proyTareasDe === 'function' ? proyTareasDe(p.id).find(t => !['hecho', 'archivada'].includes(t.estado) && normTit(t.titulo) === normTit(paso)) : null;
}
const pasoTitulo = p => { const t = pasoTarea(p), paso = String(p.siguiente_paso || '').trim(); return t && ligaUrl(t) ? tituloLiga(t, esc(paso)) : esc(paso); };
function ahoraPaso(p, sig, libre) {   // sin nada agendado ahorita, la tarjeta Ahora es el siguiente paso de tus proyectos
  const c = proyCola(ahoraMin()), d = proyDias(p), otro = c.cola[1];
  const porque = p.porque ? esc(p.porque) : c.trab ? 'Es horario de trabajo.' : d !== null && d >= 3 ? `Lleva ${d} días sin tocarse.` : 'Es el que sigue en tu cola.';
  return `<section class="hero paso ${c.trab ? 'pt' : 'pp'}"><div class="cab"><div class="ico k-tar" aria-hidden="true">${c.trab ? '💼' : '🎯'}</div><div><div class="etq">AHORA · ${esc(p.nombre).toUpperCase()}</div><h2>${pasoTitulo(p)}</h2></div></div>
  <div class="hora">${libre ? `Tienes libre${sig ? ` hasta las ${fmt(sig.ini)} (${esc(sig.titulo)})` : ''}. ` : ''}${porque}</div>
  <div class="acc"><button class="pri" data-a="pasoListo" data-v="${esc(p.id)}">✓ Listo</button>${otro ? `<button data-a="pasoLuego" data-v="${esc(p.id)}">Ahora no</button>` : ''}<button data-a="proySel" data-v="${esc(p.id)}">Ver proyecto</button></div></section>`;
}
function pasoMini(p) {   // cuando hay algo agendado ahorita, el paso de proyecto queda en una línea debajo
  return `<div class="hn-paso"><span class="nota">🎯 Después, ${esc(p.nombre)}:</span> <span class="hn-pt">${pasoTitulo(p)}</span><button type="button" class="icd-ok" data-a="pasoListo" data-v="${esc(p.id)}" aria-label="Marcar como hecho: ${esc(p.siguiente_paso)}">✓ Listo</button></div>`;
}
// La tarjeta "Ahora" (la misma en Inicio y en Hoy): lo que toca en este momento o, si nada está agendado, el siguiente paso de tus proyectos
function ahoraHtml() {
  const m = ahoraMin(), dia = construirDia(m), real = dia.items.filter(i => i.tipo !== 'ctx');
  const ess = dia.todas.filter(t => t.esencial), esencialListo = ess.length > 0 && ess.every(t => est.hechos[t.id]);
  const activos = real.filter(i => !hecho(i) && i.ini <= m && m < i.fin && i.fin > i.ini);
  const prio = i => i.tipo === 'cal' ? 0 : (i.id === 'manana' || i.id === 'cierre') ? 1 : (i.id === 'comida' || String(i.id).startsWith('com-')) ? 2 : i.tipo === 'tarea' ? 3 : 4;
  activos.sort((a, b) => prio(a) - prio(b));
  const ahora = activos[0] || null, futuros = real.filter(i => !hecho(i) && i.ini > m && i !== ahora);
  const p = proyCola(m).cola[0];
  const flujoId = est.forzar || (ahora && (ahora.id === 'manana' || ahora.id === 'cierre') ? ahora.id : null);
  let h = flujoId ? heroFlujo(flujoId, !!est.forzar) : ahora ? heroAhora(ahora, futuros, m, esencialListo) : p ? ahoraPaso(p, futuros[0], true) : heroAhora(null, futuros, m, esencialListo);
  if ((flujoId || ahora) && p) h += pasoMini(p);
  return `<div class="ini-ahora">${h}</div>`;
}
// Inicio: una sola línea hacia Te espera (Esperando, Pendientes, Parados) en lugar de tres bloques al final
function iniTeEsperaLinea() {
  const c = esperaCuenta();
  const pend = tareasVivas().filter(t => t.estado === 'pendiente' && !(typeof Aprobar !== 'undefined' && Aprobar.de(t))).length;
  const partes = [c.esp ? `⌛ ${c.esp} esperando respuesta` : '', pend ? `📋 ${pend} pendientes` : '', c.par ? `⏸ ${c.par} parados` : ''].filter(Boolean);
  const nArch = proyLista().filter(p => p.estado === 'archivado').length;
  return `<div class="ini-te">${partes.length ? `<button type="button" class="ini-te-b" data-a="vista" data-v="esp"><span>${partes.join('<i aria-hidden="true">·</i>')}</span><b aria-hidden="true">›</b></button>` : ''}<button type="button" class="ini-te-a" data-a="iniArch" aria-expanded="${iniArchAb}">🗄 Archivados (${nArch})</button></div>`;
}
let iniOrdenar = false;   // ▲▼ solo se ven al tocar "Ordenar"

function vistaHoyN() {
  const m = ahoraMin(), dia = construirDia(m), real = dia.items.filter(i => i.tipo !== 'ctx');
  const ess = dia.todas.filter(t => t.esencial), esencialListo = ess.length > 0 && ess.every(t => est.hechos[t.id]);
  const activos = real.filter(i => !hecho(i) && i.ini <= m && m < i.fin && i.fin > i.ini);
  const prio = i => i.tipo === 'cal' ? 0 : (i.id === 'manana' || i.id === 'cierre') ? 1 : (i.id === 'comida' || String(i.id).startsWith('com-')) ? 2 : i.tipo === 'tarea' ? 3 : 4;
  activos.sort((a, b) => prio(a) - prio(b));
  const ahora = activos[0] || null;
  const futuros = real.filter(i => !hecho(i) && i.ini > m && i !== ahora);
  const pasados = real.filter(i => hecho(i) || (i.tipo !== 'tarea' && i.fin <= m && i.fin > i.ini));
  const c = proyCola(m), p = c.cola[0];

  // Ahora: una sola tarjeta. Si hay algo agendado ahorita, es eso; si no, el siguiente paso de tus proyectos.
  const flujoId = est.forzar || (ahora && (ahora.id === 'manana' || ahora.id === 'cierre') ? ahora.id : null);
  let ahoraH = flujoId ? heroFlujo(flujoId, !!est.forzar) : ahora ? heroAhora(ahora, futuros, m, esencialListo) : p ? ahoraPaso(p, futuros[0], true) : heroAhora(null, futuros, m, esencialListo);
  if ((flujoId || ahora) && p) ahoraH += pasoMini(p);
  if (esencialListo) ahoraH += `<div class="libre-ok">✅ <b>Esencial hecho.</b> Lo demás es opcional, sin culpa.</div>`;

  if (iniFoco) return `<div class="hn foco">${ahoraH}<div class="nota ifoco-n">Modo enfoque: solo lo que toca ahora. <button type="button" class="pfil" data-a="iniFoco">Salir del modo enfoque</button></div></div>` + panelesHtml();

  const fil = `<div class="hn-fil" role="group" aria-label="Qué ver">${[['todo', 'Todo'], ['trabajo', '💼 Trabajo'], ['personal', '🌿 Personal']].map(([k, t]) => `<button type="button" class="pfil${hoyFil === k ? ' on' : ''}" data-a="hoyFil" data-v="${k}" aria-pressed="${hoyFil === k}">${t}</button>`).join('')}</div>`;

  // Tu día: lo que falta, en orden de hora
  const sig = futuros.filter(pasaFiltro);
  let dia1 = lineaTodoDia(dia.todoDia, 'Todo el día');
  dia1 += sig.length ? sig.map(i => fila(i, esencialListo)).join('') : `<div class="nota hn-vacio">${hoyFil === 'todo' ? 'Nada más con hora hoy.' : 'Nada más de esto con hora hoy.'}</div>`;
  const hechosF = pasados.filter(pasaFiltro);
  if (hechosF.length) dia1 += `<details class="hn-hecho"${hoyHechoAb ? ' open' : ''}><summary>Hecho · ${hechosF.length}</summary>${hechosF.map(i => `<div class="it opc k-${cat(i)}"><div class="t ${hecho(i) ? 'hecho' : ''}"><span class="h">${i.ini ? fmt(i.ini) : ''}</span>${esc(i.titulo)}</div></div>`).join('')}</details>`;

  // Sin hora: corto (3) y el resto con "+ N más"
  const sh = (dia.sinHora || []).concat(dia.pospuestas || []).filter(t => !est.hechos[t.id]).filter(pasaFiltro);
  const una = t => `<div class="bc-n sh"><div class="bc-t">${tituloLiga(t)} <span class="nota">· ${t.min || 30} min</span></div><div class="bc-r">${accTarea(t)}</div></div>`;
  const sinHora = sh.length ? `<section class="bcard hn-sh" aria-label="Sin hora"><div class="bc-h"><b>🕐 Sin hora (${sh.length})</b> <span class="nota">No caben en tu día, sin culpa.</span></div>${sh.slice(0, hoySinMas ? sh.length : 3).map(una).join('')}${sh.length > 3 ? `<button type="button" class="imas" data-a="hoySinMas">${hoySinMas ? 'Mostrar menos' : `+ ${sh.length - 3} más`}</button>` : ''}</section>` : '';

  // Atajos pequeños: Te espera y Compras (solo si hay algo)
  const ec = esperaCuenta(), nC = comprasTotal(), domingo = new Date().getDay() === 0;
  let atajos = '';
  if (ec.total) atajos += `<button type="button" class="hn-at" data-a="vista" data-v="esp">📥 ${ec.total} ${ec.total > 1 ? 'cosas te esperan' : 'cosa te espera'} ›</button>`;
  if (nC || domingo) atajos += `<button type="button" class="hn-at" data-a="iniCompras">🛒 ${nC ? `${nC} por comprar` : 'Compras'}${domingo ? ' · hoy toca el súper' : ''} ›</button>`;
  if (datos.comido && datos.comido.k) atajos += `<a class="hn-at" href="../hungry/">🍽️ Hoy llevas ${datos.comido.k} kcal ›</a>`;

  // Lo que sigue en tus proyectos (los siguientes de la cola, sin repetir el de Ahora)
  const sigP = c.cola.slice(1).filter(q => String(q.siguiente_paso || '').trim()).slice(0, 4);
  const sigueP = sigP.length ? `<section class="bcard hn-sp" aria-label="Lo que sigue en tus proyectos"><div class="bc-h"><b>🎯 Lo que sigue en tus proyectos</b></div>${sigP.map(q => `<div class="bc-n sh"><div class="bc-t"><button type="button" class="hn-pn" data-a="proySel" data-v="${esc(q.id)}">${esc(q.nombre)}</button>${pasoTitulo(q)}</div><div class="bc-r"><button type="button" class="icd-ok" data-a="pasoListo" data-v="${esc(q.id)}" aria-label="Marcar como hecho: ${esc(q.siguiente_paso)}">✓ Listo</button></div></div>`).join('')}<button type="button" class="imas" data-a="vista" data-v="proy">Ver todos los proyectos ›</button></section>` : '';
  const f = fraseDelDia();
  const cola = `${typeof bcHtml === 'function' ? bcHtml() + caminoHtml() : ''}<div class="frase${fraseAbierta ? ' open' : ''}" data-a="frase"><q>${esc(f.t)}</q><small>${esc(f.a)}</small></div>${ajustesDiaHtml()}`;
  const sigue = iniSigue && proyPorId(iniSigue) && !String(proyPorId(iniSigue).siguiente_paso || '').trim() ? iniSigueHtml(proyPorId(iniSigue)) : '';
  return `<div class="hn"><div class="hn-main">${sinSubirHtml()}${sigue}${ahoraH}${atajos ? `<div class="hn-ats">${atajos}</div>` : ''}${proyBarra(real, m)}${fil}<h3 class="hn-t">Tu día</h3>${dia1}</div><div class="hn-rail">${sinHora}${sigueP}${cola}</div></div>` + panelesHtml();
}

// ---------- Proyectos: Lista · Ideas · Mapa ----------
function proyFila(p) {
  const paso = String(p.siguiente_paso || '').trim(), d = proyDias(p);
  if (iniSigue === p.id && !paso) return iniSigueHtml(p);
  const viejo = d !== null && d >= 7;
  const cab = `<button type="button" class="pl-n" data-a="proySel" data-v="${esc(p.id)}" aria-label="Abrir el proyecto ${esc(p.nombre)}"><b>${esc(p.nombre)}</b><span class="pl-h${viejo ? ' tarde' : ''}">${proyHace(d)}</span><span class="pl-ab" aria-hidden="true">›</span></button>`;
  const cuerpo = paso
    ? `<div class="pl-p">${pasoTitulo(p)}</div><button type="button" class="icd-ok" data-a="pasoListo" data-v="${esc(p.id)}" aria-label="Marcar como hecho: ${esc(paso)}">✓ Listo</button>`
    : `<button type="button" class="icd-add" data-a="iniSigueAbre" data-v="${esc(p.id)}" aria-label="Agregar el siguiente paso de ${esc(p.nombre)}">+ Agregar siguiente paso</button>`;
  return `<div class="pl-i${p.trabajo ? ' t' : ''}${paso ? '' : ' vacio'}">${cab}<div class="pl-c">${cuerpo}</div></div>`;
}
function proyListaHtml() {
  const todos = proyLista();
  if (!todos.length) return `<div class="card" style="margin-top:12px"><b>Aún no hay proyectos aquí.</b><div class="nota" style="margin-top:6px">Tus proyectos viven en tu cuenta. Entra a tu cuenta y toca “Actualizar” en el Menú para traerlos.</div></div>`;
  const grupos = [];
  const trab = iniLista(true); if (trab.length) grupos.push(['💼 Trabajo', trab]);
  const pers = iniLista(false);
  PROY_AREAS.forEach(a => { const l = pers.filter(p => p.area === a); if (l.length) grupos.push([a, l]); });
  const otras = pers.filter(p => !PROY_AREAS.includes(p.area)); if (otras.length) grupos.push(['Otras áreas', otras]);
  const pausa = todos.filter(p => ['en pausa', 'bloqueado'].includes(p.estado));
  const nArch = todos.filter(p => p.estado === 'archivado').length;
  let h = grupos.map(([t, l]) => `<section class="pl-g"><h3>${esc(t)} <small>${l.length}</small></h3>${l.map(proyFila).join('')}</section>`).join('');
  if (pausa.length) h += `<details class="pl-g pl-pausa"><summary>⏸ En pausa o bloqueados <small>${pausa.length}</small></summary>${pausa.map(p => `<button type="button" class="pl-n" data-a="proySel" data-v="${esc(p.id)}"><b>${esc(p.nombre)}</b><span class="pl-h">${esc(p.area)} · ${esc(p.estado)}</span><span class="pl-ab" aria-hidden="true">›</span></button>`).join('')}</details>`;
  h += `<div class="iarch"><button data-a="iniArch" aria-expanded="${iniArchAb}">🗄 Archivados (${nArch})</button></div>`;
  return `<div class="pl">${h}</div>`;
}
function vistaProyN() {
  const sub = `<div class="psub" role="group" aria-label="Ver proyectos">${[['lista', 'Lista'], ['ideas', '💡 Ideas'], ['mapa', 'Mapa']].map(([k, t]) => `<button type="button" class="${proyVer === k ? 'on' : ''}" data-a="proyVer" data-v="${k}" aria-pressed="${proyVer === k}">${t}</button>`).join('')}</div>`;
  if (proyVer === 'mapa') return sub + vistaProyectos() + panelesHtml(true);   // el mapa ya pinta su proyecto abierto
  if (proyVer === 'ideas') {
    const semillas = proyLista().filter(p => p.estado === 'idea semilla');
    return sub + (semillas.length ? `<div class="pl-sem"><div class="nota">Ideas que ya son proyecto en camino:</div>${semillas.map(iniTarjetaIdea).join('')}</div>` : '') + vistaIdeas() + panelesHtml();
  }
  return sub + proyListaHtml() + panelesHtml();
}

function nuevoAccion(a, v) {
  switch (a) {
    case 'hoyFil': hoyFil = ['trabajo', 'personal'].includes(v) ? v : 'todo'; safe.set('tablero-hoy-fil', hoyFil); return true;
    case 'iniOrdenar': iniOrdenar = !iniOrdenar; return true;
    case 'hoySinMas': hoySinMas = !hoySinMas; return true;
    case 'proyVer': if (!cierraCapas()) return true; proyVer = ['ideas', 'mapa'].includes(v) ? v : 'lista'; safe.set('tablero-proy-ver', proyVer); return true;
  }
  return false;
}
document.addEventListener('toggle', e => { if (e.target && e.target.classList && e.target.classList.contains('hn-hecho')) hoyHechoAb = e.target.open; }, true);

// Diseño 17-dic: los títulos de sección van sin emoji (solo texto). Solo cambia cómo se ve; no toca datos.
(function () {
  const RX = /^[\s\p{Extended_Pictographic}\uFE0F\u200D]+/u, SEL = 'h3, .mini, .pk, .bc-sum > b, .bc-h > b, .bc-h > span:first-child, .esp summary > b, details.esp > summary, .icol-h > b, .vh h2';
  // Botones y ligas: el emoji de color se cambia por un símbolo de una sola tinta (o se quita) para que todo se vea del mismo juego
  const BTN = 'button, a.apr-ver, .ini-te-b span', MONO = { '⏳': '◷ ', '⌛': '◷ ', '⏸': '‖ ', '🎯': '◎ ', '👍': '', '👀': '', '🗄': '', '📋': '○ ', '📅': '', '💼': '', '🚀': '', '💡': '', '📌': '' };
  const RXB = /^(\s*)([\p{Extended_Pictographic}](?:\uFE0F)?)\s*/u, KEEP = /[✓✎☆⭐❄☀✕▲▼◀▶↩↕↗›＋]/u;
  function limpiaTxt(n) {
    if (!n || n.nodeType !== 3) return; const s = n.nodeValue, m = s.match(RXB); if (!m || KEEP.test(m[2])) return;
    const base = m[2].replace('\uFE0F', ''), t = m[1] + (MONO[base] !== undefined ? MONO[base] : '') + s.slice(m[0].length); if (t.trim()) n.nodeValue = t;
  }
  function limpia(root) {
    (root.querySelectorAll ? root.querySelectorAll(SEL) : []).forEach(el => {
      const n = el.firstChild; if (!n || n.nodeType !== 3) return;
      const s = n.nodeValue, t = s.replace(RX, ''); if (t !== s && t.trim()) n.nodeValue = t;
    });
    (root.querySelectorAll ? root.querySelectorAll(BTN) : []).forEach(el => {
      if (el.closest('#alerta, .iid-star, #pv')) return;
      el.childNodes.forEach(c => { if (c.nodeType === 3) limpiaTxt(c); });
    });
  }
  function arranca() {
    const v = document.getElementById('vista'); if (!v || typeof MutationObserver === 'undefined') return;
    limpia(document); let p = false;
    new MutationObserver(() => { if (p) return; p = true; requestAnimationFrame(() => { p = false; limpia(document); }); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arranca); else arranca();
})();

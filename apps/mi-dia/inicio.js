/* Mi día · Inicio tipo tablero (paso i1: armazón, solo lectura).
   Se carga después de proyectos.js y antes de app.js; aquí solo se declaran funciones que app.js llama después.
   Diseño aprobado: bloque de enfoque (un solo paso) + columnas Trabajo, Proyectos, Personal y rutina + Ideas por elegir.
   Prioridad de arriba hacia abajo. Por ahora el orden es automático (importancia, luego lo menos tocado); acomodarlo a mano llega en i2. */
const INI_MAX = 3;   // máximo de tarjetas visibles por columna (poco a la vez); el resto queda en "+ N más"

// Primero el orden que acomodó Luis; lo que no acomodó, con paso primero, luego lo más importante y lo menos tocado
function iniOrden(l) {
  const paso = p => String(p.siguiente_paso || '').trim() ? 0 : 1;
  return l.slice().sort((a, b) => proyRangoCmp(a, b) || paso(a) - paso(b) || (Number(b.importancia) || 0) - (Number(a.importancia) || 0) || (proyDias(b) ?? 0) - (proyDias(a) ?? 0) || String(a.nombre).localeCompare(String(b.nombre)));
}
// La lista de una columna, completa (también lo que queda en "+ N más"), en el orden en que se ve
// Un proyecto con su paso de hoy hecho sigue a la vista si ya tiene el siguiente paso, o mientras escribes cuál sigue
let iniSigue = null;   // id del proyecto que acaba de marcar ✓ Listo y espera "¿Qué sigue?"
const iniLista = esTrabajo => iniOrden(proyLista().filter(p => p.estado === 'activo' && (!(est.proyHechos || {})[p.id] || String(p.siguiente_paso || '').trim() || iniSigue === p.id) && !!p.trabajo === esTrabajo));

// ---------- Acomodar la prioridad (i2): Subir, Bajar y Mover a… Se guarda en inicio/orden ----------
let iniUndo = null;   // el orden anterior de la columna que se movió, para Deshacer
function iniMover(id, destino) {
  const p = proyPorId(id); if (!p) return;
  const lista = iniLista(!!p.trabajo), de = lista.findIndex(x => x.id === id);
  if (de < 0) return;
  destino = Math.max(0, Math.min(lista.length - 1, destino));
  if (destino === de) { toast(destino === 0 ? 'Ya está hasta arriba' : 'Ya está hasta abajo'); return; }
  const ids = lista.map(x => x.id); ids.splice(de, 1); ids.splice(destino, 0, id);
  const doc = { ...(proyOrdenDoc() || {}), id: 'orden' }, col = p.trabajo ? 'trabajo' : 'proyectos';
  iniUndo = { col, antes: Array.isArray(doc[col]) ? doc[col].slice() : null };
  doc[col] = ids;
  proyEncola('inicio/orden', 'inicio-orden', doc);
  toast(`Ahora es la ${destino + 1}.ª de ${ids.length}`);
  if (typeof undoOfrece === 'function') undoOfrece('Columna acomodada', async () => iniDeshacer());
}
function iniDeshacer() {
  if (!iniUndo) return;
  const doc = { ...(proyOrdenDoc() || {}), id: 'orden' };
  if (iniUndo.antes) doc[iniUndo.col] = iniUndo.antes; else delete doc[iniUndo.col];
  iniUndo = null;
  proyEncola('inicio/orden', 'inicio-orden', doc);
}
function iniAccion(a, v) {
  switch (a) {
    case 'iniSubir': { const p = proyPorId(v), l = p && iniLista(!!p.trabajo); if (l) iniMover(v, l.findIndex(x => x.id === v) - 1); return true; }
    case 'iniBajar': { const p = proyPorId(v), l = p && iniLista(!!p.trabajo); if (l) iniMover(v, l.findIndex(x => x.id === v) + 1); return true; }
    case 'iniDeshacer': iniDeshacer(); toast('Orden anterior restaurado'); return true;
    case 'iniColIzq': case 'iniColDer': { const l = iniColOrden(); iniColMover(v, l.indexOf(v) + (a === 'iniColIzq' ? -1 : 1)); return true; }
    case 'iniMas': iniAbierto[v] = !iniAbierto[v]; return true;
    case 'iniFoco': iniFoco = !iniFoco; return true;
    case 'iniPleg': iniPlegar(v, proyCola(ahoraMin()).trab ? 'trabajo' : 'proyectos'); return true;
    case 'iniCompras': iniCompAb = !iniCompAb; if (iniCompAb) { proySel = null; iniArchAb = false; iniNuevo = null; iniParAb = false; } return true;
    case 'iniArch': iniArchAb = !iniArchAb; if (iniArchAb) { proySel = null; iniCompAb = false; iniNuevo = null; iniParAb = false; } return true;
    case 'iniPar': iniParAb = !iniParAb; if (iniParAb) { proySel = null; iniCompAb = false; iniNuevo = null; iniArchAb = false; } return true;
    case 'ideaDescongelar': ideaDescongelar(v); return true;
    case 'ideaEstrella': ideaEstrella(v); return true;
    case 'iniMantener': iniMantener(v); return true;
    case 'iniNuevoAbrir': proySel = null; iniCompAb = false; iniArchAb = false; iniParAb = false; iniNuevo = { nombre: '', tipo: 'tarea', area: 'Yo', otra: false, areaNueva: '', trabajo: false, cuando: 'hoy', fecha: '', hora: '', min: '30' }; return true;
    case 'iniNuevoCancel': iniNuevo = null; return true;
    case 'ideasFil': ideasFil = v; ideasTodas = false; safe.set('tablero-ideas-fil', v); return true;
    case 'ideasTodas': ideasTodas = true; return true;
    case 'sinSubir': {   // reintento manual de lo que no ha subido a tu cuenta (si no hay sesión, pide entrar)
      if (!(window.SB && SB.activo() && SB.conSesion())) { if (window.SB && SB.activo()) SB.pedirLogin('Entra para subir lo pendiente a tu cuenta'); return true; }
      toast('Subiendo…'); enviarNotasTarea().then(() => proyEnviar()).then(() => render()); return true;
    }
    case 'nfTipo': if (iniNuevo) iniNuevo.tipo = ['idea', 'tarea'].includes(v) ? v : 'proyecto'; return true;
    case 'nfCuando': if (iniNuevo && ['hoy', 'man', 'otro'].includes(v)) iniNuevo.cuando = v; return true;
    case 'nfArea': if (iniNuevo && PROY_AREAS.includes(v)) { iniNuevo.area = v; iniNuevo.otra = false; } return true;
    case 'nfAreaOtra': if (iniNuevo) iniNuevo.otra = true; return true;
    case 'nfTrabajo': if (iniNuevo) { iniNuevo.trabajo = v === '1'; if (iniNuevo.trabajo && iniNuevo.area === 'Yo' && !iniNuevo.otra) iniNuevo.area = 'Profesional'; } return true;   // MegaGen es de tu vida profesional: se sugiere esa área, pero se puede cambiar
    case 'iniHeroTog': iniHeroAb = !iniHeroAb; return true;
    case 'iniIdea': iniIdeaAb = iniIdeaAb === v ? null : v; return true;
    case 'iniSigueOk': iniSigueOk(v); return true;
    case 'iniSigueAbre': iniSigue = v; setTimeout(() => { const i = document.getElementById('sig-' + v); if (i) i.focus(); }, 0); return true;
    case 'iniSigueLuego': iniSigue = null; toast('Queda sin paso. Lo escribes cuando quieras'); return true;
    case 'ideaTarea': ideaATarea(v); return true;
    case 'ideaProy': ideaProyPreg = ideaProyPreg === v ? null : v; return true;
    case 'ideaProySi': ideaAProyecto(v); return true;
    case 'ideaCongelar': ideaCongelar(v); return true;
    case 'dcVisto': dcVisto(v); return true;
    case 'dcResp': { const p = String(v).split('|'); dcResponde(p[0], p.slice(1).join('|')); return true; }
    case 'dcPleg': dcPleg = v === 'cerrar'; return true;
    case 'iniNuevoCrear': return iniCrear();
    case 'bcAbre': bcAbre = bcAbre === v ? null : v; return true;
    case 'bcPleg': bcPleg = v === 'cerrar'; return true;
    case 'bcF': case 'bcH': case 'bcM': case 'bcOk': { const [id, x] = String(v).split('|'); bcAccion(a, id, x); return true; }
  }
  return false;
}

// ---------- Notas inteligentes: bandeja "Por completar" (Inicio) ----------
// Las notas que quedaron sin fecha u hora salen aquí, con botones, hasta que Luis decide cuándo (o "Sin fecha" / "Sin hora"). No bloquea nada.
const bcPend = () => (est.notasTarea || []).filter(n => !n.completa && !((n.fecha || n.sinFecha) && (n.hora || n.sinHora)));
function bcAccion(a, id, x) {
  const n = (est.notasTarea || []).find(y => y.id === id); if (!n) return;
  if (a === 'bcF') { if (x === 'sin') { n.fecha = ''; n.sinFecha = true; } else { n.fecha = x === 'hoy' ? hoyKey() : x === 'man' ? fechaMas(hoyKey(), 1) : x; n.sinFecha = false; } }
  else if (a === 'bcH') { if (x === 'sin') { n.hora = ''; n.sinHora = true; } else { n.hora = x; n.sinHora = false; } }
  else if (a === 'bcM') n.min = Number(x) || 30;
  else if (a === 'bcOk') { n.completa = true; toast('Listo, la dejé así'); }
  n.lectura = 'entendida'; n.enviada = false;
  const parche = t => { if (t && t.id === id) { t.fecha = n.fecha || ''; t.hora = n.hora || ''; t.min = n.min || 30; t.minutos = n.min || 30; } };
  (datos.tareas || []).forEach(parche); (datos.tareasLista || []).forEach(parche);
  safe.set('tablero-datos', datos); guardar();
  enviarNotasTarea();
}
// Tareas pendientes que no caben hoy (sin hora): siempre a la vista arriba de las columnas, con ✓ Listo y ✎ Editar. Nada queda sin poder marcarse.
function sinHoraHtml(dia, plegado) {
  const l = (dia.sinHora || []).concat(dia.pospuestas || []).filter(t => !est.hechos[t.id]); if (!l.length) return '';
  const una = t => `<div class="bc-n sh"><div class="bc-t">${tituloLiga(t)} <span class="nota">· ${t.min || 30} min</span></div><div class="bc-r">${accTarea(t)}</div></div>`;
  const cuerpo = `${l.slice(0, 6).map(una).join('')}${l.length > 6 ? `<div class="nota">+ ${l.length - 6} más</div>` : ''}`;
  if (plegado) return `<details class="bcard" aria-label="Pendientes sin hora"><summary><b>🕐 Pendientes sin hora hoy (${l.length})</b></summary>${cuerpo}</details>`;
  return `<section class="bcard" aria-label="Pendientes sin hora"><div class="bc-h"><b>🕐 Pendientes sin hora hoy</b> <span class="nota">${l.length}: no caben hoy, sin culpa. Márcalas cuando las hagas.</span></div>${cuerpo}</section>`;
}
let bcAbre = null, bcPleg = null;   // nota con su panel abierto; tarjeta plegada (null = por defecto: plegada si hay más de una nota)
function bcHtml() {
  const l = bcPend(); if (!l.length) return '';
  const hoy = hoyKey(), man = fechaMas(hoy, 1);
  const ch = (a, id, v, txt, on) => `<button type="button" class="pfil${on ? ' on' : ''}" data-a="${a}" data-v="${id}|${v}" aria-pressed="${on}">${txt}</button>`;
  const una = n => {
    const ab = bcAbre === n.id;
    const panel = !ab ? '' : `<div class="bc-p">
      <div class="bc-r"><span class="bc-l">¿Cuándo?</span>${ch('bcF', n.id, 'hoy', 'Hoy', n.fecha === hoy)}${ch('bcF', n.id, 'man', 'Mañana', n.fecha === man)}<input type="date" class="bc-i" data-a="bcFin" data-id="${n.id}" value="${esc(n.fecha || '')}" aria-label="Otro día">${ch('bcF', n.id, 'sin', 'Sin fecha', !!n.sinFecha)}</div>
      <div class="bc-r"><span class="bc-l">¿A qué hora?</span>${[['09:00', 'Mañana'], ['16:00', 'Tarde'], ['20:00', 'Noche']].map(([v, t]) => ch('bcH', n.id, v, t, n.hora === v)).join('')}<input type="time" class="bc-i" data-a="bcHin" data-id="${n.id}" value="${esc(n.hora || '')}" aria-label="Hora exacta">${ch('bcH', n.id, 'sin', 'Sin hora', !!n.sinHora)}</div>
      <div class="bc-r"><span class="bc-l">Dura</span><select class="bc-i" data-a="bcMin" data-id="${n.id}" aria-label="Cuánto dura">${[15, 30, 60, 90].map(m => `<option value="${m}"${(n.min || 30) === m ? ' selected' : ''}>${m} min</option>`).join('')}</select><button type="button" class="pfil bc-ok" data-a="bcOk" data-v="${n.id}|1">Dejar así</button></div></div>`;
    return `<div class="bc-n"><div class="bc-f"><span class="bc-t">${esc(n.titulo)}</span><button type="button" class="pfil" data-a="bcAbre" data-v="${n.id}" aria-expanded="${ab}">${ab ? 'Cerrar' : 'Acomodar'}</button></div>${panel}</div>`;
  };
  const abierta = bcPleg === null ? l.length === 1 : bcPleg === false;
  const tit = `📝 ${l.length} nota${l.length > 1 ? 's' : ''} por acomodar`;
  if (!abierta) return `<section class="bcard" aria-label="Notas por completar"><button type="button" class="bc-sum" data-a="bcPleg" data-v="abrir" aria-expanded="false"><b>${tit}</b><span class="nota">Ver ▾</span></button></section>`;
  return `<section class="bcard" aria-label="Notas por completar"><button type="button" class="bc-sum" data-a="bcPleg" data-v="cerrar" aria-expanded="true"><b>${tit}</b><span class="nota">Ocultar ▴</span></button>${l.slice(0, 3).map(una).join('')}${l.length > 3 ? `<div class="nota">+ ${l.length - 3} más al terminar estas</div>` : ''}</section>`;
}

// ---------- Orden de las columnas (lo mueve Luis; Trabajo va primero por defecto). Se guarda en inicio/orden, campo "columnas" ----------
const INI_COLS = ['trabajo', 'proyectos', 'personal'];   // las ideas ya no van aquí: tienen su propio apartado (vista 'ide', botón Ideas del menú)
let iniAbierto = {};      // qué columnas tienen abierto el "+ N más" (no se guarda: al recargar vuelven a mostrar 3)
let iniCompAb = false;    // el panel de Compras está abierto
// 5.2b: panel "Nuevo" (proyecto o idea) y panel "Archivados". Un solo panel a la vez.
function iniNuevoDesde(o) {   // abre ＋ Nuevo como tarea, ya con día y hora (lo usa ＋ Agregar del planificador)
  proySel = null; iniCompAb = false; iniArchAb = false; iniParAb = false;
  const hoy = hoyKey(), f = o.fecha || hoy;
  iniNuevo = { nombre: '', tipo: 'tarea', area: 'Yo', otra: false, areaNueva: '', trabajo: false, cuando: f === hoy ? 'hoy' : f === fechaMas(hoy, 1) ? 'man' : 'otro', fecha: f, hora: o.hora || '', min: '30' };
}
// El único ＋ (en la barra de notas, en todas las pantallas): abre el mismo formulario, ya con el día o el tipo de donde estás
function agregarDesdeAqui() {
  let fecha = '';
  if (typeof planAbierto !== 'undefined' && planAbierto) fecha = planFecha;
  else if (String(vistaSel).startsWith('d:')) fecha = String(vistaSel).slice(2);
  else if (vistaSel === 'man') fecha = fechaMas(hoyKey(), 1);
  if (fecha) { iniNuevoDesde({ fecha, hora: planAbierto ? '10:00' : '' }); return; }
  proySel = null; iniCompAb = false; iniArchAb = false; iniParAb = false;
  const tipo = vistaSel === 'proy' ? 'proyecto' : (vistaSel === 'ide' || (vistaSel === 'proy' && typeof proyVer !== 'undefined' && proyVer === 'ideas')) ? 'idea' : 'tarea';
  iniNuevo = { nombre: '', tipo, area: 'Yo', otra: false, areaNueva: '', trabajo: false, cuando: 'hoy', fecha: '', hora: '', min: '30' };
}
// Notas que mandaste con la barra y van camino a Claude (antes en Agenda y en Menú): un solo lugar, aquí en el Inicio
function caminoHtml() {
  const l = (est.inbox || []).filter(n => !/^(✅|↩️|Cambios al día)/.test(n.t) && (!n.enviada || Date.now() - new Date(n.ts).getTime() < 48 * 3600000));
  if (!l.length) return '';
  const sin = l.filter(n => !n.enviada).length;
  return `<details class="bcard" aria-label="Notas en camino"><summary><b>📤 ${l.length} nota${l.length > 1 ? 's' : ''} en camino a Claude</b>${sin ? ` <span class="nota">· ${sin} sin enviar</span>` : ''}</summary>${l.map(n => `<div class="it2">${n.enviada ? '✓' : '⏳'} ${esc(n.t)} <span class="nota">${n.enviada ? '· enviada, Claude la acomoda en su próxima sesión' : '· sin internet, se enviará sola'}</span></div>`).join('')}${sin ? '<div class="row" style="margin-top:6px"><button data-a="reenviar">Enviar ahora</button></div>' : ''}</details>`;
}
let iniNuevo = null;      // { nombre, tipo, area, trabajo } mientras el formulario está abierto (vive en variable: sobrevive a cualquier pintado)
let iniArchAb = false;
const iniSlug = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'nuevo';
function iniCrear() {
  const n = iniNuevo, nombre = String(n && n.nombre || '').trim().slice(0, 80);
  if (!nombre) { toast('Ponle un nombre primero'); return true; }
  // Dos preguntas separadas: QUÉ ES (tarea, proyecto o idea) y DE QUÉ ÁREA. Área Profesional = lo de trabajo.
  let area = PROY_AREAS.includes(n.area) ? n.area : 'Yo';
  if (n.otra) {   // área nueva escrita a mano: si ya existe (sin importar mayúsculas) se usa esa
    const txt = String(n.areaNueva || '').trim().replace(/\s+/g, ' ').slice(0, 24);
    if (!txt) { toast('Escribe el nombre del área o elige una'); return true; }
    if (txt.toLowerCase() === 'todas') { toast('“Todas” ya es el filtro; ponle otro nombre'); return true; }
    area = PROY_AREAS.find(a => a.toLowerCase() === txt.toLowerCase()) || txt;
  }
  if (n.tipo === 'tarea') {   // una acción suelta: entra a Hoy por defecto, va a tareas/<id> igual que las notas
    const fecha = n.cuando === 'man' ? fechaMas(hoyKey(), 1) : n.cuando === 'otro' ? String(n.fecha || '') : hoyKey();
    if (n.cuando === 'otro' && !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) { toast('Elige el día'); return true; }
    const hora = /^\d{2}:\d{2}$/.test(n.hora || '') ? n.hora : '', min = Math.max(5, Math.min(480, Math.round(Number(n.min) || 30)));
    const tid = 'n' + Date.now().toString(36);
    est.notasTarea = est.notasTarea || [];
    const lv = (typeof ligaEnTexto === 'function') ? ligaEnTexto(nombre) : { texto: nombre, ir: null };   // liga pegada en el nombre = su ↗ Ir a trabajarlo
    est.notasTarea.push({ id: tid, titulo: lv.texto, original: nombre, ts: Date.now(), enviada: false, min, prioridad: 3, fecha, hora, area, trabajo: !!n.trabajo, sinFecha: !fecha, sinHora: !hora, lectura: 'entendida', ...(lv.ir ? { ir: lv.ir } : {}) });
    iniNuevo = null; guardar(); toast('Guardando tu tarea…');
    enviarNotasTarea().then(e => { avisoTarea(e); return enviarPendientes(); });
    return true;
  }
  const usados = new Set(proyLista().map(p => p.id)); let id = iniSlug(nombre), k = 2; const base = id; while (usados.has(id)) id = base + '-' + (k++);
  const idea = n.tipo === 'idea';
  proyGuardaDoc({ id, nombre, area, tipo: idea ? 'idea' : 'proyecto', estado: idea ? 'idea semilla' : 'activo', trabajo: !!n.trabajo, siguiente_paso: '', porque: '', falta_saber: '', potencia: null, importancia: null, conexiones: [], ultima_vez: hoyKey(), origen: 'app ' + hoyKey() });
  iniNuevo = null; proySel = id; toast(idea ? 'Idea creada. Complétala con ✎ Editar' : 'Proyecto creado. Escribe su siguiente paso con ✎ Editar');
  return true;
}
document.addEventListener('input', e => { const t = e.target, f = t && t.dataset && t.dataset.nf; if (f && iniNuevo && t.type !== 'checkbox') iniNuevo[f] = t.value; });
document.addEventListener('change', e => {
  const t = e.target, f = t && t.dataset && t.dataset.nf; if (!f || !iniNuevo) return;
  if (t.type === 'checkbox') { iniNuevo[f] = t.checked; return; }
  if (f === 'fecha') {   // elegir un día en el calendario: si cae en hoy o mañana se marca ese botón; si no, queda "otro día"
    const v = t.value; iniNuevo.fecha = v; iniNuevo.cuando = v === hoyKey() ? 'hoy' : v === fechaMas(hoyKey(), 1) ? 'man' : 'otro';
    if (typeof render === 'function') render();
  }
});
function iniNuevoHtml() {
  const n = iniNuevo, chip = (a, v, txt, on) => `<button type="button" class="pfil${on ? ' on' : ''}" data-a="${a}" data-v="${v}" aria-pressed="${on}">${txt}</button>`;
  const que = { tarea: 'Una sola acción, con día y hora. Aparece en Hoy y se tacha al terminar.', proyecto: 'Algo con varios pasos. Se le anota un siguiente paso.', idea: 'Una semilla. Todavía no es un proyecto; se evalúa después.' };
  const cuando = n.tipo === 'tarea' ? `<div class="pl">Cuándo</div><div class="pfils">${chip('nfCuando', 'hoy', 'Hoy', n.cuando === 'hoy')}${chip('nfCuando', 'man', 'Mañana', n.cuando === 'man')}</div>
  <label class="pl" for="nf-f">Día (toca para elegir en el calendario)</label><input id="nf-f" type="date" data-nf="fecha" value="${esc(n.cuando === 'hoy' ? hoyKey() : n.cuando === 'man' ? fechaMas(hoyKey(), 1) : n.fecha)}">
  <div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap"><label>Hora (opcional) <input type="time" data-nf="hora" value="${esc(n.hora)}"></label><label>Minutos <input type="number" min="5" max="480" step="5" data-nf="min" value="${esc(n.min)}" style="width:90px"></label></div>` : '';
  return `<aside class="ipanel" aria-label="Nuevo"><section class="pcard pform"><div class="ptop"><div><b class="pt">＋ Nuevo</b><div class="nota">Dos preguntas: qué es y de qué área. Lo demás lo llenas después con ✎ Editar.</div></div><button class="pcls2" data-a="iniNuevoCancel" aria-label="Cerrar">✕</button></div>
  <label class="pl" for="nf-n">Nombre</label><input id="nf-n" type="text" data-nf="nombre" maxlength="80" autocomplete="off" placeholder="Cómo lo llamas" value="${esc(n.nombre)}">
  <div class="pl">Qué es</div><div class="pfils">${chip('nfTipo', 'tarea', '📌 Tarea', n.tipo === 'tarea')}${chip('nfTipo', 'proyecto', '🚀 Proyecto', n.tipo === 'proyecto')}${chip('nfTipo', 'idea', '💡 Idea', n.tipo === 'idea')}</div>
  <div class="nota" style="margin-top:6px">${que[n.tipo] || ''}</div>
  <div class="pl">Área</div><div class="pfils">${PROY_AREAS.map(a => chip('nfArea', a, esc(a), !n.otra && n.area === a)).join('')}${chip('nfAreaOtra', 'otra', '＋ Otra', !!n.otra)}</div>
  ${n.otra ? `<label class="pl" for="nf-a">Nombre del área nueva</label><input id="nf-a" type="text" data-nf="areaNueva" maxlength="24" autocomplete="off" placeholder="Ej. Familia" value="${esc(n.areaNueva)}">` : ''}
  <div class="nota" style="margin-top:6px">${n.area === 'Profesional' && !n.otra ? 'Profesional es tu carrera: diplomados, clases, implantes. No es lo mismo que tu trabajo en MegaGen.' : ''}</div>
  <div class="pl">¿Es de tu trabajo en MegaGen?</div><div class="pfils">${chip('nfTrabajo', '0', 'No', !n.trabajo)}${chip('nfTrabajo', '1', '💼 Sí, es de MegaGen', !!n.trabajo)}</div>
  <div class="nota" style="margin-top:6px">${n.trabajo ? (n.tipo === 'tarea' ? 'La tarea sale marcada como de trabajo.' : 'Va a la columna Trabajo y a tu horario de 9 a 6.') : 'Si no es de MegaGen, no entra a tu horario de trabajo.'}</div>
  ${cuando}
  <div class="acc" style="margin-top:12px"><button class="pri" data-a="iniNuevoCrear">Crear</button><button data-a="iniNuevoCancel">Cancelar</button></div></section></aside>`;
}
// Revisión de parados (2026-11-27): proyectos que llevan mucho sin tocarse. Umbrales: idea 30 días, activo 14, investigación 21.
// "Mantener" solo se recuerda en este aparato (no escribe en tu cuenta); "Archivar" usa el archivado de siempre (no borra, se recupera).
let iniParAb = false;
const INI_UMBRAL = { idea: 30, investigacion: 21, activo: 14 };
let iniMant = {}; try { const g = safe.get('tablero-ini-mant', null); if (g && typeof g === 'object') iniMant = g; } catch (_) { }
const iniDiasDesde = k => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(k || '')); if (!m) return null; const a = new Date(+m[1], +m[2] - 1, +m[3]), b = new Date(); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 86400000); };
function iniParados() {
  const hoy = hoyKey();
  return proyLista().map(p => {
    if (p.estado === 'archivado' || p.estado === 'hecho') return null;
    const idea = p.tipo === 'idea' || String(p.estado).startsWith('idea'), inv = p.tipo === 'investigación';
    const um = idea ? INI_UMBRAL.idea : inv ? INI_UMBRAL.investigacion : p.estado === 'activo' ? INI_UMBRAL.activo : null;
    const d = iniDiasDesde(p.ultima_vez); if (um === null || d === null || d <= um) return null;
    if (iniMant[p.id] && iniMant[p.id] > hoy) return null;
    return { p, d, um };
  }).filter(Boolean).sort((a, b) => b.d - a.d);
}
function iniMantener(id) {
  const x = iniParados().find(e => e.p.id === id); const dias = x ? x.um : 14, f = new Date(); f.setDate(f.getDate() + dias);
  iniMant[id] = `${f.getFullYear()}-${pad(f.getMonth() + 1)}-${pad(f.getDate())}`; try { safe.set('tablero-ini-mant', iniMant); } catch (_) { }
  toast(`Se queda. Te lo vuelvo a preguntar en ${dias} días`);
}
function iniParHtml() {
  const l = iniParados();
  return `<aside class="ipanel" aria-label="Revisión de parados"><section class="pcard"><div class="ptop"><div><b class="pt">⏳ Parados</b><div class="nota">Llevan tiempo sin tocarse. Mantener lo deja y te lo vuelve a preguntar más adelante. Archivar no borra nada.</div></div><button class="pcls2" data-a="iniPar" aria-label="Cerrar">✕</button></div>
  ${l.length ? l.map(({ p, d }) => `<div class="ptar ppar"><span class="ptar-t">${esc(p.nombre)} <small class="nota">· ${esc(p.area)} · ${esc(p.estado)} · sin tocar hace ${d} días</small></span><span class="ppar-b"><button data-a="iniMantener" data-v="${esc(p.id)}">Mantener</button><button data-a="proyArchivar" data-v="${esc(p.id)}">🗄 Archivar</button></span></div>`).join('') : '<div class="nota" style="margin-top:8px">Nada parado. Todo se ha tocado a tiempo.</div>'}</section></aside>`;
}
function iniArchHtml() {
  const l = proyLista().filter(p => p.estado === 'archivado').sort((a, b) => String(b.archivado_fecha || '').localeCompare(String(a.archivado_fecha || '')));
  return `<aside class="ipanel" aria-label="Archivados"><section class="pcard"><div class="ptop"><div><b class="pt">🗄 Archivados</b><div class="nota">Archivar no borra nada. Recuperar los regresa a donde estaban.</div></div><button class="pcls2" data-a="iniArch" aria-label="Cerrar">✕</button></div>
  ${l.length ? l.map(p => `<div class="ptar"><span class="ptar-t">${esc(p.nombre)} <small class="nota">· ${esc(p.area)}${p.archivado_fecha ? ' · ' + esc(p.archivado_fecha) : ''}</small></span><span class="ppar-b"><button data-a="proyRecuperar" data-v="${esc(p.id)}">↩ Recuperar</button>${proyElimHtml(p)}</span></div>`).join('') : '<div class="nota" style="margin-top:8px">Nada archivado todavía.</div>'}</section></aside>`;
}
// Secciones plegables en celular (D, 2026-11-27): cada columna se abre o se cierra con su flecha; cerrada deja visible su encabezado y su anillo.
// Por defecto solo está abierta la sección del foco (Trabajo en horario de trabajo, si no Proyectos). Lo que eliges se recuerda en este aparato. En compu no aplica.
let iniPleg = null;   // { clave: true } = cerrada; null = todavía sin elegir (se usa el valor por defecto)
try { const g = safe.get('tablero-ini-pleg', null); if (g && typeof g === 'object') iniPleg = g; } catch (_) { }
let iniPersPend = false;   // hay tareas de hoy por hacer: la sección Personal arranca abierta (si no, esconde el ✓ Listo)
const iniCerrada = (key, foco) => iniPleg ? !!iniPleg[key] : (key !== foco && !(key === 'personal' && iniPersPend));
function iniPlegar(key, foco) {
  if (!iniPleg) { iniPleg = {}; INI_COLS.forEach(k => { iniPleg[k] = k !== foco; }); }
  iniPleg[key] = !iniPleg[key]; try { safe.set('tablero-ini-pleg', iniPleg); } catch (_) { }
}
// Modo enfoque (i4): atenúa todo menos el bloque "Empieza aquí", para cuando se satura. No se guarda: al recargar vuelve a verse todo. Escape también sale.
let iniFoco = false;
// Escape ahora lo maneja volverAtras() en app.js
function iniColOrden() {
  const d = proyOrdenDoc(), l = d && Array.isArray(d.columnas) ? d.columnas.filter(k => INI_COLS.includes(k)) : [];
  return l.concat(INI_COLS.filter(k => !l.includes(k)));
}
function iniColMover(key, destino) {
  const l = iniColOrden(), de = l.indexOf(key); if (de < 0) return;
  destino = Math.max(0, Math.min(l.length - 1, destino));
  if (destino === de) { toast(destino === 0 ? 'Ya es la primera' : 'Ya es la última'); return; }
  l.splice(de, 1); l.splice(destino, 0, key);
  const doc = { ...(proyOrdenDoc() || {}), id: 'orden' };
  iniUndo = { col: 'columnas', antes: Array.isArray(doc.columnas) ? doc.columnas.slice() : null };
  doc.columnas = l;
  proyEncola('inicio/orden', 'inicio-orden', doc);
}
// Arrastrar el encabezado de una columna a otra (solo compu; en celular se usan los botones)
document.addEventListener('dragstart', e => {
  const h = e.target.closest && e.target.closest('.icol-h[data-colkey]'); if (!h) return;
  iniArr = { id: h.dataset.colkey, col: '__cols' };
  e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', h.dataset.colkey); } catch (_) { }
  const c = h.closest('.icol'); if (c) c.classList.add('arr');
});
document.addEventListener('dragover', e => {
  const c = e.target.closest && e.target.closest('.icol[data-key]'); if (!c || !iniArr || iniArr.col !== '__cols') return;
  e.preventDefault(); e.dataTransfer.dropEffect = 'move';
  document.querySelectorAll('.icol.sobre').forEach(n => { if (n !== c) n.classList.remove('sobre'); });
  if (c.dataset.key !== iniArr.id) c.classList.add('sobre');
});
document.addEventListener('drop', e => {
  const c = e.target.closest && e.target.closest('.icol[data-key]'); if (!c || !iniArr || iniArr.col !== '__cols') return;
  e.preventDefault();
  const a = iniArr; iniArr = null; iniLimpiaArr(); document.querySelectorAll('.icol.arr,.icol.sobre').forEach(n => n.classList.remove('arr', 'sobre'));
  if (c.dataset.key === a.id) return;
  iniColMover(a.id, iniColOrden().indexOf(c.dataset.key)); render();
});
document.addEventListener('change', e => { const t = e.target; if (t && t.dataset && t.dataset.ini === 'mover' && proySel) { iniMover(proySel, Number(t.value)); render(); } });
// Fila de prioridad en el panel: posición, Subir, Bajar, Mover a… y Deshacer (sirve igual con mouse que con el dedo)
function iniFilaPrioridad(p) {
  if (p.estado !== 'activo' || (est.proyHechos || {})[p.id] || proyEditando()) return '';
  const l = iniLista(!!p.trabajo), pos = l.findIndex(x => x.id === p.id); if (pos < 0) return '';
  const nom = p.trabajo ? 'Trabajo' : 'Proyectos';
  return `<section class="ipri"><div class="pk">Prioridad en ${nom}</div><div>Posición <b>${pos + 1}</b> de ${l.length}. Arriba es lo más prioritario.</div>
  <div class="acc"><button data-a="iniSubir" data-v="${esc(p.id)}">▲ Subir</button><button data-a="iniBajar" data-v="${esc(p.id)}">▼ Bajar</button>
  <select data-ini="mover" aria-label="Mover a la posición">${l.map((_, k) => `<option value="${k}"${k === pos ? ' selected' : ''}>Mover a la posición ${k + 1}</option>`).join('')}</select>
  ${iniUndo ? `<button data-a="iniDeshacer">↶ Deshacer</button>` : ''}</div></section>`;
}

// ¿Hay mouse? Solo entonces las tarjetas y encabezados se arrastran (en táctil el arrastre estorba al desplazarte; ahí se usan los botones)
const iniFino = () => { try { return !!(window.matchMedia && matchMedia('(pointer:fine)').matches); } catch (_) { return true; } };
// ---------- Arrastrar y soltar con el mouse (i3, solo compu) ----------
// Mover dentro de la misma columna guarda igual que Subir/Bajar (inicio/orden, con Deshacer). Entre columnas NO mueve:
// pasar de Trabajo a Proyectos cambia la marca "trabajo" del proyecto y eso se hace con Editar, no arrastrando.
// En celular no hay arrastre: se usan Subir, Bajar y Mover a… del panel.
let iniArr = null;   // { id, col } de lo que se está arrastrando
function iniLimpiaArr() { document.querySelectorAll('.idrag.arr,.idrag.sobre,.icol.arr,.icol.sobre').forEach(n => n.classList.remove('arr', 'sobre')); }
document.addEventListener('dragstart', e => {
  const d = e.target.closest && e.target.closest('.idrag'); if (!d) return;
  iniArr = { id: d.dataset.id, col: d.dataset.col };
  e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', d.dataset.id); } catch (_) { }
  d.classList.add('arr');
});
document.addEventListener('dragover', e => {
  const d = e.target.closest && e.target.closest('.idrag'); if (!d || !iniArr) return;
  if (d.dataset.col !== iniArr.col) return;   // otra columna: no se puede soltar aquí
  e.preventDefault(); e.dataTransfer.dropEffect = 'move';
  document.querySelectorAll('.idrag.sobre').forEach(n => { if (n !== d) n.classList.remove('sobre'); });
  if (d.dataset.id !== iniArr.id) d.classList.add('sobre');
});
document.addEventListener('drop', e => {
  const d = e.target.closest && e.target.closest('.idrag'); if (!d || !iniArr) return;
  e.preventDefault();
  const a = iniArr; iniArr = null; iniLimpiaArr();
  if (d.dataset.col !== a.col || d.dataset.id === a.id) return;
  const p = proyPorId(a.id); if (!p) return;
  const dest = iniLista(!!p.trabajo).findIndex(x => x.id === d.dataset.id);
  if (dest >= 0) { iniMover(a.id, dest); render(); }
});
document.addEventListener('dragend', () => { iniArr = null; iniLimpiaArr(); });   // soltar fuera de una tarjeta de su columna no mueve nada

function iniCuando(f) { const h = hoyKey(); if (f === h) return 'Para hoy'; if (f === fechaMas(h, 1)) return 'Para mañana'; if (f < h) return 'Era para el ' + f.slice(8, 10) + '/' + f.slice(5, 7) + ' (ya pasó)'; return 'Para el ' + f.slice(8, 10) + '/' + f.slice(5, 7); }
function iniTarjetaProyecto(p, i) {
  const paso = String(p.siguiente_paso || '').trim();
  const col = p.trabajo ? 'trabajo' : 'proyectos';
  // Subir y Bajar van EN la tarjeta (se ven en celular y con teclado; en compu con mouse se arrastra). Arrastrar solo con mouse: en pantallas táctiles estorbaría al desplazarte.
  const mv = `<span class="imv"><button data-a="iniSubir" data-v="${esc(p.id)}" aria-label="Subir ${esc(p.nombre)}">▲</button><button data-a="iniBajar" data-v="${esc(p.id)}" aria-label="Bajar ${esc(p.nombre)}">▼</button></span>`;
  if (iniSigue === p.id && !paso) return iniSigueHtml(p);
  // Pulido 16-dic: ✓ Listo va DENTRO de la tarjeta (abajo a la derecha). Sin paso: renglón tenue "+ Agregar siguiente paso" que abre ¿Qué sigue? ahí mismo
  // Tarea del paso: una tarea abierta de este proyecto que se llama igual que el paso (si trae liga, el paso mismo es la liga)
  const tPaso = paso && typeof proyTareasDe === 'function' ? proyTareasDe(p.id).find(t => !['hecho', 'archivada'].includes(t.estado) && normTit(t.titulo) === normTit(paso)) : null;
  // Rediseño 17-dic: la liga va EN la actividad. Si el paso tiene liga, tocar el paso te lleva ahí; tocar el nombre abre la página del proyecto.
  const conLiga = !!(tPaso && typeof ligaUrl === 'function' && ligaUrl(tPaso));
  const ok = paso ? `<div class="icd-acc"><button type="button" class="icd-ok ilisto" data-a="pasoListo" data-v="${esc(p.id)}" aria-label="Marcar como hecho: ${esc(paso)}">✓ Listo</button></div>` : `<button type="button" class="icd-add" data-a="iniSigueAbre" data-v="${esc(p.id)}" aria-label="Agregar el siguiente paso de ${esc(p.nombre)}">+ Agregar siguiente paso</button>`;
  const meta = `${paso && p.porque ? `<span class="icd-p">🎯 ${esc(p.porque)}</span>` : ''}${paso && p.para_cuando ? `<span class="icd-c${p.para_cuando < hoyKey() ? ' tarde' : ''}">📅 ${esc(iniCuando(p.para_cuando))}</span>` : ''}`;
  const cuerpo = conLiga
    ? `<button type="button" class="icd-ed" data-a="proySel" data-v="${esc(p.id)}" aria-label="Abrir el proyecto ${esc(p.nombre)}"><span class="icd-n">${esc(p.nombre)} <span class="icd-ab" aria-hidden="true">›</span></span></button><span class="icd-x">${tituloLiga(tPaso, esc(paso))}</span>${meta}`
    : `<button type="button" class="icd-ed" data-a="proySel" data-v="${esc(p.id)}"><span class="icd-n">${esc(p.nombre)} <span class="icd-ab" aria-hidden="true">›</span></span>${paso ? `<span class="icd-x">${esc(paso)}</span>` : ''}${meta}</button>`;
  return `<div class="idrag" ${iniFino() ? 'draggable="true" ' : ''}data-id="${esc(p.id)}" data-col="${col}"><div class="icd icard${i === 0 && paso ? ' top' : ''}${paso ? '' : ' vacio'}">${cuerpo}${ok}</div>${mv}</div>`;
}
// Después de ✓ Listo, si el proyecto no tiene tarea que siga: la tarjeta pregunta "¿Qué sigue?" ahí mismo (clase pform: sincronizar no borra lo que escribes)
function iniSigueHtml(p) {
  return `<div class="icd isigue pform"><label class="icd-p" for="sig-${esc(p.id)}">¿Qué sigue en ${esc(p.nombre)} y para qué?</label><input id="sig-${esc(p.id)}" maxlength="300" placeholder="Ej.: Pedir el precio a Gerardo, para cotizar"><div class="bc-r"><button type="button" class="icd-ok" data-a="iniSigueOk" data-v="${esc(p.id)}">Guardar</button><button type="button" class="pfil" data-a="iniSigueLuego" data-v="${esc(p.id)}">Después</button></div></div>`;
}
function iniSigueOk(id) {
  const inp = document.getElementById('sig-' + id), txt = String(inp && inp.value || '').trim().slice(0, 300), p = proyPorId(id);
  if (!txt) { toast('Escribe el paso, o toca Después'); return; }
  if (p) proyGuardaDoc({ ...p, siguiente_paso: txt, ultima_vez: hoyKey() });
  iniSigue = null; toast('Siguiente paso guardado ✓');
}

// Anillo chico de una columna (cada columna avanza a su ritmo: Trabajo y Personal se reinician cada día; Proyectos es avance largo; Ideas no tiene anillo)
function iniAnillo(D, N) {
  const r = 17, C = 2 * Math.PI * r, off = N ? C * (1 - Math.min(1, D / N)) : C;
  return `<div class="icr" role="img" aria-label="${N ? `${D} de ${N}` : 'sin medir'}"><svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="${r}" fill="none" stroke="var(--line)" stroke-width="5"/><circle cx="23" cy="23" r="${r}" fill="none" stroke="var(--a)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/></svg><b>${N ? D : '–'}</b></div>`;
}
const iniResumen = (anillo, texto) => `<div class="icol-r">${anillo}<span class="nota">${texto}</span></div>`;

// key = trabajo | proyectos | personal | ideas. Con más de 3 tarjetas, "+ N más" se despliega (y vuelve a cerrarse con "Mostrar menos").
function iniColumna(key, titulo, icono, color, tarjetas, vacio, resumen, foco) {
  const abierto = !!iniAbierto[key], mas = tarjetas.length - INI_MAX, cerrada = iniCerrada(key, foco);
  const vis = tarjetas.slice(0, (abierto && key !== 'ideas') ? tarjetas.length : INI_MAX).join('');
  const ord = iniColOrden(), pos = ord.indexOf(key), n = ord.length;
  const flechas = `<span class="icol-mv"><button data-a="iniColIzq" data-v="${key}" aria-label="Mover la columna ${esc(titulo)} antes"${pos === 0 ? ' disabled' : ''}><span class="hz">◀</span><span class="vt">▲</span></button><button data-a="iniColDer" data-v="${key}" aria-label="Mover la columna ${esc(titulo)} después"${pos === n - 1 ? ' disabled' : ''}><span class="hz">▶</span><span class="vt">▼</span></button></span>`;
  const tg = `<button class="icol-tg" data-a="iniPleg" data-v="${key}" aria-expanded="${!cerrada}" aria-label="${cerrada ? 'Abrir' : 'Cerrar'} la sección ${esc(titulo)}">${cerrada ? '▾' : '▴'}</button>`;
  return `<section class="icol${cerrada ? ' cerrada' : ''}" data-key="${key}" style="--a:${color}"><div class="icol-h" ${iniFino() ? 'draggable="true" ' : ''}data-colkey="${key}" title="Arrastra para cambiar el orden de las columnas"><span aria-hidden="true">${icono}</span>${esc(titulo)}<small>${tarjetas.length}</small>${flechas}${tg}</div>${resumen || ''}${vis || `<div class="nota">${vacio}</div>`}${mas > 0 ? (key === 'ideas' ? '' : `<button class="imas" data-a="iniMas" data-v="${key}" aria-expanded="${abierto}">${abierto ? 'Mostrar menos' : `+ ${mas} más`}</button>`) : ''}</section>`;
}
const iniTarjetaIdea = p => `<button class="iidea" data-a="proySel" data-v="${esc(p.id)}"><span>${esc(p.nombre)}</span><span class="ibadge" title="Camino a proyecto">${proyIdeaN(p)}/3</span></button>`;

let iniHeroAb = false;   // la banda de "siguiente paso" vacía arranca plegada
function iniHero(real, m) {
  const c = proyCola(m), p = c.cola[0], { D, N } = proyAvance(real, m), C = 213.6, off = N ? Math.round(C * (1 - D / N)) : C;
  const anillo = `<div class="iring" role="img" aria-label="${D} de ${N} actividades de hoy"><svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="34" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="42" cy="42" r="34" fill="none" stroke="var(--now)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${off}"/></svg><b>${D}<small>de ${N}</small></b></div>`;
  if (!p) {
    const t = c.trab ? 'No tienes pasos de trabajo anotados' : c.hechos ? 'Hiciste los pasos de hoy' : 'Ningún proyecto activo tiene siguiente paso';
    const s = (c.trab ? 'Toca un proyecto de Trabajo y escribe su siguiente paso. Aquí saldrá primero.' : c.hechos ? 'Lo demás es tiempo tuyo, sin culpa.' : 'Toca un proyecto y escribe su siguiente paso.') + ` El aro: actividades de hoy.`;
    const eb = c.hechos && !c.trab ? 'DESCANSA' : c.trab ? 'HORARIO DE TRABAJO' : 'SIN PASO ANOTADO';
    // Sin siguiente paso la banda no se usa: queda en una línea y se despliega al tocarla
    if (!iniHeroAb) return `<button type="button" class="ihero-min" data-a="iniHeroTog" aria-expanded="false"><span class="ieb">${eb}</span><span class="nota">${D} de ${N} actividades de hoy</span><span class="him-f" aria-hidden="true">▾</span></button>`;
    return `<section class="ihero">${anillo}<div><div class="ieb">${eb}</div><h2>${t}</h2><div class="nota">${s}</div><button type="button" class="pfil ihero-ocultar" data-a="iniHeroTog" aria-expanded="true">Ocultar ▴</button></div></section>`;
  }
  const sig = c.cola[1];
  return `<section class="ihero">${anillo}<div><div class="ieb">EMPIEZA AQUÍ · ${c.trab ? 'TRABAJO' : 'PROYECTOS'}</div><h2>${esc(p.siguiente_paso)}</h2><div class="nota">${esc(p.nombre)} · ${esc(p.area)}</div></div><div class="iacts"><button class="pri" data-a="pasoListo" data-v="${esc(p.id)}">✓ Listo</button>${sig ? `<button data-a="pasoLuego" data-v="${esc(p.id)}">Ahora no</button>` : ''}</div></section>`;
}

// Aviso fijo: lo que todavía NO está en tu cuenta (tareas nuevas y cambios en cola). Se queda visible hasta que suba; no depende de un aviso breve.
function sinSubirHtml() {
  const t = (est.notasTarea || []).filter(n => !n.enviada).length, p = (typeof proyPend === 'function') ? proyPend().length : 0, n = t + p;
  if (!n) return '';
  const sesion = !!(window.SB && SB.activo() && SB.conSesion()), off = navigator.onLine === false;
  const motivo = !sesion ? 'Entra a tu cuenta para subirlas.' : off ? 'Sin internet: se suben solas al volver.' : 'Se reintenta sola cada pocos segundos.';
  return `<section class="bcard" role="status" aria-label="Pendientes por subir"><div class="bc-h"><b>⏳ ${n} sin subir a tu cuenta</b> <span class="nota">Están solo en este aparato. ${motivo}</span></div><div class="acc"><button class="pri" data-a="sinSubir">${sesion ? 'Subir ahora' : 'Entrar a mi cuenta'}</button></div></section>`;
}
// ---------- De Claude: lo que hicieron las rutinas (riego, ideas de Muse, revisiones). Documentos claude/<id> ----------
// Formato: { id, titulo, detalle, fuente, fecha (ISO), estado: 'nuevo' | 'visto' | 'respondida', actualizado }. "✓ Visto" lo quita de aquí; no se borra nada.
// Aviso que pide una decisión: agrega decision: { pregunta?, opciones: [{ id, texto }] }. La tarjeta muestra un botón por opción; al tocar uno se guarda
// respuesta: { opcion, texto, en (ISO) } y estado 'respondida' en el mismo documento (con Deshacer). Claude lo lee en su próxima revisión.
let dcPleg = null;
function dcLista() {
  const m = new Map(); (datos.deClaude || []).forEach(x => { if (x && x.id) m.set(x.id, x); });
  proyPend().filter(x => x.path && x.path.startsWith('claude/')).forEach(x => m.set(x.data.id, x.data));
  return Array.from(m.values()).filter(x => x.titulo && !['visto', 'archivado', 'respondida'].includes(x.estado)).sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));
}
function dcVisto(id) {
  const x = (datos.deClaude || []).find(y => y && y.id === id); if (!x) return;
  proyEncola('claude/' + id, 'claude-' + id, { ...x, estado: 'visto', visto_en: new Date().toISOString() });
  toast('Listo, ya lo viste');
}
function dcResponde(id, op) {
  const x = (datos.deClaude || []).find(y => y && y.id === id) || dcLista().find(y => y.id === id); if (!x || !x.decision || x.respuesta) return;
  const o = (x.decision.opciones || []).find(p => p && p.id === op); if (!o) return;
  const antes = { ...x };
  proyEncola('claude/' + id, 'claude-' + id, { ...x, estado: 'respondida', respuesta: { opcion: o.id, texto: o.texto, en: new Date().toISOString() } });
  toast('Listo: ' + o.texto);
  undoOfrece('Respondiste: ' + o.texto, async () => { const a = { ...antes }; delete a.respuesta; proyEncola('claude/' + id, 'claude-' + id, a); });
}
function dcHtml() {
  const l = dcLista(); if (!l.length) return '';
  const cuando = f => { const d = new Date(f); return isNaN(d) ? '' : d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' }); };
  const dcBotones = x => (x.decision && Array.isArray(x.decision.opciones) && x.decision.opciones.length && !x.respuesta)
    ? x.decision.opciones.map((o, i) => `<button type="button" class="pfil${i === 0 ? ' pri' : ''}" data-a="dcResp" data-v="${esc(x.id)}|${esc(o.id)}">${esc(o.texto)}</button>`).join('')
    : `<button type="button" class="pfil" data-a="dcVisto" data-v="${esc(x.id)}">✓ Visto</button>`;
  const una = x => `<div class="bc-n"><div class="bc-t">${esc(x.titulo)}</div>${x.decision && x.decision.pregunta ? `<div class="dc-q"><b>${esc(x.decision.pregunta)}</b></div>` : ''}${x.detalle ? `<div class="nota dc-d">${esc(String(x.detalle).slice(0, 400))}</div>` : ''}<div class="bc-r"><span class="nota">${esc(x.fuente || 'Claude')}${x.fecha ? ' · ' + esc(cuando(x.fecha)) : ''}</span>${dcBotones(x)}</div></div>`;
  const abierta = dcPleg === null ? true : dcPleg === false;
  const tit = `🤖 De Claude · ${l.length} ${l.length > 1 ? 'cosas nuevas' : 'cosa nueva'}`;
  if (!abierta) return `<section class="bcard" aria-label="De Claude"><button type="button" class="bc-sum" data-a="dcPleg" data-v="abrir" aria-expanded="false"><b>${tit}</b><span class="nota">Ver ▾</span></button></section>`;
  return `<section class="bcard" aria-label="De Claude"><button type="button" class="bc-sum" data-a="dcPleg" data-v="cerrar" aria-expanded="true"><b>${tit}</b><span class="nota">Ocultar ▴</span></button>${l.slice(0, 3).map(una).join('')}${l.length > 3 ? `<div class="nota">+ ${l.length - 3} más al marcar estas</div>` : ''}</section>`;
}
// ---------- Ideas (ideas/<id>): las fichas de Muse y las semillas. Nunca se borran: las que vencen se congelan ----------
let iniIdeaAb = null;   // idea abierta (muestra su primer paso)
const iniIdeasVivas = () => (datos.ideas || []).filter(i => i && i.id && i.titulo && !['congelada', 'convertida'].includes(i.estado)).sort((a, b) => String(a.vence || '9999').localeCompare(String(b.vence || '9999')) || String(b.fecha || '').localeCompare(String(a.fecha || '')));
// Nombre corto: lo que va antes de ":" o "(" ; si no hay, las primeras palabras (sin partir una palabra a la mitad)
function ideaCorto(i) {
  const t = String(i.titulo || '').replace(/…$/, '').trim(), c = t.split(/[:(«]/)[0].trim();
  const b = c.length >= 4 ? c : t; if (b.length <= 55) return b;
  const cut = b.slice(0, 55), sp = cut.lastIndexOf(' '); return (sp > 25 ? cut.slice(0, sp) : cut) + '…';
}
const ideaDias = f => { if (!f) return null; const [y, m, d] = String(f).split('-').map(Number); if (!y) return null; const h = hoyKey().split('-').map(Number); return Math.round((new Date(y, m - 1, d) - new Date(h[0], h[1] - 1, h[2])) / 864e5); };
const ideaAviso = i => { const d = ideaDias(i.vence); return d !== null && d <= 7 ? (d <= 0 ? 'se congela hoy' : d === 1 ? 'se congela mañana' : 'se congela en ' + d + ' días') : ''; };
function iniTarjetaIdeaN(i) {
  const ab = iniIdeaAb === i.id, st = !!i.importante, corto = ideaCorto(i), av = ideaAviso(i);
  const tipoTag = { cat: '<span class="iid-tag iid-k">✨ Inspiración</span>', apr: '<span class="iid-tag iid-k">🎓 Aprendizaje</span>' }[ideaTipo(i)] || '';
  const tags = tipoTag + (Array.isArray(i.etiquetas) ? i.etiquetas : []).filter(x => x !== 'aprendizaje' && x !== 'catalogo').slice(0, 3).map(x => '<span class="iid-tag">' + esc(String(x).replace(/-/g, ' ')) + '</span>').join('');
  const largo = ab && corto.replace(/…$/, '') !== String(i.titulo || '').trim() ? `<span class="iid-full">${esc(i.titulo)}</span>` : '';
  const btn = `<div class="iid-r"><button type="button" class="iidea iidea-n" data-a="iniIdea" data-v="${esc(i.id)}" aria-expanded="${ab}"><span class="iid-t">${esc(corto)}</span>${i.primer_paso ? `<span class="iid-p">▸ ${esc(i.primer_paso)}</span>` : ''}${tags || av ? `<span class="iid-m">${tags}${av ? `<span class="iid-av">❄ ${esc(av)}</span>` : ''}</span>` : ''}${largo}</button><button type="button" class="iid-star${st ? ' on' : ''}" data-a="ideaEstrella" data-v="${esc(i.id)}" aria-pressed="${st}" aria-label="${st ? 'Quitar de las que me importan' : 'Me interesa'}: ${esc(corto)}">${st ? '⭐' : '☆'}</button></div>`;
  const k = ideaTipo(i);
  if (!ab) return `<div class="iid-w k-${k}">${btn}</div>`;
  const preg = ideaProyPreg === i.id;
  const acc = preg
    ? `<div class="iid-acc"><span class="nota">¿Crear el proyecto “${esc(ideaNombre(i))}”${i.primer_paso ? ' con su primer paso' : ''}? La idea queda guardada y ligada.</span><button type="button" class="icd-ok" data-a="ideaProySi" data-v="${esc(i.id)}">Sí, crear</button><button type="button" class="pfil" data-a="ideaProy" data-v="${esc(i.id)}">No</button></div>`
    : `<div class="iid-acc"><button type="button" class="pfil" data-a="ideaTarea" data-v="${esc(i.id)}">→ Hacer tarea</button><button type="button" class="pfil" data-a="ideaProy" data-v="${esc(i.id)}">→ Hacer proyecto</button><button type="button" class="pfil" data-a="ideaCongelar" data-v="${esc(i.id)}">❄ Congelar</button></div>`;
  return `<div class="iid-w k-${k}">${btn}${acc}</div>`;
}
function ideaEstrella(id) {   // ⭐ Me interesa: sube la idea arriba. Se guarda en ideas/<id> como importante
  const i = (datos.ideas || []).find(x => x && x.id === id); if (!i) return;
  const nueva = !i.importante; ideaCambia(id, { importante: nueva });
  toast(nueva ? '⭐ Subió arriba' : 'Ya no está entre las que me importan');
}
// ---------- Jardín de ideas: panel propio con TODAS las ideas (vivas, congeladas, por tipo). El Inicio solo muestra 3 y un botón para abrirlo ----------
let iniCongAb = false;
let ideasFil = null, ideasTodas = false;   // ideasFil se lee de lo guardado la primera vez que abres Ideas   // filtro por tipo (se recuerda) y si se ven todas o solo las primeras
const IDEAS_MAX = 12;
const ideaTipo = i => { const t = String(i.tipo || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), e = Array.isArray(i.etiquetas) ? i.etiquetas : []; return t === 'catalogo' || e.includes('catalogo') ? 'cat' : t === 'aprendizaje' || e.includes('aprendizaje') ? 'apr' : 'idea'; };
function vistaIdeas() {   // apartado propio: UNA lista (arriba las que se congelan primero) y, aparte, las congeladas
  const todasV = iniIdeasVivas(), cuenta = { idea: 0, cat: 0, apr: 0 }; todasV.forEach(i => cuenta[ideaTipo(i)]++);
  if (ideasFil === null) ideasFil = safe.get('tablero-ideas-fil', 'idea');
  if (!['idea', 'cat', 'apr', 'todas'].includes(ideasFil)) ideasFil = 'idea';
  const vivas = ideasFil === 'todas' ? todasV : todasV.filter(i => ideaTipo(i) === ideasFil), cong = (datos.ideas || []).filter(i => i && i.id && i.titulo && i.estado === 'congelada');
  const semillas = ['idea', 'todas'].includes(ideasFil) ? (typeof proyLista === 'function' ? proyLista() : []).filter(p => p.estado === 'idea semilla') : [];
  const n = vivas.length + semillas.length, listas = semillas.filter(p => proyIdeaN(p) === 3).length;
  const imp = vivas.filter(i => i.importante), resto = vivas.filter(i => !i.importante), pron = vivas.filter(i => { const d = ideaDias(i.vence); return d !== null && d <= 7; }).length;
  const prim = vivas.map(i => i.vence).filter(Boolean).sort()[0], fm = f => f ? f.slice(8, 10) + '/' + f.slice(5, 7) : '';
  const aviso = pron ? ` · <b>${pron} se congela${pron > 1 ? 'n' : ''} en 7 días o menos</b>` : prim ? ` · la primera se congela el ${fm(prim)}` : '';
  const sub = txt => `<div class="pk">${txt}</div>`;
  const lista = semillas.map(iniTarjetaIdea).concat(imp.length ? [sub('⭐ Las que me importan · ' + imp.length)].concat(imp.map(iniTarjetaIdeaN), resto.length ? [sub('Las demás · ' + resto.length)] : []) : [], resto.map(iniTarjetaIdeaN));
  const cg = i => `<div class="iid-w"><div class="iidea iidea-n"><span>${esc(i.titulo)}<span class="nota iid-x">Congelada${i.congelado_fecha ? ' el ' + esc(i.congelado_fecha) : ''}</span></span></div><div class="iid-acc"><button type="button" class="pfil" data-a="ideaDescongelar" data-v="${esc(i.id)}">☀ Regresar a mis ideas</button></div></div>`;
  const nSem = (typeof proyLista === 'function' ? proyLista() : []).filter(p => p.estado === 'idea semilla').length;
  const fch = (k, t, c) => `<button type="button" class="pfil ifk-${k}${ideasFil === k ? ' on' : ''}" data-a="ideasFil" data-v="${k}" aria-pressed="${ideasFil === k}">${t} <small>${c}</small></button>`;
  const filtros = `<div class="pbar ideas-fil" role="group" aria-label="Qué ver">${fch('idea', '💡 Ideas', cuenta.idea + nSem)}${fch('cat', '✨ Inspiración', cuenta.cat)}${fch('apr', '🎓 Aprendizajes', cuenta.apr)}${fch('todas', 'Todas', todasV.length + nSem)}</div>`;
  const filas = lista.filter(x => !String(x).startsWith('<div class="pk">')).length;
  let vistos = 0; const corta = ideasTodas ? lista : lista.filter(x => { if (String(x).startsWith('<div class="pk">')) return vistos < IDEAS_MAX; return ++vistos <= IDEAS_MAX; });
  const verTodas = !ideasTodas && filas > IDEAS_MAX ? `<div class="acc" style="margin-top:10px"><button type="button" class="pfil" data-a="ideasTodas">Ver todas (${filas})</button></div>` : '';
  return `<section class="pcard ideas-v" aria-label="Ideas"><div class="ptop"><div><b class="pt">💡 Ideas</b><div class="nota">${n} viva${n === 1 ? '' : 's'} aquí${listas ? ` · ${listas} lista${listas > 1 ? 's' : ''} para pasar a Proyectos` : ''}${aviso}. Marca con ☆ las que te importan. Nada se borra.</div></div></div>
  ${filtros}
  ${corta.length ? corta.join('') + verTodas : '<div class="nota" style="margin-top:8px">Nada en este filtro por ahora.</div>'}
  ${cong.length ? `<details class="esp"${iniCongAb ? ' open' : ''} data-cong="1"><summary>❄ Congeladas <small>${cong.length}</small></summary>${cong.map(cg).join('')}</details>` : ''}</section>`;
}
document.addEventListener('toggle', e => { if (e.target && e.target.dataset && e.target.dataset.cong) iniCongAb = e.target.open; }, true);
// ---------- Botones de las ideas: nada se borra. La idea queda guardada con a dónde se fue (convertida_en) o congelada ----------
let ideaProyPreg = null;   // idea que pregunta "¿Crear el proyecto?" antes de crearlo
const ideaNombre = i => { const t = String(i.titulo || '').replace(/…$/, '').trim(), c = t.split(/[:(]/)[0].trim(); return (c.length >= 4 ? c : t).slice(0, 60); };
const ideaArea = i => { const e = Array.isArray(i.etiquetas) ? i.etiquetas : []; return e.some(x => ['megagen', 'consultorio', 'clientes-crm', 'contenido-redes'].includes(x)) ? 'Profesional' : e.includes('compras') || e.includes('cafe') ? 'Yo' : 'Conocimiento'; };
function ideaCambia(id, cambios) {   // se ve ya en la pantalla y se manda a ideas/<id> con la cola de siempre (sin internet espera)
  const i = (datos.ideas || []).find(x => x && x.id === id); if (!i) return null;
  Object.assign(i, cambios); safe.set('tablero-datos', datos);
  proyEncola('ideas/' + id, 'idea-' + id, { ...i });
  if (iniIdeaAb === id) iniIdeaAb = null;
  return i;
}
function ideaATarea(id) {
  const i = (datos.ideas || []).find(x => x && x.id === id); if (!i) return;
  const tid = 'n' + Date.now().toString(36), titulo = String(i.primer_paso || ideaNombre(i)).trim().slice(0, 120);
  est.notasTarea = est.notasTarea || [];
  est.notasTarea.push({ id: tid, titulo, original: titulo, ts: Date.now(), enviada: false, min: 30, prioridad: 3, fecha: hoyKey(), hora: '', area: ideaArea(i), trabajo: false, sinFecha: false, sinHora: true, lectura: 'entendida' });
  guardar(); enviarNotasTarea().then(() => enviarPendientes());
  ideaCambia(id, { estado: 'convertida', estado_antes: i.estado || 'viva', convertida_en: 'tareas/' + tid, convertida_fecha: hoyKey() });
  toast('Ya es tarea de hoy. La idea queda guardada');
}
function ideaAProyecto(id) {
  const i = (datos.ideas || []).find(x => x && x.id === id); if (!i) return;
  const nombre = ideaNombre(i), usados = new Set(proyLista().map(p => p.id)); let pid = iniSlug(nombre), k = 2; const base = pid; while (usados.has(pid)) pid = base + '-' + (k++);
  proyGuardaDoc({ id: pid, nombre, area: ideaArea(i), tipo: 'proyecto', estado: 'activo', trabajo: false, siguiente_paso: String(i.primer_paso || '').trim().slice(0, 300), porque: '', falta_saber: '', potencia: null, importancia: null, conexiones: [], ultima_vez: hoyKey(), origen: 'idea ' + id, idea: 'ideas/' + id });
  // Aviso para la pasada de la noche: agrega la fila en Proyectos vivos del Sheet (la app no escribe en el Sheet)
  proyEncola('bandeja/proy-' + pid, 'bandeja-proy-' + pid, { id: 'proy-' + pid, texto: `Proyecto nuevo desde una idea: ${nombre}. Agregar su fila en Proyectos vivos.`, origen: 'app', fecha: new Date().toISOString(), estado: 'nueva', destino: 'proyectos/' + pid });
  ideaCambia(id, { estado: 'convertida', estado_antes: i.estado || 'viva', convertida_en: 'proyectos/' + pid, convertida_fecha: hoyKey() });
  ideaProyPreg = null; proySel = pid; vistaSel = 'proy'; if (typeof proyVer !== 'undefined') proyVer = 'lista'; toast('Proyecto creado. La idea queda guardada y ligada');
}
function ideaDescongelar(id) {   // la idea vuelve al jardín con 30 días más; Deshacer la regresa a congelada
  const i = (datos.ideas || []).find(x => x && x.id === id); if (!i) return;
  const antes = { estado: i.estado, vence: i.vence };
  ideaCambia(id, { estado: i.estado_antes && !['congelada', 'convertida'].includes(i.estado_antes) ? i.estado_antes : 'viva', vence: fechaMas(hoyKey(), 30) });
  if (typeof undoOfrece === 'function') undoOfrece('Idea de vuelta en el jardín', () => { ideaCambia(id, antes); render(); });
}
function ideaCongelar(id) {
  const i = (datos.ideas || []).find(x => x && x.id === id); if (!i) return;
  ideaCambia(id, { estado: 'congelada', estado_antes: i.estado || 'viva', congelado_fecha: hoyKey(), congelado_por: 'Luis (app)' });
  if (typeof undoOfrece === 'function') undoOfrece('Idea congelada', () => { ideaCambia(id, { estado: i.estado_antes || 'viva' }); render(); });
  else toast('Congelada. No se borró');
}
function vistaInicio() {
  const m = ahoraMin(), dia = construirDia(m), real = dia.items.filter(i => i.tipo !== 'ctx');
  const todos = proyLista(), hechos = est.proyHechos || {};
  const trab = iniLista(true), proy = iniLista(false);
  const ideasN = iniIdeasVivas(), idsN = new Set(ideasN.map(i => i.id));
  const ideas = todos.filter(p => p.estado === 'idea semilla' && !(p.copia_en && idsN.has(String(p.copia_en).replace(/^ideas\//, ''))));   // ideas creadas con ＋ Nuevo (viven en proyectos/); las que ya tienen copia en ideas/ no se repiten
  const ideasCong = (datos.ideas || []).filter(i => i && i.estado === 'congelada').length;
  // Personal y rutina: lo de hoy que ya calcula Mi día (comida, gym, cena, súper…) y las tareas, en orden de hora
  const rut = real.filter(i => (i.tipo === 'base' || i.tipo === 'tarea') && i.id !== 'pregunta' && i.fin > i.ini);
  const esT = i => i.tipo === 'tarea' && !!i.trabajo;   // una tarea marcada "es de MegaGen" va a la columna Trabajo (y sigue saliendo en Hoy)
  const tarT = rut.filter(i => esT(i) && !hecho(i) && i.fin > m).concat(real.filter(i => i.tipo === 'cal' && i.trabajo && i.fin > m)).sort((a, b) => a.ini - b.ini)
    .map(i => i.tipo === 'cal' ? `<div class="icd per"><span class="icd-x">📅 ${esc(i.titulo)}</span><span class="icd-p">${fmt(i.ini)}–${fmt(i.fin)}</span>${btnListoCal(i.titulo, i.fecha, i.tareaId)}</div>` : `<div class="icd per"><span class="icd-x">${tituloLiga(i)}</span><span class="icd-p">${fmt(i.ini)}–${fmt(i.fin)}</span>${accTarea(i)}</div>`);
  const per = rut.filter(i => !esT(i) && !hecho(i) && i.fin > m).sort((a, b) => a.ini - b.ini)
    .map(i => i.tipo === 'tarea' ? `<div class="icd per"><span class="icd-x">${tituloLiga(i)}</span><span class="icd-p">${fmt(i.ini)}–${fmt(i.fin)}</span>${accTarea(i)}</div>` : `<div class="icd per"><span class="icd-x">${esc(i.titulo)}</span><span class="icd-p">${fmt(i.ini)}–${fmt(i.fin)}</span></div>`);
  // Línea de comida de hoy tomada de resumen/hungry (solo lectura). Si es de ayer, lo dice y no cuenta.
  { const H = datos.temple && datos.temple.hres, hoyS = hoyKey();
    if (H && Number(H.actualizado) > 0) {
      const d = new Date(Number(H.actualizado)), dk = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const k = Number(H.kcal_hoy) || 0, mk = Number(H.meta_kcal) || 0, p = Number(H.prot_hoy) || 0, mp = Number(H.meta_prot) || 0, f = n => n.toLocaleString('es-MX');
      per.unshift(`<div class="icd per"><span class="icd-x">🍽️ ${dk === hoyS ? `${f(k)}${mk ? ' de ' + f(mk) : ''} kcal${mp ? ' · ' + p + ' de ' + mp + ' g de proteína' : ''}` : 'Comida · dato de ayer'}</span><span class="icd-p">de Hungry</span></div>`);
    } }
  iniPersPend = rut.some(i => i.tipo === 'tarea' && !hecho(i) && i.fin > m);
  // Compras: una sola tarjeta (no la lista); abre el panel con todo. Resaltada el día del súper (domingo).
  const nC = comprasTotal(), toca = new Date().getDay() === 0;
  per.unshift(`<button class="icd compras${toca ? ' top' : ''}" data-a="iniCompras"><span class="icd-x">🛒 Compras · ${nC ? `${nC} por comprar` : 'nada por comprar'}</span><span class="icd-p">${toca ? 'Hoy toca el súper' : 'Súper: domingo'}</span></button>`);
  // Un anillo por columna, cada uno a su ritmo
  const actT = todos.filter(p => p.estado === 'activo' && p.trabajo), dT = actT.filter(p => hechos[p.id]).length;
  const tT = real.filter(esT), nTt = tT.length, nTd = tT.filter(i => hecho(i)).length;   // tareas de trabajo de hoy (hechas y por hacer)
  const rutD = rut.filter(i => !esT(i) && hecho(i)).length;
  const actP = todos.filter(p => p.estado === 'activo' && !p.trabajo);
  let ph = 0, pt = 0; actP.forEach(p => { const a = proyAvanceLargo(p); if (a) { ph += a.h; pt += a.t; } });
  const listas = ideas.filter(p => proyIdeaN(p) === 3).length;
  const res = {
    trabajo: iniResumen(iniAnillo(dT + nTd, actT.length + nTt), `${dT + nTd} de ${actT.length + nTt} hechas hoy`),
    proyectos: iniResumen(iniAnillo(ph, pt), pt ? `${ph} de ${pt} hechas en total` : 'Sin medir · liga tareas a tus proyectos'),
    personal: iniResumen(iniAnillo(rutD, rut.length), `${rutD} de ${rut.length} hechas hoy`),
    ideas: `<div class="icol-r"><span class="nota">${ideasN.length + ideas.length} vivas${ideasCong ? ` · ${ideasCong} congeladas` : ''}${listas ? ` · ${listas} lista${listas > 1 ? 's' : ''} para pasar a Proyectos` : ''} · arriba las que se congelan primero</span></div>`
  };
  const fk = proyCola(m).trab ? 'trabajo' : 'proyectos';   // la sección del foco: es la que arranca abierta en celular
  const cols = {
    trabajo: () => iniColumna('trabajo', 'Trabajo', '💼', 'var(--cal)', trab.map(iniTarjetaProyecto).concat(tarT), 'Sin proyectos ni tareas de trabajo.', res.trabajo, fk).replace(/<\/section>$/, (typeof CitasOtras !== 'undefined' ? CitasOtras.html() : '') + '</section>'),
    proyectos: () => iniColumna('proyectos', 'Proyectos', '🚀', 'var(--k-rut)', proy.map(iniTarjetaProyecto), 'Sin proyectos activos.', res.proyectos, fk),
    personal: () => iniColumna('personal', 'Personal y rutina', '🌿', 'var(--now)', per, 'Nada más por hoy.', res.personal, fk),
    ideas: () => iniColumna('ideas', 'Ideas', '💡', 'var(--mute)', ideas.map(iniTarjetaIdea).concat(ideasN.map(iniTarjetaIdeaN)), 'Sin ideas por elegir.', res.ideas, fk)
  };
  const f = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  let h = `<div class="ihead"><b>${esc(f.charAt(0).toUpperCase() + f.slice(1))}</b><button class="ifoco${iniFoco ? ' on' : ''}" data-a="iniFoco" aria-pressed="${iniFoco}">${iniFoco ? '✕ Salir del modo enfoque' : '🎯 Modo enfoque'}</button></div>` + iniHero(real, m);
  if (!iniFoco) { h += sinSubirHtml() + dcHtml(); const bc = bcHtml() + caminoHtml(); h += bc + sinHoraHtml(dia, !!bc); }
  h += `<div class="icols${iniFoco ? ' foco' : ''}"${iniFoco ? ' aria-hidden="true" inert' : ''}>${iniColOrden().map(k => cols[k]()).join('')}</div>${iniFoco ? '<div class="nota ifoco-n">Modo enfoque: solo lo que toca ahora. Lo demás sigue guardado.</div>' : ''}`;
  const sel = proySel && proyPorId(proySel);
  if (sel) { iniCompAb = false; iniArchAb = false; iniNuevo = null; iniParAb = false; }   // un solo panel a la vez; abrir un proyecto cierra los demás
  h += (typeof Esperando !== 'undefined' ? Esperando.html() : '');
  if (!iniFoco && typeof porAprobarHtml === 'function') h += porAprobarHtml();   // 👍 Por aprobar: tarjetas con Apruebo y Ver qué apruebo, arriba de Pendientes
  if (!iniFoco && typeof pendientesHtml === 'function') h += pendientesHtml();   // Pendientes de tu cuenta, por proyecto, con ✓ Listo / ✎ Editar / 📅 Darle día   // tareas donde ya hiciste tu parte y espera la respuesta de alguien
  const nArch = proyLista().filter(p => p.estado === 'archivado').length;
  const nPar = iniParados().length;
  h += `<div class="iarch">${nPar ? `<button data-a="iniPar" aria-expanded="${iniParAb}">⏳ Parados (${nPar})</button> ` : ''}<button data-a="iniArch" aria-expanded="${iniArchAb}">🗄 Archivados (${nArch})</button></div>`;
  if (iniNuevo) { /* ＋ Nuevo se pinta aparte (#nuevoOv), disponible desde cualquier pantalla */ }
  else if (iniArchAb) h += iniArchHtml();
  else if (iniParAb) h += iniParHtml();
  else if (iniCompAb) h +=`<aside class="ipanel" aria-label="Compras"><section class="pcard"><div class="ptop"><div><b class="pt">🛒 Compras</b><div class="nota">${toca ? 'Hoy toca el súper' : 'El súper es el domingo'}</div></div><button class="pcls2" data-a="iniCompras" aria-label="Cerrar">✕</button></div>${comprasHtml()}</section></aside>`;
  else if (sel) h += `<aside class="ipanel" aria-label="Tarjeta del proyecto">${proyTarjeta(sel)}${iniFilaPrioridad(sel)}</aside>`;
  return h;
}

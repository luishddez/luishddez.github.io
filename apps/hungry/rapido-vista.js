/* Registro rápido de comidas · "Qué comí" (Fase 5.2 y 5.3).
   Vive DENTRO de cada comida de Hoy como la opción "D. Otra" (junto a A, B y C): eliges ingredientes, ves el total y tocas "✓ Comí esto".
   La pestaña Registro lo abre en pantalla completa para lo que está fuera del plan (la comida la elige por la hora).
   Usa RapidoDatos (rapido-datos.js) para cuentas, memoria y guardado; usa HG de app.js solo para el plan, esc y render. */
(function () {
  'use strict';
  const HG = window.HG, R = window.RapidoDatos;
  if (!HG || !R) return;
  const esc = HG.esc, $ = s => document.querySelector(s);
  const q2 = n => { const r = Math.round(n * 2) / 2; return r % 1 ? (r < 1 ? '½' : Math.floor(r) + '½') : String(r); };
  const plural = (u, n) => n === 1 ? u : u === 'porción' ? 'porciones' : /[sz]$/.test(u) ? u : u + 's';
  // "Lo de siempre" cuando aún no hay historial (por tipo de comida); con historial manda lo que realmente registras
  const BASE = {
    des: ['huevo-revuelto', 'tortilla-maiz', 'jamon-pavo', 'frijol-negro', 'avena', 'platano'],
    com: ['pollo-pechuga', 'arroz-cocido', 'frijol-negro', 'tortilla-maiz', 'aguacate', 'nopal'],
    cen: ['huevo-revuelto', 'pan-integral', 'queso-panela', 'jamon-pavo', 'yogurt-natural', 'manzana'],
    otra: ['platano', 'manzana', 'yogurt-natural', 'cacahuate', 'tortilla-maiz', 'huevo']
  };
  const tipo = id => /desay/.test(id) ? 'des' : /^com|comida/.test(id) ? 'com' : /cena/.test(id) ? 'cen' : 'otra';
  const GRUPOS = ['Proteína', 'Lácteos', 'Leguminosas', 'Cereales', 'Frutas', 'Verduras', 'Grasas', 'Otros'];
  const E = {};            // un estado por lugar: 'ov' (pantalla completa) o el id de la comida (en línea)
  let cat = null, uid = 1, toastT = null;

  function estilos() {
    if ($('#rp-css')) return;
    const s = document.createElement('style'); s.id = 'rp-css';
    s.textContent = `
#rapido{position:fixed;inset:0;z-index:70;background:var(--bg);color:var(--tx);display:flex;flex-direction:column}
#rapido .rp-top{padding:calc(10px + env(safe-area-inset-top,0px)) 14px 8px;border-bottom:1px solid var(--br);background:var(--bg)}
#rapido .rp-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
#rapido h2{margin:0;font-size:20px}
#rapido .rp-x{min-width:44px;min-height:44px;border-radius:12px;font-size:20px;line-height:1}
.rp .rp-mom{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
.rp .rp-mom::-webkit-scrollbar,.rp .rp-tabs::-webkit-scrollbar{display:none}
.rp .rp-mom button{flex:none;min-height:44px;padding:0 16px;border-radius:999px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;line-height:1.15}
.rp .rp-mom button small{color:var(--mut);font-size:12px}
.rp [aria-pressed="true"]{border-color:var(--ac);background:var(--ac2);font-weight:600}
#rapido .rp-body{flex:1;overflow:auto;padding:12px 14px 24px;display:flex;flex-direction:column;gap:12px}
.rp .rp-card{background:var(--card);border:1px solid var(--br);border-radius:16px;padding:14px}
.rp.rp-in .rp-card{border:0;border-top:1px solid var(--br);border-radius:0;padding:10px 0;background:transparent}
.rp .rp-card h3{margin:0 0 8px;font-size:15px;display:flex;justify-content:space-between;gap:8px}
.rp .rp-card h3 span{font-weight:400;color:var(--mut);font-size:12px}
.rp .rp-fila{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--br)}
.rp .rp-fila:first-of-type{border-top:0}
.rp .rp-fila .em{font-size:22px;text-align:center}
.rp .rp-fila b{display:block;overflow-wrap:anywhere}
.rp .sub{color:var(--mut);font-size:13px}
.rp .rp-var{margin-top:4px;min-height:44px;padding:0 12px;border-radius:999px;border:1px dashed var(--ac);background:transparent;color:var(--ac);font-size:13px}
.rp .rp-step{display:flex;align-items:center;gap:2px}
.rp .rp-step button{width:44px;height:44px;border-radius:12px;font-size:20px;padding:0}
.rp .rp-step output{min-width:34px;text-align:center;font-weight:700}
.rp .rp-qk{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}
.rp .rp-qk button{min-width:44px;min-height:44px;border-radius:12px;padding:0;font-weight:600}
.rp .rp-buscar{width:100%;min-height:44px;border-radius:12px;padding:0 14px}
.rp .rp-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:10px 0}
.rp .rp-tabs button{flex:none;min-height:44px;padding:0 14px;border-radius:999px;font-size:14px}
.rp .rp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.rp .rp-al{min-height:64px;text-align:left;border-radius:14px;padding:8px 10px;display:grid;grid-template-columns:30px minmax(0,1fr);gap:6px;align-items:center}
.rp .rp-al .em{font-size:24px;text-align:center}
.rp .rp-al b{font-size:14px;line-height:1.2;overflow-wrap:anywhere}
.rp .rp-al small{display:block;color:var(--mut);font-size:12px;font-weight:400}
.rp .rp-al.en{border-color:var(--ac);background:var(--ac2)}
.rp .rp-mas{margin-top:10px;width:100%;min-height:44px;border-radius:12px;border:1.5px dashed var(--ac);background:transparent;color:var(--ac);font-weight:600}
.rp .rp-form{display:grid;gap:8px;margin-top:10px}
.rp .rp-form label{font-size:13px;color:var(--mut);display:grid;gap:4px;min-width:0}
.rp .rp-form input{width:100%;min-width:0;min-height:44px;border-radius:12px;padding:0 12px}
.rp .rp-dos{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.rp .rp-reg{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--br)}
.rp .rp-reg:first-of-type{border-top:0}
.rp .rp-reg button{min-height:44px;padding:0 12px;border:0;background:transparent;color:var(--ac);text-decoration:underline}
.rp .rp-pie{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;padding-top:10px;border-top:1px solid var(--br)}
#rapido .rp-bar{border-top:1px solid var(--br);background:var(--card);padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px))}
#rapido .rp-bar .in{max-width:640px;margin:0 auto}
.rp .rp-tot b{font-size:20px;display:block}
.rp .rp-tot span{color:var(--mut);font-size:13px}
.rp .rp-go{min-height:48px;padding:0 24px;border-radius:14px;font-weight:700;font-size:16px}
.rp .rp-go[disabled]{opacity:.4}
.rp .rp-toast{display:flex;gap:10px;align-items:center;justify-content:space-between;background:var(--tx);color:var(--bg);border-radius:14px;padding:6px 8px 6px 16px;margin-top:10px}
.rp .rp-toast button{min-height:44px;padding:0 12px;border:0;background:transparent;color:var(--bg);font-weight:700;text-decoration:underline}
#rapido .rp-wrap{max-width:640px;margin:0 auto;width:100%;display:flex;flex-direction:column;gap:12px}
.rp [hidden]{display:none!important}
.opc.otra .oem{margin-top:2px}`;
    document.head.appendChild(s);
  }

  const plan = () => { try { return (HG.planHoy() || []).map(p => ({ id: p.id, n: p.comida || p.id, hora: p.hora || '' })); } catch (e) { return []; } };
  const hhmm = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const momentos = () => plan().concat([{ id: 'extra', n: 'Otra', hora: 'fuera del plan' }]);
  const hab = () => R.habitos();
  const nombreMom = id => (momentos().find(m => m.id === id) || { n: 'Otra' }).n;
  const tipoMom = S => S.mom === 'extra' ? 'otra' : tipo(S.mom);
  const estado = (K, mom) => (E[K] = E[K] || { K, mom, tab: 'siempre', q: '', tray: [], formAbierto: false, manual: false, ultimo: null });
  const items = S => S.tray.map(t => t.propio ? { propio: t.propio, qty: t.qty } : { id: t.id, qty: t.qty });

  function listar(S) {
    const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const q = norm(S.q.trim());
    if (q) return Object.values(cat).filter(a => norm(a.n).includes(q)).slice(0, 30).map(a => ({ a }));
    if (S.tab === 'propios') return R.propios().map(p => ({ p }));
    if (S.tab === 'siempre') return R.masUsados(hab(), tipoMom(S), 8, BASE[tipoMom(S)]).filter(i => cat[i]).map(i => ({ a: cat[i] }));
    const visto = {}, out = [];
    Object.values(cat).filter(a => a.g === S.tab).forEach(a => { const f = R.familiaDe(a.id); if (f) { if (visto[f]) return; visto[f] = 1; out.push({ a: cat[R.varianteDe(hab(), a.id)] || a }); } else out.push({ a }); });
    return out.slice(0, 60);
  }
  function bandeja(S) {
    if (!S.tray.length) return '<p class="sub" style="margin:4px 0">Toca lo que comiste en la lista de abajo.</p>';
    return S.tray.map(it => {
      const c = R.calcItem(it.propio ? { propio: it.propio, qty: it.qty } : { id: it.id, qty: it.qty }, cat, R.propios());
      if (!c) return '';
      const fam = !it.propio && R.familiaDe(it.id) && R.FAMILIAS[R.familiaDe(it.id)].length > 1;
      const un = c.propio ? 'porción' : plural(c.unidad, it.qty);
      return `<div class="rp-fila"><span class="em">${it.propio ? '⭐' : esc(cat[it.id].e)}</span><div><b>${esc(c.nombre)}</b><span class="sub">${q2(it.qty)} ${esc(un)} · ${Math.round(c.k)} kcal · ${Math.round(c.pr)} g prot</span>${fam ? `<br><button type="button" class="rp-var" data-rp="var" data-u="${it.uid}" aria-label="Cambiar tipo de ${esc(c.nombre)}">↻ cambiar tipo</button>` : ''}</div>
<div class="rp-step"><button type="button" data-rp="menos" data-u="${it.uid}" aria-label="Quitar uno de ${esc(c.nombre)}">−</button><output>${q2(it.qty)}</output><button type="button" data-rp="mas" data-u="${it.uid}" aria-label="Agregar uno de ${esc(c.nombre)}">+</button></div>
<div class="rp-qk" role="group" aria-label="Cantidad de ${esc(c.nombre)}">${[1, 2, 3, 4, 6].map(n => `<button type="button" data-rp="cant" data-u="${it.uid}" data-n="${n}" aria-pressed="${it.qty === n}">${n}</button>`).join('')}</div></div>`;
    }).join('');
  }
  function grid(S) {
    const l = listar(S);
    if (!l.length) return `<p class="sub" style="grid-column:1/-1">${S.q ? 'No encontré "' + esc(S.q) + '". Puedes agregarlo como alimento propio.' : S.tab === 'propios' ? 'Aún no tienes alimentos propios.' : 'Aquí aún no hay nada.'}</p>`;
    return l.map(x => {
      if (x.p) { const en = S.tray.some(t => t.propio === x.p.id); return `<button type="button" class="rp-al${en ? ' en' : ''}" data-rp="add" data-p="${esc(x.p.id)}"><span class="em">⭐</span><span><b>${esc(x.p.n)}</b><small>${esc(x.p.pl)} · ${x.p.k} kcal</small></span></button>`; }
      const a = x.a, f = R.familiaDe(a.id), en = S.tray.some(t => t.id === a.id || (f && R.familiaDe(t.id) === f));
      return `<button type="button" class="rp-al${en ? ' en' : ''}" data-rp="add" data-a="${esc(a.id)}"><span class="em">${esc(a.e)}</span><span><b>${esc(a.n.replace(/ \(.*\)/, ''))}</b><small>1 ${esc(a.un)} · ${Math.round(a.k * a.gu / 100)} kcal</small></span></button>`;
    }).join('');
  }
  function hoyHtml() {
    const l = HG.regHoy ? HG.regHoy() : []; if (!l.length) return '<p class="sub" style="margin:4px 0">Todavía no registras nada hoy.</p>';
    return l.map(r => `<div class="rp-reg"><div><b>${esc(nombreMom(r.momento))}</b> · ${esc(r.nombre || '')}<div class="sub">≈ ${r.kcal || 0} kcal · ${r.prot || 0} g prot</div></div>${(r.origen === 'rapido' || r.origen === 'manual') ? `<button type="button" data-rp="del" data-id="${esc(r.id)}">Deshacer</button>` : ''}</div>`).join('');
  }
  // Lo que se repite en los dos lugares: bandeja, lista de alimentos, propio y calorías a mano
  function cuerpo(S) {
    const tabs = [['siempre', 'Lo de siempre']].concat(R.propios().length ? [['propios', 'Míos']] : []).concat(GRUPOS.map(g => [g, g]));
    return `<section class="rp-card" aria-live="polite"><h3>Tu comida <span>${esc(nombreMom(S.mom))}</span></h3>${bandeja(S)}</section>
<section class="rp-card"><h3>Elige lo que comiste <span>${S.q ? 'resultados' : S.tab === 'siempre' ? 'más usados' : ''}</span></h3>
<input id="rp-q-${esc(S.K)}" class="rp-buscar" type="search" placeholder="Buscar: huevo, jamón, tortilla…" aria-label="Buscar alimento" autocomplete="off" value="${esc(S.q)}">
<div class="rp-tabs" role="group" aria-label="Qué mostrar">${tabs.map(t => `<button type="button" data-rp="tab" data-t="${esc(t[0])}" aria-pressed="${S.tab === t[0] && !S.q}">${esc(t[1])}</button>`).join('')}</div>
<div class="rp-grid">${grid(S)}</div>
<button type="button" class="rp-mas" data-rp="mas-prop">+ Agregar un alimento propio</button>
<div class="rp-form" ${S.formAbierto ? '' : 'hidden'}><label>Nombre<input id="rp-pn-${esc(S.K)}" type="text" placeholder="Ej. Barra de proteína"></label><label>Porción que comes<input id="rp-pp-${esc(S.K)}" type="text" placeholder="Ej. 1 barra"></label>
<div class="rp-dos"><label>Calorías (por porción)<input id="rp-pk-${esc(S.K)}" type="number" inputmode="decimal"></label><label>Proteína (g)<input id="rp-pr-${esc(S.K)}" type="number" inputmode="decimal"></label></div>
<button type="button" class="pri rp-go" data-rp="guardar-prop">Guardar mi alimento</button><span class="sub">Solo queda en tu cuenta.</span></div>
<button type="button" class="rp-mas" data-rp="mas-manual">Escribir calorías a mano</button>
<div class="rp-form" ${S.manual ? '' : 'hidden'}><label>¿Qué comiste?<input id="rp-mn-${esc(S.K)}" type="text"></label><div class="rp-dos"><label>Calorías<input id="rp-mk-${esc(S.K)}" type="number" inputmode="decimal"></label><label>Proteína (g)<input id="rp-mp-${esc(S.K)}" type="number" inputmode="decimal"></label></div>
<button type="button" class="pri rp-go" data-rp="guardar-manual">Registrar</button><span class="sub">Aproximado, a tu criterio.</span></div></section>`;
  }
  const aviso = S => S.ultimo ? `<div class="rp-toast" role="status"><span>${esc(S.ultimo.txt)}</span>${S.ultimo.id ? '<button type="button" data-rp="del" data-id="' + esc(S.ultimo.id) + '">Deshacer</button>' : ''}</div>` : '';
  const pie = S => { const T = R.calcular(items(S), cat, R.propios()); return { T, tot: `<div class="rp-tot"><b>≈ ${T.k} kcal</b><span>${S.tray.length ? T.pr + ' g de proteína · ' + S.tray.length + (S.tray.length === 1 ? ' alimento' : ' alimentos') : 'elige algo para empezar'}</span></div>`, ok: S.tray.length && T.items.length }; };

  // Pinta un lugar: 'ov' = pantalla completa; el id de una comida = en línea dentro de "D. Otra"
  function pintar(K) {
    const host = K === 'ov' ? $('#rapido') : document.querySelector('[data-rp-host="' + K + '"]'); if (!host) return;
    const S = estado(K), foco = document.activeElement && document.activeElement.id === 'rp-q-' + K, p = pie(S);
    if (K === 'ov') {
      const ms = momentos(); if (!ms.some(m => m.id === S.mom)) S.mom = 'extra';
      host.innerHTML = `<div class="rp-top"><div class="rp-wrap"><div class="rp-h"><h2>Qué comí</h2><button type="button" class="rp-x" data-rp="x" aria-label="Cerrar">✕</button></div>
<div class="rp-mom" role="group" aria-label="¿Cuál comida?">${ms.map(m => `<button type="button" data-rp="mom" data-m="${esc(m.id)}" aria-pressed="${S.mom === m.id}">${esc(m.n)}<small>${esc(m.hora)}</small></button>`).join('')}</div></div></div>
<div class="rp-body"><div class="rp-wrap">${cuerpo(S)}${!plan().length ? '<p class="sub">Aún no tienes plan de comidas: haz el cuestionario en Mi plan y aquí verás tus 3 comidas.</p>' : ''}<section class="rp-card"><h3>Lo que llevas hoy</h3>${hoyHtml()}</section></div></div>
<div class="rp-bar"><div class="in"><div class="rp-pie" style="border:0;padding:0">${p.tot}<button type="button" class="pri rp-go" data-rp="guardar" ${p.ok ? '' : 'disabled'}>Guardar</button></div>${aviso(S)}</div></div>`;
    } else {
      host.innerHTML = `${cuerpo(S)}<div class="rp-pie">${p.tot}<button type="button" class="pri rp-go" data-rp="guardar" ${p.ok ? '' : 'disabled'}>✓ Comí esto</button></div>${aviso(S)}`;
    }
    if (foco) { const i = $('#rp-q-' + K); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  }
  function avisa(S, txt, id) { S.ultimo = { txt, id }; pintar(S.K); clearTimeout(toastT); toastT = setTimeout(() => { S.ultimo = null; pintar(S.K); }, 6000); }

  function agregar(S, a, p) {
    if (p) { const ya = S.tray.find(t => t.propio === p); if (ya) ya.qty = Math.min(99, ya.qty + 1); else S.tray.push({ uid: uid++, propio: p, qty: 1 }); return; }
    const f = R.familiaDe(a), ya = S.tray.find(t => t.id === a || (f && R.familiaDe(t.id) === f));
    if (ya) { ya.qty = Math.min(99, ya.qty + 1); return; }
    const id = R.varianteDe(hab(), a); S.tray.push({ uid: uid++, id, qty: R.cantidadDe(hab(), id) });
  }
  const val = (S, p) => { const e = $('#rp-' + p + '-' + S.K); return e ? e.value : ''; };
  function clic(e) {
    const b = e.target.closest('[data-rp]'); if (!b) return; const k = b.dataset.rp;
    const hostEl = b.closest('[data-rp-host]'), K = hostEl ? hostEl.dataset.rpHost : ($('#rapido') ? 'ov' : null); if (!K) return;
    const S = estado(K), it = b.dataset.u ? S.tray.find(t => String(t.uid) === b.dataset.u) : null;
    if (k === 'x') return cerrar();
    if (k === 'mom') { S.mom = b.dataset.m; S.q = ''; }
    else if (k === 'tab') { S.tab = b.dataset.t; S.q = ''; }
    else if (k === 'add') agregar(S, b.dataset.a, b.dataset.p);
    else if (k === 'cant' && it) it.qty = Number(b.dataset.n);
    else if (k === 'mas' && it) it.qty = Math.min(99, it.qty + 1);
    else if (k === 'menos' && it) { it.qty -= 1; if (it.qty <= 0) S.tray = S.tray.filter(t => t !== it); }
    else if (k === 'var' && it) { const l = R.FAMILIAS[R.familiaDe(it.id)], i = l.indexOf(it.id); it.id = l[(i + 1) % l.length]; return avisa(S, 'Listo: la próxima vez saldrá ' + cat[it.id].n.toLowerCase().replace(/ \(.*\)/, '') + '.', null); }
    else if (k === 'mas-prop') S.formAbierto = !S.formAbierto;
    else if (k === 'mas-manual') S.manual = !S.manual;
    else if (k === 'guardar-prop') {
      const r = R.guardarPropio({ n: val(S, 'pn'), pl: val(S, 'pp'), k: val(S, 'pk'), pr: val(S, 'pr') });
      if (r.error) return avisa(S, r.error + '.', null);
      S.formAbierto = false; S.tab = 'propios'; S.q = ''; return avisa(S, 'Agregado a tus alimentos. Solo en tu cuenta.', null);
    }
    else if (k === 'guardar-manual') {
      const kc = Number(val(S, 'mk')); if (!(kc > 0)) return avisa(S, 'Pon las calorías.', null);
      const r = HG.guardarRegistro({ momento: S.mom, nombre: (val(S, 'mn') || 'Comida').trim(), kcal: Math.round(kc), prot: Math.round(Number(val(S, 'mp')) || 0), aprox: true, origen: 'manual', items: [] });
      S.manual = false; avisa(S, 'Registrado: ≈ ' + Math.round(kc) + ' kcal', r.id); return K === 'ov' ? null : HG.render();
    }
    else if (k === 'guardar') {
      const r = R.guardar(items(S), S.mom);
      if (r.error) return avisa(S, r.error + '.', null);
      S.tray = []; const reg = r.registro;
      avisa(S, 'Guardado: ≈ ' + reg.kcal + ' kcal' + (r.sinReconocer.length ? ' (' + r.sinReconocer.length + ' sin reconocer, no se sumaron)' : ''), reg.id);
      return K === 'ov' ? null : HG.render();
    }
    else if (k === 'del') { R.deshacer(b.dataset.id); S.ultimo = null; avisa(S, 'Listo, quité esa comida.', null); return K === 'ov' ? null : HG.render(); }
    pintar(K);
  }
  function entrada(e) {
    const m = /^rp-q-(.+)$/.exec(e.target.id || ''); if (!m) return;
    estado(m[1]).q = e.target.value; pintar(m[1]);
  }

  // ---- Pantalla completa (solo desde la pestaña Registro, para lo que está fuera del plan) ----
  function abrir(mom) {
    estilos(); cat = R.catalogo(); cerrar(true);
    const ids = momentos().map(m => m.id);
    E.ov = null; estado('ov', mom && ids.includes(mom) ? mom : R.momentoPorHora(plan(), hhmm()));
    const el = document.createElement('div'); el.id = 'rapido'; el.className = 'rp'; el.dataset.rpHost = 'ov'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Qué comí');
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    pintar('ov'); const x = el.querySelector('.rp-x'); if (x) x.focus();
  }
  function cerrar(silencio) { const el = $('#rapido'); if (el) el.remove(); document.body.style.overflow = ''; if (!silencio) HG.render(); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#rapido')) cerrar(); });
  document.addEventListener('click', clic);
  document.addEventListener('input', entrada);

  // ---- En línea: la opción "D. Otra" de cada comida de Hoy (el contenedor lo pone app.js; aquí se llena) ----
  const render0 = HG.render;
  HG.render = function () {
    render0.apply(this, arguments);
    try {
      const hs = document.querySelectorAll('#app [data-rp-host]'); if (!hs.length) return;
      estilos(); cat = cat || R.catalogo();
      hs.forEach(h => { h.classList.add('rp', 'rp-in'); estado(h.dataset.rpHost, h.dataset.rpHost); pintar(h.dataset.rpHost); });
    } catch (e) { }
  };
  HG.acc.otro = b => abrir(b && b.dataset ? b.dataset.m : '');   // "Qué comí" de Registro
  HG.abrirRapido = abrir;
})();

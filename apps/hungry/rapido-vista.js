/* Registro rápido de comidas · la pantalla "Qué comí" (Fase 5.2 y 5.3).
   Cubre toda la pantalla: momento, bandeja con lo elegido, lista de alimentos, y una barra fija con el total y Guardar.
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
  let S = null, cat = null, uid = 1, toastT = null;

  function estilos() {
    if ($('#rp-css')) return;
    const s = document.createElement('style'); s.id = 'rp-css';
    s.textContent = `
#rapido{position:fixed;inset:0;z-index:70;background:var(--bg);color:var(--tx);display:flex;flex-direction:column}
#rapido .rp-top{padding:calc(10px + env(safe-area-inset-top,0px)) 14px 8px;border-bottom:1px solid var(--br);background:var(--bg)}
#rapido .rp-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
#rapido h2{margin:0;font-size:20px}
#rapido .rp-x{min-width:44px;min-height:44px;border-radius:12px;font-size:20px;line-height:1}
#rapido .rp-mom{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
#rapido .rp-mom::-webkit-scrollbar{display:none}
#rapido .rp-mom button{flex:none;min-height:44px;padding:0 16px;border-radius:999px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;line-height:1.15}
#rapido .rp-mom button small{color:var(--mut);font-size:12px}
#rapido .rp-mom button[aria-pressed="true"],#rapido .rp-tabs button[aria-pressed="true"],#rapido .rp-qk button[aria-pressed="true"]{border-color:var(--ac);background:var(--ac2);font-weight:600}
#rapido .rp-body{flex:1;overflow:auto;padding:12px 14px 24px;display:flex;flex-direction:column;gap:12px}
#rapido .rp-card{background:var(--card);border:1px solid var(--br);border-radius:16px;padding:14px}
#rapido .rp-card h3{margin:0 0 8px;font-size:15px;display:flex;justify-content:space-between;gap:8px}
#rapido .rp-card h3 span{font-weight:400;color:var(--mut);font-size:12px}
#rapido .rp-fila{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--br)}
#rapido .rp-fila:first-of-type{border-top:0}
#rapido .rp-fila .em{font-size:22px;text-align:center}
#rapido .rp-fila b{display:block;overflow-wrap:anywhere}
#rapido .sub{color:var(--mut);font-size:13px}
#rapido .rp-var{margin-top:4px;min-height:44px;padding:0 12px;border-radius:999px;border:1px dashed var(--ac);background:transparent;color:var(--ac);font-size:13px}
#rapido .rp-step{display:flex;align-items:center;gap:2px}
#rapido .rp-step button{width:44px;height:44px;border-radius:12px;font-size:20px;padding:0}
#rapido .rp-step output{min-width:34px;text-align:center;font-weight:700}
#rapido .rp-qk{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}
#rapido .rp-qk button{min-width:44px;min-height:44px;border-radius:12px;padding:0;font-weight:600}
#rapido .rp-buscar{width:100%;min-height:44px;border-radius:12px;padding:0 14px}
#rapido .rp-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:10px 0}
#rapido .rp-tabs::-webkit-scrollbar{display:none}
#rapido .rp-tabs button{flex:none;min-height:44px;padding:0 14px;border-radius:999px;font-size:14px}
#rapido .rp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#rapido .rp-al{min-height:64px;text-align:left;border-radius:14px;padding:8px 10px;display:grid;grid-template-columns:30px minmax(0,1fr);gap:6px;align-items:center}
#rapido .rp-al .em{font-size:24px;text-align:center}
#rapido .rp-al b{font-size:14px;line-height:1.2;overflow-wrap:anywhere}
#rapido .rp-al small{display:block;color:var(--mut);font-size:12px;font-weight:400}
#rapido .rp-al.en{border-color:var(--ac);background:var(--ac2)}
#rapido .rp-mas{margin-top:10px;width:100%;min-height:44px;border-radius:12px;border:1.5px dashed var(--ac);background:transparent;color:var(--ac);font-weight:600}
#rapido .rp-form{display:grid;gap:8px;margin-top:10px}
#rapido .rp-form label{font-size:13px;color:var(--mut);display:grid;gap:4px;min-width:0}
#rapido .rp-form input{width:100%;min-width:0;min-height:44px;border-radius:12px;padding:0 12px}
#rapido .rp-dos{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#rapido .rp-reg{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--br)}
#rapido .rp-reg:first-of-type{border-top:0}
#rapido .rp-bar{border-top:1px solid var(--br);background:var(--card);padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px))}
#rapido .rp-bar .in{max-width:640px;margin:0 auto;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center}
#rapido .rp-tot b{font-size:20px;display:block}
#rapido .rp-tot span{color:var(--mut);font-size:13px}
#rapido .rp-go{min-height:48px;padding:0 24px;border-radius:14px;font-weight:700;font-size:16px}
#rapido .rp-go[disabled]{opacity:.4}
#rapido .rp-toast{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(86px + env(safe-area-inset-bottom,0px));background:var(--tx);color:var(--bg);border-radius:14px;padding:6px 8px 6px 16px;display:flex;gap:10px;align-items:center;max-width:calc(100% - 32px)}
#rapido .rp-toast button{min-height:44px;padding:0 12px;border:0;background:transparent;color:var(--bg);font-weight:700;text-decoration:underline}
#rapido .rp-wrap{max-width:640px;margin:0 auto;width:100%;display:flex;flex-direction:column;gap:12px}
#rapido [hidden]{display:none!important}`;
    document.head.appendChild(s);
  }

  const plan = () => { try { return (HG.planHoy() || []).map(p => ({ id: p.id, n: p.comida || p.id, hora: p.hora || '' })); } catch (e) { return []; } };
  const hhmm = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const momentos = () => plan().concat([{ id: 'extra', n: 'Otra', hora: 'fuera del plan' }]);
  const hab = () => R.habitos();
  const nombreMom = id => (momentos().find(m => m.id === id) || { n: 'Otra' }).n;
  const defaultUnidad = id => R.cantidadDe(hab(), id);

  function abrir(mom) {
    estilos(); cat = R.catalogo();
    const ids = momentos().map(m => m.id);
    S = { mom: mom && ids.includes(mom) ? mom : mom === 'extra' ? 'extra' : R.momentoPorHora(plan(), hhmm()), manual: false, tab: 'siempre', q: '', tray: [], formAbierto: false, ultimo: null };
    cerrar(true);
    const el = document.createElement('div'); el.id = 'rapido'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Qué comí');
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    el.addEventListener('click', clic); el.addEventListener('input', entrada);
    pintar(); const b = el.querySelector('.rp-x'); if (b) b.focus();
  }
  function cerrar(silencio) {
    const el = $('#rapido'); if (el) el.remove(); document.body.style.overflow = '';
    if (!silencio) HG.render();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#rapido')) cerrar(); });

  function itemDe(it) { return it.propio ? null : cat[it.id]; }
  function listar() {
    const q = S.q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (q) return Object.values(cat).filter(a => norm(a.n).includes(q)).slice(0, 30).map(a => ({ a }));
    if (S.tab === 'propios') return R.propios().map(p => ({ p }));
    if (S.tab === 'siempre') return R.masUsados(hab(), tipoMom(), 8, BASE[tipoMom()]).filter(i => cat[i]).map(i => ({ a: cat[i] }));
    const visto = {}; const out = [];
    Object.values(cat).filter(a => a.g === S.tab).forEach(a => { const f = R.familiaDe(a.id); if (f) { if (visto[f]) return; visto[f] = 1; out.push({ a: cat[R.varianteDe(hab(), a.id)] || a }); } else out.push({ a }); });
    return out.slice(0, 60);
  }
  const tipoMom = () => S.mom === 'extra' ? 'otra' : tipo(S.mom);

  function bandeja() {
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
  function grid() {
    const l = listar();
    if (!l.length) return `<p class="sub" style="grid-column:1/-1">${S.q ? 'No encontré "' + esc(S.q) + '". Puedes agregarlo como alimento propio.' : S.tab === 'propios' ? 'Aún no tienes alimentos propios.' : 'Aquí aún no hay nada.'}</p>`;
    return l.map(x => {
      if (x.p) { const en = S.tray.some(t => t.propio === x.p.id); return `<button type="button" class="rp-al${en ? ' en' : ''}" data-rp="add" data-p="${esc(x.p.id)}"><span class="em">⭐</span><span><b>${esc(x.p.n)}</b><small>${esc(x.p.pl)} · ${x.p.k} kcal</small></span></button>`; }
      const a = x.a, f = R.familiaDe(a.id), en = S.tray.some(t => t.id === a.id || (f && R.familiaDe(t.id) === f));
      return `<button type="button" class="rp-al${en ? ' en' : ''}" data-rp="add" data-a="${esc(a.id)}"><span class="em">${esc(a.e)}</span><span><b>${esc(a.n.replace(/ \(.*\)/, ''))}</b><small>1 ${esc(a.un)} · ${Math.round(a.k * a.gu / 100)} kcal</small></span></button>`;
    }).join('');
  }
  function totales() { const items = S.tray.map(it => it.propio ? { propio: it.propio, qty: it.qty } : { id: it.id, qty: it.qty }); return R.calcular(items, cat, R.propios()); }
  function hoyHtml() {
    const l = HG.regHoy ? HG.regHoy() : []; if (!l.length) return '<p class="sub" style="margin:4px 0">Todavía no registras nada hoy.</p>';
    return l.map(r => `<div class="rp-reg"><div><b>${esc(nombreMom(r.momento))}</b> · ${esc(r.nombre || '')}<div class="sub">≈ ${r.kcal || 0} kcal · ${r.prot || 0} g prot</div></div>${(r.origen === 'rapido' || r.origen === 'manual') ? `<button type="button" data-rp="del" data-id="${esc(r.id)}">Deshacer</button>` : ''}</div>`).join('');
  }
  function pintar() {
    const el = $('#rapido'); if (!el) return;
    const ms = momentos(); if (!ms.some(m => m.id === S.mom)) S.mom = 'extra';
    const tabs = [['siempre', 'Lo de siempre']].concat(R.propios().length ? [['propios', 'Míos']] : []).concat(GRUPOS.map(g => [g, g]));
    const T = totales(), sin = !plan().length;
    const foco = document.activeElement && document.activeElement.id === 'rp-q';
    el.innerHTML = `<div class="rp-top"><div class="rp-wrap"><div class="rp-h"><h2>Qué comí</h2><button type="button" class="rp-x" data-rp="x" aria-label="Cerrar">✕</button></div>
<div class="rp-mom" role="group" aria-label="¿Cuál comida?">${ms.map(m => `<button type="button" data-rp="mom" data-m="${esc(m.id)}" aria-pressed="${S.mom === m.id}">${esc(m.n)}<small>${esc(m.hora)}</small></button>`).join('')}</div></div></div>
<div class="rp-body"><div class="rp-wrap">
<section class="rp-card" aria-live="polite"><h3>Tu comida <span>${esc(nombreMom(S.mom))}</span></h3>${bandeja()}${sin ? '<p class="sub" style="margin:8px 0 0">Aún no tienes plan de comidas: haz el cuestionario en Dieta y aquí verás tus 3 comidas.</p>' : ''}</section>
<section class="rp-card"><h3>Elige lo que comiste <span>${S.q ? 'resultados' : S.tab === 'siempre' ? 'más usados' : ''}</span></h3>
<input id="rp-q" class="rp-buscar" type="search" placeholder="Buscar: huevo, jamón, tortilla…" aria-label="Buscar alimento" autocomplete="off" value="${esc(S.q)}">
<div class="rp-tabs" role="group" aria-label="Qué mostrar">${tabs.map(t => `<button type="button" data-rp="tab" data-t="${esc(t[0])}" aria-pressed="${S.tab === t[0] && !S.q}">${esc(t[1])}</button>`).join('')}</div>
<div class="rp-grid">${grid()}</div>
<button type="button" class="rp-mas" data-rp="mas-prop">+ Agregar un alimento propio</button>
<button type="button" class="rp-mas" data-rp="mas-manual">Escribir calorías a mano</button>
<div class="rp-form" id="rp-fm" ${S.manual ? '' : 'hidden'}><label>¿Qué comiste?<input id="rp-mn" type="text"></label><div class="rp-dos"><label>Calorías<input id="rp-mk" type="number" inputmode="decimal"></label><label>Proteína (g)<input id="rp-mp" type="number" inputmode="decimal"></label></div><button type="button" class="pri rp-go" data-rp="guardar-manual">Registrar</button><span class="sub">Aproximado, a tu criterio.</span></div>
<div class="rp-form" ${S.formAbierto ? '' : 'hidden'}><label>Nombre<input id="rp-pn" type="text" placeholder="Ej. Barra de proteína"></label><label>Porción que comes<input id="rp-pp" type="text" placeholder="Ej. 1 barra"></label>
<div class="rp-dos"><label>Calorías (por porción)<input id="rp-pk" type="number" inputmode="decimal"></label><label>Proteína (g)<input id="rp-pr" type="number" inputmode="decimal"></label></div>
<button type="button" class="pri rp-go" data-rp="guardar-prop">Guardar mi alimento</button><span class="sub">Solo queda en tu cuenta.</span></div></section>
<section class="rp-card"><h3>Lo que llevas hoy</h3>${hoyHtml()}</section>
</div></div>
<div class="rp-bar"><div class="in"><div class="rp-tot"><b>≈ ${T.k} kcal</b><span>${S.tray.length ? T.pr + ' g de proteína · ' + S.tray.length + (S.tray.length === 1 ? ' alimento' : ' alimentos') : 'elige algo para empezar'}</span></div><button type="button" class="pri rp-go" data-rp="guardar" ${S.tray.length && T.items.length ? '' : 'disabled'}>Guardar</button></div></div>
${S.ultimo ? `<div class="rp-toast" role="status"><span>${esc(S.ultimo.txt)}</span>${S.ultimo.id ? '<button type="button" data-rp="del" data-id="' + esc(S.ultimo.id) + '">Deshacer</button>' : ''}</div>` : ''}`;
    if (S.formAbierto) { const f = el.querySelector('.rp-form'); if (f) f.hidden = false; }
    if (S.manual) { const f = $('#rp-fm'); if (f) f.hidden = false; }
    if (foco) { const i = $('#rp-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  }
  function aviso(txt, id) { S.ultimo = { txt, id }; pintar(); clearTimeout(toastT); toastT = setTimeout(() => { if (S) { S.ultimo = null; pintar(); } }, 6000); }

  function agregar(a, p) {
    if (p) { const ya = S.tray.find(t => t.propio === p); if (ya) ya.qty = Math.min(99, ya.qty + 1); else S.tray.push({ uid: uid++, propio: p, qty: 1 }); return; }
    const f = R.familiaDe(a), ya = S.tray.find(t => t.id === a || (f && R.familiaDe(t.id) === f));
    if (ya) { ya.qty = Math.min(99, ya.qty + 1); return; }
    const id = R.varianteDe(hab(), a); S.tray.push({ uid: uid++, id, qty: R.cantidadDe(hab(), id) });
  }
  function clic(e) {
    const b = e.target.closest('[data-rp]'); if (!b) return; const k = b.dataset.rp;
    const it = b.dataset.u ? S.tray.find(t => String(t.uid) === b.dataset.u) : null;
    if (k === 'x') return cerrar();
    if (k === 'mom') { S.mom = b.dataset.m; S.q = ''; }
    else if (k === 'tab') { S.tab = b.dataset.t; S.q = ''; }
    else if (k === 'add') agregar(b.dataset.a, b.dataset.p);
    else if (k === 'cant' && it) it.qty = Number(b.dataset.n);
    else if (k === 'mas' && it) it.qty = Math.min(99, it.qty + 1);
    else if (k === 'menos' && it) { it.qty -= 1; if (it.qty <= 0) S.tray = S.tray.filter(t => t !== it); }
    else if (k === 'var' && it) { const l = R.FAMILIAS[R.familiaDe(it.id)], i = l.indexOf(it.id); it.id = l[(i + 1) % l.length]; return aviso('Listo: la próxima vez saldrá ' + cat[it.id].n.toLowerCase().replace(/ \(.*\)/, '') + '.', null); }
    else if (k === 'mas-prop') S.formAbierto = !S.formAbierto;
    else if (k === 'mas-manual') S.manual = !S.manual;
    else if (k === 'guardar-manual') {
      const kc = Number($('#rp-mk').value); if (!(kc > 0)) return aviso('Pon las calorías.', null);
      const r = HG.guardarRegistro({ momento: S.mom, nombre: ($('#rp-mn').value || 'Comida').trim(), kcal: Math.round(kc), prot: Math.round(Number($('#rp-mp').value) || 0), aprox: true, origen: 'manual', items: [] });
      S.manual = false; return aviso('Registrado: ≈ ' + Math.round(kc) + ' kcal', r.id);
    }
    else if (k === 'guardar-prop') {
      const r = R.guardarPropio({ n: $('#rp-pn').value, pl: $('#rp-pp').value, k: $('#rp-pk').value, pr: $('#rp-pr').value });
      if (r.error) return aviso(r.error + '.', null);
      S.formAbierto = false; S.tab = 'propios'; S.q = ''; return aviso('Agregado a tus alimentos. Solo en tu cuenta.', null);
    }
    else if (k === 'guardar') {
      const items = S.tray.map(t => t.propio ? { propio: t.propio, qty: t.qty } : { id: t.id, qty: t.qty });
      const r = R.guardar(items, S.mom);
      if (r.error) return aviso(r.error + '.', null);
      S.tray = []; const reg = r.registro;
      return aviso('Guardado: ≈ ' + reg.kcal + ' kcal' + (r.sinReconocer.length ? ' (' + r.sinReconocer.length + ' sin reconocer, no se sumaron)' : ''), reg.id);
    }
    else if (k === 'del') { R.deshacer(b.dataset.id); S.ultimo = null; return aviso('Listo, quité esa comida.', null); }
    pintar();
  }
  function entrada(e) { if (e.target.id === 'rp-q') { S.q = e.target.value; pintar(); } }

  // "Otra cosa" de cada comida (y "Qué comí" en Registro) abre esta pantalla con esa comida ya elegida: es la ÚNICA puerta, sin botón extra arriba.
  HG.acc.otro = b => abrir(b && b.dataset ? b.dataset.m : '');
  HG.abrirRapido = abrir;
})();

/* Hungry · «Planear mi compra»: asistente de 5 pasos (días → qué comes → extras → qué ya tienes → tu lista).
   La compra va en CRUDO; cada renglón dice cuánto COMES (cocido y su equivalente en crudo) y cuánto COMPRAS.
   El avance se guarda en el teléfono (localStorage) para retomarlo. Factores cocido→crudo: HG.CRUDO (aproximados). */
(function () {
  const { esc, AM, r0, r1, plan, alacena, faltantes, slug } = window.HG;
  const KEY = 'hungry.planCompra.v1', GYM_SEM = 3;
  const CR = id => (HG.CRUDO && HG.CRUDO[id]) || 1;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const opsDe = p => (p.opciones && p.opciones.length) ? p.opciones : (p.i ? [{ n: p.comida, i: p.i }] : []);
  const diasDe = (p, n) => p.dias === 'gym' ? Math.max(1, Math.ceil(n * GYM_SEM / 7)) : n;
  const reparte = (d, k) => Array.from({ length: k }, (_, i) => Math.floor(d / k) + (i < d % k ? 1 : 0));
  const nueva = n => { const s = { paso: 1, sub: 0, dias: n || 7, sel: {}, xp: [], xi: [], tiene: {} }; reinicia(s); return s; };
  function reinicia(s) { s.sel = {}; plan().forEach(p => { const o = opsDe(p); if (o.length) s.sel[p.id] = reparte(diasDe(p, s.dias), o.length); }); }
  let S = load() || nueva();
  const comidas = () => plan().filter(p => opsDe(p).length);

  // ---------- cálculo ----------
  function calcular() {
    const R = {}, al = alacena();
    const fila = id => {
      const a = AM[id]; if (!a) return null; const x = al.find(y => HG.idsDe(y).includes(id));
      const nombre = x ? x.nombre : HG.nombreCompra(a), k = slug(nombre);
      return R[k] = R[k] || { k, nombre, emoji: (x && x.emoji) || a.e, pasillo: (x && x.pasillo) || a.p, a, x, crudo: 0, usos: [], nivel: x ? (x.modo === 'aprox' ? (x.nivel || 'tengo') : (Number(x.cantidad) > 0 ? 'tengo' : 'no')) : 'no' };
    };
    const suma = (id, g, veces, tag) => { const f = fila(id); if (!f || veces <= 0 || !(g > 0)) return; const c = CR(id); f.crudo += g * c * veces; f.usos.push({ tag, g, c, veces, id }); };
    comidas().forEach(p => opsDe(p).forEach((o, i) => { const v = (S.sel[p.id] || [])[i] || 0; (o.i || []).forEach(([id, g]) => suma(id, g, v, p.comida + ' · ' + o.n)); }));
    S.xp.forEach(e => { const pl = (window.HG_PLATILLOS || []).find(q => q.id === e.id); if (pl) pl.i.forEach(([id, g]) => suma(id, g, e.v, 'Extra · ' + pl.n)); });
    S.xi.forEach(e => { const f = fila(e.id); if (f) { f.crudo += e.g; f.usos.push({ tag: 'Extra suelto', g: e.g, c: 1, veces: 1, id: e.id, directo: true }); } });
    Object.values(R).forEach(f => { const t = S.tiene[f.k] || (f.nivel === 'tengo' ? 'suf' : f.nivel === 'poco' ? 'poco' : 'no'); f.t = t; f.compra = f.crudo * (t === 'suf' ? 0 : t === 'poco' ? .5 : 1); });
    return Object.values(R).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }
  function fmt(f, g) {   // redondea a lo que se compra
    const a = f.a;
    if (a.u === 'pza' && a.gu) { const n = Math.ceil(g / a.gu - .001); return n + ' pza'; }
    const ml = a.u === 'ml' || a.u === 'l';
    if (g >= 1000) return (Math.ceil(g / 100 - .001) / 10) + (ml ? ' L' : ' kg');
    return Math.ceil(g / 50 - .001) * 50 + (ml ? ' ml' : ' g');
  }
  const comesTxt = f => { const u = f.usos.filter(x => !x.directo); if (!u.length) return ''; const m = u.reduce((a, b) => b.g > a.g ? b : a); const g = r0(m.g), cr = r0(m.g * m.c); return m.c !== 1 ? `${g} g cocido ≈ ${cr} g crudo` : `${g} g`; };

  // ---------- pantallas ----------
  const PN = ['', 'Días', 'Qué comes', 'Extras', 'Qué ya tienes', 'Tu lista'];
  const cab = (t, sub) => `<div class="row"><div class="sp"><div class="mut">Paso ${S.paso} de 5 · ${PN[S.paso]}</div><h1>${t}</h1>${sub ? `<div class="mut">${sub}</div>` : ''}</div><button class="sm ghost" data-a="pcsalir" aria-label="Salir del asistente">✕</button></div><div class="pcbar"><i style="width:${S.paso * 20}%"></i></div>`;
  const pie = (sig, txt) => `<div class="pcpie">${S.paso > 1 || S.sub > 0 ? '<button data-a="pcatras">‹ Atrás</button>' : ''}<button class="pri sp" data-a="${sig}">${txt}</button></div>`;
  const stp = (a, v, ix) => `<div class="pcst"><button data-a="pcv" data-k="${a}" data-i="${ix}" data-d="-1" aria-label="Menos">−</button><b>${v}</b><button data-a="pcv" data-k="${a}" data-i="${ix}" data-d="1" aria-label="Más">＋</button></div>`;

  function pDias() {
    return cab('¿Para cuántos días compras?') + `<div class="seg pcdias">${[3, 7, 14].map(n => `<button data-a="pcdias" data-n="${n}" class="${S.dias === n ? 'on' : ''}">${n} días</button>`).join('')}</div><div class="card"><div class="nota">Ya viene todo prellenado con tu régimen: puedes terminar en 3 toques. Los días de gym cuentan ${GYM_SEM} por semana para el licuado previo.</div></div>` + pie('pcsig', 'Siguiente');
  }
  function pComida() {
    const C = comidas(); if (!C.length) return cab('Sin comidas') + '<div class="card mut">Aún no tienes régimen con opciones.</div>' + pie('pcsig', 'Siguiente');
    const p = C[Math.min(S.sub, C.length - 1)], d = diasDe(p, S.dias), v = S.sel[p.id] || [], tot = v.reduce((a, b) => a + b, 0), ops = opsDe(p);
    let h = cab(esc(p.comida), `Comida ${S.sub + 1} de ${C.length} · ${d} días${p.dias === 'gym' ? ' (solo gym)' : ''}`);
    h += ops.map((o, i) => `<div class="card pcop${v[i] ? '' : ' off'}"><div class="row"><div class="sp"><b>${'ABCDEFG'[i] || i + 1}. ${esc(o.n)}</b><div class="nota">${(o.i || []).slice(0, 4).map(([id]) => (AM[id] || {}).e || '').join(' ')}</div></div>${stp(p.id, v[i] || 0, i)}</div></div>`).join('');
    h += `<div class="aviso ${tot === d ? 'ok' : ''}"><span>${tot === d ? '✓ ' : ''}${tot} de ${d} comidas asignadas${tot < d ? ' · te faltan ' + (d - tot) : tot > d ? ' · de más: ' + (tot - d) + ' (queda de reserva)' : ''}</span></div>`;
    return h + pie('pcsig', S.sub + 1 < C.length ? 'Siguiente comida' : 'Siguiente');
  }
  function pExtras() {
    const pls = (window.HG_PLATILLOS || []);
    let h = cab('Extras por si acaso', 'Opcional: puedes saltarlo');
    h += `<h3>Platillos extra</h3>` + (S.xp.length ? S.xp.map((e, i) => { const q = pls.find(z => z.id === e.id); return `<div class="card"><div class="row"><div class="sp"><b>${esc(q ? q.n : e.id)}</b></div>${stp('xp', e.v, i)}</div></div>`; }).join('') : '<div class="card mut">Ninguno</div>');
    h += `<select id="pc-xp" aria-label="Agregar platillo extra"><option value="">＋ Agregar un platillo…</option>${pls.map(q => `<option value="${esc(q.id)}">${esc(q.n)}</option>`).join('')}</select>`;
    h += `<h3>Ingredientes sueltos (en crudo, como se compran)</h3>` + (S.xi.length ? S.xi.map((e, i) => `<div class="card"><div class="row"><div class="sp"><b>${(AM[e.id] || {}).e || ''} ${esc(HG.nombreCompra(AM[e.id] || { id: e.id, n: e.id }))}</b><div class="nota">${e.g} g</div></div><div class="pcst"><button data-a="pcv" data-k="xi" data-i="${i}" data-d="-1" aria-label="Menos">−</button><button data-a="pcv" data-k="xi" data-i="${i}" data-d="1" aria-label="Más">＋</button></div></div></div>`).join('') : '<div class="card mut">Ninguno</div>');
    h += `<select id="pc-xi" aria-label="Agregar ingrediente suelto"><option value="">＋ Agregar un ingrediente…</option>${HG.A.filter(a => !/cocid|\(aprox/i.test(a.n)).sort((a, b) => a.n.localeCompare(b.n)).map(a => `<option value="${esc(a.id)}">${esc(a.n.replace(/ \(.*\)/, ''))}</option>`).join('')}</select>`;
    return h + pie('pcsig', 'Siguiente');
  }
  function pTiene() {
    const L = calcular(); let h = cab('¿Qué ya tienes?', 'Solo lo que necesitas esta compra');
    h += `<div class="nota" style="margin:6px 0">«Tengo suficiente» descuenta todo; «Tengo poco» descuenta la mitad. La alacena no guarda cantidades exactas.</div>`;
    h += '<div class="card">' + L.map(f => `<div class="it"><div class="em">${esc(f.emoji)}</div><div class="sp"><b>${esc(f.nombre)}</b><div class="nota">necesitas ${fmt(f, f.crudo)}</div></div><div class="seg pct">${[['suf', 'Tengo'], ['poco', 'Poco'], ['no', 'No']].map(([v, t]) => `<button data-a="pct" data-k="${esc(f.k)}" data-v="${v}" class="${f.t === v ? 'on' : ''}">${t}</button>`).join('')}</div></div>`).join('') + '</div>';
    return h + pie('pcsig', 'Ver mi lista');
  }
  function pLista() {
    const L = calcular(), C = L.filter(f => f.compra > 0), ya = L.filter(f => f.compra <= 0), g = {};
    C.forEach(f => (g[f.pasillo] = g[f.pasillo] || []).push(f));
    let h = cab('Tu lista', `${C.length} por comprar · todo en crudo`);
    if (!L.length) h += '<div class="card mut">No hay nada que calcular: revisa tus comidas.</div>';
    (HG.PASILLOS || Object.keys(g)).filter(k => g[k]).forEach(k => { h += `<h3>${esc(k)}</h3><div class="card">` + g[k].map(f => `<div class="it" data-a="pcpor" data-k="${esc(f.k)}" style="cursor:pointer"><div class="em">${esc(f.emoji)}</div><div class="sp"><b>${esc(f.nombre)}</b><div class="nota">Comes: ${esc(comesTxt(f) || '—')}</div></div><div class="pccomp"><small>Compras</small><b>${fmt(f, f.compra)}</b></div></div>`).join('') + '</div>'; });
    if (ya.length) h += `<details class="card"><summary>Ya los tienes (${ya.length})</summary>${ya.map(f => `<div class="it"><div class="em">${esc(f.emoji)}</div><div class="sp">${esc(f.nombre)}</div><span class="mut">${fmt(f, f.crudo)}</span></div>`).join('')}</details>`;
    h += '<div class="nota" style="margin:8px 0">Toca un renglón para ver por qué esa cantidad.</div>';
    return h + pie('pcguardar', 'Guardar en Comprar');
  }
  HG.vistas.planCompra = () => ({ 1: pDias, 2: pComida, 3: pExtras, 4: pTiene, 5: pLista }[S.paso] || pDias)();

  // ---------- acciones ----------
  const ir = () => { save(); window.scrollTo(0, 0); HG.render(); };
  HG.acc.planear = () => { HG.sub.cmain = 'plan'; ir(); };
  HG.acc.pcsalir = () => { HG.sub.cmain = 'lista'; HG.render(); };
  HG.acc.pcdias = b => { S.dias = +b.dataset.n; reinicia(S); ir(); };
  HG.acc.pcsig = () => { if (S.paso === 2 && S.sub + 1 < comidas().length) S.sub++; else { S.paso++; S.sub = 0; } ir(); };
  HG.acc.pcatras = () => { if (S.paso === 2 && S.sub > 0) S.sub--; else { S.paso = Math.max(1, S.paso - 1); S.sub = S.paso === 2 ? comidas().length - 1 : 0; } ir(); };
  HG.acc.pcv = b => {
    const k = b.dataset.k, i = +b.dataset.i, d = +b.dataset.d;
    if (k === 'xp') { S.xp[i].v += d; if (S.xp[i].v <= 0) S.xp.splice(i, 1); }
    else if (k === 'xi') { S.xi[i].g += d * 100; if (S.xi[i].g <= 0) S.xi.splice(i, 1); }
    else { const v = S.sel[k]; v[i] = Math.max(0, (v[i] || 0) + d); }
    ir();
  };
  HG.acc.pct = b => { S.tiene[b.dataset.k] = b.dataset.v; ir(); };
  document.addEventListener('change', e => {
    if (e.target.id === 'pc-xp' && e.target.value) { const ex = S.xp.find(z => z.id === e.target.value); if (ex) ex.v++; else S.xp.push({ id: e.target.value, v: 1 }); ir(); }
    if (e.target.id === 'pc-xi' && e.target.value) { const ex = S.xi.find(z => z.id === e.target.value); if (ex) ex.g += 100; else S.xi.push({ id: e.target.value, g: 200 }); ir(); }
  });
  HG.acc.pcpor = b => {
    const f = calcular().find(z => z.k === b.dataset.k); if (!f) return;
    const lin = f.usos.map(u => `<div class="it"><div class="sp">${esc(u.tag)}<div class="nota">${u.directo ? r0(u.g) + ' g (crudo)' : r0(u.g) + ' g cocido' + (u.c !== 1 ? ' ≈ ' + r0(u.g * u.c) + ' g crudo' : '')} × ${u.veces} ${u.veces === 1 ? 'vez' : 'veces'}</div></div><b>${r0(u.g * u.c * u.veces)} g</b></div>`).join('');
    const dsc = f.t === 'suf' ? 'Tengo suficiente: descuenta todo' : f.t === 'poco' ? 'Tengo poco: descuenta la mitad' : 'No tengo: no descuenta nada';
    const aprox = f.usos.some(u => u.c !== 1) ? '<div class="nota" style="margin-top:6px">La conversión de cocido a crudo es aproximada (el rendimiento cambia con la marca y la cocción).</div>' : '';
    HG.abrir(`<h2>${esc(f.emoji)} ${esc(f.nombre)}</h2><div class="nota">¿Por qué esta cantidad?</div>${lin}<div class="it"><div class="sp"><b>Total en crudo</b></div><b>${r0(f.crudo)} g</b></div><div class="it"><div class="sp">${dsc}</div><b>− ${r0(f.crudo - f.compra)} g</b></div><div class="it"><div class="sp"><b>Compras (redondeado)</b></div><b>${fmt(f, f.compra)}</b></div>${aprox}<button class="pri" style="width:100%;margin-top:10px" data-a="cerrarm">Entendido</button>`);
  };
  HG.acc.cerrarm = () => HG.cerrar();
  HG.acc.pcguardar = () => {
    const L = calcular().filter(f => f.compra > 0), ex = Object.fromEntries(faltantes().map(f => [f.id, f])); let n = 0;
    L.forEach(f => {
      const id = f.x ? f.x.id : 'pc-' + f.k, e = ex[id] || {};
      HDB.set('comida/faltantes/' + id, { ...e, id, alimento_id: f.x ? f.x.alimento_id : f.a.id, articulo: f.nombre, emoji: f.emoji, estado: 'falta', pasillo: f.pasillo, categoria: e.categoria || (f.x && f.x.categoria) || '', donde: e.donde || (f.x && f.x.donde) || '', alacena_id: e.alacena_id || '', alacena_ref: f.x ? f.x.id : '', cantidad_texto: fmt(f, f.compra) + (f.usos.some(u => u.c !== 1) ? ' (crudo)' : ''), comes: comesTxt(f), plan_compra: true, ts: Date.now() }); n++;
    });
    HG.toast('✓ ' + n + ' artículos guardados en tu lista'); S = nueva(); try { localStorage.removeItem(KEY); } catch (e) { }
    HG.sub.cmain = 'lista'; window.scrollTo(0, 0); HG.render();
  };
})();

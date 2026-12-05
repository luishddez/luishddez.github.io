/* Hungry · Régimen: tu plan explicado, platillos con sus ingredientes y control de qué alimentos incluyes o excluyes.
   Usa los mismos datos de siempre: comida/gustos/<alimento> (voto si/no) y comida/platillos/<platillo> (voto si/no). */
(function () {
  const { $, esc, A, AM, r0, nut, toast, plan, alacena, gustos, bloqueado, alergias, disponible, medida, tipoDe } = window.HG;
  const S = () => HG.sub;
  const GRUPOS = [
    ['Proteína', '🍗', 'Carnes, pescados, huevo y proteína en polvo: lo que más te sostiene y construye músculo.'],
    ['Lácteos', '🥛', 'Leche, yogurt y quesos: proteína y calcio.'],
    ['Leguminosas', '🫘', 'Frijoles, lentejas, garbanzos: proteína vegetal y fibra.'],
    ['Cereales', '🌾', 'Arroz, avena, pan, tortilla y tubérculos: la energía para trabajar y entrenar.'],
    ['Frutas', '🍎', 'Vitaminas, fibra y energía rápida.'],
    ['Verduras', '🥦', 'Volumen y fibra con pocas calorías.'],
    ['Grasas', '🥑', 'Aguacate, nueces y aceites: poca cantidad, mucha energía.'],
    ['Otros', '🍫', 'Aderezos, dulces, bebidas y todo lo demás.']
  ];
  const MOM = [['todos', 'Todos'], ['d', '🌅 Desayuno'], ['c', '🍽️ Comida'], ['p', '⚡ Previa'], ['n', '🌙 Cena'], ['s', '🍎 Colación']];
  const MNOM = { d: 'Desayuno', c: 'Comida', p: 'Previa al gym', n: 'Cena', s: 'Colación' };
  const MEMO = { desayuno: '🌅', comida: '🍽️', previa: '⚡', cena: '🌙' };
  // Emoji del platillo (no del primer ingrediente)
  const PEMO = { 'licuado-avena': '🥤', 'huevos-mexicana': '🍳', 'huevos-frijoles': '🍳', 'pollo-arroz': '🍗', 'bistec-papas': '🥩', 'pasta-atun': '🍝', 'tacos-pollo': '🌮', 'res-arroz-frijol': '🍛', 'salmon-quinoa': '🐟', 'tilapia-arroz': '🐟', 'camaron-pasta': '🍤', 'lentejas-arroz': '🍲', 'tofu-saltado': '🥡', 'avena-fruta': '🥣', 'yogurt-fresa': '🍓', 'quesadilla-nopal': '🫓', 'sandwich-atun': '🥪', 'omelette-espinaca': '🍳', 'camote-pollo': '🍠', 'cerdo-frijoles': '🥩', 'platano-previa': '🍌', 'pan-miel': '🍞', 'manzana-avena': '🍎', 'platano-crema': '🍌', 'cottage-durazno': '🍑', 'garbanzo-atun': '🥗', 'papa-huevo': '🥔' };
  const votosPl = () => Object.fromEntries(HDB.hijos('comida/platillos').filter(x => x && x.id).map(x => [x.id, x.voto]));
  HG.votosPlatillos = votosPl;

  const macros = i => (i || []).reduce((q, [id, g]) => { const n = nut(id, g); return { k: q.k + n.k, pr: q.pr + n.pr, c: q.c + n.c, gr: q.gr + n.gr }; }, { k: 0, pr: 0, c: 0, gr: 0 });
  const porcion = a => ({ k: r0(a.k * a.por / 100), pr: r0(a.pr * a.por / 100) });
  const disp = () => new Set(alacena().filter(disponible).flatMap(x => HG.idsDe(x)));
  const abierto = (k, def) => { const o = S().rgo || {}; return k in o ? o[k] : !!def; };
  const chips = m => `<span class="chip">🔥 ${r0(m.k)} kcal</span><span class="chip">💪 ${r0(m.pr)} g proteína</span>`;

  function ingredientes(i, d) {
    return '<div class="rgi">' + i.map(([id, g]) => { const a = AM[id]; if (!a) return ''; const m = medida(id, g), x = bloqueado(a);
      return `<div class="rgr${x ? ' bloq' : ''}"><span class="rgem">${a.e}</span><span class="rgn">${esc(a.n.replace(/ \((cruda|crudo)\)/, ''))}${x ? ' <em>excluido</em>' : ''}${d && !d.has(id) ? ' <span class="rgf0">falta</span>' : ''}</span><span class="rgc">${m ? `<b>${esc(m)}</b> · ` : ''}${r0(g)} g${HG.crudoTxt(id, g)}</span></div>`; }).join('') + '</div>';
  }

  // ---------- PLAN (ver y editar) ----------
  const propuesta = () => HDB.hijos('comida/plan_propuesto').filter(x => x && x.id).sort((a, b) => (a.orden || 0) - (b.orden || 0));
  function vistaPlan() {
    const prop = propuesta(), verProp = S().rgver === 'prop' && prop.length;
    const P = verProp ? prop : plan(), d = disp(), ed = !verProp;
    let h = '';
    const info = HDB.get('comida/propuesta_info/actual');
    if (verProp) h += `<div class="rgban"><b>👀 Estás viendo la propuesta de Claude</b><div class="nota">Todavía no es tu régimen. Úsala o vuelve al tuyo.</div><div class="row" style="margin-top:8px"><button class="pri sp" data-a="usarreg">Usar este régimen</button><button class="ghost" data-a="rgver" data-v="">Volver al mío</button></div></div>${info ? `<details class="rgx" open><summary>💡 ${esc(info.origen || 'Claude')}: por qué esta propuesta</summary><div class="rgbody">${info.resumen ? `<p style="margin:0 0 8px">${esc(info.resumen)}</p>` : ''}<p style="margin:0;white-space:pre-line">${esc(info.razon || '')}</p>${(info.avisos || []).length ? `<div class="nota" style="margin-top:8px">Ajustes que hizo Hungry: ${esc(info.avisos.join('; '))}</div>` : ''}<div class="nota" style="margin-top:8px">Hungry no sustituye a un médico o nutriólogo; si tomas medicamentos o tienes una condición, valida el plan con tu profesional.</div></div></details>` : ''}`;
    else if (prop.length) h += `<div class="rgban"><b>🆕 Claude te dejó una propuesta de régimen</b><div class="nota">${prop.length} comidas · ≈${r0(prop.filter(p => p.dias !== 'gym').reduce((n, p) => n + (Number(p.kcal) || 0), 0))} kcal en día sin gym. No cambia nada hasta que la uses.</div><div class="row" style="margin-top:8px"><button class="pri sp" data-a="rgver" data-v="prop">Ver propuesta</button><button class="ghost" data-a="usarreg">Usar</button></div></div>`;
    if (!P.length) return h + `<div class="vacio"><b>Aún no tienes un régimen activo</b><p>En <b>Dieta</b> armas el cuestionario y Claude te propone uno. Mientras tanto, mira los platillos y marca qué alimentos sí y cuáles no.</p><button class="pri" data-a="rgmodo" data-v="platillos">Ver platillos</button></div>`;
    const tk = P.reduce((n, p) => n + (Number(p.kcal) || 0), 0), tp = P.reduce((n, p) => n + (Number(p.proteina_g) || 0), 0);
    h += `<div class="rgres"><div class="rgbig"><b>${r0(tk)}</b><span>kcal al día</span></div><div class="rgbig"><b>${r0(tp)} g</b><span>de proteína</span></div><div class="rgbig"><b>${P.length}</b><span>comidas</span></div></div><div class="nota" style="margin:2px 4px 10px">${ed ? 'Toca una comida y luego una opción para ver sus ingredientes. Con ✏️ cambias cantidades, ingredientes, horas y opciones.' : 'Toca una opción para ver sus ingredientes y porciones.'}</div>`;
    P.forEach((p, ix) => {
      const ops = p.opciones || [], km = (verProp ? 'q-' : 'm-') + p.id;
      h += `<details class="rgm" data-k="${km}" ${abierto(km, ix === 0) ? 'open' : ''}><summary><span class="rgtile">${MEMO[p.id] || '🍽️'}</span><span class="rgh"><b>${esc(p.comida)}</b><small>${esc(p.hora || '')}${p.dias === 'gym' ? ' · solo días de gym' : ''}</small></span><span class="rgk"><b>${r0(p.kcal)}</b> kcal<small>${r0(p.proteina_g)} g prot.</small></span></summary><div class="rgbody">`;
      if (p.que_lleva && !ops.length) h += `<div class="nota">${esc(p.que_lleva)}</div>`;
      ops.forEach((o, ix2) => {
        const m = macros(o.i), L = 'ABCDEFG'[ix2] || ix2 + 1, ko = km + '-' + ix2, em = (o.i || []).slice(0, 4).map(([id]) => (AM[id] || {}).e || '').join(' ');
        h += `<details class="rgo" data-k="${ko}" ${abierto(ko, false) ? 'open' : ''}><summary><span class="rgl">${L}</span><span class="rgh"><b>${esc(o.n)}</b><small>${em}</small></span><span class="rgk">${r0(m.k)} kcal</span></summary><div class="rgbody">${chips(m)}${ingredientes(o.i || [], d)}${ed ? `<div class="rgedit"><button class="sm" data-a="edopt" data-m="${p.id}" data-ix="${ix2}">✏️ Editar opción</button><button class="sm ghost" data-a="edrmopt" data-m="${p.id}" data-ix="${ix2}">🗑️ Quitar</button></div>` : ''}</div></details>`;
      });
      if (p.minimo) h += `<div class="rgmin">⚡ <b>Versión mínima</b> (si no hay tiempo): ${esc(p.minimo)}</div>`;
      if (p.nota) h += `<div class="nota">💡 ${esc(p.nota)}</div>`;
      if (ed) h += `<div class="rgedit"><button class="sm" data-a="ednew" data-m="${p.id}">➕ Agregar opción</button><button class="sm ghost" data-a="edmeal" data-m="${p.id}">✏️ Editar comida</button></div>`;
      h += '</div></details>';
    });
    return h;
  }
  HG.acc.rgver = b => { S().rgver = b.dataset.v; window.scrollTo(0, 0); HG.render(); };

  // ---------- Editor ----------
  const idOp = n => slug(n) + '-' + Math.random().toString(36).slice(2, 5);
  const slug = HG.slug;
  const mealDoc = id => HDB.get('comida/regimen/' + id);
  const textoOp = (o, L) => L + '. ' + o.n + ': ' + o.i.map(([x, g]) => r0(g) + ' g de ' + (AM[x] || { n: x }).n.toLowerCase().replace(/ \((cruda|crudo)\)/, '')).join(' + ') + ' (' + r0(macros(o.i).k) + ' kcal · ' + r0(macros(o.i).pr) + ' g prot)';
  function guardarComida(m, opciones) {
    const ms = opciones.map(o => macros(o.i)), n = ms.length || 1;
    const nuevo = { ...m, opciones, ts: Date.now() };
    if (opciones.length) {
      nuevo.kcal = Math.round(ms.reduce((s, q) => s + q.k, 0) / n / 10) * 10; nuevo.proteina_g = r0(ms.reduce((s, q) => s + q.pr, 0) / n);
      nuevo.que_lleva = opciones.map((o, i) => textoOp(o, 'ABCDEFG'[i] || String(i + 1))).join('\n');
    }
    HDB.set('comida/regimen/' + m.id, nuevo);
  }
  const paso = id => { const a = AM[id]; return a && a.gu && a.gu <= 60 ? a.gu : 10; };
  function rowsEd(E) {
    return E.i.map(([id, g], k) => { const a = AM[id] || { e: '❔', n: id }, m = medida(id, g);
      return `<div class="edr"><span class="rgem">${a.e}</span><span class="rgn">${esc(a.n.replace(/ \((cruda|crudo)\)/, ''))}<small>${m ? esc(m) : '&nbsp;'}</small></span><button class="edb" data-a="edmenos" data-k="${k}" aria-label="Menos">−</button><input class="edg" type="number" inputmode="decimal" min="0" data-i="edg" data-k="${k}" value="${r0(g)}" aria-label="Gramos"><button class="edb" data-a="edmas" data-k="${k}" aria-label="Más">+</button><button class="edb x" data-a="edrm" data-k="${k}" aria-label="Quitar ingrediente">🗑️</button></div>`; }).join('') || '<div class="nota">Sin ingredientes: agrega uno abajo.</div>';
  }
  function edHTML() {
    const E = S().ed, m = macros(E.i), M = mealDoc(E.m) || {};
    return `<h2>${E.ix < 0 ? 'Nueva opción' : 'Editar opción'}</h2><div class="nota">${esc(M.comida || '')} · ${esc(M.hora || '')}</div><label>Nombre</label><input id="ed-n" data-i="edn" value="${esc(E.n)}" placeholder="Ej. Pollo con arroz"><div class="rgchips" id="edt">${chips(m)}</div><div id="edl">${rowsEd(E)}</div><label>Agregar alimento</label><input type="search" data-i="edq" placeholder="🔎 Busca (ej. pollo, arroz, aguacate)" autocomplete="off"><div id="edres"></div><div class="row" style="margin-top:14px"><button class="ghost sp" data-a="edcancel">Cancelar</button><button class="pri sp" data-a="edsave">Guardar</button></div>`;
  }
  const redibujaEd = () => { const el = $('#modal > div'); if (el) { const q = el.querySelector('[data-i=edq]'), v = q ? q.value : ''; el.innerHTML = edHTML(); } };
  const refrescaTot = () => { const E = S().ed; $('#edt').innerHTML = chips(macros(E.i)); $('#edl').innerHTML = rowsEd(E); };
  HG.acc.edopt = b => { const M = mealDoc(b.dataset.m), o = (M.opciones || [])[+b.dataset.ix]; if (!o) return; S().ed = { m: M.id, ix: +b.dataset.ix, n: o.n, i: JSON.parse(JSON.stringify(o.i)) }; HG.abrir(edHTML()); };
  HG.acc.ednew = b => { S().ed = { m: b.dataset.m, ix: -1, n: '', i: [] }; HG.abrir(edHTML()); };
  HG.acc.edcancel = () => { HG.cerrar(); };
  HG.acc.edmas = b => { const E = S().ed, k = +b.dataset.k; E.i[k][1] = r0(E.i[k][1]) + paso(E.i[k][0]); refrescaTot(); };
  HG.acc.edmenos = b => { const E = S().ed, k = +b.dataset.k; E.i[k][1] = Math.max(paso(E.i[k][0]), r0(E.i[k][1]) - paso(E.i[k][0])); refrescaTot(); };
  HG.acc.edrm = b => { S().ed.i.splice(+b.dataset.k, 1); refrescaTot(); };
  HG.acc.edadd = b => { const a = AM[b.dataset.id]; if (!a) return; S().ed.i.push([a.id, a.por || 100]); redibujaEd(); };
  HG.acc.edsave = () => {
    const E = S().ed, M = mealDoc(E.m); if (!M) return;
    if (!E.i.length) { toast('Agrega al menos un ingrediente'); return; }
    const n = (E.n || '').trim() || 'Opción', ops = (M.opciones || []).slice(), o = { id: E.ix >= 0 && ops[E.ix] ? ops[E.ix].id : idOp(n), n, i: E.i.map(([x, g]) => [x, Math.max(1, r0(g))]) };
    if (E.ix >= 0 && ops[E.ix]) ops[E.ix] = o; else ops.push(o);
    guardarComida(M, ops); HG.cerrar(); toast('Guardado: ' + n); HG.render();
  };
  HG.acc.edrmopt = async b => {
    const M = mealDoc(b.dataset.m), ix = +b.dataset.ix, o = (M.opciones || [])[ix]; if (!o) return;
    if (!(await HGdlg('¿Quitar «' + o.n + '» de ' + M.comida + '?'))) return;
    const ops = M.opciones.slice(); ops.splice(ix, 1); guardarComida(M, ops); toast('Opción quitada'); HG.render();
  };
  // editar la comida (nombre, hora, días, versión mínima, nota)
  HG.acc.edmeal = b => {
    const M = mealDoc(b.dataset.m); if (!M) return; const hh = (M.hora || '').padStart(5, '0');
    HG.abrir(`<h2>Editar comida</h2><label>Nombre</label><input id="em-n" value="${esc(M.comida)}"><label>Hora</label><input id="em-h" type="time" value="${esc(hh)}"><label>¿Qué días?</label><select id="em-d"><option value="todos" ${M.dias !== 'gym' ? 'selected' : ''}>Todos los días</option><option value="gym" ${M.dias === 'gym' ? 'selected' : ''}>Solo días de gym</option></select><label>Versión mínima (si no hay tiempo)</label><input id="em-m" value="${esc(M.minimo || '')}"><label>Nota</label><input id="em-t" value="${esc(M.nota || '')}"><div class="row" style="margin-top:14px"><button class="ghost sp" data-a="edcancel">Cancelar</button><button class="pri sp" data-a="edmealok" data-m="${M.id}">Guardar</button></div>`);
  };
  HG.acc.edmealok = b => {
    const M = mealDoc(b.dataset.m); if (!M) return; const h = $('#em-h').value;
    HDB.set('comida/regimen/' + M.id, { ...M, comida: ($('#em-n').value || '').trim() || M.comida, hora: h ? h.replace(/^0/, '') : M.hora, dias: $('#em-d').value, minimo: $('#em-m').value.trim(), nota: $('#em-t').value.trim(), ts: Date.now() });
    HG.cerrar(); toast('Comida guardada'); HG.render();
  };
  // desde Platillos: «Al plan»
  HG.acc.platplan = b => {
    const p = window.HG_PLATILLOS.find(x => x.id === b.dataset.p), P = plan(); if (!p) return;
    if (!P.length) { toast('Primero necesitas un régimen activo'); return; }
    const t = p.t.split(''), ord = P.slice().sort((a, c) => (t.includes(tipoDe(c)) ? 0 : 1) - (t.includes(tipoDe(a)) ? 0 : 1));
    HG.abrir(`<h2>Agregar al plan</h2><div class="nota"><b>${esc(p.n)}</b> será una opción más. ¿En cuál comida?</div>${ord.map(m => `<button class="edmeal${t.includes(tipoDe(m)) ? ' rec' : ''}" data-a="platplan2" data-p="${p.id}" data-m="${m.id}"><span class="rgtile">${MEMO[m.id] || '🍽️'}</span><span class="sp"><b>${esc(m.comida)}</b><small>${esc(m.hora || '')}${t.includes(tipoDe(m)) ? ' · encaja aquí' : ''}</small></span></button>`).join('')}<div class="row" style="margin-top:12px"><button class="ghost sp" data-a="edcancel">Cancelar</button></div>`);
  };
  HG.acc.platplan2 = b => {
    const p = window.HG_PLATILLOS.find(x => x.id === b.dataset.p), M = mealDoc(b.dataset.m); if (!p || !M) return;
    const ops = (M.opciones || []).slice(); if (ops.some(o => o.id === p.id)) { toast('Ya está en ' + M.comida); HG.cerrar(); return; }
    ops.push({ id: p.id, n: p.n, i: JSON.parse(JSON.stringify(p.i)) }); guardarComida(M, ops); HG.cerrar(); toast('Agregado a ' + M.comida);
    S().rgmodo = 'plan'; S().rgo = Object.assign(S().rgo || {}, { ['m-' + M.id]: true }); HG.render();
  };
  document.addEventListener('input', e => {
    const i = e.target.dataset && e.target.dataset.i; if (!i || !S().ed) return;
    if (i === 'edn') S().ed.n = e.target.value;
    else if (i === 'edq') {
      const q = e.target.value.trim().toLowerCase(), res = $('#edres'); if (!res) return;
      if (!q) { res.innerHTML = ''; return; }
      const usados = new Set(S().ed.i.map(x => x[0]));
      res.innerHTML = A.filter(a => a.n.toLowerCase().includes(q) && !bloqueado(a) && !usados.has(a.id)).slice(0, 12).map(a => `<div class="rgxr edres" data-a="edadd" data-id="${a.id}"><span class="rgem">${a.e}</span><span class="sp"><b>${esc(a.n)}</b><small class="mut" style="display:block">${a.pl ? esc(a.pl) + ' · ' : ''}${porcion(a).k} kcal</small></span><span class="chip">＋ Agregar</span></div>`).join('') || '<div class="nota">Nada con ese nombre (los alimentos que excluiste no salen).</div>';
    }
  });
  document.addEventListener('change', e => {
    if (!(e.target.dataset && e.target.dataset.i === 'edg') || !S().ed) return;
    const k = +e.target.dataset.k, g = Number(e.target.value); S().ed.i[k][1] = g > 0 ? g : paso(S().ed.i[k][0]); refrescaTot();
  });

  // ---------- PLATILLOS ----------
  function tarjetaPlatillo(p, d, v) {
    const m = macros(p.i), falta = p.i.filter(([id]) => !d.has(id)), mom = plan().find(x => tipoDe(x) === p.t[0]), kd = 'p-' + p.id;
    const prev = p.i.map(([id]) => (AM[id] || {}).e || '').join(' ');
    let h = `<div class="rgp${v === 'si' ? ' fav' : ''}"><div class="rgt"><span class="rgtile">${PEMO[p.id] || '🍽️'}</span><div class="sp"><b>${esc(p.n)}</b><small>${p.t.split('').map(x => MNOM[x]).join(' · ')}</small></div><button class="rgstar${v === 'si' ? ' on' : ''}" data-a="platvoto" data-id="${p.id}" data-v="si" aria-label="${v === 'si' ? 'Quitar de favoritos' : 'Marcar favorito'}">${v === 'si' ? '★' : '☆'}</button></div>`;
    h += `<div class="rgchips">${chips(m)}${falta.length ? `<span class="chip w">🛒 faltan ${falta.length}</span>` : '<span class="chip ok">✓ lo tienes todo</span>'}</div>`;
    h += `<details class="rgd" data-k="${kd}" ${abierto(kd, false) ? 'open' : ''}><summary><span class="rgpv">${prev}</span><span class="mut">Ingredientes (${p.i.length})</span></summary>${ingredientes(p.i, d)}${p.nota ? `<div class="nota">💡 ${esc(p.nota)}</div>` : ''}</details>`;
    h += `<div class="rgact"><button class="pri" data-a="cocine" data-p="${p.id}" data-m="${mom ? mom.id : ''}">✓ Lo comí</button>${falta.length ? `<button class="ghost" data-a="faltaplato" data-p="${p.id}">🛒 Faltan ${falta.length}</button>` : ''}<button class="ghost" data-a="platplan" data-p="${p.id}" aria-label="Agregar al plan">➕ Al plan</button><button class="ghost" data-a="platvoto" data-id="${p.id}" data-v="no" aria-label="No me gusta este platillo">🚫</button></div></div>`;
    return h;
  }
  function vistaPlatillos() {
    const f = S().rgmom || 'todos', soloTengo = !!S().rgtengo, vp = votosPl(), d = disp();
    let h = `<div class="rgsticky"><div class="rgchipbar">${MOM.map(([k, t]) => `<button data-a="rgmom" data-v="${k}" class="${f === k ? 'on' : ''}">${t}</button>`).join('')}</div><label class="rgchk"><input type="checkbox" data-a="rgtengo" ${soloTengo ? 'checked' : ''}> Solo con lo que tengo en la alacena</label></div>`;
    const lista = window.HG_PLATILLOS.filter(p => f === 'todos' || p.t.includes(f));
    const ok = [], ocultos = [], no = [];
    lista.forEach(p => {
      if (vp[p.id] === 'no') { no.push(p); return; }
      const bl = p.i.filter(([id]) => bloqueado(AM[id])).map(([id]) => AM[id].n);
      if (bl.length) { ocultos.push([p, bl]); return; }
      if (soloTengo && p.i.some(([id]) => !d.has(id))) return;
      ok.push(p);
    });
    const falt = p => p.i.filter(([id]) => !d.has(id)).length;
    ok.sort((a, b) => ((vp[b.id] === 'si') - (vp[a.id] === 'si')) || (falt(a) - falt(b)));
    h += `<div class="nota" style="margin:8px 4px">${ok.length} platillo${ok.length === 1 ? '' : 's'} · ⭐ primero · luego los que ya tienes completos</div>`;
    if (!ok.length) h += `<div class="vacio"><b>Nada con esos filtros</b><p>Quita «solo con lo que tengo» o cambia de momento del día.</p></div>`;
    h += ok.map(p => tarjetaPlatillo(p, d, vp[p.id])).join('');
    if (no.length) h += `<details class="rgx"><summary>🚫 Descartados por ti (${no.length})</summary>${no.map(p => `<div class="rgxr"><span class="sp">${PEMO[p.id] || '🍽️'} ${esc(p.n)}</span><button class="sm ghost" data-a="platvoto" data-id="${p.id}" data-v="no">Devolver</button></div>`).join('')}</details>`;
    if (ocultos.length) h += `<details class="rgx"><summary>🙈 Ocultos por alimentos excluidos (${ocultos.length})</summary><div class="nota">Si vuelves a incluir ese alimento, el platillo reaparece.</div>${ocultos.map(([p, bl]) => `<div class="rgxr"><span class="sp">${PEMO[p.id] || '🍽️'} <b>${esc(p.n)}</b><small class="mut" style="display:block">lleva: ${esc(bl.join(', '))}</small></span></div>`).join('')}</details>`;
    return h;
  }
  HG.acc.platvoto = b => {
    const id = b.dataset.id, v = b.dataset.v, act = votosPl()[id];
    if (act === v) HDB.del('comida/platillos/' + id); else HDB.set('comida/platillos/' + id, { id, voto: v, ts: Date.now() });
    if (v === 'no' && act !== 'no') toast('Ya no te lo sugiero'); HG.render();
  };

  // ---------- ALIMENTOS ----------
  function filaAl(a, g) {
    const al = (a.al || []).some(x => alergias().includes(x)), pr = porcion(a), v = g[a.id];
    return `<div class="rga${v === 'no' ? ' no' : v === 'si' ? ' si' : ''}"><span class="rgem">${a.e}</span><span class="sp"><b>${esc(a.n)}</b><small>${esc(a.pl || '')} · ${pr.k} kcal · ${pr.pr} g prot.</small></span>` +
      (al ? '<span class="chip b">⚠️ alergia</span>' : `<button class="vt${v === 'si' ? ' on' : ''}" data-a="alvoto" data-id="${a.id}" data-v="si" aria-label="Me gusta ${esc(a.n)}">👍</button><button class="vt${v === 'no' ? ' on no' : ''}" data-a="alvoto" data-id="${a.id}" data-v="no" aria-label="Excluir ${esc(a.n)}">🚫</button>`) + '</div>';
  }
  function vistaAlimentos() {
    const g = gustos(), fl = S().rgfil || 'todos', q = (S().rgq || '').trim().toLowerCase();
    const nsi = A.filter(a => g[a.id] === 'si').length, nno = A.filter(a => g[a.id] === 'no').length;
    let h = `<div class="rgsticky"><input type="search" class="rgq" placeholder="🔎 Buscar alimento" data-i="rgq" value="${esc(S().rgq || '')}"><div class="rgchipbar">${[['todos', 'Todos'], ['si', `👍 Me gustan (${nsi})`], ['no', `🚫 Excluidos (${nno})`], ['sin', 'Sin marcar']].map(([k, t]) => `<button data-a="rgfil" data-v="${k}" class="${fl === k ? 'on' : ''}">${t}</button>`).join('')}</div></div>`;
    h += `<div class="nota" style="margin:8px 4px">👍 sale primero en tus sugerencias · 🚫 nunca aparece en platillos ni sugerencias. Toca otra vez para quitar la marca.</div>`;
    const pasa = a => (!q || a.n.toLowerCase().includes(q)) && (fl === 'todos' || (fl === 'si' && g[a.id] === 'si') || (fl === 'no' && g[a.id] === 'no') || (fl === 'sin' && !g[a.id]));
    let hay = false;
    GRUPOS.forEach(([gn, em, desc]) => {
      const todos = A.filter(a => (a.g || 'Otros') === gn || (gn === 'Otros' && !GRUPOS.some(x => x[0] === a.g))), L = todos.filter(pasa);
      if (!L.length) return; hay = true;
      const s = todos.filter(a => g[a.id] === 'si').length, n = todos.filter(a => g[a.id] === 'no').length, kg = 'g-' + gn;
      h += `<details class="rgg" data-k="${kg}" ${(q || fl !== 'todos' || abierto(kg, false)) ? 'open' : ''}><summary><span class="rgtile">${em}</span><span class="rgh"><b>${gn}</b><small>${s ? '👍 ' + s + '  ' : ''}${n ? '🚫 ' + n + '  ' : ''}${L.length} alimentos</small></span></summary><div class="nota" style="padding:0 4px 4px">${desc}</div>${L.map(a => filaAl(a, g)).join('')}</details>`;
    });
    if (!hay) h += '<div class="vacio"><b>Sin resultados</b></div>';
    return h;
  }
  HG.acc.alvoto = b => {
    const id = b.dataset.id, v = b.dataset.v, act = gustos()[id];
    if (act === v) HDB.del('comida/gustos/' + id); else HDB.set('comida/gustos/' + id, { id, voto: v, ts: Date.now() });
    HG.render();
  };
  // Recuerda qué secciones están abiertas (cada <details> con data-k)
  document.addEventListener('toggle', e => { const d = e.target; if (d && d.tagName === 'DETAILS' && d.dataset && d.dataset.k) { const o = S().rgo = S().rgo || {}; o[d.dataset.k] = d.open; } }, true);
  document.addEventListener('input', e => {
    if (!(e.target.dataset && e.target.dataset.i === 'rgq')) return;
    S().rgq = e.target.value; const pos = e.target.selectionStart; $('#app').innerHTML = HG.vistas.regimen(); const n = $('[data-i=rgq]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); }
  });
  HG.acc.rgmodo = b => { S().rgmodo = b.dataset.v; window.scrollTo(0, 0); HG.render(); };
  HG.acc.rgmom = b => { S().rgmom = b.dataset.v; HG.render(); };
  HG.acc.rgfil = b => { S().rgfil = b.dataset.v; HG.render(); };
  HG.acc.rgtengo = b => { S().rgtengo = b.checked; HG.render(); };

  HG.vistas.regimen = function () {
    const modo = S().rgmodo || 'plan';
    const h = `<div class="row"><h1 class="sp">Mi plan</h1><button class="sm" data-a="mpmain" data-v="config">⚙️ Configurar</button>${HG.pill ? HG.pill() : ''}</div><div class="rgseg">${[['plan', '📋', 'Plan'], ['platillos', '🍳', 'Platillos'], ['alimentos', '🥕', 'Alimentos']].map(([k, e, t]) => `<button data-a="rgmodo" data-v="${k}" class="${modo === k ? 'on' : ''}"><span>${e}</span>${t}</button>`).join('')}</div>`;
    return h + (modo === 'platillos' ? vistaPlatillos() : modo === 'alimentos' ? vistaAlimentos() : vistaPlan());
  };
})();

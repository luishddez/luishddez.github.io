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
  const disp = () => new Set(alacena().filter(disponible).map(x => x.alimento_id).filter(Boolean));
  const abierto = (k, def) => { const o = S().rgo || {}; return k in o ? o[k] : !!def; };
  const chips = m => `<span class="chip">🔥 ${r0(m.k)} kcal</span><span class="chip">💪 ${r0(m.pr)} g proteína</span>`;

  function ingredientes(i, d) {
    return '<div class="rgi">' + i.map(([id, g]) => { const a = AM[id]; if (!a) return ''; const m = medida(id, g), x = bloqueado(a);
      return `<div class="rgr${x ? ' bloq' : ''}"><span class="rgem">${a.e}</span><span class="rgn">${esc(a.n.replace(/ \((cruda|crudo)\)/, ''))}${x ? ' <em>excluido</em>' : ''}${d && !d.has(id) ? ' <span class="rgf0">falta</span>' : ''}</span><span class="rgc">${m ? `<b>${esc(m)}</b> · ` : ''}${r0(g)} g</span></div>`; }).join('') + '</div>';
  }

  // ---------- PLAN ----------
  function vistaPlan() {
    const P = plan(), d = disp();
    if (!P.length) return `<div class="vacio"><b>Aún no tienes un régimen activo</b><p>En <b>Dieta</b> armas el cuestionario y Claude te propone uno. Mientras tanto, mira los platillos y marca qué alimentos sí y cuáles no.</p><button class="pri" data-a="rgmodo" data-v="platillos">Ver platillos</button></div>`;
    const tk = P.reduce((n, p) => n + (Number(p.kcal) || 0), 0), tp = P.reduce((n, p) => n + (Number(p.proteina_g) || 0), 0);
    let h = `<div class="rgres"><div class="rgbig"><b>${r0(tk)}</b><span>kcal al día</span></div><div class="rgbig"><b>${r0(tp)} g</b><span>de proteína</span></div><div class="rgbig"><b>${P.length}</b><span>comidas</span></div></div><div class="nota" style="margin:2px 4px 10px">Cada comida trae opciones: toca una para ver sus ingredientes y porciones.</div>`;
    P.forEach((p, ix) => {
      const ops = p.opciones || [], km = 'm-' + p.id;
      h += `<details class="rgm" data-k="${km}" ${abierto(km, ix === 0) ? 'open' : ''}><summary><span class="rgtile">${MEMO[p.id] || '🍽️'}</span><span class="rgh"><b>${esc(p.comida)}</b><small>${esc(p.hora || '')}${p.dias === 'gym' ? ' · solo días de gym' : ''}</small></span><span class="rgk"><b>${r0(p.kcal)}</b> kcal<small>${r0(p.proteina_g)} g prot.</small></span></summary><div class="rgbody">`;
      if (p.que_lleva && !ops.length) h += `<div class="nota">${esc(p.que_lleva)}</div>`;
      ops.forEach((o, ix2) => {
        const m = macros(o.i), L = 'ABCDEFG'[ix2] || ix2 + 1, ko = km + '-' + ix2, em = (o.i || []).slice(0, 4).map(([id]) => (AM[id] || {}).e || '').join(' ');
        h += `<details class="rgo" data-k="${ko}" ${abierto(ko, false) ? 'open' : ''}><summary><span class="rgl">${L}</span><span class="rgh"><b>${esc(o.n)}</b><small>${em}</small></span><span class="rgk">${r0(m.k)} kcal</span></summary><div class="rgbody">${chips(m)}${ingredientes(o.i || [], d)}</div></details>`;
      });
      if (p.minimo) h += `<div class="rgmin">⚡ <b>Versión mínima</b> (si no hay tiempo): ${esc(p.minimo)}</div>`;
      if (p.nota) h += `<div class="nota">💡 ${esc(p.nota)}</div>`;
      h += '</div></details>';
    });
    return h;
  }

  // ---------- PLATILLOS ----------
  function tarjetaPlatillo(p, d, v) {
    const m = macros(p.i), falta = p.i.filter(([id]) => !d.has(id)), mom = plan().find(x => tipoDe(x) === p.t[0]), kd = 'p-' + p.id;
    const prev = p.i.map(([id]) => (AM[id] || {}).e || '').join(' ');
    let h = `<div class="rgp${v === 'si' ? ' fav' : ''}"><div class="rgt"><span class="rgtile">${PEMO[p.id] || '🍽️'}</span><div class="sp"><b>${esc(p.n)}</b><small>${p.t.split('').map(x => MNOM[x]).join(' · ')}</small></div><button class="rgstar${v === 'si' ? ' on' : ''}" data-a="platvoto" data-id="${p.id}" data-v="si" aria-label="${v === 'si' ? 'Quitar de favoritos' : 'Marcar favorito'}">${v === 'si' ? '★' : '☆'}</button></div>`;
    h += `<div class="rgchips">${chips(m)}${falta.length ? `<span class="chip w">🛒 faltan ${falta.length}</span>` : '<span class="chip ok">✓ lo tienes todo</span>'}</div>`;
    h += `<details class="rgd" data-k="${kd}" ${abierto(kd, false) ? 'open' : ''}><summary><span class="rgpv">${prev}</span><span class="mut">Ingredientes (${p.i.length})</span></summary>${ingredientes(p.i, d)}${p.nota ? `<div class="nota">💡 ${esc(p.nota)}</div>` : ''}</details>`;
    h += `<div class="rgact"><button class="pri" data-a="cocine" data-p="${p.id}" data-m="${mom ? mom.id : ''}">✓ Lo comí</button>${falta.length ? `<button class="ghost" data-a="faltaplato" data-p="${p.id}">🛒 Faltan ${falta.length}</button>` : ''}<button class="ghost" data-a="platvoto" data-id="${p.id}" data-v="no" aria-label="No me gusta este platillo">🚫</button></div></div>`;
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
    const h = `<div class="row"><h1 class="sp">Mi régimen</h1>${HG.pill ? HG.pill() : ''}</div><div class="rgseg">${[['plan', '📋', 'Plan'], ['platillos', '🍳', 'Platillos'], ['alimentos', '🥕', 'Alimentos']].map(([k, e, t]) => `<button data-a="rgmodo" data-v="${k}" class="${modo === k ? 'on' : ''}"><span>${e}</span>${t}</button>`).join('')}</div>`;
    return h + (modo === 'platillos' ? vistaPlatillos() : modo === 'alimentos' ? vistaAlimentos() : vistaPlan());
  };
})();

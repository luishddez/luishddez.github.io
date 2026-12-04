/* Hungry · Régimen: tu plan explicado, platillos con sus ingredientes y control de qué alimentos incluyes o excluyes.
   Usa los mismos datos de siempre: comida/gustos/<alimento> (voto si/no) y comida/platillos/<platillo> (voto si/no). */
(function () {
  const { $, esc, A, AM, r0, nut, toast, plan, alacena, gustos, bloqueado, alergias, disponible, medida, tipoDe } = window.HG;
  const S = () => HG.sub;
  const GRUPOS = [
    ['Proteína', '🍗', 'Carnes, pescados, huevo y proteínas en polvo: lo que más te sostiene y construye músculo.'],
    ['Lácteos', '🥛', 'Leche, yogurt y quesos: proteína y calcio.'],
    ['Leguminosas', '🫘', 'Frijoles, lentejas, garbanzos: proteína vegetal y fibra.'],
    ['Cereales', '🌾', 'Arroz, avena, pan, tortilla, tubérculos: la energía para trabajar y entrenar.'],
    ['Frutas', '🍎', 'Vitaminas, fibra y energía rápida.'],
    ['Verduras', '🥦', 'Volumen y fibra con pocas calorías.'],
    ['Grasas', '🥑', 'Aguacate, nueces, aceites: poca cantidad, mucha energía.'],
    ['Otros', '🍫', 'Aderezos, dulces, bebidas y todo lo demás.']
  ];
  const MOM = [['todos', 'Todos'], ['d', 'Desayuno'], ['c', 'Comida'], ['p', 'Previa'], ['n', 'Cena'], ['s', 'Colación']];
  const MNOM = { d: 'Desayuno', c: 'Comida', p: 'Previa al gym', n: 'Cena', s: 'Colación' };
  const votosPl = () => Object.fromEntries(HDB.hijos('comida/platillos').filter(x => x && x.id).map(x => [x.id, x.voto]));
  HG.votosPlatillos = votosPl;

  const macros = i => (i || []).reduce((q, [id, g]) => { const n = nut(id, g); return { k: q.k + n.k, pr: q.pr + n.pr, c: q.c + n.c, gr: q.gr + n.gr }; }, { k: 0, pr: 0, c: 0, gr: 0 });
  const porcion = a => ({ k: r0(a.k * a.por / 100), pr: r0(a.pr * a.por / 100) });
  const disp = () => new Set(alacena().filter(disponible).map(x => x.alimento_id).filter(Boolean));
  const motivo = a => { const g = gustos()[a.id]; if (g === 'no') return 'lo excluiste'; if ((a.al || []).some(x => alergias().includes(x))) return 'alergia'; return 'lo excluiste'; };

  function ingredientes(i, d) {
    return '<div class="rgi">' + i.map(([id, g]) => { const a = AM[id]; if (!a) return ''; const m = medida(id, g), x = bloqueado(a);
      return `<div class="rgr${x ? ' bloq' : ''}"><span class="rgem">${a.e}</span><span class="rgn">${esc(a.n)}${x ? ' <em>(excluido)</em>' : ''}${d && !d.has(id) ? ' <span class="chip w">falta</span>' : ''}</span><span class="rgc">${m ? esc(m) + ' · ' : ''}${r0(g)} g</span></div>`; }).join('') + '</div>';
  }
  const lineaMac = m => `<span class="chip">${r0(m.k)} kcal</span><span class="chip">${r0(m.pr)} g proteína</span>`;

  // ---------- PLAN ----------
  function vistaPlan() {
    const P = plan(), d = disp();
    if (!P.length) return `<div class="vacio"><b>Aún no tienes un régimen activo</b><p>En <b>Dieta</b> armas el cuestionario y Claude te propone uno. Mientras tanto, mira los platillos y marca qué alimentos sí y cuáles no.</p><button class="pri" data-a="rgmodo" data-v="platillos">Ver platillos</button></div>`;
    const tk = P.reduce((n, p) => n + (Number(p.kcal) || 0), 0), tp = P.reduce((n, p) => n + (Number(p.proteina_g) || 0), 0);
    let h = `<div class="card rgres"><b>Tu día completo</b><div class="nota">${P.length} comidas · ${r0(tk)} kcal · ${r0(tp)} g de proteína. Cada comida trae opciones: elige la que te acomode.</div></div>`;
    P.forEach(p => {
      const ops = p.opciones || [];
      h += `<details class="card rgm" ${ops.length ? 'open' : ''}><summary><span class="rgh"><b>${esc(p.comida)}</b><span class="mut"> · ${esc(p.hora || '')}${p.dias === 'gym' ? ' · días de gym' : ''}</span></span><span class="rgk">${r0(p.kcal)} kcal · ${r0(p.proteina_g)} g prot.</span></summary>`;
      if (p.que_lleva && !ops.length) h += `<div class="nota">${esc(p.que_lleva)}</div>`;
      ops.forEach((o, ix) => {
        const m = macros(o.i), L = 'ABCDEFG'[ix] || ix + 1;
        h += `<div class="rgop"><div class="rgot"><b>${L} · ${esc(o.n)}</b></div><div>${lineaMac(m)}</div>${ingredientes(o.i || [], d)}</div>`;
      });
      if (p.minimo) h += `<div class="nota">⚡ Versión mínima: ${esc(p.minimo)}</div>`;
      if (p.nota) h += `<div class="nota">💡 ${esc(p.nota)}</div>`;
      h += '</details>';
    });
    return h;
  }

  // ---------- PLATILLOS ----------
  function tarjetaPlatillo(p, d, v, oculto, ctx) {
    const m = macros(p.i), falta = p.i.filter(([id]) => !d.has(id)), ms = (ctx && ctx.length) ? ctx : p.t.split('');
    const principal = AM[(p.i[0] || [])[0]] || { e: '🍽️' };
    const mom = plan().find(x => tipoDe(x) === p.t[0]);
    let h = `<div class="card rgp${v === 'si' ? ' fav' : ''}"><div class="row"><span class="rge">${principal.e}</span><div class="sp"><b>${esc(p.n)}</b><div class="mut" style="font-size:12px">${p.t.split('').map(x => MNOM[x]).join(' · ')}</div></div></div><div>${lineaMac(m)}${falta.length ? `<span class="chip w">faltan ${falta.length}</span>` : '<span class="chip">✓ todo en tu alacena</span>'}</div>`;
    h += ingredientes(p.i, d);
    if (p.nota) h += `<div class="nota">💡 ${esc(p.nota)}</div>`;
    if (oculto) h += `<div class="nota" style="color:var(--bad)">Oculto: lleva ${esc(oculto.join(', '))} (excluido).</div>`;
    h += '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">';
    h += `<button class="sm${v === 'si' ? ' pri' : ' ghost'}" data-a="platvoto" data-id="${p.id}" data-v="si">${v === 'si' ? '⭐ Favorito' : '☆ Me gusta'}</button><button class="sm ghost" data-a="platvoto" data-id="${p.id}" data-v="no">🚫 No me gusta</button>`;
    if (!oculto) {
      h += `<button class="sm ghost" data-a="cocine" data-p="${p.id}" data-m="${mom ? mom.id : ''}">✓ Lo comí</button>`;
      if (falta.length) h += `<button class="sm ghost" data-a="faltaplato" data-p="${p.id}">🛒 Agregar lo que falta</button>`;
    }
    return h + '</div></div>';
  }
  function vistaPlatillos() {
    const f = S().rgmom || 'todos', soloTengo = !!S().rgtengo, vp = votosPl(), d = disp();
    let h = `<div class="seg rgf">${MOM.map(([k, t]) => `<button data-a="rgmom" data-v="${k}" class="${f === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    h += `<label class="rgchk"><input type="checkbox" data-a="rgtengo" ${soloTengo ? 'checked' : ''}> Solo con lo que tengo en la alacena</label>`;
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
    if (!ok.length) h += `<div class="vacio"><b>Nada con esos filtros</b><p>Quita «solo con lo que tengo» o cambia de momento del día.</p></div>`;
    h += ok.map(p => tarjetaPlatillo(p, d, vp[p.id], null)).join('');
    if (no.length) h += `<details class="card"><summary><b>🚫 Platillos que descartaste (${no.length})</b></summary>${no.map(p => `<div class="row" style="padding:6px 0"><span class="sp">${esc(p.n)}</span><button class="sm ghost" data-a="platvoto" data-id="${p.id}" data-v="no">Devolver</button></div>`).join('')}</details>`;
    if (ocultos.length) h += `<details class="card"><summary><b>🙈 Ocultos por tus alimentos excluidos (${ocultos.length})</b></summary><div class="nota">Si vuelves a incluir ese alimento, el platillo reaparece.</div>${ocultos.map(([p, bl]) => `<div style="padding:6px 0"><b>${esc(p.n)}</b><div class="mut" style="font-size:12px">lleva: ${esc(bl.join(', '))}</div></div>`).join('')}</details>`;
    return h;
  }
  HG.acc.platvoto = b => {
    const id = b.dataset.id, v = b.dataset.v, act = votosPl()[id];
    if (act === v) HDB.del('comida/platillos/' + id); else HDB.set('comida/platillos/' + id, { id, voto: v, ts: Date.now() });
    if (v === 'no' && act !== 'no') toast('Ya no te lo sugiero'); HG.render();
  };

  // ---------- ALIMENTOS ----------
  function filaAl(a, g) {
    const al = (a.al || []).some(x => alergias().includes(x)), pr = porcion(a);
    const v = g[a.id];
    return `<div class="rga${v === 'no' ? ' no' : v === 'si' ? ' si' : ''}"><span class="rgem">${a.e}</span><span class="sp"><b>${esc(a.n)}</b><span class="mut" style="display:block;font-size:12px">${esc(a.pl || '')} · ${pr.k} kcal · ${pr.pr} g prot.</span></span>` +
      (al ? '<span class="chip b">⚠️ alergia</span>' : `<button class="vt${v === 'si' ? ' on' : ''}" data-a="alvoto" data-id="${a.id}" data-v="si" aria-label="Me gusta ${esc(a.n)}">👍</button><button class="vt${v === 'no' ? ' on no' : ''}" data-a="alvoto" data-id="${a.id}" data-v="no" aria-label="Excluir ${esc(a.n)}">🚫</button>`) + '</div>';
  }
  function vistaAlimentos() {
    const g = gustos(), fl = S().rgfil || 'todos', q = (S().rgq || '').trim().toLowerCase(), ab = S().rgab || {};
    const nsi = A.filter(a => g[a.id] === 'si').length, nno = A.filter(a => g[a.id] === 'no').length;
    let h = `<div class="card rgres"><b>${nsi} te gustan · ${nno} excluidos</b><div class="nota">👍 los prefiero (salen primero) · 🚫 excluir (nunca aparece en tus platillos ni sugerencias). Toca otra vez para quitar la marca.</div></div>`;
    h += `<input type="search" class="rgq" placeholder="🔎 Buscar alimento" data-i="rgq" value="${esc(S().rgq || '')}">`;
    h += `<div class="seg rgf">${[['todos', 'Todos'], ['si', '👍 Me gustan'], ['no', '🚫 Excluidos'], ['sin', 'Sin marcar']].map(([k, t]) => `<button data-a="rgfil" data-v="${k}" class="${fl === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    const pasa = a => (!q || a.n.toLowerCase().includes(q)) && (fl === 'todos' || (fl === 'si' && g[a.id] === 'si') || (fl === 'no' && g[a.id] === 'no') || (fl === 'sin' && !g[a.id]));
    let hay = false;
    GRUPOS.forEach(([gn, em, desc]) => {
      const todos = A.filter(a => (a.g || 'Otros') === gn || (gn === 'Otros' && !GRUPOS.some(x => x[0] === a.g))), L = todos.filter(pasa);
      if (!L.length) return; hay = true;
      const s = todos.filter(a => g[a.id] === 'si').length, n = todos.filter(a => g[a.id] === 'no').length;
      const abierto = q || fl !== 'todos' || ab[gn];
      h += `<details class="card rgg" data-g="${gn}" ${abierto ? 'open' : ''}><summary><span class="rgh"><b>${em} ${gn}</b></span><span class="rgk">${s ? '👍' + s + ' ' : ''}${n ? '🚫' + n + ' ' : ''}<span class="mut">${L.length}</span></span></summary><div class="nota">${desc}</div>${L.map(a => filaAl(a, g)).join('')}</details>`;
    });
    if (!hay) h += '<div class="vacio"><b>Sin resultados</b></div>';
    return h;
  }
  HG.acc.alvoto = b => {
    const id = b.dataset.id, v = b.dataset.v, act = gustos()[id];
    if (act === v) HDB.del('comida/gustos/' + id); else HDB.set('comida/gustos/' + id, { id, voto: v, ts: Date.now() });
    HG.render();
  };
  document.addEventListener('toggle', e => { const d = e.target; if (d && d.dataset && d.dataset.g && d.classList.contains('rgg')) { const ab = S().rgab = S().rgab || {}; ab[d.dataset.g] = d.open; } }, true);
  document.addEventListener('input', e => {
    if (!(e.target.dataset && e.target.dataset.i === 'rgq')) return;
    S().rgq = e.target.value; const pos = e.target.selectionStart; $('#app').innerHTML = HG.vistas.regimen(); const n = $('[data-i=rgq]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); }
  });
  HG.acc.rgmodo = b => { S().rgmodo = b.dataset.v; HG.render(); };
  HG.acc.rgmom = b => { S().rgmom = b.dataset.v; HG.render(); };
  HG.acc.rgfil = b => { S().rgfil = b.dataset.v; HG.render(); };
  HG.acc.rgtengo = b => { S().rgtengo = b.checked; HG.render(); };

  HG.vistas.regimen = function () {
    const modo = S().rgmodo || 'plan';
    let h = `<div class="row"><h1 class="sp">Mi régimen</h1>${HG.pill ? HG.pill() : ''}</div><div class="seg">${[['plan', '📋 Plan'], ['platillos', '🍳 Platillos'], ['alimentos', '🥕 Alimentos']].map(([k, t]) => `<button data-a="rgmodo" data-v="${k}" class="${modo === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    return h + (modo === 'platillos' ? vistaPlatillos() : modo === 'alimentos' ? vistaAlimentos() : vistaPlan());
  };
})();

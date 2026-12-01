/* Registro rápido de comidas · capa de datos (Fase 4). Sin pantalla: reglas puras y guardado mínimo.
   - LEE: catálogo (HG_ALIM con gu/un), comida/propios/*, comida/habitos/datos.
   - ESCRIBE (rutas de tu cuenta): comida/registro/<id> (mismo formato que ya usa Hungry), comida/propios/<id>, comida/habitos/datos.
   - Lo que no se reconoce NO suma calorías. Valores aproximados (USDA). Nada personal va al repositorio. */
(function (root) {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const fechaK = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const r0 = x => Math.round(x), r1 = x => Math.round(x * 10) / 10;
  const num = x => { const n = Number(x); return isFinite(n) ? n : 0; };

  // Familias con variantes: la lista muestra una y la bandeja deja cambiar de tipo. El primero es el predeterminado.
  const FAMILIAS = {
    jamon: ['jamon-pavo', 'jamon-cerdo'],
    tortilla: ['tortilla-maiz', 'tortilla-harina', 'tortilla-integral'],
    huevo: ['huevo-revuelto', 'huevo-frito', 'huevo-cocido', 'huevo'],
    pan: ['pan-blanco', 'pan-integral'],
    leche: ['leche-entera', 'leche-descremada', 'leche-almendra']
  };
  const FAM_DE = {}; Object.keys(FAMILIAS).forEach(f => FAMILIAS[f].forEach(i => { FAM_DE[i] = f; }));
  const familiaDe = id => FAM_DE[id] || null;

  // Un alimento propio se guarda como "una porción": k y pr son por porción; cantidad = número de porciones.
  function nuevoPropio(o, ahora) {
    const n = String((o && o.n) || '').trim(), k = num(o && o.k);
    if (!n) return { error: 'Falta el nombre' };
    if (!(k > 0)) return { error: 'Faltan las calorías' };
    const id = 'p' + (ahora || Date.now()).toString(36);
    return { propio: { id, n, pl: String((o && o.pl) || '').trim() || '1 porción', k: r0(k), pr: r1(num(o && o.pr)), c: r1(num(o && o.c)), gr: r1(num(o && o.gr)), ts: ahora || Date.now() } };
  }

  // Calcula un alimento elegido: {id, qty} del catálogo, o {propio:id, qty}. Devuelve null si no se reconoce (no suma nada).
  function calcItem(it, cat, propios) {
    const qty = num(it && it.qty);
    if (!(qty > 0)) return null;
    if (it.propio) {
      const p = (propios || []).find(x => x && x.id === it.propio); if (!p) return null;
      return { id: p.id, propio: true, nombre: p.n, cantidad: qty, unidad: 'porción', gramos: 0, k: p.k * qty, pr: p.pr * qty, c: p.c * qty, gr: p.gr * qty };
    }
    const a = cat[it.id]; if (!a || !(a.gu > 0)) return null;
    const g = a.gu * qty, f = g / 100;
    return { id: a.id, nombre: a.n.replace(/ \(.*\)/, ''), cantidad: qty, unidad: a.un, gramos: r1(g), k: a.k * f, pr: a.pr * f, c: (a.c || 0) * f, gr: (a.gr || 0) * f };
  }
  function calcular(items, cat, propios) {
    const ok = [], sin = [];
    (items || []).forEach(it => { const c = calcItem(it, cat, propios); if (c) ok.push(c); else sin.push(it); });
    const t = ok.reduce((s, c) => ({ k: s.k + c.k, pr: s.pr + c.pr, c: s.c + c.c, gr: s.gr + c.gr }), { k: 0, pr: 0, c: 0, gr: 0 });
    return { items: ok, sinReconocer: sin, k: r0(t.k), pr: r0(t.pr), c: r0(t.c), gr: r0(t.gr) };
  }

  // Comida del plan que toca por la hora: la de hora más cercana a "HH:MM". Sin plan, 'extra'.
  const mins = h => { const m = /^(\d{1,2}):(\d{2})/.exec(h || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  function momentoPorHora(plan, hhmm) {
    const ahora = mins(hhmm); if (ahora == null) return 'extra';
    let mejor = null, d = 1e9;
    (plan || []).forEach(p => { const m = mins(p && p.hora); if (m == null) return; const dd = Math.abs(m - ahora); if (dd < d) { d = dd; mejor = p.id; } });
    return mejor || 'extra';
  }

  // Registro con el mismo formato que ya usa Hungry (comida/registro/<id>), aproximado, con sus items para poder deshacer completo.
  function construirRegistro(items, momento, cat, propios, ahora) {
    const d = ahora || new Date(), cal = calcular(items, cat, propios);
    if (!cal.items.length) return { error: 'No hay alimentos que sumar', sinReconocer: cal.sinReconocer };
    const q = n => (Math.round(n * 2) / 2);
    const id = fechaK(d) + '-' + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + '-' + Math.floor(Math.random() * 90 + 10);
    return {
      registro: {
        id, fecha: fechaK(d), hora: pad(d.getHours()) + ':' + pad(d.getMinutes()), ts: d.getTime(), momento: momento || 'extra', aprox: true, origen: 'rapido',
        nombre: cal.items.map(c => c.nombre + ' ×' + q(c.cantidad)).join(', '), kcal: cal.k, prot: cal.pr, carb: cal.c, grasa: cal.gr,
        items: cal.items.map(c => ({ id: c.id, nombre: c.nombre, cantidad: c.cantidad, unidad: c.unidad, gramos: c.gramos }))
      },
      sinReconocer: cal.sinReconocer
    };
  }

  // Memoria (un solo documento, comida/habitos/datos): variante por familia, última cantidad por alimento y uso por momento.
  const habitosVacios = () => ({ id: 'datos', variante: {}, cantidad: {}, uso: {}, ts: 0 });
  function aprender(h, items, momento, ahora) {
    const n = JSON.parse(JSON.stringify(h && h.id === 'datos' ? h : habitosVacios()));
    (items || []).forEach(it => {
      if (!it || it.propio || !(num(it.qty) > 0)) return;
      const f = familiaDe(it.id); if (f) n.variante[f] = it.id;
      n.cantidad[it.id] = num(it.qty);
      const m = momento || 'extra'; n.uso[m] = n.uso[m] || {}; n.uso[m][it.id] = (n.uso[m][it.id] || 0) + 1;
    });
    n.ts = ahora || Date.now(); return n;
  }
  const varianteDe = (h, id) => { const f = familiaDe(id); return f && h && h.variante && h.variante[f] ? h.variante[f] : id; };
  const cantidadDe = (h, id) => (h && h.cantidad && h.cantidad[id]) || 1;
  function masUsados(h, momento, n, base) {
    const u = (h && h.uso && h.uso[momento]) || {};
    const l = Object.keys(u).sort((a, b) => u[b] - u[a]).map(i => varianteDe(h, i));
    const salida = []; l.forEach(i => { if (!salida.includes(i)) salida.push(i); });
    (base || []).forEach(i => { const v = varianteDe(h, i); if (!salida.includes(v)) salida.push(v); });
    return salida.slice(0, n || 6);
  }

  // ---- Guardado en tu cuenta (usa HDB de db.js) ----
  const catalogo = () => { const m = {}; (root.HG_ALIM || []).forEach(a => { m[a.id] = a; }); return m; };
  const propios = () => (root.HDB ? root.HDB.hijos('comida/propios') : []).filter(x => x && x.id);
  const habitos = () => (root.HDB && root.HDB.get('comida/habitos/datos')) || habitosVacios();
  function guardar(items, momento) {
    const r = construirRegistro(items, momento, catalogo(), propios(), new Date());
    if (r.error) return r;
    root.HDB.set('comida/registro/' + r.registro.id, r.registro);
    root.HDB.set('comida/habitos/datos', aprender(habitos(), items, momento));
    return r;
  }
  const deshacer = id => root.HDB.del('comida/registro/' + id);
  function guardarPropio(o) { const r = nuevoPropio(o); if (r.propio) root.HDB.set('comida/propios/' + r.propio.id, r.propio); return r; }

  const API = { FAMILIAS, familiaDe, nuevoPropio, calcItem, calcular, momentoPorHora, construirRegistro, habitosVacios, aprender, varianteDe, cantidadDe, masUsados, catalogo, propios, habitos, guardar, deshacer, guardarPropio };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.RapidoDatos = API;
})(typeof window !== 'undefined' ? window : globalThis);

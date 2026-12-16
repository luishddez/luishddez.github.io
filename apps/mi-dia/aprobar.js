/* Apruebo (Mi día)
   Regla de Luis (15-dic-2026): tocar 👍 Apruebo en una tarea de aprobación cuenta igual que escribir APRUEBO.
   Una tarea de aprobación es una tarea normal (tareas/<id>) que además trae:
     aprobar: { que: 'qué apruebas, en palabras simples', liga: 'https://… para revisarlo ahí mismo', version: 'opcional, p. ej. mi-dia 1a2b3c4' }
   Al tocar 👍 Apruebo la tarea queda hecha y guarda, en la misma tarea, el registro que lee Claude:
     aprobado: { texto: 'APRUEBO', en: '2026-12-16T15:04:05.000Z', por: 'Luis (botón Apruebo en Mi día)', que, liga, version }
   Con Deshacer (10 segundos) el registro se quita y la tarea regresa como estaba.
   Una tarea ya aprobada solo muestra "✓ Aprobado": para retirar un APRUEBO después, díselo a Claude. */
const Aprobar = (() => {
  const POR = 'Luis (botón Apruebo en Mi día)';
  // Solo ligas https completas; cualquier otra cosa no se muestra como liga.
  const ligaSegura = u => { try { const x = new URL(String(u || '')); return x.protocol === 'https:' ? x.href : ''; } catch (e) { return ''; } };
  const de = t => { const r = t && (t.raw || t); const a = r && r.aprobar; return a && typeof a === 'object' && (a.que || a.liga) ? a : null; };
  const hecho = t => { const r = t && (t.raw || t); return !!(r && r.aprobado && r.aprobado.texto === 'APRUEBO'); };
  const cola = (id, doc, opts) => proyEncola('tareas/' + id, 'tarea-' + id, doc, opts);

  function botones(t, o) {
    o = o || {};
    const id = esc(String(t.id)), a = de(t), tit = esc(t.titulo || ''), liga = ligaSegura(a && a.liga);
    if (hecho(t)) return `<span class="apr-ok" title="${esc(fechaTxt(t.raw.aprobado.en))}">✓ Aprobado</span>`;
    const ver = liga
      ? `<a class="apr-ver" href="${esc(liga)}" target="_blank" rel="noopener noreferrer" aria-label="Ver qué apruebo: ${tit}">👀 Ver qué apruebo</a>`
      : `<span class="apr-sin nota">Sin liga para revisar</span>`;
    return `<button type="button" class="pri apr-si" data-a="tApruebo" data-v="${id}" aria-label="Apruebo: ${tit}">👍 Apruebo</button>${ver}`;
  }
  function fechaTxt(iso) { const d = new Date(iso); return isNaN(d) ? '' : 'Aprobado el ' + d.toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
  // Línea bajo el título: qué estás aprobando (para que no tengas que adivinar por el nombre de la tarea)
  const linea = t => { const a = de(t); return a && a.que ? `<div class="apr-que nota">Apruebas: ${esc(String(a.que).slice(0, 200))}</div>` : ''; };

  function apruebo(id) {
    const t = typeof tareaCuenta === 'function' ? tareaCuenta(id) : null;
    if (!t) { toast('Esta tarea aún no está en tu cuenta'); return; }
    const a = de(t); if (!a) { toast('Esta tarea no es de aprobación'); return; }
    if (hecho(t)) { toast('Ya estaba aprobada'); return; }
    const antes = { ...t.raw }, estAntes = !!est.hechos[id];
    const registro = { texto: 'APRUEBO', en: new Date().toISOString(), por: POR, que: String(a.que || ''), liga: ligaSegura(a.liga), version: String(a.version || '') };
    cola(id, { ...t.raw, estado: 'hecho', aprobado: registro });
    est.hechos[id] = true; if (est.cerradas) est.cerradas[id] = hoyKey();
    if (!proyConectado()) toast('Aprobado en este aparato. Se manda a tu cuenta cuando haya internet');
    try { ojoAnimo('feliz', 1800); } catch (_) { }
    undoOfrece('Aprobado ✓ Claude ya lo puede ver', async () => {
      const r = { ...antes }; delete r.aprobado; cola(id, r, { reabre: true });
      if (!estAntes) { delete est.hechos[id]; if (est.cerradas) delete est.cerradas[id]; }
    });
  }

  function accion(a, v) {
    if (a !== 'tApruebo') return false;
    apruebo(v); render(); return true;
  }
  return { de, hecho, botones, linea, accion, ligaSegura };
})();
function aprobarAccion(a, v) { return Aprobar.accion(a, v); }

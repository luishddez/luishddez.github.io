/* Esperando respuesta (Mi día)
   Para una tarea donde ya hiciste tu parte y falta que otra persona responda. Sale de tu día y se queda en el apartado "⌛ Esperando respuesta".
   Vive en la misma tarea (tareas/<id>): estado 'bloqueada' + espera_a (quién), espera_desde y espera_recordar (fecha, YYYY-MM-DD).
   Cuando llega la fecha, el apartado se abre solo y pregunta "¿ya te respondió?". Todo con Deshacer. */
const Esperando = (() => {
  let abierto = null, hoja = null, dias = 3;
  const lista = () => proyTareasLista().filter(t => t.estado === 'bloqueada' && t.raw && t.raw.espera_a);
  const vence = t => String(t.raw.espera_recordar || '') <= hoyKey();
  const fTxt = f => { if (!f) return ''; const h = hoyKey(); return f === h ? 'hoy' : f === fechaMas(h, 1) ? 'mañana' : f.slice(8, 10) + '/' + f.slice(5, 7); };
  const cola = (id, doc) => proyEncola('tareas/' + id, 'tarea-' + id, doc);
  const sinEspera = raw => { const r = { ...raw }; delete r.espera_a; delete r.espera_desde; delete r.espera_recordar; return r; };

  function guarda(id, quien) {
    const t = typeof tareaCuenta === 'function' ? tareaCuenta(id) : null;
    if (!t) { toast('Esta tarea aún no está en tu cuenta'); return false; }
    const antes = { ...t.raw }, item = (datos.tareas || []).find(x => x.id === id);
    cola(id, { ...t.raw, estado: 'bloqueada', espera_a: quien, espera_desde: hoyKey(), espera_recordar: fechaMas(hoyKey(), dias) });
    datos.tareas = (datos.tareas || []).filter(x => x.id !== id); safe.set('tablero-datos', datos);
    undoOfrece('Esperando a ' + quien, async () => { cola(id, antes); if (item) { datos.tareas = (datos.tareas || []).concat([item]); safe.set('tablero-datos', datos); } });
    return true;
  }
  function vuelve(id) {   // "↩ A mi día": otra vez pendiente
    const t = proyTareasLista().find(x => x.id === id); if (!t) return;
    const antes = { ...t.raw };
    cola(id, { ...sinEspera(t.raw), estado: 'pendiente' });
    toast('Volvió a tu día');
    undoOfrece('Volvió a tu día', async () => { cola(id, antes); });
  }
  function masDias(id) {
    const t = proyTareasLista().find(x => x.id === id); if (!t) return;
    const antes = { ...t.raw };
    cola(id, { ...t.raw, espera_recordar: fechaMas(hoyKey(), 3) });
    undoOfrece('Te lo recuerdo en 3 días', async () => { cola(id, antes); });
  }

  function html() {
    const l = lista().sort((a, b) => String(a.raw.espera_recordar).localeCompare(String(b.raw.espera_recordar)));
    if (!l.length) return '';
    const n = l.filter(vence).length, open = abierto === null ? n > 0 : abierto;
    const filas = l.map(t => `<div class="esp-i"><div class="esp-t"><b>${esc(t.titulo)}</b><div class="nota">Esperando a ${esc(t.raw.espera_a)} desde ${esc(fTxt(t.raw.espera_desde))} · ${vence(t) ? '<b>¿Ya te respondió?</b>' : 'te lo recuerdo ' + esc(fTxt(t.raw.espera_recordar))}</div></div><div class="esp-b"><button type="button" class="icd-ok" data-a="tListo" data-v="${esc(t.id)}">✓ Listo</button><button type="button" class="pfil" data-a="tEsperaSi" data-v="${esc(t.id)}">↩ A mi día</button><button type="button" class="pfil" data-a="tEsperaMas" data-v="${esc(t.id)}">+3 días</button></div></div>`).join('');
    return `<details class="esp"${open ? ' open' : ''}><summary>⌛ Esperando respuesta <small>${l.length}</small>${n ? `<span class="esp-av">${n} por preguntar</span>` : ''}</summary>${filas}</details>`;
  }

  function cierraHoja() { const h = document.getElementById('esperaHoja'); if (h) h.remove(); hoja = null; }
  function abreHoja(id) {
    const t = proyTareasLista().find(x => x.id === id); if (!t) return;
    cierraHoja(); hoja = id; dias = 3;
    const d = document.createElement('div'); d.id = 'esperaHoja'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Esperando respuesta');
    d.innerHTML = `<div class="esp-card"><b>⌛ Esperando respuesta</b><div class="nota esp-tt"></div><label class="pl" for="esp-q">¿A quién le esperas?</label><input id="esp-q" type="text" autocomplete="off" placeholder="Nombre"><div class="pl">Recordármelo en</div><div class="esp-d">${[3, 5, 7].map(n => `<button type="button" class="pfil${n === 3 ? ' pri' : ''}" data-a="tEsperaDias" data-v="${n}">${n} días</button>`).join('')}</div><div class="nota esp-er" style="min-height:18px;color:var(--warn)"></div><div class="esp-b"><button type="button" class="pri" data-a="tEsperaGuarda">Guardar</button><button type="button" data-a="tEsperaCancela">Cancelar</button></div></div>`;
    d.querySelector('.esp-tt').textContent = t.titulo;
    document.body.appendChild(d);
    const q = d.querySelector('#esp-q'); if (q) q.focus();
  }

  function accion(a, v) {
    switch (a) {
      case 'tEspera': abreHoja(v); return true;
      case 'tEsperaDias': dias = Number(v) || 3; document.querySelectorAll('#esperaHoja [data-a="tEsperaDias"]').forEach(b => b.classList.toggle('pri', Number(b.dataset.v) === dias)); return true;
      case 'tEsperaCancela': cierraHoja(); return true;
      case 'tEsperaGuarda': {
        const q = document.getElementById('esp-q'), quien = q ? q.value.trim().slice(0, 60) : '';
        if (!quien) { const e = document.querySelector('#esperaHoja .esp-er'); if (e) e.textContent = 'Escribe a quién le esperas'; return true; }
        const id = hoja; if (guarda(id, quien)) cierraHoja(); break;
      }
      case 'tEsperaSi': vuelve(v); break;
      case 'tEsperaMas': masDias(v); break;
      default: return false;
    }
    render();
    return true;
  }
  document.addEventListener('toggle', e => { if (e.target && e.target.classList && e.target.classList.contains('esp')) abierto = e.target.open; }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('esperaHoja')) { cierraHoja(); e.stopPropagation(); } }, true);
  return { html, accion };
})();
function esperaAccion(a, v) { return Esperando.accion(a, v); }

/* Citas de otros (Mi día)
   Toda cita del calendario que NO creó Luis va a un apartado cerrado dentro de la columna Trabajo. No sale en la agenda ni en Ahora.
   Pasa a su agenda solo cuando él dice "Voy", cita por cita. La siguiente cita del mismo creador vuelve a caer en el apartado.
   Datos (Supabase, tabla docs; el Apps Script no manda quién creó la cita, por eso va aparte):
   - dia/calendario_creador  { id, otros: { "fecha|inicio|título en minúsculas": "Quién la creó" } }   lo escribe Claude al revisar el calendario.
     Una cita que NO aparece aquí se trata como tuya (queda igual que antes): nunca se esconde algo por falta de dato.
   - dia/calendario_voy      { id, voy: ["fecha|inicio|título", ...], actualizado }   lo escribe el botón "Voy" o Claude por voz.
   Todo se puede deshacer (barra de Deshacer de 10 segundos). Sin internet: el "Voy" se guarda en este aparato y se reenvía solo. */
const CitasOtras = (() => {
  const LK = 'tablero-citas-voy';
  let abierto = false;
  const estado = () => safe.get(LK, { voy: [], pend: false });
  const guardaEstado = e => safe.set(LK, e);
  const claveDe = e => calClave(e);

  // Lista efectiva de "voy": si hay algo por reenviar manda lo local; si no, manda Supabase.
  function voyEfectivo(diaD) {
    const L = estado();
    if (L.pend) return L.voy || [];
    const v = (diaD || []).find(x => x && x.id === 'calendario_voy');
    return (v && Array.isArray(v.voy)) ? v.voy : [];
  }

  // Divide el calendario en lo que sale en la agenda y lo que va a "Citas de otros".
  function separar(cal, diaD) {
    const dc = (diaD || []).find(x => x && x.id === 'calendario_creador');
    const otros = (dc && dc.otros && typeof dc.otros === 'object') ? dc.otros : {};
    const voy = voyEfectivo(diaD);
    const visibles = [], lista = [];
    (cal || []).forEach(e => {
      const k = claveDe(e), cr = otros[k];
      if (cr && !voy.includes(k)) lista.push({ clave: k, fecha: normFecha(e.fecha), inicio: e.inicio || '', fin: e.fin || '', titulo: e.titulo || '', creador: String(cr), trabajo: e.trabajo === true });
      else visibles.push(e);
    });
    reenviaSiHaceFalta();
    return { visibles, otras: lista };
  }

  async function guardaVoy(lista) {
    await SB.guardar('dia/calendario_voy', { id: 'calendario_voy', voy: lista, actualizado: Date.now() });
  }
  async function reenviaSiHaceFalta() {
    const L = estado();
    if (!L.pend || !(window.SB && SB.activo() && SB.conSesion()) || navigator.onLine === false) return;
    try { await guardaVoy(L.voy || []); const n = estado(); if (JSON.stringify(n.voy) === JSON.stringify(L.voy)) guardaEstado({ voy: [], pend: false }); } catch (e) { }
  }

  // Cambia una cita de lugar en lo que ya está cargado, para que se vea al instante.
  function muevePantalla(clave, aAgenda) {
    datos.calendario = datos.calendario || []; datos.citasOtras = datos.citasOtras || [];
    if (aAgenda) {
      const i = datos.citasOtras.findIndex(c => c.clave === clave); if (i < 0) return null;
      const c = datos.citasOtras.splice(i, 1)[0];
      datos.calendario.push({ fecha: c.fecha, inicio: c.inicio, fin: c.fin, titulo: c.titulo, todoDia: !(c.inicio && c.fin), trabajo: c.trabajo === true, creador: c.creador });
      datos.calendario.sort((a, b) => (a.fecha + ' ' + (a.inicio || '')).localeCompare(b.fecha + ' ' + (b.inicio || '')));
      return c;
    }
    const i = datos.calendario.findIndex(e => claveDe(e) === clave); if (i < 0) return null;
    const e = datos.calendario.splice(i, 1)[0];
    const c = { clave, fecha: normFecha(e.fecha), inicio: e.inicio || '', fin: e.fin || '', titulo: e.titulo || '', creador: e.creador || 'otra persona', trabajo: e.trabajo === true };
    datos.citasOtras.push(c);
    return c;
  }

  async function cambia(clave, aAgenda) {
    const L = estado();
    const base = (L.pend ? L.voy : voyEfectivoDeDatos()) || [];
    const nuevo = aAgenda ? base.filter(k => k !== clave).concat([clave]) : base.filter(k => k !== clave);
    guardaEstado({ voy: nuevo, pend: true });
    const c = muevePantalla(clave, aAgenda);
    safe.set('tablero-datos', datos);
    render();
    reenviaSiHaceFalta();
    return c;
  }
  // La lista de "voy" que Supabase tenía en la última lectura (se guarda junto con los datos).
  const voyEfectivoDeDatos = () => (datos.citasVoy || []);

  async function voy(clave) {
    const c = await cambia(clave, true);
    if (!c) { toast('Esa cita ya no está'); return; }
    undoOfrece('Pasó a tu agenda: ' + c.titulo, async () => { await cambia(clave, false); });
  }

  const fechaTxt = f => { const h = hoyKey(); return f === h ? 'hoy' : f === fechaMas(h, 1) ? 'mañana' : f.slice(8, 10) + '/' + f.slice(5, 7); };
  const horaTxt = c => c.inicio ? (c.fin ? c.inicio + '–' + c.fin : c.inicio) : 'todo el día';

  // Bloque que se agrega al final de la columna Trabajo.
  function html() {
    const h = hoyKey(), tope = fechaMas(h, 14);
    const l = (datos.citasOtras || []).filter(c => c.fecha >= h && c.fecha <= tope).sort((a, b) => (a.fecha + ' ' + a.inicio).localeCompare(b.fecha + ' ' + b.inicio));
    if (!l.length) return '';
    const filas = l.map(c => `<div class="cito-i"><div class="cito-t"><b>${esc(c.titulo)}</b><div class="nota">${esc(horaTxt(c))} · ${esc(fechaTxt(c.fecha))}</div><div class="nota">Creó: ${esc(c.creador)}</div></div><button type="button" class="sm" data-a="citaVoy" data-v="${esc(c.clave)}" aria-label="Voy a esta cita: ${esc(c.titulo)}">Voy</button></div>`).join('');
    return `<details class="cito"${abierto ? ' open' : ''}><summary>📥 Citas de otros <small>${l.length}</small></summary><div class="nota cito-n">No salen en tu agenda. Toca "Voy" en las que sí atiendes.</div>${filas}</details>`;
  }

  function accion(a, v) {
    if (a !== 'citaVoy') return false;
    voy(v);
    return true;
  }
  document.addEventListener('toggle', e => { if (e.target && e.target.classList && e.target.classList.contains('cito')) abierto = e.target.open; }, true);
  return { separar, html, accion, voyEfectivo };
})();
function citasAccion(a, v) { return CitasOtras.accion(a, v); }

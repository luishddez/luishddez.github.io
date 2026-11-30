/* Salud · capa de datos (Fase 4). Sin pantalla: solo reglas puras y lectura/escritura mínima.
   - LEE: resumen/hungry, resumen/temple, comida/perfil/datos, dia/calendario (ya cargado en Mi día) y salud/citas.
   - ESCRIBE (única escritura): salud/citas/<fecha> con SOLO la fecha (sin notas ni títulos); se puede deshacer.
   - Nada de estos datos va al repositorio: viven en las filas del usuario. */
(function (root) {
  'use strict';
  const CLAVE = 'psicologa';
  const norm = t => String(t == null ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const p2 = n => String(n).padStart(2, '0');
  const fechaK = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const dias = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 86400000);
  const numOk = n => typeof n === 'number' && isFinite(n) && n > 0;

  // ¿El título lleva la palabra clave? (sin distinguir mayúsculas ni acentos)
  function esCita(titulo, clave) { return norm(titulo).indexOf(norm(clave || CLAVE)) >= 0; }

  // Fechas de citas ya ocurridas según el Calendar. Una cita de hoy cuenta solo cuando su hora de fin ya pasó.
  function citasCalendario(eventos, hoy, ahoraHHMM, clave) {
    const out = new Set();
    (eventos || []).forEach(e => {
      if (!e || !esCita(e.titulo, clave)) return;
      const f = e.fecha || hoy;
      if (f < hoy) out.add(f);
      else if (f === hoy && e.fin && ahoraHHMM && ahoraHHMM >= e.fin) out.add(f);
    });
    return [...out];
  }

  // Une Calendar y botón "Fui a mi cita": una fecha cuenta una sola vez. Orden ascendente.
  function unirCitas(cal, manual) { return [...new Set([...(cal || []), ...(manual || [])])].filter(f => /^\d{4}-\d{2}-\d{2}$/.test(f)).sort(); }

  // Frecuencia: citas en los últimos 30 días y días desde la última (null si no hay).
  function resumenCitas(fechas, hoy) {
    const pas = (fechas || []).filter(f => f <= hoy).sort();
    const ult = pas.length ? pas[pas.length - 1] : null;
    return { total30: pas.filter(f => dias(f, hoy) <= 29).length, ultima: ult, diasDesdeUltima: ult ? dias(ult, hoy) : null };
  }

  // Línea de tiempo: citas de los últimos 90 días como {fecha, hace} (días atrás), de la más vieja a la más nueva.
  function lineaCitas(fechas, hoy) { return (fechas || []).filter(f => f <= hoy && dias(f, hoy) <= 90).sort().map(f => ({ fecha: f, hace: dias(f, hoy) })); }

  // Frescura de un resumen: 'hoy' | 'ayer' | 'viejo' | 'sin'. Un dato que no es de hoy NO decide el estado de la figura.
  function frescura(fecha, hoy) {
    if (!fecha) return 'sin';
    const d = dias(fecha, hoy);
    return d <= 0 ? 'hoy' : d === 1 ? 'ayer' : 'viejo';
  }
  const fechaDeTs = ts => ts ? fechaK(new Date(ts)) : null;

  // Peso más reciente por fecha entre Temple y el perfil de Hungry, con su origen.
  function pesoReciente(temple, perfil) {
    const c = [];
    if (temple && temple.peso && numOk(Number(temple.peso.kg))) c.push({ kg: Number(temple.peso.kg), fecha: temple.peso.fecha || null, origen: 'Temple' });
    if (perfil && numOk(Number(perfil.peso))) c.push({ kg: Number(perfil.peso), fecha: fechaDeTs(perfil.ts), origen: 'Hungry' });
    if (!c.length) return null;
    c.sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));
    return c[0];
  }

  // Lo que necesita la figura. Si falta sexo, estatura o peso: figura neutra (plantilla de hombre sin ajustes) e invitación a completar.
  function perfilFigura(perfil, temple) {
    const p = perfil || {}, pe = pesoReciente(temple, p);
    const sexo = p.sexo === 'h' || p.sexo === 'm' ? p.sexo : null;
    const cm = numOk(Number(p.estatura)) ? Number(p.estatura) : null;
    const kg = pe ? pe.kg : null;
    const faltan = []; if (!sexo) faltan.push('sexo'); if (!cm) faltan.push('estatura'); if (!kg) faltan.push('peso');
    return { sexo, cm, kg, edad: numOk(Number(p.edad)) ? Number(p.edad) : null, pesoOrigen: pe ? pe.origen : null, pesoFecha: pe ? pe.fecha : null, tendencia: (temple && temple.tendencia_peso) || null, neutra: faltan.length > 0, faltan };
  }

  // Avance de hoy (0..1 o null si no hay dato de hoy / meta). Un dato de ayer o más viejo devuelve null.
  function avance(hungry, temple, hoy) {
    const h = hungry && frescura(hungry.fecha, hoy) === 'hoy' ? hungry : null;
    const tFresco = temple && frescura(fechaDeTs(temple.actualizado), hoy) === 'hoy';
    const r = (a, m) => (numOk(Number(m)) && Number.isFinite(Number(a))) ? Math.max(0, Number(a) / Number(m)) : null;
    return {
      comida: h ? r(h.kcal_hoy, h.meta_kcal) : null,
      proteina: h ? r(h.prot_hoy, h.meta_prot) : null,
      agua: h ? r(h.agua_ml, h.meta_agua_ml) : null,
      entreno: tFresco ? { hoy: !!temple.hoy_entrenaste, sesiones: temple.sesiones_semana, dias: temple.dias_semana } : null,
      frescuraHungry: frescura(hungry && hungry.fecha, hoy),
      frescuraTemple: frescura(temple && fechaDeTs(temple.actualizado), hoy)
    };
  }

  // Lectura corta con frases fijas, sin IA ni consejos.
  const miles = n => Math.round(n).toLocaleString('en-US');
  function lectura(hungry, temple, hoy) {
    const a = avance(hungry, temple, hoy), l = [];
    if (a.frescuraHungry === 'hoy') {
      let s = 'Llevas ' + miles(hungry.kcal_hoy) + (numOk(Number(hungry.meta_kcal)) ? ' de ' + miles(hungry.meta_kcal) : '') + ' kcal';
      s += ' y ' + (Number(hungry.agua_ml) / 1000).toFixed(1) + ' L de agua.'; l.push(s);
    } else if (a.frescuraHungry === 'ayer') l.push('Dato de comida y agua: de ayer.');
    else l.push('Abre Hungry para ver tu comida y agua.');
    if (a.entreno) l.push(a.entreno.hoy ? 'Hoy ya entrenaste · ' + a.entreno.sesiones + ' de ' + a.entreno.dias + ' esta semana' : 'Hoy no has entrenado · ' + a.entreno.sesiones + ' de ' + a.entreno.dias + ' esta semana');
    else if (a.frescuraTemple === 'ayer') l.push('Dato de entrenamiento: de ayer.');
    return l;
  }

  // ---- Lectura y escritura (solo en la app; usa SB de supabase.js) ----
  const LS = 'miDia.salud.ultimo';
  async function leerSalud(calendario, ahora) {
    const d = ahora || new Date(), hoy = fechaK(d), hhmm = p2(d.getHours()) + ':' + p2(d.getMinutes());
    let r = null;
    try {
      const [hungry, temple, perfil, citas] = await Promise.all([SB.documento('resumen/hungry'), SB.documento('resumen/temple'), SB.documento('comida/perfil/datos'), SB.coleccion('salud/citas')]);
      r = { hungry, temple, perfil, manual: (citas || []).map(c => c && c.fecha).filter(Boolean), guardado: Date.now() };
      try { localStorage.setItem(LS, JSON.stringify(r)); } catch (e) { }
    } catch (e) {
      try { r = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (x) { }   // sin internet: último dato con su fecha
      if (!r) throw e;
      r.sinInternet = true;
    }
    const fechas = unirCitas(citasCalendario(calendario, hoy, hhmm), r.manual);
    return { hoy, sinInternet: !!r.sinInternet, guardado: r.guardado, figura: perfilFigura(r.perfil, r.temple), avance: avance(r.hungry, r.temple, hoy), lectura: lectura(r.hungry, r.temple, hoy), citas: resumenCitas(fechas, hoy), fechasCitas: fechas, manual: r.manual || [], calCitas: citasCalendario(calendario, hoy, hhmm), raw: r };
  }
  // "Fui a mi cita": guarda SOLO la fecha. Deshacer la borra.
  const marcarCita = fecha => SB.guardar('salud/citas/' + fecha, { id: fecha, fecha });
  const deshacerCita = fecha => SB.borrar('salud/citas/' + fecha);

  const API = { CLAVE, esCita, citasCalendario, unirCitas, resumenCitas, lineaCitas, frescura, pesoReciente, perfilFigura, avance, lectura, leerSalud, marcarCita, deshacerCita, fechaK };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.SaludDatos = API;
})(typeof window !== 'undefined' ? window : globalThis);

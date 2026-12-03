// Notas inteligentes · analizador de notas con reglas fijas (sin IA, sin internet, sin llaves).
// Entiende: fecha, hora, duración, prioridad y tipo (tarea, trabajo, proyecto, idea). Si hay duda, devuelve una pregunta ("dudas").
// Uso: NotasParse.analizar('llamar al proveedor mañana a las 5pm 20 min', new Date(), ['Yo','Profesional'])
(function (raiz) {
  'use strict';
  const DIAS = { domingo: 0, lunes: 1, martes: 2, miercoles: 3, jueves: 4, viernes: 5, sabado: 6 };
  const MESES = { enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5, julio: 6, agosto: 7, septiembre: 8, setiembre: 8, octubre: 9, noviembre: 10, diciembre: 11 };
  const NOMBRE_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  // misma longitud que el original: así los índices coinciden al recortar
  const plano = s => s.replace(/[áàä]/gi, 'a').replace(/[éèë]/gi, 'e').replace(/[íìï]/gi, 'i').replace(/[óòö]/gi, 'o').replace(/[úùü]/gi, 'u').replace(/ñ/gi, 'n').toLowerCase();
  const dos = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
  const sumaDias = (d, n) => { const r = new Date(d.getFullYear(), d.getMonth(), d.getDate()); r.setDate(r.getDate() + n); return r; };
  const inicioDia = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());

  function analizar(texto, ahora, areas) {
    ahora = ahora || new Date(); areas = areas || [];
    const original = String(texto || '').trim();
    const res = { original, titulo: '', tipo: 'tarea', area: '', trabajo: false, fecha: '', hora: '', minutos: 30, prioridad: 3, posible_evento: false, dudas: [], entendio: { tipo: false, fecha: false, hora: false, minutos: false, prioridad: false } };
    if (!original) return res;
    let p = plano(original);
    const cortes = [];                                  // [ini, fin) a quitar del título
    const corta = m => { if (m) cortes.push([m.index, m.index + m[0].length]); return m; };
    const hoy = inicioDia(ahora);

    // ---- tipo por prefijo ("idea: …") o por palabra clara ----
    let m = /^\s*(idea|ideas|proyecto|trabajo|tarea)\s*[:\-–]\s*/.exec(p);
    if (m) { if (m[1] === 'trabajo') { res.tipo = 'tarea'; res._trabajo = true; } else res.tipo = m[1] === 'ideas' ? 'idea' : m[1]; res.entendio.tipo = true; corta(m); }
    else if (/\bmegagen\b/.test(p)) { res.tipo = 'tarea'; res._trabajo = true; res.entendio.tipo = true; }
    else if (/\b(proyecto|idea)\b/.test(p)) {
      const w = /\b(proyecto|idea)\b/.exec(p)[1];
      res.dudas.push({ campo: 'tipo', q: '¿Qué es esto?', op: [{ t: '📌 Tarea', v: 'tarea' }, { t: '🚀 Proyecto', v: 'proyecto' }, { t: '💡 Idea', v: 'idea' }] });
      res._pista = w;
    }

    // ---- prioridad ----
    m = /\bp([123])\b/.exec(p);
    if (m) { res.prioridad = +m[1]; res.entendio.prioridad = true; corta(m); }
    else if (/\burgente\b|\burgentisimo\b/.test(p)) { res.prioridad = 1; res.entendio.prioridad = true; }
    else if (/\bimportante\b/.test(p)) { res.prioridad = 2; res.entendio.prioridad = true; }

    // ---- duración ----
    m = /\b(\d+(?:[.,]\d+)?)\s*(?:h|hr|hrs|hora|horas)\b/.exec(p);
    if (m && !/:\d{2}/.test(m[0])) { res.minutos = Math.round(parseFloat(m[1].replace(',', '.')) * 60); res.entendio.minutos = true; corta(m); }
    else if ((m = /\bmedia hora\b/.exec(p))) { res.minutos = 30; res.entendio.minutos = true; corta(m); }
    else if ((m = /\b(\d{1,3})\s*(?:min|mins|minuto|minutos)\b/.exec(p))) { res.minutos = +m[1]; res.entendio.minutos = true; corta(m); }
    if (res.minutos < 5) res.minutos = 5; if (res.minutos > 480) res.minutos = 480;

    // ---- fecha ----
    let f = null, pasada = false, diaSemana = false;
    const sinManana = p.replace(/\b(por|en|de|a)\s+la\s+manana\b/g, s => ' '.repeat(s.length));   // "por la mañana" no es fecha
    if ((m = /\bpasado\s+manana\b/.exec(sinManana))) { f = sumaDias(hoy, 2); corta(m); }
    else if ((m = /\bmanana\b/.exec(sinManana))) { f = sumaDias(hoy, 1); corta(m); }
    else if ((m = /\bhoy\b/.exec(p))) { f = hoy; corta(m); }
    else if ((m = /\bayer\b/.exec(p))) { f = sumaDias(hoy, -1); pasada = true; corta(m); }
    else if ((m = /\ben\s+(\d{1,3})\s+(dias?|semanas?)\b/.exec(p))) { f = sumaDias(hoy, +m[1] * (m[2][0] === 's' ? 7 : 1)); corta(m); }
    else if ((m = /\b(?:el\s+)?(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre)\b/.exec(p))) {
      const dia = +m[1], mes = MESES[m[2]]; let d = new Date(hoy.getFullYear(), mes, dia);
      if (d < hoy) { d = new Date(hoy.getFullYear() + 1, mes, dia); }
      if (dia >= 1 && dia <= 31) { f = d; corta(m); }
    }
    else if ((m = /\b(?:este\s+|proximo\s+|el\s+)?(domingo|lunes|martes|miercoles|jueves|viernes|sabado)\b/.exec(p))) {
      const w = DIAS[m[1]]; let n = (w - hoy.getDay() + 7) % 7; if (n === 0) n = 7; f = sumaDias(hoy, n); diaSemana = true; corta(m);
    }
    else if ((m = /\bel\s+(\d{1,2})\b(?!\s*(?:[:h]|am\b|pm\b))/.exec(p)) && +m[1] >= 1 && +m[1] <= 31) {
      const dia = +m[1]; let d = new Date(hoy.getFullYear(), hoy.getMonth(), dia);
      if (d.getDate() !== dia) d = new Date(hoy.getFullYear(), hoy.getMonth() + 1, dia);   // mes sin ese día
      if (d < hoy) d = new Date(hoy.getFullYear(), hoy.getMonth() + 1, dia);
      f = d; corta(m);
    }
    if (f) { res.fecha = ymd(f); res.entendio.fecha = true; }
    if (pasada) {
      res.dudas.push({ campo: 'fecha', q: 'Esa fecha ya pasó, ¿para cuándo?', op: [{ t: 'Hoy', v: ymd(hoy) }, { t: 'Mañana', v: ymd(sumaDias(hoy, 1)) }, { t: 'Sin fecha', v: '' }] });
      res.fecha = ''; res.entendio.fecha = false;
    }

    // ---- hora ----
    let h = null, mi = 0, ambigua = false;
    const periodo = /\bde\s+la\s+(manana|tarde|noche|madrugada)\b|\bpor\s+la\s+(manana|tarde|noche)\b|\ben\s+la\s+(manana|tarde|noche)\b/.exec(p);
    const per = periodo ? (periodo[1] || periodo[2] || periodo[3]) : '';
    if ((m = /\b(?:a\s+las?\s+)?([01]?\d|2[0-3]):([0-5]\d)\s*(am|pm|a\.m\.|p\.m\.)?/.exec(p))) {
      h = +m[1]; mi = +m[2]; if (m[3]) { if (/^p/.test(m[3]) && h < 12) h += 12; if (/^a/.test(m[3]) && h === 12) h = 0; } else if (h >= 1 && h <= 11 && !per) ambigua = true; corta(m);
    } else if ((m = /\b(?:a\s+las?\s+)?(1[0-2]|0?[1-9])\s*(am|pm|a\.m\.|p\.m\.)/.exec(p))) {
      h = +m[1]; if (/^p/.test(m[2]) && h < 12) h += 12; if (/^a/.test(m[2]) && h === 12) h = 0; corta(m);
    } else if ((m = /\ba\s+las?\s+(\d{1,2})\b(?!\s*(?:min|h\b|hr|hora))/.exec(p)) && +m[1] <= 23) {
      h = +m[1]; if (h >= 1 && h <= 11 && !per) ambigua = true; corta(m);
    } else if ((m = /\bmediodia\b/.exec(p))) { h = 12; corta(m); }
    else if (res.entendio.fecha && (m = /(?:^|\s)(?:hoy|manana|lunes|martes|miercoles|jueves|viernes|sabado|domingo)\s+(\d{1,2})\b(?!\s*(?:min|h\b|hr|hora|de\s))/.exec(p)) && +m[1] >= 1 && +m[1] <= 23) {
      // "reunión viernes 10": número pegado al día = hora, siempre dudosa
      h = +m[1]; if (h <= 11) ambigua = true; const ini = m.index + m[0].lastIndexOf(m[1]); cortes.push([ini, ini + m[1].length]);
    }
    if (h !== null) {
      if (per === 'tarde' || per === 'noche') { if (h < 12) h += 12; }
      else if (per === 'manana' || per === 'madrugada') { if (h === 12) h = 0; }
      if (periodo) corta(periodo);
      res.hora = dos(h) + ':' + dos(mi); res.entendio.hora = true;
      if (ambigua) {
        // 1 a 6 y 12 → lo más probable es la tarde; 7 a 11 → la mañana
        const pmH = h === 12 ? 12 : h + 12, amH = h === 12 ? 0 : h, tarde = h <= 6 || h === 12;
        const et = x => (x % 12 || 12) + ':' + dos(mi) + (x >= 12 ? ' pm' : ' am'), val = x => dos(x) + ':' + dos(mi);
        const ops = [{ t: et(pmH), v: val(pmH) }, { t: et(amH), v: val(amH) }]; if (!tarde) ops.reverse();
        res.hora = ops[0].v;
        res.dudas.push({ campo: 'hora', q: '¿' + (h % 12 || 12) + ':' + dos(mi) + ' am o pm?', op: ops });
        res.entendio.hora = false;
      }
    }

    // ---- área (solo importa si es proyecto o idea) ----
    for (const a of areas) { if (a && new RegExp('\\b' + plano(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(p)) { res.area = a; break; } }
    if (res._trabajo) res.trabajo = true;   // "trabajo:" o MegaGen = es de tu trabajo (MegaGen). El área es otra cosa: Profesional solo se sugiere.
    if (!res.area && res._trabajo) { const pro = areas.find(a => a && plano(a) === 'profesional'); if (pro) res.area = pro; }   // "trabajo:" o MegaGen = área Profesional

    // ---- posible evento de Calendar (solo una marca; nunca crea eventos) ----
    res.posible_evento = !!(res.hora && (res.fecha || /\b(reunion|cita|junta|llamada|consulta|entrevista|comida con|cena con)\b/.test(p)));

    // ---- título limpio ----
    cortes.sort((a, b) => a[0] - b[0]);
    let t = '', pos = 0;
    for (const [a, b] of cortes) { if (a >= pos) { t += original.slice(pos, a) + ' '; pos = b; } }
    t += original.slice(pos);
    t = t.replace(/\s+/g, ' ').trim();
    const raros = /^(?:para|el|la|los|las|a|a las|a la|de|del|en|por|y|,|;|\.|-)\s+|\s+(?:para|el|la|los|las|a|a las|a la|de|del|en|por|y|,|;|\.|-)$/i;
    for (let i = 0; i < 5 && raros.test(t); i++) t = t.replace(raros, '').trim();
    t = t.replace(/[,;]+$/, '').trim();
    if (!t) t = original;
    res.titulo = t.charAt(0).toUpperCase() + t.slice(1);
    delete res._pista; delete res._trabajo;
    return res;
  }

  // Fichas para la tarjeta "Entendí": las que la app entendió salen firmes y las que quedaron por defecto, apagadas.
  function fichas(r, ahora) {
    ahora = ahora || new Date(); const hoy = inicioDia(ahora);
    const nombreFecha = s => {
      if (!s) return 'Sin fecha';
      const [y, mo, d] = s.split('-').map(Number), dt = new Date(y, mo - 1, d), n = Math.round((dt - hoy) / 864e5);
      if (n === 0) return 'Hoy'; if (n === 1) return 'Mañana'; if (n === 2) return 'Pasado mañana';
      return (n > 0 && n < 7 ? NOMBRE_DIA[dt.getDay()] : d + '/' + mo).replace(/^./, c => c.toUpperCase());
    };
    const tipo = { tarea: '📌 Tarea', trabajo: '💼 Trabajo', proyecto: '🚀 Proyecto', idea: '💡 Idea' }[r.tipo] || '📌 Tarea';
    const hr = r.hora ? (() => { const [H, M] = r.hora.split(':').map(Number); return (H % 12 || 12) + ':' + dos(M) + (H >= 12 ? ' pm' : ' am'); })() : 'Sin hora';
    return [
      { ico: '📅', txt: nombreFecha(r.fecha), firme: !!r.fecha },
      { ico: '🕔', txt: hr, firme: !!r.hora },
      { ico: '⏱', txt: r.minutos + ' min', firme: r.entendio.minutos },
      { ico: '⭐', txt: 'Prioridad ' + r.prioridad, firme: r.entendio.prioridad },
      { ico: '', txt: tipo, firme: r.entendio.tipo }
    ].concat(r.area ? [{ ico: '🏷', txt: r.area, firme: true }] : []).concat(r.trabajo ? [{ ico: '💼', txt: 'Trabajo', firme: true }] : []);
  }

  const API = { analizar, fichas };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else raiz.NotasParse = API;
})(typeof window !== 'undefined' ? window : this);

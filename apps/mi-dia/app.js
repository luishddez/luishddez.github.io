'use strict';
// ---------- utilidades ----------
const $ = s => document.querySelector(s);
const pad = n => String(n).padStart(2, '0');
const toMin = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const fmt = m => m === 1440 ? '24:00' : `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
const dur = m => { m = Math.round(m); return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`; };
const hoyKey = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const ahoraMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const safe = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- frases (autor y obra verificados) ----------
const FRASES = [
  { t: 'Un viaje de mil millas empieza bajo tus pies.', a: 'Laozi, Dao De Jing, cap. 64' },
  { t: 'Caminante, no hay camino, se hace camino al andar.', a: 'Antonio Machado, Proverbios y cantares XXIX' },
  { t: 'Lo intentaste. Fallaste. No importa. Intenta otra vez. Falla mejor.', a: 'Samuel Beckett, Worstward Ho' },
  { t: 'No pierdas más tiempo discutiendo cómo debe ser un hombre bueno. Sé uno.', a: 'Marco Aurelio, Meditaciones 10.16' },
  { t: 'Sufrimos más en la imaginación que en la realidad.', a: 'Séneca, Cartas a Lucilio 13' },
  { t: 'El que lee mucho y anda mucho, ve mucho y sabe mucho.', a: 'Cervantes, Quijote II, 25' }
];
// ---------- íconos y facilitadores (Hábitos Atómicos: hacer fácil lo que quieres, poner fricción a lo que no) ----------
const EMO = { manana: '☕', salida: '🚶', comida: '🍽️', 'com-desayuno': '🥤', 'com-previa': '🥤', 'com-cena': '🍳', gym: '💪', cierre: '🌙', cal: '📅', tarea: '🎯', esencial: '⭐', pregunta: '💭', ropa: '🧺', super: '🛒', libre: '🌿' };
const emoDe = i => i.tipo === 'cal' ? EMO.cal : (EMO[i.id] || (i.tipo === 'tarea' ? (i.esencial ? EMO.esencial : EMO.tarea) : '🔹'));
// Tipo de actividad → color (azul Calendar, dorado esencial, verde tarea, naranja comida, rosa gym, morado rutina, gris lo demás)
function cat(i) {
  if (i.tipo === 'cal') return 'cal';
  if (i.id === 'comida' || String(i.id).startsWith('com-')) return 'comida';
  if (i.id === 'gym') return 'gym';
  if (i.id === 'manana' || i.id === 'cierre') return 'rut';
  if (i.tipo === 'tarea') return i.esencial ? 'ess' : 'tar';
  return 'otro';
}
// Facilitador (💡 lo hace fácil, amarillo) o fricción (🚧 lo hace difícil, naranja): el ícono y el color dicen cuál es, sin repetirlo con palabras
function chipsFac(lista) {
  if (!lista || !lista.length) return '';
  return `<div class="chips">${lista.map(f => `<div class="chip ${f.tipo === 'friccion' ? 'r' : 'f'}" role="note" aria-label="${f.tipo === 'friccion' ? 'Fricción' : 'Facilitador'}"><span aria-hidden="true">${f.tipo === 'friccion' ? '🚧' : '💡'}</span><span>${String(f.t).includes('\n') ? '<a class="btn" href="../hungry/">🥗 Ver qué comer en Hungry →</a>' : esc(f.t)}</span></div>`).join('')}</div>`;
}
// De tu brief. Los de cada tarea se escriben en la columna "facilitador" del Sheet (varios separados por ;  y "fricción: ..." para poner fricción).
const FAC_BASE = {
  manana: [{ tipo: 'facil', t: 'Libro junto a la cafetera' }, { tipo: 'facil', t: 'Vaso de agua listo desde la noche anterior' }],
  cierre: [{ tipo: 'facil', t: 'Vaso de agua listo y libro a la vista, así la mañana arranca sola' }, { tipo: 'friccion', t: 'Celular cargando lejos de la cama' }]
};
function parseFac(txt) {
  if (!txt) return [];
  return String(txt).split(';').map(s => s.trim()).filter(Boolean).map(s => {
    const m = s.match(/^fricci[oó]n\s*:\s*(.+)$/i);
    return m ? { tipo: 'friccion', t: m[1] } : { tipo: 'facil', t: s.replace(/^facilitador\s*:\s*/i, '') };
  });
}
const facDe = i => FAC_BASE[i.id] || (i.tipo === 'tarea' ? parseFac(i.fac) : (i.planFac || []));
// Plan de alimentación (pestaña Plan del Sheet): qué lleva cada comida y su versión mínima para los días de hueva
const planDe = id => (datos.plan || []).find(p => p.id === id);
const planFacDe = p => p ? [{ tipo: 'facil', t: p.que_lleva }].concat(p.minimo ? [{ tipo: 'facil', t: 'Con hueva: ' + p.minimo }] : []).filter(f => f.t) : [];
function saludo() {
  const h = new Date().getHours();
  return h < 12 ? 'Buenos días, Luis' : h < 19 ? 'Buenas tardes, Luis' : 'Buenas noches, Luis';
}

// ---------- sol interactivo: sale, cruza el cielo y se pone según la hora y la fecha (Monterrey); de noche sale la luna ----------
let solN = 0;
const LAT = 25.67, LON = -100.31;   // Monterrey. Horas aproximadas (±5 min)
function solHoy(d) {
  const rad = Math.PI / 180;
  const n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
  const decl = 23.44 * Math.sin(rad * 360 / 365 * (n - 81));
  const cosH = -Math.tan(LAT * rad) * Math.tan(decl * rad);
  const H = Math.acos(Math.max(-1, Math.min(1, cosH))) / rad;      // grados; 4 min por grado
  const B = rad * 360 / 364 * (n - 81);
  const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const noon = 720 - 4 * LON - eot - d.getTimezoneOffset();        // mediodía solar, minutos locales
  return { sale: noon - 4 * H, pone: noon + 4 * H };
}
function solEscena(d, animar) {
  const m = d.getHours() * 60 + d.getMinutes(), s = solHoy(d);
  const dia = m >= s.sale && m <= s.pone;
  let top, bot, colina, fase;
  if (m < s.sale - 40 || m > s.pone + 40) { fase = 'noche'; top = '#0a1029'; bot = '#2b3a78'; colina = '#0c1a16'; }
  else if (m < s.sale + 40) { fase = 'amanecer'; top = '#6f8fe0'; bot = '#ffb48a'; colina = '#34503f'; }
  else if (m > s.pone - 40) { fase = 'atardecer'; top = '#5a5aa8'; bot = '#ff8a5c'; colina = '#2d3f3a'; }
  else { fase = 'dia'; top = '#4aa3ff'; bot = '#bfe4ff'; colina = '#2f7d52'; }
  let p;
  if (dia) p = (m - s.sale) / (s.pone - s.sale);
  else { const noche = 1440 - (s.pone - s.sale); p = (m >= s.pone ? m - s.pone : m + 1440 - s.pone) / noche; }
  p = Math.max(0, Math.min(1, p));
  const x = 10 + 44 * p, y = 46 - 34 * Math.sin(Math.PI * p);
  const bajo = p < 0.12 || p > 0.88;
  let cuerpo = '';
  if (dia) {
    const c = bajo ? '#ff9a3c' : '#ffd23f';
    const giro = animar ? `<animateTransform attributeName="transform" type="rotate" from="0 ${x} ${y}" to="360 ${x} ${y}" dur="36s" repeatCount="indefinite"/>` : '';
    let rayos = '';
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; rayos += `<line x1="${(x + 9 * Math.cos(a)).toFixed(1)}" y1="${(y + 9 * Math.sin(a)).toFixed(1)}" x2="${(x + 12.5 * Math.cos(a)).toFixed(1)}" y2="${(y + 12.5 * Math.sin(a)).toFixed(1)}"/>`; }
    cuerpo = `<circle cx="${x}" cy="${y}" r="13" fill="${c}" opacity=".28"/><g stroke="${c}" stroke-width="1.8" stroke-linecap="round">${giro}${rayos}</g><circle cx="${x}" cy="${y}" r="6.8" fill="${c}"/>`;
  } else {
    cuerpo = `<circle cx="${x}" cy="${y}" r="6.2" fill="#f4f1de"/><circle cx="${x + 2.8}" cy="${y - 1.4}" r="5.4" fill="${top}"/>`;
  }
  const estrellas = fase === 'noche' ? '<g fill="#fff"><circle cx="8" cy="10" r=".9"/><circle cx="22" cy="6" r=".7"/><circle cx="50" cy="12" r=".9"/><circle cx="58" cy="26" r=".7"/><circle cx="14" cy="26" r=".6"/><circle cx="40" cy="5" r=".6"/></g>' : '';
  const gid = 'gs' + (++solN);   // id único: si no, varios dibujos en la misma página se pisan el degradado
  const svg = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect width="64" height="64" fill="url(#${gid})"/>${estrellas}${cuerpo}<path d="M0 53 Q16 45 32 51 T64 49 V64 H0Z" fill="${colina}"/></svg>`;
  return { svg, top, s, m, dia };
}
// Sol de línea (2026-11-27): un arco por donde pasa un punto del amanecer al atardecer; de noche, el arco punteado de abajo. Sigue mostrando las horas al tocarlo.
function solMini(d) {
  const m = d.getHours() * 60 + d.getMinutes(), s = solHoy(d), dia = m >= s.sale && m <= s.pone;
  let p;
  if (dia) p = (m - s.sale) / (s.pone - s.sale);
  else { const noche = 1440 - (s.pone - s.sale); p = (m >= s.pone ? m - s.pone : m + 1440 - s.pone) / noche; }
  p = Math.max(0, Math.min(1, p));
  const x0 = 20 - 13 * Math.cos(Math.PI * p), y0 = dia ? 26 - 13 * Math.sin(Math.PI * p) : 26 + 9 * Math.sin(Math.PI * p);
  const x = (20 + (x0 - 20) * 0.4).toFixed(1), y = (22 + (y0 - 22) * 0.4).toFixed(1);   // cerca del centro del ojo: así tiene espacio para mirar hacia cualquier lado
  const punto = dia ? `<circle class="sol-halo" cx="${x}" cy="${y}" r="8"/><circle class="sol-p" cx="${x}" cy="${y}" r="4.2"/><circle class="sol-brillo" cx="${(+x + 1.4).toFixed(1)}" cy="${(+y - 1.4).toFixed(1)}" r="1.1"/>` : `<circle class="sol-l" cx="${x}" cy="${y}" r="3.2"/>`;
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><path class="sol-hz" d="M4 26h32"/><g class="sol-lid"><path class="sol-arco" d="M7 26a13 13 0 0 1 26 0"/></g><path class="sol-noche" d="M7 26a13 9 0 0 0 26 0"/><g class="sol-ojo"><g class="sol-est"><g class="sol-par">${punto}</g></g></g></svg>`;
}
function pintaSol() {
  const d = new Date();
  const reducir = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const e = solEscena(d, !reducir);
  const el = $('#sol'); if (el) { el.innerHTML = solMini(d); el.classList.toggle('noche', !e.dia); OJO.g = null; ojoAplica(performance.now()); }
  // Color de la barra del navegador (el ícono de la pestaña y del acceso directo es fijo: icon.svg, estilo sol de línea)
  const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = tema === 'oscuro' ? '#000000' : '#fbf7ef';   // la barra del navegador sigue el tema, no el cielo
}
// ---------- Ojo (2026-12-04): el logo mira donde tocas, parpadea y de vez en cuando se transforma en el saludo; al tocarlo abre el resumen y el Menú ----------
const enCelular = () => document.documentElement.dataset.vista === 'app';
const ojoReducir = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
let ojoAb = false, ojoTCierra = 0, ojoUlt = 0;
// Animación cuadro por cuadro (requestAnimationFrame): la pupila persigue el punto objetivo con suavizado que no depende de la velocidad de la pantalla (60 o 120 cuadros por segundo)
const OJO = { base: 1, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, fx: 0, fy: 0, f: 3.2, z: 0.7, s: 1, sT: 1, raf: 0, t0: 0, fin: 0, tocando: false, g: null, lid: null, est: null, ini: 0 };
// Resorte subamortiguado: la pupila arranca con una "sacada" rápida, se pasa un poquito y se asienta, como un ojo de verdad. Mientras te mira tiene un temblor mínimo.
function ojoEls() { if (!OJO.g || !OJO.g.isConnected) { OJO.g = document.querySelector('#sol .sol-ojo'); OJO.lid = document.querySelector('#sol .sol-lid'); OJO.est = document.querySelector('#sol .sol-est'); } }
function ojoAplica(t) {
  ojoEls(); if (!OJO.g) return;
  const tx = 0.16 * Math.sin(t * 0.013 + 1.7) + 0.1 * Math.sin(t * 0.037), ty = 0.14 * Math.cos(t * 0.011) + 0.09 * Math.sin(t * 0.029 + 0.5);
  OJO.g.style.transform = `translate(${(OJO.x + tx).toFixed(2)}px,${(OJO.y + ty).toFixed(2)}px)`;
  if (OJO.lid) OJO.lid.style.transform = `translateY(${(OJO.y * 0.32).toFixed(2)}px)`;   // el párpado acompaña la mirada
  if (OJO.est) OJO.est.style.transform = `scale(${OJO.s.toFixed(3)})`;
  const br = OJO.g.querySelector('.sol-brillo'); if (br) br.style.transform = `translate(${(-OJO.x * 0.6).toFixed(2)}px,${(-OJO.y * 0.6).toFixed(2)}px)`;                    // la pupila se dilata cuando el dedo está cerca
}
function ojoCuadro(t) {
  OJO.raf = 0;
  const dt = Math.min(32, OJO.t0 ? t - OJO.t0 : 16.7); OJO.t0 = t;
  const kf = OJO.tocando ? 1 - Math.exp(-dt / 55) : 1;   // con el dedo puesto, la mirada lo persigue con un poco de retraso natural
  OJO.fx += (OJO.tx - OJO.fx) * kf; OJO.fy += (OJO.ty - OJO.fy) * kf;
  const w = 2 * Math.PI * OJO.f, kk = w * w, c = 2 * OJO.z * w;
  for (let rest = dt / 1000; rest > 0;) { const h = Math.min(rest, 0.008); rest -= h; OJO.vx += (kk * (OJO.fx - OJO.x) - c * OJO.vx) * h; OJO.vy += (kk * (OJO.fy - OJO.y) - c * OJO.vy) * h; OJO.x += OJO.vx * h; OJO.y += OJO.vy * h; }
  OJO.s += (OJO.sT - OJO.s) * (1 - Math.exp(-dt / 110));
  ojoAplica(t);
  const quieto = Math.abs(OJO.fx - OJO.x) < 0.02 && Math.abs(OJO.fy - OJO.y) < 0.02 && Math.abs(OJO.vx) < 0.05 && Math.abs(OJO.vy) < 0.05 && Math.abs(OJO.sT - OJO.s) < 0.003;
  if (!quieto || OJO.tocando || t < OJO.fin) OJO.raf = requestAnimationFrame(ojoCuadro); else OJO.t0 = 0;
}
function ojoMira(dx, dy) { OJO.tx = dx; OJO.ty = dy; if (!OJO.tocando) { OJO.fx = dx; OJO.fy = dy; } OJO.fin = performance.now() + 1600; if (!OJO.raf) OJO.raf = requestAnimationFrame(ojoCuadro); }
// ---- Ánimos y atención (2026-12-04): contento al terminar una tarea, sorpresa con lo nuevo, preocupación con el aviso de comida urgente, curiosidad, sueño y sobresalto ----
function ojoAnimo(tipo, ms) {
  const b = $('#sol'); if (!b) return;
  ['feliz', 'sorpresa', 'preocupado'].forEach(c => b.classList.remove('an-' + c)); b.classList.add('an-' + tipo);
  OJO.base = tipo === 'sorpresa' ? 1.45 : tipo === 'feliz' ? 1.2 : 0.85; OJO.sT = OJO.base; if (!OJO.raf) OJO.raf = requestAnimationFrame(ojoCuadro);
  clearTimeout(b._an); b._an = setTimeout(() => { b.classList.remove('an-' + tipo); OJO.base = 1; OJO.sT = 1; if (!OJO.raf) OJO.raf = requestAnimationFrame(ojoCuadro); }, ms || 1500);
}
function ojoMirarEl(sel) {   // mira hacia algo que cambió en la pantalla
  const b = $('#sol'), e = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!b || !e || ojoAb || OJO.tocando) return;
  const r = e.getBoundingClientRect(), s = b.getBoundingClientRect(); if (!r.width && !r.height) return;
  const dx = r.left + r.width / 2 - (s.left + s.width / 2), dy = r.top + r.height / 2 - (s.top + s.height / 2), d = Math.hypot(dx, dy) || 1, g = Math.tanh(d / 70);
  ojoMiraRapido(dx / d * g * 9, dy / d * g * 6.5, 160); ojoUlt = Date.now() - 2500;
}
function ojoDespertar() {   // si estaba dormitando, se sobresalta
  const b = $('#sol'); if (!b || !b.classList.contains('sueno')) return;
  b.classList.remove('sueno'); ojoAnimo('sorpresa', 700); ojoParpadea(true);
}
function ojoTexto(abierto) {
  const e = solEscena(new Date(), false), s = e.s, m = e.m;
  const luz = e.dia ? `Faltan ${dur(s.pone - m)} de luz` : `Amanece en ${dur(m < s.sale ? s.sale - m : 1440 - m + s.sale)}`;
  if (!abierto) return `<span class="ojo-sal">${esc(saludo())}</span>`;
  return `<div class="ojo-sal">${esc(saludo())}</div><div class="nota">${esc($('#fecha').textContent)}</div><div class="nota">Sale ${fmt(Math.round(s.sale))} · se pone ${fmt(Math.round(s.pone))}. ${luz}.</div><button type="button" class="ojo-menu" data-a="ojoMenu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg><span>Menú</span>${menuBadge()}</button>`;
}
function ojoCierra() {
  clearTimeout(ojoTCierra); ojoAb = false;
  const p = $('#ojoPan'), b = $('#sol'); if (p) p.classList.remove('abre', 'peek'); if (b) b.setAttribute('aria-expanded', 'false');
  ojoMira(0, 0);
}
function ojoAbre() {
  const p = $('#ojoPan'), b = $('#sol'); if (!p || !b) return;
  clearTimeout(ojoTCierra); ojoAb = true; p.innerHTML = ojoTexto(true); p.classList.remove('peek'); p.classList.add('abre'); b.setAttribute('aria-expanded', 'true');
  ojoMiraRapido(5, 2, 250); ojoTCierra = setTimeout(ojoCierra, 9000);
}
function ojoPeek() {   // de vez en cuando se transforma en el saludo y vuelve a su lugar
  const p = $('#ojoPan'); if (!p || ojoAb || document.hidden || !enCelular() || menuAbierto) return;
  p.innerHTML = ojoTexto(false); p.classList.add('peek'); ojoMiraRapido(7, 0, 300);
  setTimeout(() => { if (!ojoAb) { p.classList.remove('peek'); ojoMira(0, 0); } }, 3600);
}
function ojoParpadea(doble) { const b = $('#sol'); if (!b) return; b.classList.add('parp'); setTimeout(() => b.classList.remove('parp'), 150); if (doble) setTimeout(() => ojoParpadea(false), 330); }
function ojoMiraRapido(dx, dy, ms) { ms = ms || 350; OJO.f = ms <= 100 ? 7 : ms <= 200 ? 5 : ms <= 400 ? 2.8 : 1.8; OJO.z = ms <= 200 ? 0.55 : 0.8; ojoMira(dx, dy); }
function ojoReacciona() { const b = $('#sol'); if (!b) return; b.classList.remove('sorp'); void b.offsetWidth; b.classList.add('sorp'); setTimeout(() => b.classList.remove('sorp'), 450); }
function ojoInit() {
  const b = $('#sol'); if (!b) return;
  b.setAttribute('aria-expanded', 'false');
  document.addEventListener('click', e => { if (ojoAb && !e.target.closest('#ojoPan') && !e.target.closest('#sol')) ojoCierra(); });
  // El ojo se mueve siempre (son movimientos chicos dentro del logo); "reducir movimiento" solo quita las transiciones grandes de la tarjeta.
  const centro = () => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const objetivo = p => { const [cx, cy] = centro(), dx = p.clientX - cx, dy = p.clientY - cy, d = Math.hypot(dx, dy) || 1, g = Math.tanh(d / 70); return { tx: dx / d * g * 9, ty: dy / d * g * 6.5, d }; };
  let tVolver = 0;
  const empieza = e => {   // el dedo toca la pantalla: tarda ~80 ms en reaccionar, gira rápido hacia él (sacada) y luego lo persigue
    if (ojoAb || (e.pointerType && e.pointerType !== 'mouse')) return;   // el dedo se sigue con eventos táctiles: los de puntero se cancelan al deslizar
    const p = e.touches ? e.touches[0] : e; if (!p) return;
    const ahora = performance.now(); if (ahora - OJO.ini < 60) return; OJO.ini = ahora;
    clearTimeout(tVolver); const o = objetivo(p);
    OJO.atento = Math.random() < 0.4; clearTimeout(OJO.tAt); if (OJO.atento) OJO.tAt = setTimeout(() => { OJO.atento = false; }, 700 + Math.random() * 1500);   // a veces te mira, y se distrae solo
    OJO.tocando = true; OJO.sT = OJO.base * (1 + 0.42 * (1 - Math.min(1, o.d / 260))); ojoUlt = Date.now(); ojoDespertar();
    setTimeout(() => { if (!OJO.atento) return; OJO.f = 7; OJO.z = 0.4; OJO.fx = OJO.tx = o.tx; OJO.fy = OJO.ty = o.ty; ojoMira(o.tx, o.ty); setTimeout(() => { OJO.f = 3.8; OJO.z = 0.75; }, 320); }, 80);
    if (o.d < 50) ojoParpadea(false);   // le tocas el ojo: parpadea del susto
    if (Math.hypot(o.tx - OJO.x, o.ty - OJO.y) > 6 && Math.random() < 0.5) setTimeout(() => ojoParpadea(false), 140);   // a veces parpadea al cambiar la mirada de golpe
  };
  const mueve = e => {
    if (ojoAb) return;
    if (e.pointerType && e.pointerType !== 'mouse') return;
    if (e.type === 'pointermove' && e.pointerType === 'mouse' && e.buttons === 0 && OJO.tocando) return;
    const p = e.touches ? e.touches[0] : e; if (!p) return;
    const o = objetivo(p); ojoUlt = Date.now();
    OJO.sT = OJO.base * (1 + 0.42 * (1 - Math.min(1, o.d / 260)));
    if (OJO.tocando && !OJO.atento) return;
    if (OJO.tocando) { OJO.tx = o.tx; OJO.ty = o.ty; if (!OJO.raf) OJO.raf = requestAnimationFrame(ojoCuadro); } else { OJO.f = 4; OJO.z = 0.7; ojoMira(o.tx, o.ty); }
  };
  const suelta = e => {   // levanta el dedo:
    // levanta el dedo: se queda mirando ahí un momento, parpadea y vuelve a mirar al frente despacio
    if (e && ((e.pointerType && e.pointerType !== 'mouse') || (e.touches && e.touches.length))) return;
    OJO.tocando = false; OJO.sT = OJO.base; clearTimeout(tVolver);
    tVolver = setTimeout(() => { if (OJO.tocando) return; ojoParpadea(false); setTimeout(() => ojoMiraRapido(0, 0, 700), 120); }, 1400);
  };
  ['pointerdown', 'touchstart'].forEach(ev => addEventListener(ev, empieza, { passive: true }));
  ['pointermove', 'touchmove'].forEach(ev => addEventListener(ev, mueve, { passive: true }));
  ['pointerup', 'touchend', 'pointercancel', 'touchcancel'].forEach(ev => addEventListener(ev, suelta, { passive: true }));
  document.addEventListener('scroll', e => {   // al bajar o subir la pantalla, el ojo la sigue con la mirada
    if (ojoAb || OJO.tocando || !e.target || !e.target.matches || !e.target.matches('#vista, .ipanel, #menu')) return;
    const y = e.target.scrollTop, antes = e.target._ojoY || 0; e.target._ojoY = y;
    if (Math.abs(y - antes) > 2) { ojoMiraRapido(0, y > antes ? 5 : -5, 140); ojoUlt = Date.now() - 1500; }
  }, true);
  b.addEventListener('click', ojoReacciona);
  (function mira() {   // mira a su alrededor a ratos; a veces se queda quieto en el centro
    setTimeout(() => {
      if (!document.hidden && !ojoAb && !(OJO.tocando && OJO.atento) && (OJO.tocando || Date.now() - ojoUlt > 5000)) {
        const cand = Array.from(document.querySelectorAll('#vista .bcard, #vista .ihero, #vista .ihero-min, #vista .icol-h, #vista .card, #cap, #alerta:not(.hide)')).filter(e => { const r = e.getBoundingClientRect(); return r.width && r.top > 0 && r.bottom < innerHeight; });
        if (cand.length && Math.random() < 0.4) ojoMirarEl(cand[Math.floor(Math.random() * cand.length)]);   // curiosidad: mira alguna tarjeta
        else if (Math.random() < 0.25) ojoMiraRapido(0, 0, 500);
        else ojoMiraRapido((Math.random() * 2 - 1) * 8, (Math.random() * 2 - 1) * 5.5, Math.random() < 0.5 ? 160 : 420);
      }
      mira();
    }, 900 + Math.random() * 1600);
  })();
  setInterval(() => {   // si nadie lo toca en 90 s, se adormila: párpado caído y mirada baja
    const so = $('#sol'); if (!so || document.hidden || ojoAb || OJO.tocando) return;
    if (Date.now() - ojoUlt > 90000 && !so.classList.contains('sueno')) { so.classList.add('sueno'); ojoMiraRapido(0, 3, 700); }
  }, 5000);
  (function parp() { setTimeout(() => { if (!document.hidden) ojoParpadea(Math.random() < 0.2); parp(); }, 2200 + Math.random() * 3800); })();
  (function peek() { setTimeout(() => { ojoPeek(); peek(); }, 30000 + Math.random() * 25000); })();
}
function tocaSol() {
  if (enCelular()) { ojoAb ? ojoCierra() : ojoAbre(); return; }
  const d = new Date(), e = solEscena(d, false), m = e.m, s = e.s;
  const txt = e.dia ? `Faltan ${dur(s.pone - m)} de luz.` : `Amanece en ${dur(m < s.sale ? s.sale - m : 1440 - m + s.sale)}.`;
  const t = $('#toast'); t.textContent = `Sale ${fmt(Math.round(s.sale))} · se pone ${fmt(Math.round(s.pone))}. ${txt}`;
  t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 3500);
  const b = $('#sol'); b.classList.remove('pulso'); void b.offsetWidth; b.classList.add('pulso');
}
// Pequeña celebración (se apaga si el sistema pide menos movimiento)
function celebrar(mensaje, grande) {
  const t = $('#toast'); t.textContent = mensaje; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), grande ? 5500 : 4000);
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colores = ['#17603f', '#e0a100', '#1d4a9c', '#d1542b', '#7a3fb0'];
  const n = grande ? 46 : 18;
  for (let k = 0; k < n; k++) {
    const e = document.createElement('i'); e.className = 'conf';
    e.style.background = colores[k % colores.length];
    e.style.setProperty('--dx', (Math.random() * 360 - 180) + 'px'); e.style.setProperty('--dy', (Math.random() * 300 + 60) + 'px'); e.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    e.style.animationDelay = (Math.random() * 0.15) + 's';
    document.body.appendChild(e); setTimeout(() => e.remove(), 1600);
  }
}
function fraseDelDia() {
  const d = new Date(); const dia = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(d.getFullYear(), 0, 0)) / 864e5);
  return FRASES[dia % FRASES.length];
}

// ---------- estado ----------
let datos = { levantarse: '08:30', calendario: [], tareas: [], pendientes: {}, objetivos_semana: [], avisos: [], totales: { poemas: 0, llegadas_9: 0 } };
let est = safe.get('tablero-estado', null);
if (!est || est.fecha !== hoyKey()) {
  const prev = est || {};
  est = { fecha: hoyKey(), hechos: {}, inicios: {}, pasoManana: 0, pasoCierre: 0, forzar: null, modo: null, inbox: prev.inbox || [], totales: prev.totales || { poemas: 0, llegadas_9: 0 }, sueno: prev.sueno || '00:00', desayuno: prev.desayuno || false, extra: prev.extra || [], dias: prev.dias || {}, cerradas: prev.cerradas || {}, comprasPend: prev.comprasPend || [], registrosPend: prev.registrosPend || [], notasTarea: prev.notasTarea || [], logPend: prev.logPend || [] };
}
est.inicios = est.inicios || {}; est.pasoCierre = est.pasoCierre || 0; est.mov = est.mov || {}; est.oculto = est.oculto || {}; est.tocado = est.tocado || {}; est.extra = est.extra || []; est.dias = est.dias || {}; est.cerradas = est.cerradas || {};
let tema = safe.get('tablero-tema', 'oscuro');   // 3b-1: oscuro por defecto; si ya elegiste un fondo en este aparato, se respeta
const aplicaTema = () => { document.documentElement.dataset.tema = tema; };
const guardar = () => { safe.set('tablero-estado', est); pintaAlerta(); };   // cada vez que algo cambia, la alerta de comida se revisa
let estadoSync = '';

function modoActual() {
  if (est.modo) return est.modo;
  const d = new Date().getDay();
  return (d === 0 || d === 6) ? 'finde' : 'trabajo';
}
const MODOS = { trabajo: 'Trabajo', finde: 'Fin de semana', viaje: 'Viaje', ligero: 'Día ligero' };

// ---------- pasos guiados (mañana y cierre salen solos a su hora) ----------
function pasosManana() {
  const p = [{ t: 'Toma un vaso de agua', s: 'Que ya esté listo desde anoche.', e: '💧', fac: [{ tipo: 'facil', t: 'El vaso ya te espera desde la noche anterior' }] },
    { t: 'Lee un poema', s: 'Uno solo, el de hoy.', e: '📖', poema: true, fac: [{ tipo: 'facil', t: 'El libro está junto a la cafetera' }] }];
  const lic = planDe('desayuno');
  if (lic) p.push({ t: 'Prepara tu licuado', s: lic.que_lleva || 'Tu desayuno sin pensar.', e: '🥤', fac: [{ tipo: 'facil', t: 'Ingredientes listos desde el domingo' }, { tipo: 'facil', t: 'Antes del café' }] });
  else if (est.desayuno) p.push({ t: 'Desayuna', s: 'Lo que decidiste anoche.', e: '🥣', fac: [] });
  return p;
}
const PASOS_CIERRE = [
  { t: 'Deja listo el vaso de agua', s: 'Para mañana.', e: '💧', fac: [{ tipo: 'facil', t: 'Así mañana no tienes que decidir nada' }] },
  { t: 'Pon el libro a la vista', s: 'Junto a la cafetera.', e: '📖', fac: [{ tipo: 'facil', t: 'Lo que quieres hacer queda a un paso' }] },
  { t: 'Conecta el celular lejos de la cama', s: 'Que cargue allá.', e: '📵', fac: [{ tipo: 'friccion', t: 'Así no es lo primero que agarras al despertar' }] },
  { t: 'Decide el desayuno', s: 'Solo decidirlo, no prepararlo.', e: '🥣', fac: [] }
];

// ---------- construcción del día ----------
// Fechas (texto AAAA-MM-DD, hora local)
const fechaMas = (key, n) => { const [y, mo, d] = key.split('-').map(Number); const x = new Date(y, mo - 1, d + n); return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`; };
const fechaObj = key => { const [y, mo, d] = key.split('-').map(Number); return new Date(y, mo - 1, d); };
const diaSemana = key => fechaObj(key).getDay();
const DIAS_C = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const nombreDia = key => { const s = fechaObj(key).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }); return s.charAt(0).toUpperCase() + s.slice(1); };

// Cambios hechos a mano en un día que no es hoy (se conservan aunque pase el día)
const PS = f => { est.dias = est.dias || {}; return est.dias[f] = est.dias[f] || { mov: {}, oculto: {}, tocado: {}, congelado: false }; };

// fecha: el día que se arma (hoy por omisión). Para otros días no hay tareas hechas; extras = tareas que vienen arrastradas de hoy.
// Gym según Temple (Luis, 2026-11-30: "toca gym si me faltan sesiones"): cuenta las sesiones terminadas de esta semana (lunes a domingo) contra los días por semana de Temple.
// Devuelve null si no hay datos de Temple (entonces se usa el gym fijo de antes). Mi día solo LEE; nunca escribe en Temple.
function gymTemple(fecha) {
  const t = datos.temple;
  // 1) El resumen que publica Temple (resumen/temple), si lo publicó HOY y es de esta semana. 2) Si no, las sesiones crudas, como antes.
  const R = t && t.res, f0 = fechaObj(fecha), lun0 = new Date(f0.getFullYear(), f0.getMonth(), f0.getDate() - ((f0.getDay() + 6) % 7));
  const pad2 = n => String(n).padStart(2, '0'), lunK = lun0.getFullYear() + '-' + pad2(lun0.getMonth() + 1) + '-' + pad2(lun0.getDate());
  if (R && Number(R.actualizado) > 0 && Number(R.dias_semana) > 0 && fecha === hoyKey()) {
    const pub = new Date(Number(R.actualizado)), pubK = pub.getFullYear() + '-' + pad2(pub.getMonth() + 1) + '-' + pad2(pub.getDate());
    if (pubK === hoyKey() && R.semana_inicio === lunK) {
      const dias = Number(R.dias_semana), semana = Number(R.sesiones_semana) || 0;
      return { dias, semana, hecho: !!R.hoy_entrenaste, faltan: Math.max(0, dias - semana), rutina: (R.rutina_hoy && R.rutina_hoy.nombre) || '', fuente: 'resumen' };
    }
  }
  if (!t || !t.dias) return null;
  const f = fechaObj(fecha), hoy0 = new Date(f.getFullYear(), f.getMonth(), f.getDate()).getTime(), lun = hoy0 - ((f.getDay() + 6) % 7) * 864e5;
  const semana = (t.ses || []).filter(x => x.s >= lun && x.s < lun + 7 * 864e5).length;
  const hecho = (t.ses || []).some(x => x.s >= hoy0 && x.s < hoy0 + 864e5) || (t.activa >= hoy0 && t.activa < hoy0 + 864e5);
  return { dias: t.dias, semana, hecho, faltan: Math.max(0, t.dias - semana), rutina: '', fuente: 'sesiones' };
}
// Línea de todo el día (2026-12-16, a pedido de Luis): solo citas reales de tu calendario. Cada tarea se copia a Google Calendar como evento
// de todo el día; esa copia NO es una cita, así que si se parece a una tarea de tu cuenta (misma fecha o sin fecha; título igual o casi igual,
// hecha o no) no entra a la línea. La tarea ya sale donde le toca.
const palabrasT = s => String(s || '').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(w => w.length > 1);
function espejoDeTarea(titulo, fecha) {
  const a = palabrasT(titulo); if (!a.length) return false;
  const l = (typeof proyTareasLista === 'function' ? proyTareasLista() : []).concat(datos.tareas || []);
  return l.some(t => {
    const f = (t.raw && t.raw.fecha) || t.fecha || ''; if (f && f !== fecha) return false;
    const b = palabrasT(t.titulo); if (!b.length) return false;
    if (a.join(' ') === b.join(' ')) return true;
    const [c, L] = a.length <= b.length ? [a, new Set(b)] : [b, new Set(a)];
    return c.length >= 3 && c.filter(w => L.has(w)).length / c.length >= 0.85;
  });
}
// ¿Es tarea de aprobación (trae "aprobar")? Esas no se acomodan en la agenda; van en Por aprobar del Inicio.
const esAprobacion = t => { if (typeof Aprobar === 'undefined') return false; const tc = tareaCuenta(String(t.id)); return !!(tc && Aprobar.de(tc)); };
// Una sola línea corta: hasta 3 citas de todo el día y "+N"; el texto completo sale al dejar el dedo o el mouse encima.
function lineaTodoDia(l, etq) {
  if (!l.length) return '';
  const ver = l.slice(0, 3), mas = l.length - ver.length;
  return `<div class="todo-dia" title="${esc(l.join(' · '))}"><span class="td-e">📅 ${etq}</span>${ver.map(t => `<span class="td-i">${esc(t)}</span>`).join('')}${mas > 0 ? `<span class="td-mas">+${mas}</span>` : ''}</div>`;
}
function construirDia(m, fecha, esHoy, extras) {
  fecha = fecha || hoyKey(); if (esHoy === undefined) esHoy = fecha === hoyKey();
  const E = esHoy ? est : Object.assign({ hechos: {} }, PS(fecha));
  const modo = esHoy ? modoActual() : ([0, 6].includes(diaSemana(fecha)) ? 'finde' : 'trabajo');
  const dow = diaSemana(fecha);
  const items = [], ocupados = [];
  const levantarse = toMin(datos.levantarse || '08:30');
  const ceil5 = x => Math.ceil(x / 5) * 5;

  const todoDia = [];   // eventos de Calendar sin hora (todo el día)
  (datos.calendario || []).filter(e => esHoy ? (!e.fecha || e.fecha === fecha) : e.fecha === fecha).forEach(e => {
    if (e.todoDia || !e.inicio || !e.fin) { if (!espejoDeTarea(e.titulo, fecha)) todoDia.push(e.titulo); return; }   // la copia en Calendar de una tarea (hecha o no) no es una cita: no entra a la línea de todo el día
    const a = toMin(e.inicio), b = toMin(e.fin);
    items.push({ ini: a, fin: b, titulo: e.titulo, tipo: 'cal', id: 'cal-' + e.titulo + a, trabajo: !!e.trabajo, fecha, tareaId: e.tarea || '' });
    ocupados.push([a, b]);
  });
  // Actividades que Luis agregó a mano a este día (horario fijo)
  const custom = (est.extra || []).filter(x => x.fecha === fecha);
  custom.forEach(x => items.push({ ini: x.ini, fin: x.ini + x.min, titulo: x.titulo, tipo: 'tarea', id: x.id, esencial: false, min: x.min, fac: '', fijo: true }));

  let ventana = [10 * 60, 20 * 60];
  if (modo === 'trabajo') {
    const iniManana = Math.max(levantarse, toMin('08:50') - (pasosManana().length * 10 + 10));
    items.push({ ini: iniManana, fin: toMin('08:50'), titulo: 'Mañana mínima', tipo: 'base', id: 'manana' });
    items.push({ ini: toMin('08:50'), fin: toMin('09:00'), titulo: 'Salida de casa · 10 min caminando', tipo: 'base', id: 'salida' });
    items.push({ ini: toMin('09:00'), fin: toMin('09:00'), titulo: 'Entrada a MegaGen', tipo: 'ctx', id: 'entrada' });
    let ci = toMin('14:00');
    if (!E.hechos.comida && m > ci && m <= toMin('18:00')) ci = m;   // comida flexible: se mueve sola hasta las 18:00 (después deja de estorbar), sin culpa
    items.push({ ini: ci, fin: ci + 60, titulo: 'Comida (flexible 13:00–15:00)', tipo: 'base', id: 'comida', planFac: planFacDe(planDe('comida')) });
    ocupados.push([ci, ci + 60]);
    items.push({ ini: toMin('18:00'), fin: toMin('18:00'), titulo: 'Salida del trabajo', tipo: 'ctx', id: 'salidaTrab' });
    const gT = esHoy ? gymTemple(fecha) : null;
    if (gT) { if (!gT.hecho && gT.faltan > 0) items.push({ ini: toMin('18:30'), fin: toMin('20:00'), titulo: `Gym (Temple)${gT.rutina ? ' · ' + gT.rutina : ''} · ${gT.semana} de ${gT.dias} esta semana`, tipo: 'base', id: 'gym' }); }
    else if ([1, 2, 3].includes(dow)) items.push({ ini: toMin('18:30'), fin: toMin('20:00'), titulo: 'Gym (Temple) · ventana 18:00–21:00', tipo: 'base', id: 'gym' });
    else if ([4, 5].includes(dow)) items.push({ ini: toMin('18:30'), fin: toMin('20:00'), titulo: 'Gym opcional (Temple)', tipo: 'base', id: 'gym', opcional: true });
    ventana = [toMin('09:00'), toMin('18:00')];
  } else if (modo === 'finde') {
    const q = Math.max(levantarse, toMin('09:00'));
    items.push({ ini: q, fin: q + 20, titulo: '¿Qué quieres que tenga este día?', tipo: 'base', id: 'pregunta' });
    if (dow === 6) items.push({ ini: toMin('11:00'), fin: toMin('12:00'), titulo: 'Lavar ropa', tipo: 'base', id: 'ropa' });
    { const gF = esHoy ? gymTemple(fecha) : null; if (gF && !gF.hecho && gF.faltan > 0) items.push({ ini: toMin('18:30'), fin: toMin('20:00'), titulo: `Gym (Temple)${gF.rutina ? ' · ' + gF.rutina : ''} · ${gF.semana} de ${gF.dias} esta semana`, tipo: 'base', id: 'gym' }); }
    ocupados.push([toMin('14:00'), toMin('15:00')]);
    items.push({ ini: toMin('14:00'), fin: toMin('15:00'), titulo: 'Comida', tipo: 'base', id: 'comida', planFac: planFacDe(planDe('comida')) });
    // Domingo: el súper es una actividad del día (Hoy = ejecutar); al tocarla sale la lista para marcar "Comprado". La ordenas en Inicio, en Personal y rutina.
    if (dow === 0) items.push({ ini: toMin('11:00'), fin: toMin('12:30'), titulo: 'Súper de la semana', tipo: 'base', id: 'super' });
  } else if (modo === 'viaje') {
    items.push({ ini: toMin('18:30'), fin: toMin('20:00'), titulo: 'Gym del hotel', tipo: 'base', id: 'gym' });
  }
  // Plan de alimentación: el licuado del desayuno ya es un paso de la mañana mínima (entre semana); la previa al gym (solo días de gym) y la cena son actividades del día
  if (modo === 'trabajo' || modo === 'finde') {
    (datos.plan || []).forEach(p => {
      if (p.id === 'comida' || !p.hora) return;
      if (p.id === 'desayuno' && modo === 'trabajo') return;
      if (p.dias === 'gym' && !items.some(i => i.id === 'gym')) return;
      const ini = p.id === 'desayuno' ? Math.max(levantarse + 30, toMin(p.hora)) : toMin(p.hora);
      items.push({ ini, fin: ini + (p.minutos || 15), titulo: p.comida, tipo: 'base', id: 'com-' + p.id, planFac: planFacDe(p) });
    });
  }
  if (modo !== 'ligero') items.push({ ini: toMin('23:00'), fin: toMin('23:15'), titulo: 'Cierre del día', tipo: 'base', id: 'cierre' });

  // Cambios de Luis al replantear el día: bloques movidos o quitados de hoy
  for (let k = items.length - 1; k >= 0; k--) {
    const it = items[k];
    if (E.oculto[it.id]) { items.splice(k, 1); continue; }
    if (it.fin > it.ini && E.mov[it.id] != null) { const d = it.fin - it.ini; it.ini = E.mov[it.id]; it.fin = it.ini + d; }
  }
  ocupados.length = 0;
  items.filter(i => i.tipo === 'cal' || i.id === 'comida' || String(i.id).startsWith('com-') || i.fijo).forEach(i => ocupados.push([i.ini, i.fin]));

  // Tareas: solo las pendientes se acomodan, empezando desde ahora (los bloques se mueven sin que todo se caiga)
  // Hoy: las tareas sin fecha (o con fecha de hoy o vencida). Otro día: solo las que tienen esa fecha, más las arrastradas de hoy.
  let todas = tareasConLocales().filter(t => !(est.cerradas[t.id] && est.cerradas[t.id] < fecha))   // lo que ya cerraste en un día anterior no vuelve a salir
    .filter(t => esHoy ? (!t.fecha || t.fecha <= fecha) : t.fecha === fecha).concat(esHoy ? [] : (extras || []))
    .filter(t => !esAprobacion(t))   // las tareas de aprobación no van a la agenda: salen como tarjetas en Por aprobar (Inicio)
    .sort((a, b) => (b.esencial - a.esencial) || (a.prioridad - b.prioridad));
  // si ya existe como evento de Calendar ese día (mismo título), la tarea no se repite
  const normT = s => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
  const titulosCal = new Set((datos.calendario || []).filter(e => e.inicio && e.fin && (esHoy ? (!e.fecha || e.fecha === fecha) : e.fecha === fecha)).map(e => normT(e.titulo)));   // solo eventos con hora: los de todo el día ya se resuelven arriba
  todas = todas.filter(t => !titulosCal.has(normT(t.titulo)));
  if (modo === 'ligero') todas = todas.filter(t => t.esencial).slice(0, 1);
  const marca = t => ({ titulo: t.titulo, tipo: 'tarea', id: t.id, esencial: t.esencial, min: t.min, fac: t.facilitador, deHoy: t.deHoy, trabajo: !!t.trabajo });
  todas.filter(t => E.hechos[t.id]).forEach(t => items.push({ ini: 0, fin: 0, ...marca(t) }));
  const pospuestas = todas.filter(t => !E.hechos[t.id] && E.oculto[t.id]);
  const pend = todas.filter(t => !E.hechos[t.id] && !E.oculto[t.id]);
  const PAUSA = 10, sinHora = [];
  const ocup = ocupados.slice();
  // las tareas que Luis fijó a mano se respetan; las demás se acomodan alrededor
  // y las que traen hora en la hoja (columna "hora", el día que les toca) quedan a esa hora, salvo que Luis las haya movido
  const horaFija = t => (t.hora && (t.fecha === fecha || (!t.fecha && esHoy))) ? toMin(t.hora) : null;
  const fijaDe = t => E.mov[t.id] != null ? E.mov[t.id] : horaFija(t);
  pend.filter(t => fijaDe(t) != null).forEach(t => {
    const ini = fijaDe(t);
    items.push({ ini, fin: Math.min(ini + t.min, 1440), ...marca(t), fijo: true });
    ocup.push([ini, ini + t.min]);
  });
  let cursor = Math.max(ventana[0], modo === 'trabajo' ? m : Math.max(levantarse + 90, m));
  pend.filter(t => fijaDe(t) == null).forEach(t => {
    let ini = cursor, ok = false;
    const topeFin = t.esencial ? Math.max(ventana[1], toMin('21:00')) : ventana[1];   // lo esencial puede pasarse del horario
    while (ini + t.min <= topeFin) {
      const choque = ocup.find(o => ini < o[1] + PAUSA && ini + t.min + PAUSA > o[0]);
      if (!choque) { items.push({ ini, fin: ini + t.min, ...marca(t) }); ocup.push([ini, ini + t.min]); cursor = ini + t.min + PAUSA; ok = true; break; }
      ini = choque[1] + PAUSA;
    }
    if (!ok) sinHora.push(t);
  });
  items.sort((a, b) => a.ini - b.ini || (a.tipo === 'ctx' ? -1 : 1));
  return { items, sinHora, modo, pendTotal: pend.concat(custom.filter(x => !E.hechos[x.id] && !E.oculto[x.id])), todas, pospuestas, fecha, todoDia };
}

// ---------- vistas ----------
const hecho = i => !!est.hechos[i.id];
// Botones de una tarea que no cabe en el día (no tiene hora): marcarla hecha y editarla
// Tarjeta única de tarea (2026-12-15): TODAS las tareas usan los mismos botones, en el mismo orden, en cualquier lugar (Hoy, agenda, Ahora, Inicio, proyecto, Calendar):
// ✓ Listo (o ↩ Reabrir si ya está hecha) y ✎ Editar. Un solo ✓ Listo para todo: cierra la tarea en tu cuenta, muestra qué sigue en su proyecto y se puede deshacer.
const tareaCuenta = id => (typeof proyTareasLista === 'function') ? proyTareasLista().find(x => x.id === id) || null : null;
const tareaHecha = id => !!est.hechos[id] || (() => { const t = tareaCuenta(id); return !!(t && ['hecho', 'prueba'].includes(t.estado)); })();
const tareaEditable = id => !String(id).startsWith('x') && tareasConLocales().some(x => x.id === id);
// Liga de la actividad (rediseño 17-dic, Luis: "no en la tarjeta sino en el botón"): si la tarea trae "ir" ({ liga: 'https://…', donde: '…' }),
// tocar el TÍTULO de la actividad te lleva a ese lugar. Ya no hay un botón "Ir a trabajarlo" aparte. Solo ligas https.
function ligaUrl(t) {
  const c = (typeof tareaCuenta === 'function' && tareaCuenta(String(t.id))) || t, r = (c && (c.raw || c)) || {}, ir = r.ir || (t.raw && t.raw.ir) || t.ir;
  const liga = typeof ir === 'string' ? ir : ir && ir.liga; let u = '';
  try { const x = new URL(String(liga || '')); if (x.protocol === 'https:') u = x.href; } catch (_) { }
  if (!u) return null;
  const donde = ir && typeof ir === 'object' && ir.donde ? String(ir.donde).slice(0, 60) : dondeDeLiga(u);
  return { u, donde };
}
function tituloLiga(t, txt) {
  const html = txt != null ? txt : esc(t.titulo || '');
  if (!t || tareaHecha(String(t.id))) return html;
  const l = ligaUrl(t); if (!l) return html;
  return `<a class="tlink" href="${esc(l.u)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t.titulo || '')}. Abrir${l.donde ? ' en ' + esc(l.donde) : ''}">${html}<span class="tlink-d" aria-hidden="true">↗${l.donde ? ' ' + esc(l.donde) : ''}</span></a>`;
}
const irTarea = () => '';   // compatibilidad: el botón aparte ya no existe
// Ligas (2026-12-16, regla de Luis: "que pase en todo el ecosistema"): toda tarea que se trabaja en otro lado lleva su liga.
// dondeDeLiga pone el "dónde" del botón según la liga; ligaEnTexto saca una liga https pegada en el texto de una tarea nueva.
function dondeDeLiga(u) {
  try { const x = new URL(u), h = x.hostname.replace(/^www\./, ''), p = x.pathname;
    if (h === 'claude.ai') return p.startsWith('/code') ? 'tu sesión de Code' : 'Claude';
    if (h === 'docs.google.com' && p.startsWith('/spreadsheets')) return 'el Sheet';
    if (h === 'docs.google.com' || h === 'drive.google.com') return 'Drive';
    if (h === 'luishddez.github.io') return p.startsWith('/hungry') ? 'Hungry' : p.startsWith('/temple') ? 'Temple' : 'Mi día';
    return h.slice(0, 40);
  } catch (_) { return ''; }
}
const ligaHttps = v => { try { const x = new URL(String(v || '').trim()); return x.protocol === 'https:' ? x.href : ''; } catch (_) { return ''; } };
function ligaEnTexto(txt) {
  const t = String(txt || ''), m = t.match(/https:\/\/[^\s<>"']+/i), u = m ? ligaHttps(m[0].replace(/[).,;]+$/, '')) : '';
  if (!u) return { texto: t, ir: null };
  const limpio = t.replace(m[0], '').replace(/\s{2,}/g, ' ').trim();
  return { texto: limpio || t, ir: { liga: u, donde: dondeDeLiga(u) } };
}
function ligaDeTarea(id) {
  const n = (est.notasTarea || []).find(x => x.id === id), c = n ? null : tareaCuenta(id), ir = n ? n.ir : c && c.raw && c.raw.ir;
  return typeof ir === 'string' ? { liga: ir, donde: '' } : ir && ir.liga ? ir : null;
}
function accTarea(t, o) {
  o = o || {}; const id = String(t.id), tit = esc(t.titulo || ''), ir = '';   // la liga va en el título (tituloLiga)
  // Tarea de aprobación (trae "aprobar"): 👍 Apruebo + 👀 Ver qué apruebo en lugar de ✓ Listo (ver aprobar.js)
  { const tc = typeof Aprobar !== 'undefined' ? (tareaCuenta(id) || (t.raw ? t : null)) : null;
    if (tc && Aprobar.de(tc)) { const ed = !Aprobar.hecho(tc) && tareaEditable(id) ? `<button type="button" class="tacc-ed" data-a="editarT" data-v="${esc(id)}" aria-label="Editar: ${tit}">✎ Editar</button>` : '';
      return `<span class="tacc apr">${Aprobar.linea(tc)}${Aprobar.botones(tc)}${ed}${Aprobar.hecho(tc) ? '' : ir}${o.extra || ''}</span>`; } }
  const ok = tareaHecha(id)
    ? `<button type="button" class="tacc-re" data-a="tListo" data-v="${esc(id)}" aria-label="Reabrir: ${tit}">↩ Reabrir</button>`
    : `<button type="button" class="${o.pri ? 'pri' : 'icd-ok'} tacc-ok" data-a="tListo" data-v="${esc(id)}" aria-label="Marcar como hecha: ${tit}">✓ Listo</button>`;
  const ed = tareaEditable(id) ? `<button type="button" class="tacc-ed" data-a="editarT" data-v="${esc(id)}" aria-label="Editar: ${tit}">✎ Editar</button>` : '';
  const es = (!tareaHecha(id) && ed && typeof esperaAccion === 'function') ? `<button type="button" class="tacc-es" data-a="tEspera" data-v="${esc(id)}" aria-label="Esperando respuesta de alguien: ${tit}">⏳ Esperando</button>` : '';
  return `<span class="tacc">${ir}${ok}${ed}${es}${o.extra || ''}</span>`;
}
const btnsTarea = t => `<div class="acc">${accTarea(t, { pri: true })}</div>`;
// ✓ Listo en tarjetas de agenda o Calendar que son una tarea de tu cuenta (mismo título y día, o el id de la tarea): la cierra y muestra qué sigue en su proyecto
const normTit = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
function tareaDeCal(titulo, fecha, id) {
  if (typeof proyTareasLista !== 'function') return null;
  const l = proyTareasLista().filter(t => t.estado !== 'archivada');
  if (id) { const t = l.find(x => x.id === id); if (t) return t; }
  const n = normTit(titulo), f = fecha || hoyKey(), igual = l.filter(t => normTit(t.titulo) === n && (!t.raw || !t.raw.fecha || t.raw.fecha === f));
  return igual.find(t => !['hecho', 'prueba'].includes(t.estado)) || igual[0] || null;
}
function btnListoCal(titulo, fecha, id, clase) {
  const t = tareaDeCal(titulo, fecha, id); if (!t) return '';
  if (typeof Aprobar !== 'undefined' && Aprobar.de(t)) return ' ' + accTarea(t);   // tarea de aprobación: 👍 Apruebo, no ✓ Listo
  if (['hecho', 'prueba'].includes(t.estado)) return ' <span class="nota cal-hecha">✓ Hecha</span>';
  return ` <button type="button" class="${clase || 'icd-ok'} cal-listo" data-a="tListo" data-v="${esc(t.id)}" aria-label="Marcar como hecha: ${esc(t.titulo)}">✓ Listo</button>`;
}
const listoDeItem = (i, fecha) => i.tipo === 'cal' ? btnListoCal(i.titulo, fecha || i.fecha, i.tareaId) : i.tipo === 'tarea' ? ' ' + accTarea(i) : '';
const PRIO = { cal: 0, base: 1, tarea: 3 };

let fraseAbierta = false;
function vistaHoy() {
  const m = ahoraMin();
  const dia = construirDia(m);
  const real = dia.items.filter(i => i.tipo !== 'ctx');
  const ess = dia.todas.filter(t => t.esencial);
  const essHechas = ess.filter(t => est.hechos[t.id]).length;
  const esencialListo = ess.length > 0 && essHechas === ess.length;

  // ¿qué toca ahora?
  const activos = real.filter(i => !hecho(i) && i.ini <= m && m < i.fin && i.fin > i.ini);
  const prio = i => i.tipo === 'cal' ? 0 : (i.id === 'manana' || i.id === 'cierre') ? 1 : (i.id === 'comida' || String(i.id).startsWith('com-')) ? 2 : i.tipo === 'tarea' ? 3 : 4;
  activos.sort((a, b) => prio(a) - prio(b));
  const ahora = activos[0] || null;
  const futuros = real.filter(i => !hecho(i) && i.ini > m && i !== ahora);
  const pasados = real.filter(i => hecho(i) || (i.tipo !== 'tarea' && i.fin <= m && i.fin > i.ini));

  // arriba de todo: el día completo de un vistazo, con el resumen en una sola línea, y entrada a replantearlo
  const quedan = Math.max(0, toMin('23:00') - m);
  const carga = dia.pendTotal.reduce((s, t) => s + t.min, 0);
  const comidaPend = dia.items.some(i => i.id === 'comida') && !est.hechos.comida && m >= toMin('12:30') && m <= toMin('18:00');
  let h = '', top = '', main = '', rail = '', cola = '';   // top: tira y barra del día · main: el foco (ahora y siguiente paso) · rail: tu día · cola: frase, notas y Hungry
  top += tarjetaDia(dia, m, `quedan ${dur(quedan)} · ⭐ ${essHechas}/${ess.length} · 🎯 ${dia.pendTotal.length} · ⏱ ${dur(carga)}${comidaPend ? ' · <b class="falta">🍽️ falta comer</b>' : ''}`);
  top += proyBarra(real, m);   // barra de avance del día (proyectos.js)

  // frase: dos líneas; al tocarla se abre con su autor
  const f = fraseDelDia();
  cola += `<div class="frase${fraseAbierta ? ' open' : ''}" data-a="frase"><q>${esc(f.t)}</q><small>${esc(f.a)}</small></div>`;
  top += lineaTodoDia(dia.todoDia, 'Hoy, todo el día');

  // notas que ya escribiste y que Claude todavía no acomoda (se ocultan a las 48 h o con "Limpiar")
  // Las notas en camino a Claude se ven en el Inicio (caminoHtml), un solo lugar

  // avisos
  (datos.avisos || []).forEach(a => main += `<div class="aviso">${esc(a)}</div>`);
  // Las compras ya no ocupan Hoy ("en Inicio ordeno, en Hoy ejecuto"): se ordenan en Inicio (tarjeta Compras) y el domingo el Súper es una actividad que abre la lista (heroAhora)
  // de Hungry: cuánto llevas comido
  if (datos.comido && datos.comido.k) cola += `<div class="nota" style="margin:0 0 8px">🍽️ Hoy llevas <b>${datos.comido.k} kcal</b> y ${datos.comido.p} g de proteína registrados en Hungry. <a href="../hungry/">Abrir</a></div>`;

  // HERO: ahora
  const forzado = est.forzar;
  const flujoId = forzado || (ahora && (ahora.id === 'manana' || ahora.id === 'cierre') ? ahora.id : null);
  if (flujoId) main += heroFlujo(flujoId, !!forzado);
  else main += heroAhora(ahora, futuros, m, esencialListo);

  if (esencialListo) main += `<div class="libre-ok">✅ <b>Esencial hecho.</b> Lo demás es opcional, sin culpa.</div>`;
  main += proyPaso(m);   // siguiente paso de proyectos o de trabajo (proyectos.js)

  // siguiente: solo una fila; todo lo demás, plegado en un único lugar
  if (futuros.length) rail += `<h3>Siguiente</h3>` + fila(futuros[0], esencialListo);
  const mas = futuros.slice(1);
  const n = mas.length + dia.sinHora.length + pasados.length;
  if (n) {
    rail += `<details${capAncho() ? ' open' : ''}><summary>Ver el resto del día · ${n}</summary>`;
    if (mas.length) rail += `<div class="mini">Más tarde</div>` + mas.map(i => fila(i, esencialListo)).join('');
    if (dia.sinHora.length) rail += `<div class="mini">No caben hoy · sin culpa</div>` + dia.sinHora.map(t => `<div class="it opc k-${t.esencial ? 'ess' : 'tar'}"><div class="t">${tituloLiga(t)} <span class="nota">· ${dur(t.min)}</span></div>${btnsTarea(t)}</div>`).join('');
    if (pasados.length) rail += `<div class="mini">Hecho</div>` + pasados.map(i => `<div class="it opc k-${cat(i)}"><div class="t ${hecho(i) ? 'hecho' : ''}"><span class="h">${i.ini ? fmt(i.ini) : ''}</span>${esc(i.titulo)}</div></div>`).join('');
    rail += `</details>`;
  }
  // Escritorio: tira arriba a todo lo ancho, foco a la izquierda y tu día a la derecha. Celular: una columna en ese mismo orden (foco primero).
  return `<div class="hoy"><div class="hoy-top">${top}</div><div class="hoy-main">${main}</div><div class="hoy-rail">${rail}${cola}${ajustesDiaHtml()}</div></div>`;
}

// Tarjeta de acceso a "Mi día": una tira con todo el día (un color por tipo de actividad), la hora actual y el resumen en una línea
function tarjetaDia(dia, m, resumen) {
  const its = dia.items.filter(i => i.tipo !== 'ctx' && i.fin > i.ini && i.ini > 0 && !est.hechos[i.id]);
  const seg = its.map(i => `<i class="sg k-${cat(i)}" style="left:${Math.max(0, (i.ini - T0) / (T1 - T0) * 100)}%;width:${Math.max(1.2, (i.fin - i.ini) / (T1 - T0) * 100)}%"></i>`).join('');
  const ahoraL = Math.max(0, Math.min(100, (m - T0) / (T1 - T0) * 100));
  return `<button class="dia-card" data-a="plan" aria-label="Ver y replantear mi día"><div class="dc-strip">${seg}${emoComida(its)}<b class="dc-now" style="left:${ahoraL}%"></b></div><div class="dc-r"><span>${resumen}</span><span class="dc-go">Replantear ›</span></div></button>`;
}

function fila(i, esencialListo, fecha) {
  const opcional = i.opcional || (esencialListo && i.tipo === 'tarea' && !i.esencial);
  // Sin etiquetas de texto: el color y el ícono dicen el tipo; "opcional" se atenúa; la hora y la duración van pequeñas arriba
  const sr = i.tipo === 'cal' ? 'Calendario. ' : i.esencial ? 'Esencial. ' : '';
  const dd = i.tipo === 'tarea' ? ` · ${dur(i.min)}${i.deHoy ? ' · ↪ de hoy' : ''}` : '';
  return `<div class="it k-${cat(i)}${opcional ? ' opc' : ''}"><div class="e" aria-hidden="true">${emoDe(i)}</div><div class="t"><span class="h">${fmt(i.ini)}–${fmt(i.fin)}${dd}</span><span class="sr">${sr}${opcional ? 'Opcional. ' : ''}</span>${i.tipo === 'tarea' ? tituloLiga(i) : esc(i.titulo)}${facDe(i).length ? ' <span class="fi" aria-label="Tiene facilitador">💡</span>' : ''}</div>${listoDeItem(i, fecha)}</div>`;
}

function heroAhora(a, futuros, m, esencialListo) {
  if (!a) {
    const sig = futuros[0];
    return `<section class="hero libre"><div class="cab"><div class="ico">${EMO.libre}</div><div><div class="etq">TIEMPO LIBRE</div><h2>Respira. Nada que hacer ahorita.</h2></div></div><div class="hora">${sig ? `Sigue a las ${fmt(sig.ini)}: ${esc(sig.titulo)}` : 'Nada más por hoy. Bien hecho.'}</div></section>`;
  }
  const opcional = a.opcional || (esencialListo && a.tipo === 'tarea' && !a.esencial);
  const cls = a.tipo === 'cal' ? 'cal' : opcional ? 'opt' : '';
  const etq = a.tipo === 'cal' ? 'CALENDARIO' : opcional ? 'OPCIONAL' : 'AHORA';
  let barra = '', tiempo = '';
  if (a.tipo === 'tarea') {
    if (!est.inicios[a.id]) est.inicios[a.id] = Date.now();
    const trans = (Date.now() - est.inicios[a.id]) / 60000;
    const resta = a.min - trans;
    barra = `<div class="bar" role="img" aria-label="Tiempo de la tarea"><i style="width:${Math.max(0, Math.min(100, trans / a.min * 100))}%"></i></div>`;
    tiempo = resta > 0 ? `⏱ ${dur(a.min)} · quedan ${dur(resta)}` : `⏱ ${dur(a.min)} · ya pasó ese tiempo, sin culpa`;
  } else {
    const resta = a.fin - m;
    barra = `<div class="bar" role="img" aria-label="Tiempo del bloque"><i style="width:${Math.max(0, Math.min(100, (m - a.ini) / (a.fin - a.ini) * 100))}%"></i></div>`;
    tiempo = `${fmt(a.ini)}–${fmt(a.fin)} · quedan ${dur(resta)}`;
  }
  const accCal = a.tipo === 'cal' ? btnListoCal(a.titulo, a.fecha, a.tareaId, 'pri') : '';
  const acc = a.tipo === 'cal' ? (accCal ? `<div class="acc">${accCal}</div>` : '') : a.tipo === 'tarea' ? btnsTarea(a) : `<div class="acc"><button class="pri" data-a="ok" data-v="${esc(a.id)}">✓ Listo</button></div>`;
  return `<section class="hero ${cls}"><div class="cab"><div class="ico k-${cat(a)}">${emoDe(a)}</div><div><div class="etq">${etq}</div><h2>${a.tipo === 'tarea' ? tituloLiga(a) : esc(a.titulo)}</h2></div></div><div class="hora">${tiempo}</div>${barra}${chipsFac(facDe(a))}${a.id === 'super' ? `<div class="card" style="margin:10px 0 0">${comprasHtml()}</div>` : ''}${acc}</section>`;
}

function heroFlujo(id, forzado) {
  const pasos = id === 'manana' ? pasosManana() : PASOS_CIERRE;
  const key = id === 'manana' ? 'pasoManana' : 'pasoCierre';
  const i = est[key];
  const nombre = id === 'manana' ? 'MAÑANA' : 'CIERRE';
  const salir = forzado ? `<button data-a="cerrarFlujo">Cerrar</button>` : '';
  if (i >= pasos.length) return `<section class="hero"><div class="cab"><div class="ico">${id === 'manana' ? '🎉' : '😴'}</div><div><div class="etq">${nombre}</div><h2>${id === 'manana' ? 'Mañana lista. Sal a las 8:50.' : 'Cierre listo. Tu mañana ya está preparada.'}</h2></div></div><div class="acc"><button data-a="reinicia" data-v="${id}">Volver a empezar</button>${salir}</div></section>`;
  const p = pasos[i];
  return `<section class="hero"><div class="cab"><div class="ico k-rut">${p.e}</div><div><div class="etq">${nombre} · ${i + 1} DE ${pasos.length}</div><h2>${p.t}</h2></div></div><div class="hora">${p.s}</div><div class="bar"><i style="width:${i / pasos.length * 100}%"></i></div>${chipsFac(p.fac)}<div class="acc"><button class="pri" data-a="paso" data-v="${id}">✓ Listo</button>${salir}</div></section>`;
}

// ---------- otros días: mañana y la semana ----------
let vistaSel = 'ini';   // 'ini' (Inicio, tal como estaba) | 'hoy' | 'man' | 'sem' | 'd:AAAA-MM-DD' (pestaña Hoy) | 'esp' (Te espera) | 'proy' | 'sal'. Rediseño 17-dic: Inicio y Agenda son una sola pestaña, Hoy
function carryHoy() {   // lo que hoy no cupo (o se quitó) pasa a mañana
  const d = construirDia(ahoraMin());
  return d.sinHora.concat(d.pospuestas).map(t => ({ ...t, deHoy: true }));
}
function diaDe(fecha) {
  const hoy = hoyKey();
  if (fecha === hoy) return construirDia(ahoraMin(), fecha, true);
  return construirDia(0, fecha, false, fecha === fechaMas(hoy, 1) ? carryHoy() : []);
}
function tira(its, conAhora, conComida = true) {
  const seg = its.map(i => `<i class="sg k-${cat(i)}" style="left:${Math.max(0, (i.ini - T0) / (T1 - T0) * 100)}%;width:${Math.max(1.2, (i.fin - i.ini) / (T1 - T0) * 100)}%"></i>`).join('');
  const ahoraL = Math.max(0, Math.min(100, (ahoraMin() - T0) / (T1 - T0) * 100));
  return `<div class="dc-strip">${seg}${conComida ? emoComida(its) : ''}${conAhora ? `<b class="dc-now" style="left:${ahoraL}%"></b>` : ''}</div>`;
}
const bloquesDe = dia => dia.items.filter(i => i.tipo !== 'ctx' && i.fin > i.ini && i.ini > 0);
function vistaDia(fecha) {
  // Mañana y cualquier día: título, resumen y agenda. Escritorio: agenda a la izquierda y resumen a la derecha. Celular: título, resumen y agenda en una columna.
  const dia = diaDe(fecha), its = bloquesDe(dia), esHoy = fecha === hoyKey(), d = fechaObj(fecha);
  const nTar = its.filter(i => i.tipo === 'tarea').length, nCal = its.filter(i => i.tipo === 'cal').length;
  const carga = its.filter(i => i.tipo === 'tarea').reduce((s, i) => s + i.min, 0);
  const sinFecha = (datos.tareas || []).filter(t => !t.fecha).length;
  const rel = fecha === fechaMas(hoyKey(), 1) ? 'Mañana' : esHoy ? 'Hoy' : DIAS_C[d.getDay()];
  let top = '';
  top += `<div class="dia2-t"><h2>${esc(nombreDia(fecha))}</h2><span class="dia2-chip">${esc(rel)}${dia.modo === 'finde' ? ' · fin de semana' : (MODOS[dia.modo] ? ' · ' + esc(MODOS[dia.modo]) : '')}</span></div>`;
  let rail = `<div class="dia2-res">${tira(its, esHoy)}<div class="dia2-cifras"><div><b>${nCal}</b><span>📅 en Calendar</span></div><div><b>${nTar}</b><span>🎯 tareas</span></div><div><b>${dur(carga)}</b><span>⏱ de tareas</span></div></div><button class="ghost" data-a="planDia" data-v="${fecha}">🗓 Replantear</button></div>`;
  rail += lineaTodoDia(dia.todoDia, 'Todo el día');
  if (!nCal && !dia.todoDia.length) rail += `<div class="nota dia2-nota">No hay nada agendado en Calendar para este día.</div>`;
  if (dia.sinHora.length) rail += `<div class="mini">No caben · sin culpa</div>` + dia.sinHora.map(t => `<div class="it opc k-${t.esencial ? 'ess' : 'tar'}"><div class="t">${tituloLiga(t)} <span class="nota">· ${dur(t.min)}</span></div>${btnsTarea(t)}</div>`).join('');
  if (!esHoy && sinFecha) rail += `<div class="nota dia2-nota">Hay ${sinFecha} pendiente(s) sin fecha: entran al día cuando les toca.</div>`;
  const main = (its.length ? `<div class="mini dia2-h">Agenda · ${its.length}</div>` : '') + its.map(i => fila(i, false, fecha)).join('') || '<div class="empty">Nada en la agenda de este día.</div>';
  return `<div class="dia2"><div class="dia2-top">${top}</div><div class="dia2-rail">${rail}</div><div class="dia2-main">${main}</div></div>`;
}
// Pendientes, Objetivos y Sin día (2026-12-16; en el Inicio a pedido de Luis): salen EN VIVO de tus tareas de la cuenta (tareas/ en Supabase), no de la hoja vieja ni de una copia
// armada al abrir. Cada una lleva la tarjeta única (✓ Listo / ✎ Editar) y lo que marcas se refleja al momento. Agrupadas por proyecto.
const PEND_EST = { pendiente: '', bloqueada: '⛔ bloqueada', luego: '⏸ para luego' };
const tareasVivas = () => (typeof proyTareasLista === 'function' ? proyTareasLista() : []).filter(t => t && t.titulo);
const objetivosVivos = () => tareasVivas().filter(t => t.estado === 'objetivo');
function sinDiaVivas() {   // pendientes sin fecha: las de tu cuenta y las que anotaste aquí y aún no suben
  return tareasConLocales().filter(t => !t.fecha && !tareaHecha(t.id) && !(est.cerradas && est.cerradas[t.id]));
}
const btnDarDia = t => tareaEditable(t.id) ? `<button type="button" class="tacc-dia" data-a="darDia" data-v="${esc(t.id)}" aria-label="Darle día: ${esc(t.titulo)}">📅 Darle día</button>` : '';
let pendAb = safe.get('tablero-pend-ab', false);   // Inicio > Pendientes: abierto o cerrado, se recuerda
// Por aprobar (2026-12-16): cada tarea de aprobación que espera tu 👍 Apruebo, como tarjeta con lo que apruebas, 👍 Apruebo y 👀 Ver qué apruebo.
// Va en el Inicio, junto a Pendientes, siempre a la vista; vacía dice "Nada por aprobar". Las ya aprobadas no salen.
function porAprobarHtml() {
  if (typeof Aprobar === 'undefined') return '';
  const l = tareasVivas().filter(t => !['hecho', 'prueba', 'archivada'].includes(t.estado) && Aprobar.de(t) && !Aprobar.hecho(t));
  if (!l.length) return `<section class="bcard apr-lista vacia" aria-label="Por aprobar"><div class="bc-h"><b>👍 Por aprobar</b> <span class="nota">Nada por aprobar. Cuando te arme una vista previa, aparece aquí con su Apruebo.</span></div></section>`;   // siempre a la vista (Luis, 16-dic)
  return `<section class="bcard apr-lista" aria-label="Por aprobar"><div class="bc-h"><b>👍 Por aprobar (${l.length})</b> <span class="nota">Nada se publica sin tu Apruebo.</span></div>${l.map(t => `<div class="esp-i"><div class="esp-t"><b>${tituloLiga(t)}</b></div><div class="esp-b">${accTarea(t)}</div></div>`).join('')}</section>`;
}
function pendientesHtml() {   // va en el Inicio, debajo de las columnas (antes estaba escondido en Menú > Más)
  const l = tareasVivas().filter(t => PEND_EST[t.estado] !== undefined && !(typeof Aprobar !== 'undefined' && Aprobar.de(t))), orden = { pendiente: 0, bloqueada: 1, luego: 2 };   // las de aprobación van arriba, en Por aprobar
  const nomP = id => { if (!id) return ''; const n = normTit(id), p = (datos.proyectos || []).find(x => x.id === id || normTit(x.nombre) === n); return p ? String(p.nombre || id) : String(id); };   // algunas tareas guardan el nombre del proyecto en lugar de su id
  const grupos = {};
  l.forEach(t => { const g = nomP(t.proyecto) || 'Sin proyecto'; (grupos[g] = grupos[g] || []).push(t); });
  const ob = objetivosVivos(), sinDia = l.filter(t => t.estado === 'pendiente' && !(t.raw && t.raw.fecha)).length;
  if (!l.length && !ob.length) return '';
  let c = `<div class="nota" style="margin:4px 0 6px">De tu cuenta, al día. Las que tienen fecha también salen en tu agenda.</div>`;
  if (ob.length) c += `<div class="pk">Objetivos de la semana</div>${ob.map(t => `<div class="esp-i"><div class="esp-t"><b>${tituloLiga(t)}</b></div><div class="esp-b">${accTarea(t)}</div></div>`).join('')}`;
  Object.keys(grupos).sort((a, b) => (a === 'Sin proyecto') - (b === 'Sin proyecto') || a.localeCompare(b, 'es')).forEach(g => {
    c += `<div class="pk">${esc(g)}</div>` + grupos[g].sort((a, b) => orden[a.estado] - orden[b.estado]).map(t => {
      const f = t.raw && t.raw.fecha, info = [PEND_EST[t.estado], f ? '📅 ' + fechaCorta(f) : 'sin día'].filter(Boolean).join(' · ');
      return `<div class="esp-i"><div class="esp-t"><b>${tituloLiga(t)}</b><div class="nota">${esc(info)}</div></div><div class="esp-b">${accTarea(t, { extra: !f && t.estado === 'pendiente' ? btnDarDia(t) : '' })}</div></div>`;
    }).join('');
  });
  return `<details class="esp ipend"${pendAb ? ' open' : ''}><summary>📋 Pendientes <small>${l.length}</small>${sinDia ? `<span class="nota">${sinDia} sin día</span>` : ''}</summary>${c}</details>`;
}
document.addEventListener('toggle', e => { if (e.target && e.target.classList && e.target.classList.contains('ipend')) { pendAb = e.target.open; safe.set('tablero-pend-ab', pendAb); } }, true);
const fechaCorta = f => { const d = fechaObj(f); return isNaN(d) ? f : `${d.getDate()}/${d.getMonth() + 1}`; };
// Semana: escritorio = siete columnas (una por día, con lo que hay en cada una); celular = una tarjeta por día. Tocar un día lo abre.
function vistaSemana() {
  const hoy = hoyKey(); let dias = '';
  for (let k = 0; k < 7; k++) {
    const f = fechaMas(hoy, k), dia = diaDe(f), its = bloquesDe(dia).filter(i => !(k === 0 && hecho(i)));
    const nTar = its.filter(i => i.tipo === 'tarea').length, nCal = its.filter(i => i.tipo === 'cal').length + dia.todoDia.length, d = fechaObj(f);
    const clave = its.filter(i => i.tipo === 'cal' || i.tipo === 'tarea' || i.id === 'super').sort((x, y) => x.ini - y.ini);   // lo importante del día: Calendar, tareas y el súper
    const mostrar = clave.slice(0, 3), mas = clave.length - mostrar.length;
    const lista = dia.todoDia.slice(0, 1).map(t => `<div class="sem-i k-cal"><span class="h">todo el día</span>${esc(t)}</div>`).join('') + mostrar.map(i => `<div class="sem-i k-${cat(i)}"><span class="h">${fmt(i.ini)}</span>${esc(i.titulo)}</div>`).join('') + (mas > 0 ? `<div class="sem-mas">+ ${mas} más</div>` : '');
    dias += `<button class="sem-d${k === 0 ? ' hoy' : ''}${dia.modo === 'finde' ? ' finde' : ''}" data-a="dia" data-v="${f}" aria-label="${esc(nombreDia(f))}: ${nCal} en Calendar, ${nTar} tareas"><div class="sem-n"><b>${k === 0 ? 'Hoy' : DIAS_C[d.getDay()]}</b> <span class="nota">${d.getDate()}/${d.getMonth() + 1}</span></div>${tira(its, k === 0, false)}<div class="sem-lista">${lista || '<div class="sem-vacio">Libre</div>'}</div><div class="sem-m">${nCal ? `📅 ${nCal}` : ''} ${nTar ? `🎯 ${nTar}` : ''}${dia.modo === 'finde' ? ' · fin de semana' : ''}</div></button>`;
  }
  let extra = '';
  const ob = objetivosVivos();
  if (ob.length) extra += `<section class="sem-bloque"><div class="mini">Objetivos de la semana</div><div class="card">${ob.map(t => `<div class="it2">${tituloLiga(t)} ${accTarea(t)}</div>`).join('')}</div></section>`;
  const sf = sinDiaVivas();
  if (sf.length) extra += `<section class="sem-bloque"><div class="mini">Sin día asignado · ${sf.length}</div><div class="card">${sf.map(t => `<div class="it2">${tituloLiga(t)} <span class="nota">· ${dur(t.min)}</span> ${accTarea(t, { extra: btnDarDia(t) })}</div>`).join('')}<div class="nota" style="margin-top:6px">Toca 📅 Darle día y entra a tu agenda ese día.</div></div></section>`;
  return `<div class="sem2"><div class="sem-dias">${dias}</div>${extra ? `<div class="sem-extra">${extra}</div>` : ''}</div>`;
}

// Todo lo que hay por comprar: los faltantes de la alacena de Hungry (con "Comprado") y la lista de la semana. Lo usan Inicio (tarjeta Compras) y el Súper de Hoy.
const comprasTotal = () => (datos.faltantes || []).length + (datos.compras || []).length;
function comprasHtml() {
  const fal = datos.faltantes || [], sem = datos.compras || [];
  if (!fal.length && !sem.length) return '<div class="nota">Nada por comprar. Lo que falte en tu alacena de Hungry aparece aquí.</div>';
  return (fal.length ? `<div class="pk">Por comprar <span class="nota">· de tu alacena en Hungry</span></div>${fal.map(f => `<div class="it2"><label><input type="checkbox" data-a="compro" data-v="${esc(f.id)}"> ${esc(f.emoji)} ${esc(f.articulo)} <span class="nota">· ${esc(f.cantidad)}${f.donde ? ' · ' + esc(f.donde) : ''}</span></label></div>`).join('')}` : '')
    + (sem.length ? `<div class="pk">Compras de la semana</div>${listaCompras()}` : '')
    + `<div class="row" style="margin-top:6px"><a class="btn" href="../hungry/">Abrir Hungry</a></div>`;
}
const listaCompras = () =>(datos.compras || []).map(c => `<div class="it2">${esc(c.articulo)} · <b>${esc(c.cantidad)}</b>${c.regla ? ` <span class="nota">· ${esc(c.regla)}</span>` : ''}</div>`).join('');
function vistaMenu() {
  let h = `<div class="top"><h1>Menú</h1><button class="mn-x" data-a="cerrarMenu">Cerrar</button></div><div class="mn-cols">`;
  h += `<div class="card mn-aj"><div class="mn-fila"><div><b>Datos</b><div class="nota">${esc(estadoSync) || 'Se actualiza solo al abrir y al volver el internet.'}</div></div><button class="pri" data-a="actualizar">Actualizar</button></div><div class="mn-fila"><b id="mn-ap">Apariencia</b><div class="seg2" role="group" aria-labelledby="mn-ap"><button data-a="temaSet" data-v="oscuro" class="${tema === 'oscuro' ? 'on' : ''}" aria-pressed="${tema === 'oscuro'}">Oscuro</button><button data-a="temaSet" data-v="claro" class="${tema === 'claro' ? 'on' : ''}" aria-pressed="${tema === 'claro'}">Claro</button></div></div><div class="mn-fila mn-vista"><div><b id="mn-vi">Vista</b><div class="nota">Ahora: ${window.__vista ? (window.__vista.modo() === 'app' ? 'App' : 'Escritorio') : ''}. Automática la elige según tu pantalla.</div></div><div class="seg2" role="group" aria-labelledby="mn-vi">${[['auto', 'Automática'], ['app', 'App'], ['escritorio', 'Escritorio']].map(([k, t]) => `<button data-a="vistaSet" data-v="${k}" class="${(window.__vista ? window.__vista.pref() : 'auto') === k ? 'on' : ''}" aria-pressed="${(window.__vista ? window.__vista.pref() : 'auto') === k}">${t}</button>`).join('')}</div></div><div class="mn-fila"><div><b>Alerta de comida con sonido</b><div class="nota">Un pitido suave cuando sube el nivel del aviso.</div></div><button class="sw${sonidoComida ? ' on' : ''}" role="switch" aria-checked="${sonidoComida}" aria-label="Alerta de comida con sonido" data-a="sonido"></button></div></div>`;
  h += `<div class="card"><a class="btn pri" href="../hungry/">🥗 Abrir Hungry</a><div class="nota" style="margin-top:6px">Tu alimentación: régimen, alacena, compras y registro. Se sincroniza con este tablero.</div></div>`;
  h += `<div class="card"><div class="mn-fila"><div><b>🎯 Modo enfoque</b><div class="nota">En Inicio y Hoy solo ves lo que toca ahora. Lo demás sigue guardado.</div></div><button class="${iniFoco ? 'pri' : ''}" data-a="iniFoco" aria-pressed="${iniFoco}">${iniFoco ? 'Apagar' : 'Encender'}</button></div><div class="nota" style="margin-top:8px">Para cambiar el orden de tus proyectos, abre uno en Proyectos y usa Subir o Bajar.</div></div>`;
  // Hallazgo 4 (2026-12-16): el Menú queda solo con ajustes y Papelera. Modo del día, mañana mínima, cierre, sueño, totales y facilitadores viven en Agenda › Hoy (ajustesDiaHtml)
  h += `<h3>Papelera</h3><div class="card">${papeleraHtml()}</div>`;
  return h + '</div>';
}
// Cómo va tu día (antes en el Menú): modo, mañana mínima, cierre, sueño, totales y facilitadores. Va plegado al final de Agenda › Hoy.
function ajustesDiaHtml() {
  const hs = horasSueno();
  let h = `<div class="mini">Modo del día</div><div class="card"><div class="seg2" role="group" aria-label="Modo del día">${Object.entries(MODOS).map(([k, v]) => `<button class="${modoActual() === k ? 'on' : ''}" aria-pressed="${modoActual() === k}" data-a="modo" data-v="${k}">${v}</button>`).join('')}</div></div>`;
  h += `<div class="mini">Mañana y cierre</div><div class="card row"><button data-a="abrirFlujo" data-v="manana">Abrir mañana mínima</button><button data-a="abrirFlujo" data-v="cierre">Abrir cierre</button></div><div class="card"><label class="mn-fila"><span>Sumar el desayuno a la mañana mínima</span><input type="checkbox" class="sw-in" role="switch" data-a="desayuno" ${est.desayuno ? 'checked' : ''}></label></div>`;
  h += `<div class="mini">Sueño</div><div class="card"><div class="nota" style="margin-bottom:6px">Si te duermes a las:</div><input type="time" data-a="sueno" value="${est.sueno}"><p style="margin:10px 0 0"><b>${hs}</b> <span class="nota">hasta las ${datos.levantarse || '08:30'}. Tú decides.</span></p></div>`;
  h += `<div class="mini">Totales (nunca rachas)</div><div class="card"><div>Poemas leídos: <b>${est.totales.poemas}</b></div><div>Veces que llegué a las 9: <b>${est.totales.llegadas_9}</b></div><div class="row" style="margin-top:8px"><button data-a="llegue">Hoy llegué a las 9:00</button></div></div>`;
  h += `<div class="mini">Facilitadores</div><div class="card nota"><div class="it2">Libro junto a la cafetera</div><div class="it2">Vaso de agua listo desde la noche anterior</div><div class="it2">Celular cargando lejos de la cama</div></div>`;
  return `<details class="hoy-aj"><summary>⚙️ Cómo va tu día: modo, mañana, cierre y sueño</summary>${h}</details>`;
}
function horasSueno() {
  const [h, m] = est.sueno.split(':').map(Number);
  let dormir = h * 60 + m; if (dormir < 12 * 60) dormir += 24 * 60;
  return dur(Math.max(0, toMin(datos.levantarse || '08:30') + 24 * 60 - dormir));
}

// ---------- planear el día (cualquier día): tocar un bloque y tocar a dónde moverlo, o arrastrarlo ----------
const PPM = 1.6, T0 = 6 * 60, T1 = 24 * 60, SNAP = 15;   // 1.6 px por minuto; de 6:00 a 24:00; ajusta de 15 en 15 min
let planAbierto = false, sel = null, drag = null, planIts = [], planDur = {}, planFecha = hoyKey(), agregando = false;
const S = () => planFecha === hoyKey() ? est : PS(planFecha);   // los cambios hechos a mano del día que se está viendo
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); try { ojoMirarEl(t); } catch (_) { } clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 4000); }
// Al mover un bloque, los demás se quedan donde están (lo que Luis ve es lo que queda). "Volver todo a automático" los suelta.
function congelar() {
  const s = S(); if (s.congelado) return;
  const esHoyP = planFecha === hoyKey();
  planIts.forEach(i => { if (!(esHoyP && hecho(i)) && i.ini > 0 && s.mov[i.id] == null) s.mov[i.id] = i.ini; });
  s.congelado = true;
}
function fijar(id, min) {
  const _f = planFecha, _snap = undoSnapDia();
  congelar(); const s = S();
  const d = planDur[id] || 30;
  const ini = Math.max(T0, Math.min(T1 - d, Math.round(min / SNAP) * SNAP));   // el bloque siempre cabe entre 6:00 y 24:00
  s.mov[id] = ini; s.tocado[id] = true;
  sel = id; toast('Movido a las ' + fmt(ini)); render();
  undoOfrece('Movido a las ' + fmt(ini), () => undoRestauraDia(_snap, _f));
}
function vistaPlan() {
  const hoy = hoyKey(), esHoyP = planFecha === hoy, m = ahoraMin(), s = S();
  const dia = diaDe(planFecha);
  const its = dia.items.filter(i => i.tipo !== 'ctx' && i.fin > i.ini && i.ini >= T0 - 60).sort((a, b) => a.ini - b.ini || a.fin - b.fin);
  planIts = its; planDur = {}; its.forEach(i => planDur[i.id] = i.fin - i.ini);
  const hh = i => esHoyP && hecho(i);
  // columnas para los bloques que se empalman
  const fv = i => Math.max(i.fin, i.ini + 25);   // fin "visual": un bloque corto se dibuja con una altura mínima (40 px ≈ 25 min), así que cuenta con ella para no taparse con el siguiente
  its.forEach(i => { i._emp = its.some(j => j !== i && j.ini < i.fin && j.fin > i.ini); });   // empalme real, por horario
  let grupo = [], finGrupo = 0; const grupos = [];
  its.forEach(i => { if (grupo.length && i.ini >= finGrupo) { grupos.push(grupo); grupo = []; finGrupo = 0; } grupo.push(i); finGrupo = Math.max(finGrupo, fv(i)); });
  if (grupo.length) grupos.push(grupo);
  grupos.forEach(g => { const cols = []; g.forEach(i => { let c = cols.findIndex(e => e <= i.ini); if (c < 0) { c = cols.length; cols.push(0); } cols[c] = fv(i); i._c = c; }); g.forEach(i => i._n = cols.length); });

  const dObj = fechaObj(planFecha);
  const titulo = esHoyP ? 'Hoy' : (planFecha === fechaMas(hoy, 1) ? 'Mañana' : DIAS_C[dObj.getDay()] + ' ' + dObj.getDate());
  let h = `<div class="top"><div class="pnav"><button data-a="planNav" data-v="-1" aria-label="Día anterior">‹</button><h1>${titulo}</h1><button data-a="planNav" data-v="1" aria-label="Día siguiente">›</button></div><div class="pacc"><button class="padd" data-a="agregar" aria-label="Agregar una tarea, un proyecto o una idea">＋ Agregar</button><button class="pcls" data-a="cerrarPlan" aria-label="Cerrar">✕</button></div></div>`;
  h += `<div class="nota" style="margin-bottom:6px"><b>${nombreDia(planFecha)}</b><br>${sel ? 'Toca la hora donde quieres que empiece.' : 'Toca un bloque y luego la hora destino, o arrástralo desde ⠿.'}</div>`;
  if (agregando) {
    const def = esHoyP ? fmt(Math.min(T1 - 30, Math.ceil((m + 15) / 15) * 15)) : '10:00';
    h += `<div class="card"><input type="text" id="agrT" class="agr-t" placeholder="¿Qué quieres agregar?" autocomplete="off"><div class="row" style="margin-top:8px;align-items:center"><input type="time" id="agrH" value="${def}" aria-label="Hora de inicio"><select id="agrD" aria-label="Duración"><option value="15">15 min</option><option value="30" selected>30 min</option><option value="45">45 min</option><option value="60">1 h</option><option value="90">1 h 30</option><option value="120">2 h</option></select><button class="pri" data-a="agrOk">Agregar</button><button data-a="agrNo">Cancelar</button></div></div>`;
  }
  let tl = '';
  for (let hr = T0 / 60; hr < T1 / 60; hr++) tl += `<div class="hl" style="top:${(hr * 60 - T0) * PPM}px"><span>${pad(hr)}:00</span></div>`;
  if (esHoyP && m >= T0 && m <= T1) tl += `<div class="nowl" style="top:${(m - T0) * PPM}px"></div>`;
  its.forEach(i => {
    const top = (Math.max(i.ini, T0) - T0) * PPM, alto = Math.max(40, (i.fin - i.ini) * PPM - 2);
    const clase = ['blk', 'k-' + cat(i), alto < 54 ? 'peq' : '', i._emp ? 'emp' : '', i.id === sel ? 'sel' : '', hh(i) ? 'hecho' : '', s.tocado[i.id] ? 'mov' : ''].join(' ');
    tl += `<div class="${clase}" data-a="blk" data-v="${esc(i.id)}" data-id="${esc(i.id)}" style="top:${top}px;height:${alto}px;left:calc(52px + (100% - 58px) * ${i._c} / ${i._n});width:calc((100% - 58px) / ${i._n} - 4px)"><span class="grip" aria-label="Arrastrar">⠿</span><div class="bt">${emoDe(i)} ${esc(i.titulo)}</div><div class="bh">${fmt(i.ini)}–${fmt(i.fin)}${i._emp ? ' · ⚠ se empalma' : ''}${s.tocado[i.id] ? ' · movido' : ''}</div></div>`;
  });
  h += `<div class="tl" data-a="slot" style="height:${(T1 - T0) * PPM}px">${tl}</div>`;
  const pos = Object.entries(s.oculto);
  if (pos.length) h += `<h3>Quitadas de este día</h3><div class="card">${pos.map(([id, t]) => `<div class="it2 row" style="justify-content:space-between;align-items:center"><span>${esc(t)}</span><button data-a="traer" data-v="${esc(id)}">Traer de vuelta</button></div>`).join('')}</div>`;
  const hayCambios = Object.keys(s.tocado).length || pos.length;
  h += `<div class="card" style="margin-top:12px"><div class="nota">Los cambios se guardan en este tablero. Para que lleguen a tu Google Calendar y a tu Sheet, mándalos a Claude: llegan a tu buzón de notas y yo los paso.${hayCambios ? '' : ' (El botón aparece cuando muevas algo.)'}</div>${hayCambios ? '<div class="row" style="margin-top:8px"><button class="pri" data-a="enviaCambios">Enviar cambios a Claude</button><button data-a="reiniciaPlan">Volver todo a automático</button></div>' : ''}</div>`;
  if (editT && editT.id === sel) { /* el editor se pinta aparte (#editOv) */ }
  else if (sel) {
    const it = its.find(i => i.id === sel);
    if (it) h += `<div class="selbar"><div class="in"><div><b>${emoDe(it)} ${esc(it.titulo)}</b> · a las ${fmt(it.ini)}</div><div class="row" style="margin-top:8px;align-items:center"><input type="time" data-a="horaExacta" value="${fmt(it.ini)}" aria-label="Hora exacta">${it.tipo === 'cal' ? btnListoCal(it.titulo, it.fecha, it.tareaId, 'pri') : ''}${it.tipo === 'tarea' ? accTarea(it, { pri: true }) : it.tipo !== 'cal' && it.tipo !== 'ctx' ? `<button data-a="ok" data-v="${esc(it.id)}" class="pri">${hecho(it) ? '↩ Reabrir' : '✓ Listo'}</button>` : ''}<button data-a="cancelSel">Cerrar</button>${s.tocado[it.id] ? `<button data-a="auto" data-v="${esc(it.id)}">Horario automático</button>` : ''}<button data-a="quitar" data-v="${esc(it.id)}">${String(it.id).startsWith('x') ? 'Eliminar' : 'Sacar de este día'}</button></div></div></div>`;
  }
  return h;
}
function irAHora() {   // el planificador se abre en la hora actual (hoy) o a las 8:00 (otro día)
  const objetivo = planFecha === hoyKey() ? ahoraMin() - 100 : 8 * 60 - 60;
  setTimeout(() => { $('#plan').scrollTop = Math.max(0, (objetivo - T0) * PPM); }, 30);
}
function textoCambios() {
  const dia = diaDe(planFecha), s = S(), l = [];
  Object.keys(s.tocado).forEach(id => { const it = dia.items.find(i => i.id === id); if (it) l.push(`- ${it.titulo}: ahora a las ${fmt(it.ini)}–${fmt(it.fin)}${it.tipo === 'cal' ? ' (evento de Calendar)' : ''}`); });
  Object.entries(s.oculto).forEach(([id, t]) => l.push(`- ${t}: quitada de este día`));
  return `Cambios al día ${planFecha}:\n` + (l.join('\n') || '- (sin cambios)');
}// Arrastrar: el bloque sigue al dedo, la pantalla se desplaza sola cerca de los bordes, y nunca sale de 6:00 a 24:00
function posicionaDrag() {
  const tl = $('.tl'); if (!tl || !drag) return;
  const r = tl.getBoundingClientRect();
  const alto = parseFloat(drag.el.style.height) || 40;
  const max = (T1 - T0) * PPM - alto;
  const top = Math.max(0, Math.min(max, drag.y - r.top - drag.off));
  drag.el.style.top = top + 'px';
  drag.min = Math.round((T0 + top / PPM) / SNAP) * SNAP;
  const bh = drag.el.querySelector('.bh'); if (bh) bh.textContent = `${fmt(drag.min)}–${fmt(drag.min + (planDur[drag.id] || 30))} · suelta aquí`;
}
function bucleDrag() {
  if (!drag) return;
  const p = $('#plan'), arriba = 120, abajo = window.innerHeight - 190;   // debajo de la barra de arriba y arriba de la de abajo
  if (drag.y < arriba) p.scrollTop -= Math.min(22, (arriba - drag.y) / 4 + 4);
  else if (drag.y > abajo) p.scrollTop += Math.min(22, (drag.y - abajo) / 4 + 4);
  posicionaDrag(); requestAnimationFrame(bucleDrag);
}
document.addEventListener('pointerdown', e => {
  const g = e.target.closest && e.target.closest('.grip'); if (!g) return;
  const b = g.closest('.blk'), r = b.getBoundingClientRect();
  drag = { id: b.dataset.id, el: b, off: e.clientY - r.top, y: e.clientY, min: null };
  try { g.setPointerCapture(e.pointerId); } catch (x) { }
  b.classList.add('drag'); e.preventDefault(); bucleDrag();
});
document.addEventListener('pointermove', e => { if (drag) { drag.y = e.clientY; posicionaDrag(); } });
document.addEventListener('pointerup', () => {
  if (!drag) return;
  const d = drag; drag = null;
  if (d.min != null) fijar(d.id, d.min); else render();
});
document.addEventListener('pointercancel', () => { if (drag) { drag = null; render(); } });

// ---------- render y eventos ----------
// ---------- Barras que no estorban: al bajar la pantalla, la barra de notas y el aviso de comida se esconden; al subir, vuelven ----------
// (2026-12-05) Antes se escondía con 10 px de movimiento y la barra salía disparada hacia arriba. Ahora se acumula lo que baja el dedo
// en una sola dirección: se esconde hasta pasar BARRAS_BAJA px seguidos; vuelve con BARRAS_SUBE px hacia arriba o al llegar al inicio.
const _scrollPrev = new WeakMap(), _scrollAcc = new WeakMap(), BARRAS_BAJA = 140, BARRAS_SUBE = 40;
document.addEventListener('scroll', e => {
  const t = e.target; if (!t || !t.matches || !t.matches('#vista, .ipanel, #menu')) return;
  const y = t.scrollTop, antes = _scrollPrev.get(t) || 0, dy = y - antes; _scrollPrev.set(t, y);
  let a = _scrollAcc.get(t) || 0; a = (a * dy < 0) ? dy : a + dy; _scrollAcc.set(t, a);   // cambio de dirección: se empieza de cero
  if (y < 30 || a <= -BARRAS_SUBE) document.body.classList.remove('barras-off');
  else if (y > 80 && a >= BARRAS_BAJA) document.body.classList.add('barras-off');
}, true);
// ---------- Volver (cualquier pantalla o panel abierto se cierra de a uno, de arriba hacia abajo) ----------
// Botón ‹ Volver, tecla Esc y gesto/botón atrás del teléfono hacen lo mismo. Nunca saca de la app: solo cierra la última capa abierta.
let vistaPila = [];   // vistas anteriores cuando se entra a un día suelto (d:AAAA-MM-DD)
function capaTop() {
  if (typeof editT !== 'undefined' && editT) return 'edit';
  if (agregando) return 'agr';
  if (planAbierto && sel) return 'sel';
  if (planAbierto) return 'plan';
  if (menuAbierto) return 'menu';
  if (est.forzar) return 'flujo';
  if (typeof iniFoco !== 'undefined' && iniFoco && (vistaSel === 'hoy' || vistaSel === 'ini')) return 'foco';
  if (typeof iniNuevo !== 'undefined' && iniNuevo) return 'nuevo';
  if ((typeof iniCompAb !== 'undefined' && iniCompAb) || (typeof iniArchAb !== 'undefined' && iniArchAb) || (typeof iniParAb !== 'undefined' && iniParAb)) return 'panel';
  if (typeof proySel !== 'undefined' && proySel) return 'proy';
  if (vistaPila.length) return 'vista';
  return null;
}
function volverAtras() {
  const c = capaTop();
  switch (c) {
    case 'edit': if (editT.elim) editT.elim = false; else editT = null; break;
    case 'agr': agregando = false; break;
    case 'sel': sel = null; break;
    case 'plan': planAbierto = false; sel = null; break;
    case 'menu': menuAbierto = false; break;
    case 'flujo': est.forzar = null; break;
    case 'foco': iniFoco = false; break;
    case 'nuevo': iniNuevo = null; break;
    case 'panel': iniCompAb = false; iniArchAb = false; iniParAb = false; break;
    case 'proy': if (typeof proyAccion === 'function') proyAccion('proyCerrar'); if (proySel && typeof proyBloquea === 'function' && proyBloquea()) return true; proySel = null; break;
    case 'vista': vistaSel = vistaPila.pop() || 'ini'; render(); $('#vista').scrollTop = 0; return true;
    default: return false;
  }
  render(); return true;
}
let _hPush = false, _hIgn = false;
function sincronizaVolver() {
  const hay = !!capaTop(), b = document.getElementById('btnVolver');
  if (b) b.classList.toggle('hide', !hay || capaTop() === 'edit');
  if (hay && !_hPush) { try { history.pushState({ mdv: 1 }, ''); _hPush = true; } catch (e) { } }
  else if (!hay && _hPush) { _hPush = false; _hIgn = true; setTimeout(() => { _hIgn = false; }, 600); try { history.back(); } catch (e) { _hIgn = false; } }
}
window.addEventListener('popstate', () => { if (_hIgn) { _hIgn = false; return; } if (_hPush) { _hPush = false; volverAtras(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) volverAtras(); });

let menuAbierto = false;
const agChips = vs => {
  const man = 'd:' + fechaMas(hoyKey(), 1);
  const on = k => k === 'hoy' ? vs === 'hoy' : k === 'man' ? (vs === 'man' || vs === man) : (vs === 'sem' || (vs.startsWith('d:') && vs !== man));
  const b = (k, t) => `<button type="button" class="agc${on(k) ? ' on' : ''}" data-a="vista" data-v="${k}" aria-pressed="${on(k)}">${t}</button>`;
  return `<div class="agchips" role="group" aria-label="Ver agenda">${b('hoy', 'Hoy')}${b('man', 'Mañana')}${b('sem', 'Semana')}<button type="button" class="agc" data-a="plan">🗓 Línea</button></div>`;
};
const menuBadge = () => { const q = (est.inbox || []).filter(x => !x.enviada).length + (typeof proyPend === 'function' ? proyPend().length : 0); return q ? `<span class="mn-n" aria-label="${q} cambios por enviar">${q}</span>` : ''; };
function render() {
  aplicaTema();
  { let nv = document.getElementById('nuevoOv'); if (!nv) { nv = document.createElement('div'); nv.id = 'nuevoOv'; document.body.appendChild(nv); }
    const sg = iniNuevo ? [iniNuevo.tipo, iniNuevo.area, iniNuevo.otra, iniNuevo.trabajo, iniNuevo.cuando].join('|') : '';   // solo se repinta si cambia algo estructural: no se pierde el cursor
    if (nv.dataset.sig !== sg) { nv.innerHTML = iniNuevo ? iniNuevoHtml() : ''; nv.dataset.sig = sg; } }
  { let ov = document.getElementById('editOv'); if (!ov) { ov = document.createElement('div'); ov.id = 'editOv'; document.body.appendChild(ov); }
    const sig = editT ? editT.id + '|' + !!editT.elim : '';   // solo se repinta si cambia lo estructural: así no se pierde el cursor al teclear
    if (ov.dataset.sig !== sig) { ov.innerHTML = editT ? editHtml() : ''; ov.dataset.sig = sig; } }
  if (planAbierto) { $('#planIn').innerHTML = vistaPlan(); $('#plan').classList.remove('hide'); } else $('#plan').classList.add('hide');
  const f = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  $('#fecha').textContent = f.charAt(0).toUpperCase() + f.slice(1);
  $('#saludo').textContent = saludo();
  pintaSol();
  { const so = $('#sol'); if (so) so.classList.toggle('pend', !!menuBadge()); if (ojoAb) { const po = $('#ojoPan'); if (po) po.innerHTML = ojoTexto(true); } }
  $('#btnMenu').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg><span>Menú</span>${menuBadge()}`;
  if (menuAbierto) { $('#menuIn').innerHTML = vistaMenu(); $('#menu').classList.remove('hide'); }
  else $('#menu').classList.add('hide');
  vistaSel = vistaNorm(vistaSel);   // Inicio, Agenda e Ideas viejos caen en su lugar nuevo (nuevo.js)
  const vs = vistaSel, man = fechaMas(hoyKey(), 1);
  document.body.classList.toggle('ancho', vs === 'esp' || vs === 'proy' || vs === 'sal' || vs === 'ide' || vs === 'ini' || vs === 'hoy' || vs === 'man' || vs === 'sem' || vs.startsWith('d:'));   // en pantalla ancha, Inicio y Proyectos usan todo el ancho (computadora primero)
  const antes = $('#vista').scrollTop;
  const ag = vs === 'hoy' || vs === 'man' || vs === 'sem' || vs.startsWith('d:');   // Hoy, Mañana y Semana son una sola pestaña: Agenda
  $('#vista').innerHTML = (ag ? agChips(vs) : '') + (vs === 'hoy' ? vistaHoyN() : vs === 'esp' ? vistaEspera() : vs === 'sem' ? vistaSemana() : vs === 'proy' ? vistaProyN() : vs === 'sal' ? vistaSalud() : vs === 'ide' ? vistaIdeas() : vs === 'ini' ? vistaInicio() : vistaDia(vs === 'man' ? man : vs.slice(2)));
  if (vs === 'proy') { $('#vista').scrollTop = antes; proyPostRender(); }   // el mapa no salta al volver a pintarse
  else if (vs === 'sal') { $('#vista').scrollTop = antes; saludPostRender(); }
  else if (vs === 'hoy' || vs === 'esp') $('#vista').scrollTop = antes;
  document.querySelectorAll('#seg button').forEach(b => { const on = b.dataset.v === vistaPestana(vs); b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  navBadge();
  sincronizaVolver();
  guardar();
}

function accionBase(a, v, el, ev) {
  switch (a) {
    case 'editarT': { const t = tareasConLocales().find(x => x.id === v); if (!t) { toast('Esta no se puede editar'); return; } editarTarea(v); if (planAbierto) { sel = v; agregando = false; } break; }   // el editor se abre encima de donde estés; ya no te manda al calendario
    case 'darDia': { const t = tareasConLocales().find(x => x.id === v); if (!t) { toast('Esta no se puede editar'); return; } editarTarea(v); setTimeout(() => { const i = document.querySelector('#editOv [data-et="fecha"]'); if (i) { i.focus(); try { i.showPicker(); } catch (_) { } } }, 60); break; }   // abre el editor directo en el Día
    case 'editGuardar': if (!guardarEdicion()) return; break;
    case 'editCancel': editT = null; break;
    case 'editElim': if (editT) editT.elim = true; break;
    case 'editElimNo': if (editT) editT.elim = false; break;
    case 'editElimSi': eliminarTarea(v); return;
    case 'actualizarApp': guardar(); location.reload(); return;
    case 'cerrarVer': { const e = $('#nuevaVer'); if (e) e.remove(); return; }
    case 'entDeshacer': entDeshacer(v); return;
    case 'entResp': entResp(v); return;
    case 'frase': fraseAbierta = !fraseAbierta; break;
    case 'comi': est.hechos.comida = true; comidoAviso('comida', true); celebrar('🍽️ Buen provecho. Anotado.', false); break;
    case 'compro': {
      const f = (datos.faltantes || []).find(x => x.id === v);
      if (f) { est.comprasPend = (est.comprasPend || []).filter(x => x.id !== f.id).concat([f.raw || { id: f.id, articulo: f.articulo }]); datos.faltantes = datos.faltantes.filter(x => x.id !== v); toast('✓ Comprado: ' + f.articulo); enviarCompras(); }
      break;
    }
    case 'sonido': sonidoComida = !sonidoComida; safe.set('tablero-sonido', sonidoComida); if (sonidoComida) pitido(); break;
    case 'salCita': saludCita(true); return;
    case 'salDeshacer': saludCita(false); return;
    case 'vista': if (!cierraCapas()) return; vistaPila = []; vistaSel = vistaNorm(v); render(); $('#vista').scrollTop = 0; return;   // cambiar de pestaña cierra lo que esté abierto encima
    case 'volver': volverAtras(); return;
    case 'undoGen': undoEjecuta(); return;
    case 'dia': if (vistaSel !== 'd:' + v) vistaPila.push(vistaSel); vistaSel = 'd:' + v; render(); $('#vista').scrollTop = 0; return;
    case 'plan': planFecha = hoyKey(); planAbierto = true; sel = null; agregando = false; render(); irAHora(); return;
    case 'planDia': planFecha = v; planAbierto = true; sel = null; agregando = false; render(); irAHora(); return;
    case 'planNav': planFecha = fechaMas(planFecha, Number(v)); sel = null; agregando = false; render(); irAHora(); return;
    case 'abrirAgregar': case 'agregar': agregarDesdeAqui(); break;   // un solo ＋ en todas las pantallas (barra de notas)
    case 'agrNo': agregando = false; break;
    case 'agrOk': {
      const t = $('#agrT').value.trim(); if (!t) { toast('Escribe qué quieres agregar'); return; }
      const hr = $('#agrH').value || '10:00', mins = Number($('#agrD').value) || 30, id = 'x' + Date.now().toString(36);
      est.extra.push({ id, fecha: planFecha, titulo: t, ini: toMin(hr), min: mins });
      est.inbox.push({ t: `➕ Agregar a mi Calendar y mi Sheet: "${t}" el ${planFecha} a las ${hr} (${mins} min)`, ts: new Date().toISOString(), enviada: false });
      agregando = false; sel = id; toast('Agregado. Ya se lo mandé a Claude.'); enviarPendientes(); break;
    }
    case 'enviaCambios': est.inbox.push({ t: textoCambios(), ts: new Date().toISOString(), enviada: false }); toast('Cambios enviados a Claude ✓'); enviarPendientes(); break;
    case 'cerrarPlan': planAbierto = false; sel = null; break;
    case 'blk': sel = (sel === v) ? null : v; break;
    case 'slot': {
      if (!sel) { toast('Primero toca el bloque que quieres mover'); return; }
      const r = el.getBoundingClientRect();
      return fijar(sel, T0 + (ev.clientY - r.top) / PPM);
    }
    case 'cancelSel': sel = null; break;
    case 'auto': { const s = S(); delete s.mov[v]; delete s.tocado[v]; toast('Vuelve al horario automático'); break; }
    case 'quitar': {
      const dia = diaDe(planFecha); const it = dia.items.find(i => i.id === v) || tareasConLocales().find(t => t.id === v);
      congelar(); const s = S();
      if (String(v).startsWith('x')) { est.extra = est.extra.filter(x => x.id !== v); delete s.mov[v]; delete s.tocado[v]; sel = null; toast('Eliminada'); break; }   // lo agregado a mano se elimina
      s.oculto[v] = it ? it.titulo : v; delete s.mov[v]; delete s.tocado[v]; sel = null; toast('Quitada de este día'); break;
    }
    case 'traer': delete S().oculto[v]; toast('De vuelta en tu día'); break;
    case 'reiniciaPlan': { const s = S(); s.mov = {}; s.oculto = {}; s.tocado = {}; s.congelado = false; sel = null; toast('Todo en automático'); break; }
    case 'ok': {
      est.hechos[v] = !est.hechos[v];
      comidoAviso(v, est.hechos[v]);
      // Una tarea del Sheet que se marca como hecha NO debe reaparecer mañana: se recuerda aquí y se avisa a Claude para que la cierre en el Sheet
      const tareaSheet = (datos.tareas || []).find(t => t.id === v);
      if (tareaSheet) {
        const hecho = !!est.hechos[v];
        if (hecho) est.cerradas[v] = hoyKey(); else delete est.cerradas[v];
        // Un solo canal: el estado se escribe en la tarea de tu cuenta (con cola si no hay internet). Solo si no se puede (sin cuenta, o la tarea aún no se cargó) se avisa por el buzón como antes, para que nada se pierda.
        const it = (window.SB && SB.activo() && typeof proyTareasLista === 'function') ? proyTareasLista().find(x => x.id === v) : null;
        if (it && it.raw) {
          proyEncola('tareas/' + v, 'tarea-' + v, { ...it.raw, estado: hecho ? 'hecho' : 'pendiente' }, { soloEstado: true });
          if (!proyConectado()) toast('Listo en este aparato. Se enviará a tu cuenta cuando haya internet y sesión');
        } else {
          est.inbox.push({ t: hecho ? `✅ Completé: "${tareaSheet.titulo}" (${v}) el ${hoyKey()}` : `↩️ Reabrí: "${tareaSheet.titulo}" (${v}) el ${hoyKey()}`, ts: new Date().toISOString(), enviada: false });
          enviarPendientes();
        }
      }
      if (est.hechos[v]) {
        const ess = (datos.tareas || []).filter(t => t.esencial);
        const cierraEsencial = ess.some(t => t.id === v) && ess.every(t => est.hechos[t.id]);
        if (cierraEsencial) celebrar('⭐ Lo esencial de hoy, hecho. El resto es tiempo tuyo.', true);
        else celebrar(['¡Listo! Eso ya cuenta.', 'Una menos.', 'Bien. Respira un momento.'][Math.floor(Math.random() * 3)], false);
      }
      break;
    }
    case 'paso': {
      const key = v === 'manana' ? 'pasoManana' : 'pasoCierre';
      const pasos = v === 'manana' ? pasosManana() : PASOS_CIERRE;
      if (pasos[est[key]] && pasos[est[key]].poema) { est.totales.poemas++; celebrar(`📖 Poema leído. Van ${est.totales.poemas} en total.`, false); }
      else celebrar('¡Listo!', false);
      est[key]++;
      if (est[key] >= pasos.length) { est.hechos[v] = true; est.forzar = null; celebrar(v === 'manana' ? '🎉 Mañana lista.' : '😴 Cierre listo. Tu mañana ya está preparada.', true); }
      break;
    }
    case 'reinicia': est[v === 'manana' ? 'pasoManana' : 'pasoCierre'] = 0; est.hechos[v] = false; break;
    case 'abrirFlujo': est.forzar = v; menuAbierto = false; break;
    case 'cerrarFlujo': est.forzar = null; break;
    case 'modo': est.modo = v; break;
    case 'llegue': est.totales.llegadas_9++; break;
    case 'tema': tema = tema === 'claro' ? 'oscuro' : 'claro'; safe.set('tablero-tema', tema); break;
    case 'vistaSet': if (window.__vista) window.__vista.set(v === 'app' || v === 'escritorio' ? v : 'auto'); break;
    case 'temaSet': tema = v === 'claro' ? 'claro' : 'oscuro'; safe.set('tablero-tema', tema); break;
    case 'limpiaInbox': est.inbox = []; break;
    case 'copiaInbox': copiarNotas(); return;
    case 'reenviar': enviarPendientes(); return;
    case 'sol': tocaSol(); return;
    case 'ojoMenu': ojoCierra(); menuAbierto = true; papeleraCarga(); render(); return;
    case 'actualizar': return actualizar(true);
    case 'cerrarMenu': menuAbierto = false; break;
    case 'papRecupera': papeleraRecupera(v); return;
    case 'papVacia': papeleraVacia(); return;
    case 'alertaTog': alertaAbierta = !alertaAbierta; pintaAlerta(); return;
    default: if ((typeof proyAccion === 'function' && proyAccion(a, v, el, ev)) || (typeof citasAccion === 'function' && citasAccion(a, v)) || (typeof esperaAccion === 'function' && esperaAccion(a, v)) || (typeof aprobarAccion === 'function' && aprobarAccion(a, v)) || (typeof iniAccion === 'function' && iniAccion(a, v)) || (typeof nuevoAccion === 'function' && nuevoAccion(a, v))) break; return;   // acciones de Proyectos (proyectos.js) y del Inicio (inicio.js)
  }
  render();
}
// ---------- Deshacer general: después de una acción, 10 segundos para arrepentirte ----------
let _undoFn = null, _undoT = null;
function undoOfrece(texto, fn) {
  _undoFn = fn;
  let el = document.getElementById('undoBar');
  if (!el) { el = document.createElement('div'); el.id = 'undoBar'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.innerHTML = '<span></span><button type="button" data-a="undoGen">↶ Deshacer</button>';
  el.firstChild.textContent = texto;
  clearTimeout(_undoT); _undoT = setTimeout(undoCierra, 10000);
}
function undoCierra() { _undoFn = null; clearTimeout(_undoT); const el = document.getElementById('undoBar'); if (el) el.remove(); }
async function undoEjecuta() {
  const f = _undoFn; undoCierra(); if (!f) return;
  try { await f(); toast('Deshecho ↶'); } catch (e) { toast('No se pudo deshacer'); }
  render();
}
const undoSnapDia = () => { const s = S(); return JSON.stringify({ mov: s.mov, oculto: s.oculto, tocado: s.tocado, congelado: s.congelado, extra: est.extra, hechos: est.hechos, cerradas: est.cerradas }); };
function undoRestauraDia(txt, fecha) {
  const o = JSON.parse(txt), s = fecha === hoyKey() ? est : PS(fecha);
  s.mov = o.mov || {}; s.oculto = o.oculto || {}; s.tocado = o.tocado || {}; s.congelado = !!o.congelado;
  est.extra = o.extra || []; est.hechos = o.hechos || {}; est.cerradas = o.cerradas || {};
}
// El único ✓ Listo de una tarea. Si es de tu cuenta: la marca hecha, la guarda, muestra qué sigue en su proyecto y ofrece Deshacer (regresa la tarea y su proyecto como estaban).
// Si ya estaba hecha, la reabre. Si solo vive en este aparato, usa el ✓ Listo de siempre.
function tListo(v) {
  const t = tareaCuenta(v);
  if (!t) return accion('ok', v);
  const p = t.proyecto && typeof proyPorId === 'function' ? proyPorId(t.proyecto) : null;
  const pAntes = p ? JSON.parse(JSON.stringify(p)) : null, rawAntes = { ...t.raw }, estAntes = t.estado;
  const reabre = () => {
    delete est.hechos[v]; if (est.cerradas) delete est.cerradas[v];
    proyEncola('tareas/' + v, 'tarea-' + v, { ...rawAntes, estado: ['hecho', 'prueba'].includes(estAntes) ? 'pendiente' : estAntes }, { soloEstado: true });
  };
  if (tareaHecha(v)) { reabre(); toast('Reabierta'); render(); return; }
  proyAccion('calListo', v);
  try { ojoAnimo('feliz', 1800); } catch (_) { }
  undoOfrece('Marcada como lista', () => { reabre(); if (pAntes) proyGuardaDoc(pAntes); if (est.proyHechos && pAntes) delete est.proyHechos[pAntes.id]; });
  render();
}
const UNDO_DIA = { quitar: 'Quitada de este día', traer: 'De vuelta en tu día', reiniciaPlan: 'Todo en automático', auto: 'Horario automático' };
function accion(a, v, el, ev) {
  if (a === 'tListo' || a === 'calListo' || a === 'tarHecha') return tListo(v);
  if (a === 'ok') { const antes = !!est.hechos[v], r = accionBase(a, v, el, ev); if (!antes) { try { ojoAnimo('feliz', 1800); } catch (_) { } } undoOfrece(antes ? 'Reabierta' : 'Marcada como lista', () => accionBase('ok', v)); return r; }
  if (UNDO_DIA[a]) { const f = planFecha, snap = undoSnapDia(), r = accionBase(a, v, el, ev); undoOfrece(UNDO_DIA[a], () => undoRestauraDia(snap, f)); return r; }
  if (a === 'editGuardar' && editT) {
    const t = tareasConLocales().find(x => x.id === editT.id), id = editT.id;
    const old = t && { id, titulo: t.titulo || '', fecha: t.fecha || '', hora: t.hora || '', min: t.min || 30, prioridad: t.prioridad || 3, area: t.area || '', trabajo: !!t.trabajo, elim: false };
    const r = accionBase(a, v, el, ev);
    if (!editT && old) undoOfrece('Cambios guardados', () => { editT = { ...old }; guardarEdicion(); editT = null; });
    return r;
  }
  if (a === 'compro') {
    const lista = datos.faltantes || [], idx = lista.findIndex(x => x.id === v), f = lista[idx];
    const r = accionBase(a, v, el, ev);
    if (f) undoOfrece('Comprado: ' + f.articulo, async () => {
      est.comprasPend = (est.comprasPend || []).filter(x => x.id !== f.id);
      if (!(datos.faltantes || []).some(x => x.id === f.id)) { datos.faltantes = datos.faltantes || []; datos.faltantes.splice(Math.min(idx, datos.faltantes.length), 0, f); }
      if (f.raw && window.SB && SB.activo() && SB.conSesion()) await SB.guardar('comida/faltantes/' + f.id, f.raw);   // si ya se había subido como comprado, vuelve a "por comprar"
      safe.set('tablero-datos', datos);
    });
    return r;
  }
  if (a === 'proyArchivar') {
    const p = typeof proyPorId === 'function' && proyPorId(v), ok = p && p.estado !== 'archivado', r = accionBase(a, v, el, ev);
    if (ok) undoOfrece('Archivado', () => proyAccion('proyRecuperar', v));
    return r;
  }
  return accionBase(a, v, el, ev);
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (b && b.type !== 'checkbox' && b.tagName !== 'INPUT') return accion(b.dataset.a, b.dataset.v, b, e);
  if (e.target.closest && e.target.closest('#btnMenu')) { menuAbierto = true; papeleraCarga(); render(); }
  else if (e.target.closest('#capBtn')) capClick();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.a === 'horaExacta' && sel && t.value) fijar(sel, toMin(t.value));
  if (t.dataset.a === 'bcFin' && t.value) { bcAccion('bcF', t.dataset.id, t.value); render(); }
  if (t.dataset.a === 'bcHin' && t.value) { bcAccion('bcH', t.dataset.id, t.value); render(); }
  if (t.dataset.a === 'bcMin' && t.value) { bcAccion('bcM', t.dataset.id, t.value); render(); }
  if (t.dataset.a === 'sueno') { est.sueno = t.value || '00:00'; render(); }
  if (t.dataset.a === 'desayuno') { est.desayuno = t.checked; render(); }
  if (t.dataset.a === 'compro' && t.checked) accion('compro', t.dataset.v, t, e);
});
$('#capIn').addEventListener('keydown', e => { if (e.key === 'Enter') anotar(); });
// ---------- Editar una actividad ya creada (tareas del Sheet/cuenta y notas): título, día, hora, duración y prioridad ----------
let editT = null;
function editarTarea(id) {
  const t = tareasConLocales().find(x => x.id === id); if (!t) return;
  editT = { id, titulo: t.titulo || '', fecha: t.fecha || '', hora: t.hora || '', min: t.min || 30, prioridad: t.prioridad || 3, area: t.area || '', trabajo: !!t.trabajo, liga: (ligaDeTarea(id) || {}).liga || '', elim: false };
}
function editHtml() {
  const e = editT, op = (v, t) => `<option value="${v}"${e.prioridad === v ? ' selected' : ''}>${t}</option>`;
  const areas = (typeof PROY_AREAS !== 'undefined' ? PROY_AREAS : []).map(a => `<option value="${esc(a)}"${e.area === a ? ' selected' : ''}>${esc(a)}</option>`).join('');
  const botonElim = e.elim ? '' : '<button data-a="editElim" class="edel">🗑 Eliminar</button>';
  const confirma = e.elim ? `<div class="edc"><span class="nota" style="color:var(--warn)">¿Eliminar “${esc(e.titulo)}” para siempre? No se puede deshacer.</span><div class="row"><button data-a="editElimSi" data-v="${esc(e.id)}">Sí, eliminar</button><button data-a="editElimNo">No</button></div></div>` : '';
  return `<div class="selbar edov"><div class="in pform edit-sheet"><b>✎ Editar actividad</b>
    <label class="pl" for="et-t">Qué es</label><input id="et-t" type="text" data-et="titulo" maxlength="200" autocomplete="off" value="${esc(e.titulo)}">
    <div class="edg"><div><label class="pl">Día</label><input type="date" data-et="fecha" value="${esc(e.fecha)}"></div><div><label class="pl">Hora</label><input type="time" data-et="hora" value="${esc(e.hora)}"></div></div>
    <div class="nota">Deja Día u Hora vacíos si no aplican.</div>
    <div class="edg"><div><label class="pl">Minutos</label><input type="number" min="5" max="480" step="5" data-et="min" value="${e.min}"></div><div><label class="pl">Prioridad</label><select data-et="prioridad">${op(1, '1 · Alta')}${op(2, '2 · Media')}${op(3, '3 · Normal')}</select></div></div>
    <label class="pl">Área</label><select data-et="area"><option value=""${e.area ? '' : ' selected'}>Sin área</option>${areas}</select>
    <label class="pchk"><input type="checkbox" data-et="trabajo"${e.trabajo ? ' checked' : ''}> 💼 Es de mi trabajo en MegaGen</label>
    <label class="pl" for="et-l">↗ Liga para ir a trabajarlo</label><input id="et-l" type="url" inputmode="url" data-et="liga" maxlength="500" autocomplete="off" placeholder="https://… (Code, Drive, un canal, una vista previa)" value="${esc(e.liga || '')}">
    <div class="nota">Si se trabaja en otro lado, pega aquí su liga y te sale ↗ Ir a trabajarlo. Vacía si no aplica.</div>
    <div class="row edb"><button class="pri" data-a="editGuardar">Guardar</button><button data-a="editCancel">Cancelar</button>${botonElim}</div>
    ${confirma}</div></div>`;
}
// ---- Papelera (2026-12-04): lo eliminado se guarda 30 días en papelera/* antes de borrarse de verdad ----
const PAP_DIAS = 30;
async function papeleraGuarda(tipo, id, ruta, data, ligadas) {   // si falla, NO se borra el original
  if (!data) return;
  const ahora = Date.now();
  await SB.guardar('papelera/' + tipo + '-' + id, { id, tipo, ruta, data, ligadas: ligadas || [], eliminado: new Date(ahora).toISOString(), vence: new Date(ahora + PAP_DIAS * 864e5).toISOString() });
}
const papeleraQuita = (tipo, id) => SB.borrar('papelera/' + tipo + '-' + id).catch(() => { });
let papelera = [], papelCargada = false;
async function papeleraCarga() {   // al abrir el Menú: lee la papelera y tira lo que ya venció
  if (!(window.SB && SB.conSesion())) return;
  try {
    const todo = (await SB.coleccion('papelera')).filter(x => x && x.id && x.ruta), ya = Date.now();
    for (const x of todo.filter(x => Date.parse(x.vence) < ya)) await SB.borrar('papelera/' + x.tipo + '-' + x.id).catch(() => { });
    papelera = todo.filter(x => !(Date.parse(x.vence) < ya)).sort((p, q) => (q.eliminado || '').localeCompare(p.eliminado || '')); papelCargada = true;
  } catch (e) { }
  if (menuAbierto) render();
}
function papeleraHtml() {
  if (!papelCargada) return '<div class="nota">Cargando…</div>';
  if (!papelera.length) return '<div class="nota">Vacía. Lo que elimines aparece aquí 30 días por si te equivocaste.</div>';
  return papelera.map(x => { const d = x.data || {}, nom = d.nombre || d.titulo || d.t || d.texto || x.id, dias = Math.max(0, Math.ceil((Date.parse(x.vence) - Date.now()) / 864e5));
    return `<div class="it2"><b>${esc(String(nom))}</b> <span class="nota">· ${x.tipo === 'proyecto' ? 'proyecto' : 'tarea'} · se borra en ${dias} d</span> <button data-a="papRecupera" data-v="${esc(x.tipo + '-' + x.id)}">Recuperar</button></div>`; }).join('')
    + `<div class="row" style="margin-top:8px"><button data-a="papVacia">Vaciar papelera</button></div>`;
}
async function papeleraRecupera(clave) {
  const x = papelera.find(p => p.tipo + '-' + p.id === clave); if (!x) return;
  if (!proyConectado()) { toast('Para recuperar necesitas internet y tu sesión iniciada'); return; }
  try {
    await SB.guardar(x.ruta, x.data);
    if (x.tipo === 'proyecto') (x.ligadas || []).forEach(tid => { try { proyLigaTarea(tid, x.id); } catch (_) { } });
    await SB.borrar('papelera/' + clave);
    papelera = papelera.filter(p => p !== x);
    datos = await desdeSupabase(); safe.set('tablero-datos', datos); aplicaComido(); toast('Recuperado ✓');
  } catch (e) { toast('No se pudo recuperar. Intenta de nuevo'); }
  render();
}
async function papeleraVacia() {
  if (!proyConectado() || !papelera.length) return;
  if (!confirm('¿Vaciar la papelera? Ya no se podrá recuperar nada.')) return;
  for (const x of papelera) await SB.borrar('papelera/' + x.tipo + '-' + x.id).catch(() => { });
  papelera = []; toast('Papelera vacía'); render();
}
// Eliminar una tarea de verdad (a diferencia de ✓ Listo). Si ya está en tu cuenta, pide internet y sesión para que no reaparezca.
async function eliminarTarea(id) {
  const n = (est.notasTarea || []).find(x => x.id === id);
  const enCuenta = !!(n ? n.enviada : true);
  const _n = n ? JSON.parse(JSON.stringify(n)) : null, _it = (typeof proyTareasLista === 'function') ? proyTareasLista().find(x => x.id === id) : null, _raw = _it && _it.raw ? JSON.parse(JSON.stringify(_it.raw)) : null;
  if (enCuenta && !proyConectado()) { toast('Para eliminar necesitas internet y tu sesión iniciada'); return; }
  if (enCuenta) { try { const doc = _raw || await SB.documento('tareas/' + id); await papeleraGuarda('tarea', id, 'tareas/' + id, doc); await SB.borrar('tareas/' + id); } catch (e) { toast('No se pudo eliminar. Intenta de nuevo'); return; } }
  est.notasTarea = (est.notasTarea || []).filter(x => x.id !== id);
  est.inbox = (est.inbox || []).filter(x => x.ya !== id);
  datos.tareas = (datos.tareas || []).filter(t => t.id !== id); datos.tareasLista = (datos.tareasLista || []).filter(t => t.id !== id);
  try { proySetPend(proyPend().filter(x => x.id !== 'tarea-' + id)); } catch (_) { }
  safe.set('tablero-datos', datos);
  editT = null; sel = null; guardar(); toast('Tarea eliminada'); render();
  undoOfrece('Tarea eliminada', async () => {
    if (_n) { est.notasTarea = (est.notasTarea || []).filter(x => x.id !== id).concat([{ ..._n, enviada: !!_raw }]); }
    if (_raw) await SB.guardar('tareas/' + id, _raw); else if (_n) await enviarNotasTarea();
    papeleraQuita('tarea', id); papelera = papelera.filter(p => !(p.tipo === 'tarea' && p.id === id));
    guardar();
  });
}
function guardarEdicion() {
  const e = editT; if (!e) return false;
  const titulo = String(e.titulo || '').trim().slice(0, 200); if (!titulo) { toast('Ponle un nombre primero'); return false; }
  const min = Math.max(5, Math.min(480, Math.round(Number(e.min) || 30))), prioridad = [1, 2, 3].includes(Number(e.prioridad)) ? Number(e.prioridad) : 3;
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(e.fecha || '') ? e.fecha : '', hora = /^\d{2}:\d{2}$/.test(e.hora || '') ? e.hora : '';
  const n = (est.notasTarea || []).find(x => x.id === e.id);
  const area = String(e.area || ''), trabajo = !!e.trabajo;
  const ligaTxt = String(e.liga || '').trim(), liga = ligaHttps(ligaTxt);
  if (ligaTxt && !liga) { toast('La liga tiene que empezar con https://'); return false; }
  const irAntes = ligaDeTarea(e.id), ir = liga ? { liga, donde: (irAntes && ligaHttps(irAntes.liga) === liga && irAntes.donde) || dondeDeLiga(liga) } : null;
  const ponIr = d => { if (ir) d.ir = ir; else delete d.ir; return d; };
  if (n) { Object.assign(n, { titulo, min, prioridad, fecha, hora, area, trabajo, sinFecha: !fecha, sinHora: !hora, enviada: false, lectura: 'entendida' }); ponIr(n); }
  else {
    const it = (typeof proyTareasLista === 'function') && proyTareasLista().find(x => x.id === e.id);
    if (!it || !it.raw) { toast('Todavía no cargo esa tarea de tu cuenta. Actualiza e intenta de nuevo.'); return false; }
    const doc = ponIr({ ...it.raw, titulo, fecha, hora, minutos: min, prioridad, area, trabajo });
    proyEncola('tareas/' + e.id, 'tarea-' + e.id, doc);
  }
  const parche = t => { if (t && t.id === e.id) Object.assign(t, { titulo, fecha, hora, min, minutos: min, prioridad, area, trabajo }); };
  (datos.tareas || []).forEach(parche); (datos.tareasLista || []).forEach(t => { if (t && t.id === e.id) { t.titulo = titulo; if (t.raw) ponIr(Object.assign(t.raw, { titulo, fecha, hora, minutos: min, prioridad, area, trabajo })); } });
  safe.set('tablero-datos', datos);
  if (s_mov_limpia(e.id)) { }
  editT = null; guardar(); if (n) enviarNotasTarea(); toast('Guardado');
  return true;
}
// al cambiar el día u hora de una actividad, se suelta su horario movido a mano (si no, el cambio no se vería)
function s_mov_limpia(id) { try { const s = S(); delete s.mov[id]; delete s.tocado[id]; } catch (_) { } return true; }
document.addEventListener('input', e => { const t = e.target, f = t && t.dataset && t.dataset.et; if (f && editT) editT[f] = t.value; });
document.addEventListener('change', e => { const t = e.target, f = t && t.dataset && t.dataset.et; if (f && editT) editT[f] = t.type === 'checkbox' ? t.checked : t.value; });
// ---------- Aviso de versión nueva: si se publicó algo mientras la app estaba abierta, ofrece actualizar (sin forzar) ----------
let _verCarga = null, _verAviso = false;
// UN solo aviso de versión nueva (antes había dos y se encimaban con el encabezado y el botón 💬)
function mostrarVersionNueva() {
  if (document.getElementById('nuevaVer')) return;
  const el = document.createElement('div'); el.id = 'nuevaVer'; el.setAttribute('role', 'status');
  el.innerHTML = '<span>Hay una versión nueva</span><button type="button" data-a="actualizarApp">Actualizar</button><button type="button" data-a="cerrarVer" aria-label="Ahora no">✕</button>';
  document.body.appendChild(el);
}
async function revisaVersion() {
  try {
    if (navigator.onLine === false) return;
    const r = await fetch('version.json?' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
    const j = await r.json(), c = j && j.commit; if (!c) return;
    if (!_verCarga) { _verCarga = c; return; }
    if (c !== _verCarga && !_verAviso) {
      _verAviso = true;
      mostrarVersionNueva();
    }
  } catch (e) { }
}
revisaVersion(); setInterval(revisaVersion, 5 * 60 * 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) revisaVersion(); });
let _duda = null, _ultimoReg = null;   // _duda: nota esperando respuesta en pantalla
function anotar() {
  const v = $('#capIn').value.trim(); if (!v) return;
  if (_duda) registrar(_duda.v, _duda.r);   // si quedó una pregunta sin contestar, esa nota se guarda como estaba (por revisar)
  _duda = null; let r = null; try { r = window.NotasParse ? NotasParse.analizar(ligaEnTexto(v).texto, new Date(), (typeof PROY_AREAS !== 'undefined') ? PROY_AREAS : []) : null; } catch (e) { r = null; }
  $('#capIn').value = ''; $('#compH').textContent = ''; actualizaBoton();
  if (r && r.dudas.length) { _duda = { v, r }; preguntaEntendi(); return; }
  registrar(v, r);
}
function registrar(v, r) {
  _duda = null;
  // La nota entra al día AL INSTANTE como tarea (id propio 'n…'), se guarda en el aparato y se escribe en tareas/<id> de Supabase cuando hay internet y sesión.
  // El buzón recibe la misma nota marcada "ya creada" para que Claude no cree otra tarea (solo complete: Calendar, prioridad, etc.).
  const id = 'n' + Date.now().toString(36);
  // Notas inteligentes (5.1): reglas fijas entienden fecha, hora, duración y prioridad. Si algo falla, queda como antes (valores por defecto).
  const lv = ligaEnTexto(v);   // una liga https pegada en la nota se vuelve su ↗ Ir a trabajarlo (y no se lee como fecha u hora)
  const nota = { id, titulo: (r && r.titulo ? ligaEnTexto(r.titulo).texto : lv.texto).slice(0, 200), original: v.slice(0, 400), ts: Date.now(), enviada: false, ...(lv.ir ? { ir: lv.ir } : {}) };
  if (r) Object.assign(nota, { min: r.minutos, prioridad: r.prioridad, fecha: r.fecha, hora: r.hora, area: r.area || '', trabajo: !!r.trabajo, tipoEntendido: r.tipo, posibleEvento: r.posible_evento, lectura: (r.dudas.length || r._despues) ? 'por_revisar' : (r._preguntada ? 'preguntada' : 'entendida') });
  const comoProy = r && (r.tipo === 'proyecto' || r.tipo === 'idea') && typeof proyGuardaDoc === 'function' && typeof iniSlug === 'function';
  if (comoProy) {
    const usados = new Set(proyLista().map(p => p.id)); let pid = iniSlug(nota.titulo), k = 2; const base = pid; while (usados.has(pid)) pid = base + '-' + (k++);
    const idea = r.tipo === 'idea';
    proyGuardaDoc({ id: pid, nombre: nota.titulo.slice(0, 80), area: PROY_AREAS.includes(r.area) ? r.area : 'Yo', tipo: idea ? 'idea' : 'proyecto', estado: idea ? 'idea semilla' : 'activo', trabajo: !!r.trabajo, siguiente_paso: '', porque: '', falta_saber: '', potencia: null, importancia: null, conexiones: [], ultima_vez: hoyKey(), origen: 'nota app ' + hoyKey() });
    _ultimoReg = { id: nota.id, kind: 'proyecto', pid, original: v };
    est.inbox.push({ t: v, ya: pid, yaTipo: 'proyectos', ts: new Date().toISOString(), enviada: false });
  } else {
    _ultimoReg = { id: nota.id, kind: 'tarea', original: v };
    est.notasTarea = est.notasTarea || []; est.notasTarea.push(nota);
    est.inbox.push({ t: v, ya: id, ts: new Date().toISOString(), enviada: false });
  }
  estadoSync = 'Anotado. Ya está en tu día; se envía sola.'; render();
  if (r) {
    try {
      est.logPend = est.logPend || [];
      const ahora = Date.now(), destino = comoProy ? 'proyectos/' + _ultimoReg.pid : 'tareas/' + id;
      est.logPend = est.logPend.filter(x => x.id !== id).concat([{ id, doc: { id, original: v.slice(0, 400), entendido: NotasParse.fichas(r, new Date()).map(f => f.txt).join(' · '), tipo: r.tipo, destino, estado_lectura: nota.lectura, posible_evento: !!r.posible_evento, titulo: nota.titulo, fecha: r.fecha || '', hora: r.hora || '', minutos: r.minutos, prioridad: r.prioridad, area: r.area || '', ts: ahora, revisada_por_claude: false, actualizado: ahora } }]);
    } catch (e) { }
    tarjetaEntendi(nota, r, comoProy);
  }
  enviarNotasTarea().then(e => { if (e !== 'ok') avisoTarea(e); return enviarPendientes(); });
}
// Tarjeta "Entendí": 8 segundos sobre la barra, con las fichas de lo entendido y Deshacer. Lo apagado quedó por defecto.
let _entT = null;
function tarjetaEntendi(nota, r, comoProy) {
  let el = $('#entendi'); if (!el) { el = document.createElement('div'); el.id = 'entendi'; el.setAttribute('role', 'status'); $('#cap').appendChild(el); }
  const ch = NotasParse.fichas(r, new Date()).map(f => `<span class="ent-f${f.firme ? '' : ' def'}">${f.ico ? f.ico + ' ' : ''}${esc(f.txt)}</span>`).join('');
  el.innerHTML = `<div class="ent-t">${esc(nota.titulo)}</div><div class="ent-fs">${ch}</div><div class="ent-p"><span>Listo. Ya está en tu día.</span><button type="button" class="ent-b" data-a="entDeshacer" data-v="${nota.id}">Deshacer</button></div>${comoProy ? '<div class="ent-n">La creé en tu mapa de Proyectos; completa su siguiente paso con ✎ Editar.</div>' : (r.posible_evento ? '<div class="ent-n">Suena a cita: la dejé como tarea con hora; Claude la reconfirma en Calendar.</div>' : (r.trabajo ? '<div class="ent-n">Es de trabajo (MegaGen): la dejé como tarea.</div>' : ''))}`;
  el.classList.add('on'); clearTimeout(_entT); _entT = setTimeout(() => el.classList.remove('on'), 8000);
}
// Pregunta en pantalla (una a la vez, con botones). "Después" guarda la nota como estaba, marcada por revisar.
function preguntaEntendi() {
  const d = _duda && _duda.r.dudas[0]; if (!d) return;
  let el = $('#entendi'); if (!el) { el = document.createElement('div'); el.id = 'entendi'; el.setAttribute('role', 'status'); $('#cap').appendChild(el); }
  clearTimeout(_entT);
  const total = _duda.r.dudas.length, bt = d.op.map((o, i) => `<button type="button" class="ent-b" data-a="entResp" data-v="${i}">${esc(o.t)}</button>`).join('');
  el.innerHTML = `<div class="ent-t">${esc(d.q)}</div><div class="ent-fs">${esc(_duda.v)}</div><div class="ent-op">${bt}<button type="button" class="ent-b ent-no" data-a="entResp" data-v="-1">Después</button></div>${total > 1 ? '<div class="ent-n">Quedan ' + total + ' preguntas</div>' : ''}`;
  el.classList.add('on');
}
function entResp(i) {
  if (!_duda) return; i = Number(i);
  const r = _duda.r, d = r.dudas[0];
  if (i < 0 || !d.op[i]) { const v = _duda.v; r.dudas = []; r._despues = true; registrar(v, r); return; }   // Después
  const o = d.op[i];
  if (d.campo === 'hora') { r.hora = o.v; r.entendio.hora = true; }
  else if (d.campo === 'fecha') { r.fecha = o.v; r.entendio.fecha = !!o.v; }
  else if (d.campo === 'tipo') { r.tipo = o.v; r.entendio.tipo = true; }
  r._preguntada = true; r.dudas.shift(); r.posible_evento = !!(r.hora && r.fecha);
  if (r.dudas.length) { preguntaEntendi(); return; }
  const v = _duda.v; _duda = null; registrar(v, r);
}
// Deshacer: devuelve el texto a la barra y quita la tarea (y su copia en Supabase si ya había subido). Autorizado por Luis (2026-11-30).
async function entDeshacer(id) {
  est.logPend = (est.logPend || []).filter(x => x.id !== id); if (window.SB && SB.conSesion()) { SB.borrar('notas-log/' + id).catch(() => { }); }
  if (_ultimoReg && _ultimoReg.id === id && _ultimoReg.kind === 'proyecto') {
    const u = _ultimoReg; clearTimeout(_entT); const el = $('#entendi'); if (el) el.classList.remove('on');
    proySetPend(proyPend().filter(x => x.id !== u.pid)); datos.proyectos = (datos.proyectos || []).filter(p => p.id !== u.pid); safe.set('tablero-datos', datos);
    est.inbox = (est.inbox || []).filter(x => x.ya !== u.pid);
    if (window.SB && SB.conSesion()) { try { await SB.borrar('proyectos/' + u.pid); } catch (e) { } }
    $('#capIn').value = u.original; actualizaBoton(); render(); guardar(); toast('Deshecho'); return;
  }
  const n = (est.notasTarea || []).find(x => x.id === id); if (!n) return;
  clearTimeout(_entT); const el = $('#entendi'); if (el) el.classList.remove('on');
  est.notasTarea = est.notasTarea.filter(x => x.id !== id);
  est.inbox = (est.inbox || []).filter(x => x.ya !== id);
  $('#capIn').value = n.original || n.titulo; actualizaBoton(); render(); guardar();
  if (n.enviada && window.SB && SB.conSesion()) { try { await SB.borrar('tareas/' + id); } catch (e) { } }
  toast('Deshecho');
}
// Tareas nuevas anotadas en la app: se ven ya, con o sin internet. Cuando el servidor ya las trae (datos.tareasLista tiene su id) dejan de añadirse aquí.
function tareasConLocales() {
  const base = datos.tareas || [], hay = new Set(base.map(t => t.id)), srv = new Set((datos.tareasLista || []).map(t => t.id));
  const loc = (est.notasTarea || []).filter(n => !hay.has(n.id) && !srv.has(n.id)).map(n => ({ id: n.id, titulo: n.titulo, min: n.min || 30, prioridad: n.prioridad || 3, esencial: false, bloque: 'En mis manos', facilitador: '', fecha: n.fecha || '', hora: n.hora || '', area: n.area || '', trabajo: !!n.trabajo, ir: n.ir || null }));
  return loc.length ? base.concat(loc) : base;
}
// Bitácora para Claude: notas-log/<id>. Misma cola offline: se manda cuando hay internet y sesión; si falla, queda y se reintenta.
async function enviarNotasLog() {
  if (!(window.SB && SB.activo() && SB.conSesion()) || navigator.onLine === false) return;
  for (const x of (est.logPend || []).slice()) {
    try { await SB.guardar('notas-log/' + x.id, x.doc); est.logPend = est.logPend.filter(y => y.id !== x.id); } catch (e) { break; }
  }
}
async function enviarNotasTarea() {
  est.notasTarea = (est.notasTarea || []).filter(n => !(n.enviada && Date.now() - n.ts > 7 * 864e5));   // limpia lo viejo ya enviado
  const pend = () => est.notasTarea.filter(x => !x.enviada);
  if (!pend().length) { await enviarNotasLog(); return 'ok'; }
  // Sin sesión o sin internet la tarea NO está en tu cuenta: se dice claro, se pide entrar y se reintenta sola.
  if (navigator.onLine === false) { tareaReintento(); return 'offline'; }
  if (!(window.SB && SB.activo() && SB.conSesion())) { if (window.SB && SB.activo()) SB.pedirLogin('Entra para guardar tus tareas en tu cuenta'); return 'nosesion'; }
  let estado = 'ok';
  for (const n of pend()) {
    try {
      await SB.guardar('tareas/' + n.id, { id: n.id, orden: 900, titulo: n.titulo, minutos: n.min || 30, prioridad: n.prioridad || 3, esencial: false, bloque: 'En mis manos', estado: 'pendiente', facilitador: '', fecha: n.fecha || '', hora: n.hora || '', proyecto: '', area: n.area || '', trabajo: !!n.trabajo, origen: 'nota app ' + hoyKey(), ...(n.ir ? { ir: n.ir } : {}) });
      n.enviada = true;
    } catch (e) { estado = e && e.code === 'nosesion' ? 'nosesion' : 'error'; break; }
  }
  await enviarNotasLog();
  guardar();
  if (estado !== 'ok') { tareaReintento(); if (estado === 'nosesion' && window.SB && SB.activo()) SB.pedirLogin('Tu sesión venció. Entra para guardar tus tareas'); }
  return estado;
}
// Reintento cada 5 s mientras haya tareas sin subir
let _tarRe = null;
function tareaReintento() { if (_tarRe) return; _tarRe = setTimeout(async () => { _tarRe = null; if ((est.notasTarea || []).some(n => !n.enviada) && window.SB && SB.conSesion() && navigator.onLine !== false) { await enviarNotasTarea(); } }, 5000); }
// Mensaje honesto tras crear una tarea: ¿ya está en tu cuenta o solo en este aparato?
function avisoTarea(estado) {
  const m = { ok: 'Guardada en tu cuenta ✓', nosesion: 'Solo en este aparato: entra a tu cuenta para guardarla', offline: 'Solo en este aparato: sin internet, se guardará sola', error: 'No se pudo guardar en tu cuenta; reintento solo' };
  toast(m[estado] || m.error);
}
// ---------- anotar: un botón redondo. 🎤 dicta a texto · ➤ guarda cuando ya hay texto · ⏹ detiene ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, escuchando = false, baseTxt = '', huboTexto = false, quiere = false, tInact = null, tMax = null;
let INACTIVIDAD_MS = 30000, MAX_MS = 5 * 60 * 1000;   // el micrófono sigue encendido hasta que Luis lo apaga; se cierra solo tras 30 s sin hablar, o a los 5 min como tope
// En iPhone, una app instalada en la pantalla de inicio no puede usar el dictado del navegador: ahí se usa el micrófono del teclado
let srFalla = safe.get('tablero-sr-falla', false);   // si el navegador negó el dictado, las próximas veces se va directo al teclado; "Reintentar" lo vuelve a probar
const sinDictadoApp = () => !SR || window.navigator.standalone === true || srFalla;
function pista(txt) { $('#compH').textContent = txt || ''; if (!txt) $('#capRe').classList.add('hide'); actualizaBoton(); }
// La barra de notas vive arriba y siempre a la vista. Celular: el botón redondo es 🎤 dicta · ➤ guarda · ⏹ detiene.
// Escritorio (900 px o más): el botón redondo solo dicta o detiene, y guardar es el botón "Guardar ↵" (o Enter); / escribe y Esc borra.
const CAP_ICO = {
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>'
};
const capAncho = () => document.documentElement.getAttribute('data-vista') === 'escritorio';   // modo escritorio (ver el motor del modo en index.html)
function actualizaBoton() {
  const b = $('#capBtn'), inp = $('#capIn'), hayTexto = inp.value.trim().length > 0, activo = escuchando || quiere, guardaAqui = hayTexto && !capAncho();
  b.classList.toggle('rec', activo);
  b.innerHTML = activo ? CAP_ICO.stop : (guardaAqui ? CAP_ICO.send : CAP_ICO.mic);
  b.setAttribute('aria-label', activo ? 'Detener el dictado' : (guardaAqui ? 'Guardar la nota' : 'Dictar una nota'));
  $('#cap').classList.toggle('tiene', hayTexto);
}
function mensajeError(c) {
  if (c === 'not-allowed') return 'El navegador tiene bloqueado el micrófono para este sitio. Actívalo en los permisos del sitio (el candado junto a la dirección) y toca "Reintentar". Mientras, dicta con el micrófono 🎙️ de tu teclado. (código: not-allowed)';
  if (c === 'service-not-allowed') return 'El dictado por voz está apagado en tu celular. iPhone: Ajustes › General › Teclado › Activar dictado. Android: activa el dictado por voz de Google. Mientras, dicta con el micrófono 🎙️ de tu teclado. (código: service-not-allowed)';
  if (c === 'no-speech') return 'No te escuché. Toca 🎤 e intenta otra vez.';
  if (c === 'network') return 'Sin internet para dictar. Escribe, o usa el micrófono 🎙️ del teclado. (código: network)';
  if (c === 'audio-capture') return 'No encuentro un micrófono. (código: audio-capture)';
  return `No pude dictar. Escribe, o usa el micrófono 🎙️ del teclado. (código: ${c})`;
}
function detenerDictado(msg) {
  quiere = false; clearTimeout(tInact); clearTimeout(tMax);
  try { if (rec) rec.stop(); } catch (e) { }
  escuchando = false;
  pista(msg || '');
}
function reiniciaInactividad() {
  clearTimeout(tInact);
  tInact = setTimeout(() => detenerDictado($('#capIn').value.trim() ? '⏸️ Dictado cerrado: pasó mucho tiempo sin hablar.' : 'No escuché nada. Revisa el permiso del micrófono, o usa el 🎙️ de tu teclado.'), INACTIVIDAD_MS);
}
const AVISO_ESCUCHANDO = '🎙️ Escuchando… toca ⏹ cuando termines';
function iniciarRec() {
  rec = new SR(); rec.lang = 'es-MX'; rec.interimResults = true; rec.continuous = true;
  baseTxt = $('#capIn').value.trim() ? $('#capIn').value.trim() + ' ' : '';   // lo ya dictado se conserva si el navegador reanuda
  rec.onstart = () => { escuchando = true; pista(AVISO_ESCUCHANDO); };
  rec.onspeechstart = reiniciaInactividad;
  rec.onresult = e => {
    let x = ''; for (let i = 0; i < e.results.length; i++) x += e.results[i][0].transcript;
    if (x) { huboTexto = true; $('#capIn').value = baseTxt + x; reiniciaInactividad(); pista(AVISO_ESCUCHANDO); }
  };
  rec.onerror = e => {
    if (e.error === 'no-speech' || e.error === 'aborted') return;   // el temporizador de inactividad decide cuándo cerrar
    huboTexto = true; detenerDictado(mensajeError(e.error));
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {   // sin permiso: se abre la caja para dictar con el teclado
      srFalla = true; safe.set('tablero-sr-falla', true); $('#capRe').classList.remove('hide'); $('#capIn').focus();
    }
  };
  rec.onend = () => {
    if (quiere) {   // el navegador lo cortó solo (pausa, límite propio): se reanuda hasta que Luis lo apague
      setTimeout(() => { if (quiere) { try { iniciarRec(); } catch (e) { detenerDictado(mensajeError('start')); } } }, 250);
      return;
    }
    escuchando = false; actualizaBoton();
  };
  rec.start();
}
function dictar() {
  if (escuchando || quiere) { detenerDictado(''); return; }          // apagar a mano
  if (sinDictadoApp()) {   // salida segura: el teclado del celular ya dicta en cualquier campo
    $('#cap').classList.add('on'); $('#capIn').focus();
    pista(srFalla ? 'El dictado del navegador está bloqueado. Dicta con el micrófono 🎙️ de tu teclado. Si ya diste el permiso, toca "Reintentar".' : 'Aquí dicta tu teclado: toca el micrófono 🎙️ del teclado y habla. El texto aparece en esta caja.');
    if (SR && window.navigator.standalone !== true) $('#capRe').classList.remove('hide');
    return;
  }
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   // sin teclado abierto, el micrófono queda libre
  huboTexto = false; quiere = true;
  clearTimeout(tMax); tMax = setTimeout(() => detenerDictado('⏸️ Dictado cerrado: llegó al tope de 5 minutos.'), MAX_MS);
  try { iniciarRec(); escuchando = true; reiniciaInactividad(); pista(AVISO_ESCUCHANDO); } catch (e) { detenerDictado(mensajeError('start')); }
}function capClick() {
  if (escuchando || quiere) return dictar();             // detener
  if ($('#capIn').value.trim() && !capAncho()) return anotar();   // celular con texto: guardar
  dictar();                                              // vacío (o escritorio): dictar
}
function abreCaja() { $('#capIn').focus(); }
$('#capIn').addEventListener('input', () => { if ($('#compH').textContent) $('#compH').textContent = ''; actualizaBoton(); });
$('#capIn').addEventListener('focus', actualizaBoton);
$('#capIn').addEventListener('blur', () => setTimeout(actualizaBoton, 150));
$('#capX').addEventListener('click', () => { $('#capIn').value = ''; $('#compH').textContent = ''; detenerDictado(''); actualizaBoton(); });
$('#capGo').addEventListener('click', anotar);
window.addEventListener('resize', actualizaBoton);
window.addEventListener('cambio-vista', () => { actualizaBoton(); render(); });   // al cambiar de modo (ancho en automático, o el selector del Menú) se vuelve a pintar   // al pasar de celular a escritorio (o al girar) el botón redondo cambia de papel
// Atajos de teclado (escritorio): "/" lleva el cursor a la barra de notas desde cualquier parte; Esc borra la nota, y si ya está vacía, sale de la barra
document.addEventListener('keydown', e => {
  const t = e.target, escribiendo = !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
  if (e.key === '/' && !escribiendo && !e.ctrlKey && !e.metaKey && !e.altKey && !document.getElementById('sb-login')) { e.preventDefault(); $('#capIn').focus(); return; }
  if (e.key === 'Escape' && t === $('#capIn')) {
    if ($('#capIn').value) { $('#capIn').value = ''; $('#compH').textContent = ''; detenerDictado(''); actualizaBoton(); } else $('#capIn').blur();
  }
});
$('#capRe').addEventListener('click', () => { srFalla = false; safe.set('tablero-sr-falla', false); $('#capRe').classList.add('hide'); dictar(); });
actualizaBoton();
// 🍽️ sobre la tira: se ve dónde cae la comida
function emoComida(its) {
  return its.filter(i => i.id === 'comida').map(i => `<span class="sg-e" style="left:${Math.max(2, Math.min(98, ((i.ini + (i.fin - i.ini) / 2) - T0) / (T1 - T0) * 100))}%">🍽️</span>`).join('');
}// Buzón: cada nota se manda sola al formulario "Notas del tablero" (solo escritura). Sin internet, queda en cola y se manda al volver.
let enviando = false;
async function enviarPendientes() {
  const F = window.TABLERO && window.TABLERO.form;
  if (!F || !F.url || enviando) return;
  const cola = est.inbox.filter(n => !n.enviada);
  if (!cola.length) return;
  enviando = true;
  let ok = 0;
  for (const n of cola) {
    try {
      const body = new URLSearchParams(); body.append(F.entry, n.ya ? `🆕 Ya creada como ${n.yaTipo === 'proyectos' ? 'proyecto o idea (proyectos/' : 'tarea (tareas/'}${n.ya}): ${n.t}` : n.t);
      await fetch(F.url, { method: 'POST', mode: 'no-cors', body });
      n.enviada = true; ok++;
    } catch (e) { break; }   // sin internet: se queda en cola
  }
  enviando = false;
  est.inbox = est.inbox.filter(n => !n.enviada || Date.now() - new Date(n.ts).getTime() < 7 * 864e5);   // las ya enviadas se limpian solas a los 7 días (antes había que tocar "Limpiar lista")
  estadoSync = ok ? `${ok} nota(s) enviada(s) a Claude ✓` : 'Sin internet: la nota queda en cola y se enviará sola.';
  render();
}
async function copiarNotas() {
  const txt = 'Notas para acomodar:\n' + est.inbox.map(n => '- ' + n.t).join('\n');
  try { await navigator.clipboard.writeText(txt); estadoSync = 'Notas copiadas. Pégalas en Claude.'; } catch (e) { estadoSync = 'No pude copiar. Selecciona y copia las notas a mano.'; }
  render();
}

// ---------- datos: Sheet publicado (o data.json) ----------
function parseCSV(t) {
  const rows = []; let r = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { r.push(c); c = ''; }
    else if (ch === '\n') { r.push(c); rows.push(r); r = []; c = ''; }
    else if (ch !== '\r') c += ch;
  }
  if (c !== '' || r.length) { r.push(c); rows.push(r); }
  const [h, ...b] = rows;
  return b.filter(x => x.some(v => v !== '')).map(x => Object.fromEntries(h.map((k, i) => [k.trim(), (x[i] || '').trim()])));
}
async function csv(gid) {
  const r = await fetch(`${window.TABLERO.pub}?gid=${gid}&single=true&output=csv&t=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('csv ' + gid);
  return parseCSV(await r.text());
}
// Acepta AAAA-MM-DD (lo recomendado) o D/M/AAAA (como lo muestra Sheets en México)
function normFecha(s) {
  s = String(s || '').trim(); if (!s) return '';
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (m) return `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`;
  return '';
}
// Hora de una tarea: acepta 9:30, 09:30 o 19:10; si no se entiende, queda sin hora
function normHora(s) {
  const m = String(s || '').trim().match(/^(\d{1,2}):(\d{2})/);
  return m && +m[1] < 24 && +m[2] < 60 ? `${pad(+m[1])}:${m[2]}` : '';
}
async function desdeSheet() {
  const g = window.TABLERO.gids;
  const opc = gid => gid == null ? Promise.resolve([]) : csv(gid).catch(() => []);   // Plan y Compras son opcionales: si fallan, la app sigue igual
  const [tar, cal, plan, compras] = await Promise.all([csv(g.tareas), csv(g.calendario), opc(g.plan), opc(g.compras)]);
  return armar(tar, cal, plan, compras);
}
// Tareas, plan, compras y calendario de tu cuenta en Supabase. El calendario lo manda tu Apps Script cada pocos minutos y deja un "latido".
// Si el calendario de la cuenta está vacío o lleva más de 3 horas sin latido, se intenta el Sheet publicado; si tampoco hay, se usa lo último guardado.
// ¿Es una reunión de trabajo? Sí si el evento dice trabajo, si viene de un calendario de trabajo (Mesas clínicas, Visitas con Drs., MegaGen)
// o si aparece en el documento dia/trabajo (lista "fecha|inicio|título" que mantiene Claude mientras el Apps Script no manda el calendario).
const calClave = e => normFecha(e.fecha) + '|' + (e.inicio || '') + '|' + String(e.titulo || '').toLowerCase().replace(/\s+/g, ' ').trim();
function calEsTrabajo(e, tdoc) {
  if (e.trabajo === true || /^(s[ií]|true|1)$/i.test(String(e.trabajo || ''))) return true;
  if (/mesas? cl[ií]nicas?|visitas con drs|mega ?gen/i.test(String(e.calendario || ''))) return true;
  return !!(tdoc && Array.isArray(tdoc.eventos) && tdoc.eventos.includes(calClave(e)));
}
async function desdeSupabase() {
  const g = window.TABLERO.gids;
  // La comida vive en Hungry: Mi día solo la muestra (régimen, por comprar y lo comido). No lee el plan ni la lista anteriores.
  const [tarD, planH, diaD, falD, regD, proyD, iniD, ideasD, claudeD] = await Promise.all([SB.coleccion('tareas'), SB.coleccion('comida/regimen').catch(() => []), SB.coleccion('dia').catch(() => []), SB.coleccion('comida/faltantes').catch(() => []), SB.coleccion('comida/registro').catch(() => []), SB.coleccion('proyectos').catch(() => null), SB.coleccion('inicio').catch(() => null), SB.coleccion('ideas').catch(() => null), SB.coleccion('claude').catch(() => null)]);
  const planD = planH, comD = [];
  const ord = (a, b) => (a.orden || 0) - (b.orden || 0);
  const tar = tarD.sort(ord).map(t => ({ ...t, minutos: String(t.minutos ?? ''), prioridad: String(t.prioridad ?? ''), esencial: t.esencial ? 'sí' : 'no' }));
  const plan = planD.sort(ord).map(p => ({ ...p, kcal: String(p.kcal ?? ''), proteina_g: String(p.proteina_g ?? ''), minutos: String(p.minutos ?? '') }));
  const compras = comD.sort(ord);
  let calC = [];
  try { calC = await SB.coleccion('dia/calendario'); } catch (e) { if (e && e.code === 'nosesion') throw e; }
  const latido = (diaD.find(x => x && x.id === 'calendario_estado') || {}).ultima;
  const fresco = !!latido && (Date.now() - Date.parse(latido)) < 3 * 3600 * 1000;
  // Temple (solo lectura): sesiones terminadas de las últimas 3 semanas y los días por semana que tienes configurados allá. Si falla, Mi día usa el gym fijo de antes.
  let tpl = null;
  try {
    const [sesT, cfgT, resT, resH] = await Promise.all([SB.coleccion('app/sessions'), SB.documento('app'), SB.documento('resumen/temple').catch(() => null), SB.documento('resumen/hungry').catch(() => null)]);
    const dT = Number(cfgT && cfgT.config && cfgT.config.profile && cfgT.config.profile.days) || 0, desde = Date.now() - 21 * 864e5;
    tpl = { res: (resT && resT.id === 'temple') ? resT : null, hres: (resH && resH.id === 'hungry') ? resH : null, dias: dT, activa: Number(cfgT && cfgT.active && cfgT.active.start) || 0, ses: (sesT || []).filter(x => x && Number(x.end) > 0 && Number(x.start) > desde).map(x => ({ s: Number(x.start), e: Number(x.end), d: x.day || '' })) };
  } catch (e) { if (e && e.code === 'nosesion') throw e; }
  let cal = null;
  if (calC.length && fresco) cal = calC;
  else { try { cal = await csv(g.calendario); } catch (e) { cal = calC.length ? calC : null; } }
  if (cal && cal === calC) { const k = e => normFecha(e.fecha) + ' ' + (e.inicio || ''); cal = calC.slice().sort((a, b) => k(a).localeCompare(k(b))); }
  if (cal) { const tdoc = diaD.find(x => x && x.id === 'trabajo'); cal = cal.map(e => ({ ...e, trabajo: calEsTrabajo(e, tdoc) })); }   // reuniones de trabajo: van a la columna Trabajo
  let otras = null;
  if (cal && typeof CitasOtras !== 'undefined') { const sp = CitasOtras.separar(cal, diaD); cal = sp.visibles; otras = sp.otras; }   // citas que no creó Luis: al apartado "Citas de otros" (citas-otros.js)
  const d = armar(tar, cal || [], plan, compras, cal ? null : (datos.calendario || []), tpl);
  d.citasOtras = otras || datos.citasOtras || [];
  d.citasVoy = typeof CitasOtras !== 'undefined' ? CitasOtras.voyEfectivo(diaD) : (datos.citasVoy || []);
  d.ideas = ideasD || datos.ideas || [];   // ideas/ (las fichas de Muse y las semillas): columna Ideas del Inicio
  d.deClaude = claudeD || datos.deClaude || [];   // claude/: lo que hicieron las rutinas de Claude, para verlo en el Inicio
  d.proyectos = proyD || datos.proyectos || [];   // si falla la lectura, se conserva lo último guardado (nunca rompe tareas ni calendario)
  d.inicioOrden = (iniD && iniD.find(x => x && x.id === 'orden')) || datos.inicioOrden || null;   // orden de prioridad del Inicio (documento inicio/orden)
  // Avance largo de cada proyecto: sus tareas ligadas (campo proyecto), hechas entre el total. Sin tareas ligadas = "sin medir".
  // 5.2b: todas las tareas (con su documento completo) para ver y ligar tareas desde la tarjeta del proyecto; el avance largo sale de aquí (ver proyectos.js).
  d.tareasLista = tarD.filter(t => t && t.id).map(proyTareaItem);
  // De Hungry: lo que falta por comprar y lo que llevas comido hoy
  const pend = (est.comprasPend || []).map(f => f.id);
  d.faltantes = falD.filter(f => f && f.articulo && f.estado === 'falta' && !pend.includes(f.id)).sort((a, b) => (a.pasillo || '').localeCompare(b.pasillo || '') || a.articulo.localeCompare(b.articulo)).map(f => ({ id: f.id, articulo: f.articulo, emoji: f.emoji || '', cantidad: f.cantidad_texto || '', pasillo: f.pasillo || '', donde: f.donde || '', raw: f }));
  const rh = regD.filter(r => r && r.fecha === hoyKey());
  d.comido = { k: Math.round(rh.reduce((s, r) => s + (r.kcal || 0), 0)), p: Math.round(rh.reduce((s, r) => s + (r.prot || 0), 0)), momentos: rh.map(r => r.momento) };
  return d;
}
// Lo que Hungry ya registró hoy marca esas comidas como hechas aquí
function aplicaComido() {
  const mm = (datos.comido && datos.comido.momentos) || []; let cambio = false;
  mm.forEach(m => { const k = m === 'comida' ? 'comida' : 'com-' + m; if (m !== 'extra' && !est.hechos[k]) { est.hechos[k] = true; cambio = true; } });
  return cambio;
}
// "Comprado" en Mi día: se avisa a Hungry (que repone la alacena); sin internet queda en cola
// "Ya comí" en Mi día también llega a Hungry (mismo documento que su botón «Ya comí esto», así no se duplica); sin internet queda en cola
function comidoAviso(v, hecho) {
  const m = v === 'comida' ? 'comida' : String(v).startsWith('com-') ? String(v).slice(4) : null; if (!m) return;
  const id = hoyKey() + '-plan-' + m, p = (datos.plan || []).find(x => x.id === m), d = new Date();
  est.registrosPend = (est.registrosPend || []).filter(x => x.id !== id);
  if (hecho) {
    if (((datos.comido && datos.comido.momentos) || []).includes(m)) return;   // Hungry ya lo tiene (foto, búsqueda…): no se duplica
    est.registrosPend.push({ op: 'set', id, data: { id, fecha: hoyKey(), hora: String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), ts: Date.now(), momento: m, nombre: p ? p.comida : 'Comida', kcal: Number(p && p.kcal) || 0, prot: Number(p && p.proteina) || 0, aprox: true, origen: 'midia', items: [] } });
  } else est.registrosPend.push({ op: 'del', id });
  enviarRegistros();
}
async function enviarRegistros() {
  if (!(window.SB && SB.activo() && SB.conSesion()) || !(est.registrosPend || []).length) return;
  for (const o of est.registrosPend.slice()) {
    try { if (o.op === 'set') await SB.guardar('comida/registro/' + o.id, o.data); else await SB.borrar('comida/registro/' + o.id); est.registrosPend = est.registrosPend.filter(x => x !== o && x.id !== o.id); } catch (e) { break; }
  }
  guardar();
}
async function enviarCompras() {
  if (!(window.SB && SB.activo() && SB.conSesion()) || !(est.comprasPend || []).length) return;
  for (const f of est.comprasPend.slice()) { try { await SB.guardar('comida/faltantes/' + f.id, { ...f, estado: 'comprado', ts: Date.now() }); est.comprasPend = est.comprasPend.filter(x => x.id !== f.id); } catch (e) { break; } }
  guardar();
}
// Arma los datos del día a partir de filas con las mismas columnas del Sheet (vengan del CSV o de Supabase)
function armar(tar, cal, plan, compras, calListo, tpl) {
  const hoy = hoyKey();
  // Una sola lista: la pestaña Tareas. Estados: pendiente (entra al día), bloqueada y luego (solo se ven en el Menú, agrupadas por "bloque"), objetivo (objetivos de la semana), hecho/prueba (no se ven)
  const pendientes = {}, objetivos = [];
  tar.forEach(t => {
    const e = (t.estado || 'pendiente').toLowerCase();
    if (e === 'objetivo') objetivos.push(t.titulo);
    else if (['pendiente', 'bloqueada', 'luego'].includes(e) && t.titulo) (pendientes[t.bloque || 'Sin grupo'] = pendientes[t.bloque || 'Sin grupo'] || []).push(t.titulo);
  });
  return {
    generado: new Date().toISOString(), levantarse: '08:30', temple: tpl || null,
    calendario: calListo || cal.filter(e => normFecha(e.fecha) && e.titulo).map(e => ({ fecha: normFecha(e.fecha), inicio: e.inicio || '', fin: e.fin || '', titulo: e.titulo, todoDia: !(e.inicio && e.fin), trabajo: e.trabajo === true })),
    tareas: tar.filter(t => (t.estado || 'pendiente') === 'pendiente').map(t => ({ id: t.id, titulo: t.titulo, min: Number(t.minutos) || 30, prioridad: Number(t.prioridad) || 3, esencial: /^(s[ií]|true|1)$/i.test(t.esencial), bloque: t.bloque, facilitador: t.facilitador || '', fecha: normFecha(t.fecha), hora: normHora(t.hora), area: t.area || '', trabajo: t.trabajo === true || /^(s[ií]|true|1)$/i.test(String(t.trabajo)) })),
    plan: plan.filter(p => p.id && p.comida).map(p => ({ id: p.id, comida: p.comida, hora: normHora(p.hora), dias: (p.dias || 'todos').toLowerCase(), que_lleva: p.que_lleva || '', minimo: p.minimo || '', kcal: p.kcal || '', proteina: p.proteina_g || '', minutos: Number(p.minutos) || 15 })),
    compras: compras.filter(c => c.articulo).map(c => ({ articulo: c.articulo, cantidad: c.cantidad_semana || '', para: c.para || '', regla: c.regla || '' })),
    pendientes, objetivos_semana: objetivos, avisos: [], totales: datos.totales
  };
}
async function actualizar(manual) {
  estadoSync = 'Actualizando…'; if (menuAbierto) render();
  try {
    if (window.SB && SB.activo()) {
      if (!SB.conSesion()) { SB.pedirLogin(); const e = new Error('sin sesión'); e.code = 'nosesion'; throw e; }
      await enviarCompras(); await enviarRegistros(); await enviarNotasTarea(); await proyEnviar();   // primero se manda lo pendiente, luego se lee
      datos = await desdeSupabase(); safe.set('tablero-datos', datos); aplicaComido();
      estadoSync = 'Actualizado de tu cuenta a las ' + new Date().toTimeString().slice(0, 5) + '.';
    } else if (window.TABLERO && window.TABLERO.pub) {
      datos = await desdeSheet(); safe.set('tablero-datos', datos);
      estadoSync = 'Actualizado del Sheet a las ' + new Date().toTimeString().slice(0, 5) + '.';
    } else {
      const r = await fetch('data.json?t=' + Date.now(), { cache: 'no-store' });
      datos = await r.json(); safe.set('tablero-datos', datos);
      estadoSync = 'Datos de ' + (datos.generado || '').replace('T', ' ').slice(0, 16) + '.';
    }
  } catch (e) {
    datos = safe.get('tablero-datos', datos);
    if (e && e.code === 'nosesion') { estadoSync = 'Entra a tu cuenta para ver tus datos al día. Mientras tanto, lo último guardado.'; if (window.SB && SB.activo()) SB.pedirLogin(); }
    else estadoSync = 'Sin internet: usando lo último guardado.';
  }
  proyRenderSeguro();   // no borra lo que estás escribiendo en una tarjeta de Proyectos
}

// Aviso de versión nueva: "Menú > Actualizar" solo recarga datos, no el programa. Cuando se publica una versión, el programa nuevo se instala solo (sw.js cambia de número)
// y esta página, que sigue con el código viejo, lo detecta y avisa. Solo avisa si ya había una versión controlando la página (en la primera visita no hay nada que avisar).
function avisaVersionNueva() { mostrarVersionNueva(); }
if ('serviceWorker' in navigator) {
  // "Ya había una versión" = al cargar esta página ya existía un service worker registrado (aunque la página haya entrado sin control, p. ej. tras una recarga forzada).
  // Solo en la primera visita de todas no hay nada que avisar.
  const habiaVersion = navigator.serviceWorker.getRegistration().then(r => !!(r && (r.active || r.waiting || r.installing))).catch(() => !!navigator.serviceWorker.controller);
  navigator.serviceWorker.register('sw.js').then(reg => {
    const revisa = () => { try { reg.update(); } catch (e) { } };
    setInterval(revisa, 10 * 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) revisa(); });
  }).catch(() => { });
  navigator.serviceWorker.addEventListener('controllerchange', () => { habiaVersion.then(h => { if (h) avisaVersionNueva(); }); });
}
window.addEventListener('online', () => { enviarPendientes(); actualizar(false); });
// ---------- alerta de comida: clara e insistente (comer es importante) ----------
let alertaNivel = 0, ultimoPulso = 0, sonidoComida = safe.get('tablero-sonido', true);
let alertaAbierta = false;   // celular: el aviso de comida arranca en una línea; al tocar el texto se abre la explicación (no se guarda)
function nivelComida() {
  if (est.hechos.comida || !['trabajo', 'finde'].includes(modoActual())) return 0;
  const m = ahoraMin();
  if (m >= toMin('13:00') && m < toMin('14:00')) return 1;   // ya es hora
  if (m >= toMin('14:00') && m < toMin('15:00')) return 2;   // urgente: se acaba la ventana
  if (m >= toMin('15:00') && m < toMin('21:00')) return 3;   // pasó la ventana: rojo y pulsando
  return 0;
}
function pitido() {
  try {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const a = new C();
    [0, 0.35].forEach(t => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(a.destination); o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.22); });
    setTimeout(() => a.close(), 900);
  } catch (e) { }
}
function pulsoComida() {
  ultimoPulso = Date.now();
  try { if (navigator.vibrate) navigator.vibrate([250, 120, 250, 120, 250]); } catch (e) { }
  if (sonidoComida) pitido();
}
// Comidas del plan (licuado de la previa, cena, etc.): aviso suave a su hora, sin insistir como la comida principal
function comidaPlanPendiente() {
  if (!(datos.plan || []).length || !['trabajo', 'finde'].includes(modoActual())) return null;
  const m = ahoraMin();
  const a = construirDia(m).items.find(i => String(i.id).startsWith('com-') && !est.hechos[i.id] && m >= i.ini && m < i.ini + 120);
  return a ? { it: a, nivel: m < a.ini + 60 ? 1 : 2 } : null;
}
function pintaAlerta() {
  const el = $('#alerta'); if (!el) return;
  const n = nivelComida(), m = ahoraMin();
  const pl = n ? null : comidaPlanPendiente();
  if (pl) {
    el.className = 'n' + pl.nivel + (alertaAbierta ? ' abierto' : '');
    const ayuda = (pl.it.planFac && pl.it.planFac[0]) ? pl.it.planFac[0].t : '';
    el.innerHTML = `<div class="at" data-a="alertaTog" role="button" tabindex="0" aria-expanded="${alertaAbierta}">${pl.nivel === 1 ? '🍽️ Ya es hora' : '🍽️ Sigue pendiente'}: ${esc(pl.it.titulo)}<span class="as">${esc(ayuda)}</span></div><button data-a="ok" data-v="${esc(pl.it.id)}">✓ Ya comí</button>`;
    document.title = '🍽️ ' + pl.it.titulo + ' · Mi día';
    if (!document.hidden && pl.nivel > alertaNivel) pulsoComida();
    alertaNivel = pl.nivel; return;
  }
  if (!n) { el.className = 'hide'; el.innerHTML = ''; document.title = 'Mi día'; alertaNivel = 0; return; }
  const [t, s] = n === 1 ? ['🍽️ Ya es hora de comer', 'Tu ventana es de 13:00 a 15:00.']
    : n === 2 ? ['🍽️ Come ahora', `Te quedan ${dur(toMin('15:00') - m)} de tu ventana.`]
    : m < toMin('18:00') ? ['🍽️ Ya pasaron las 15:00 y no has comido', 'Come algo ahorita. Es importante.']
    : ['🍽️ Hoy todavía no marcas la comida', 'Si ya comiste, tócalo para quitar este aviso.'];
  el.className = 'n' + n + (alertaAbierta ? ' abierto' : '');
  el.innerHTML = `<div class="at" data-a="alertaTog" role="button" tabindex="0" aria-expanded="${alertaAbierta}">${t}<span class="as">${s}</span></div><button data-a="comi">✓ Ya comí</button>`;
  document.title = n >= 2 ? '🍽️ ¡Come! · Mi día' : 'Mi día';
  // insistencia: un pulso (vibración y sonido) al subir de nivel y luego cada 10 min (urgente) o cada 5 min (rojo), solo si la app está a la vista
  const cada = n === 3 ? 5 * 60000 : n === 2 ? 10 * 60000 : 0;
  if (!document.hidden && (n > alertaNivel || (cada && Date.now() - ultimoPulso >= cada))) pulsoComida();
  if (n > alertaNivel) { try { ojoAnimo(n >= 2 ? 'preocupado' : 'sorpresa', 6000); ojoMirarEl('#alerta'); } catch (_) { } }
  alertaNivel = n;
}
setInterval(pintaAlerta, 30000);
document.addEventListener('keydown', e => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t && t.matches && t.matches('#alerta .at')) { e.preventDefault(); alertaAbierta = !alertaAbierta; pintaAlerta(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) pintaAlerta(); });

// Si la app se quedó abierta y cambió el día, se carga el día nuevo (todo lo del día anterior se reinicia solo)
function revisaDia() { if (est.fecha !== hoyKey()) { guardar(); location.reload(); return true; } return false; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && !revisaDia()) { enviarPendientes(); actualizar(false); } });
enviarPendientes();
setInterval(() => { if (revisaDia()) return; if (!menuAbierto && !planAbierto && !editT && vistaSel !== 'proy' && vistaSel !== 'sal' && !document.querySelector('details[open]')) proyRenderSeguro(); }, 60000);
setInterval(pintaSol, 60000);   // el sol se mueve aunque haya algo abierto
ojoInit();
// Mi día y Hungry se hablan en menos de 1 minuto: con la app a la vista se revisa tu cuenta cada 5 s (sin tocar lo que estés editando)
setInterval(async () => {
  if (document.hidden || planAbierto || menuAbierto || editT || !(window.SB && SB.activo() && SB.conSesion()) || navigator.onLine === false) return;
  if (document.querySelector('details[open]') || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) return;
  try { await enviarCompras(); await enviarRegistros(); await enviarNotasTarea(); datos = await desdeSupabase(); safe.set('tablero-datos', datos); aplicaComido(); render(); } catch (e) { }
}, 5000);
datos = safe.get('tablero-datos', datos);
render();
actualizar(false);

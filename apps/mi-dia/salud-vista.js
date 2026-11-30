/* Salud · la pestaña (Fase 5.1). Pinta la figura de energía y la lectura corta; los datos vienen de SaludDatos (solo lectura salvo el botón de citas, que llega en 5.2).
   Usa $, esc y datos de app.js. Un dato que no es de hoy no mueve la figura. */
let saludEst = null, saludCargando = false, saludFig = null, saludUlt = 0, saludErr = '';
const SAL_CSS_ID = 'sal-css';

function saludEstilos() {
  if (document.getElementById(SAL_CSS_ID)) return;
  const s = document.createElement('style'); s.id = SAL_CSS_ID;
  s.textContent = `
.sal{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;padding:8px 16px 24px;max-width:1100px;margin:0 auto}
@media (min-width:900px){.sal{grid-template-columns:minmax(0,380px) minmax(0,1fr);align-items:start}}
.sal-esc{background:radial-gradient(120% 80% at 50% 38%,#12162b 0%,#080a12 60%,#06070c 100%);border:1px solid var(--line);border-radius:var(--r-xl);padding:10px 10px 14px;overflow:hidden}
.sal-esc canvas{display:block;width:100%;max-width:340px;margin:0 auto;aspect-ratio:300/560}
.sal-ley{font-size:12px;color:#8b90a3;text-align:center;margin-top:8px}
.sal-col{display:flex;flex-direction:column;gap:12px;min-width:0}
.sal-card{background:var(--card);border:1px solid var(--line);border-radius:var(--r-m);padding:16px}
.sal-lect{font-size:18px;font-weight:600;line-height:1.35;margin:0}
.sal-lect small{display:block;color:var(--mute);font-size:14px;font-weight:400;margin-top:4px}
.sal-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.sal-chip{display:inline-flex;align-items:center;gap:7px;min-height:32px;padding:0 12px;border-radius:var(--r-pill);border:1px solid var(--c,#888);font-size:13px;color:var(--ink);background:color-mix(in srgb,var(--c,#888) 14%,transparent)}
.sal-chip i{width:8px;height:8px;border-radius:50%;background:var(--c,#888)}
.sal-nota{color:var(--mute);font-size:13px;margin:8px 0 0}
.sal-card details summary{cursor:pointer;min-height:44px;display:flex;align-items:center;color:var(--mute)}
.sal-card ul{margin:0;padding-left:18px}
@media (prefers-reduced-motion:reduce){.sal-esc canvas{animation:none}}`;
  document.head.appendChild(s);
}

function vistaSalud() {
  saludEstilos();
  return `<section class="sal" aria-label="Estado de salud">
<div class="sal-esc"><canvas id="salCv" role="img" aria-label="Figura de energía que muestra agua, comida y entrenamiento de hoy; mente, sueño y reloj aparecen por conectar"></canvas>
<div class="sal-ley">Azul y menta: va bien · Ámbar: pide atención · Coral: alto o bajo</div></div>
<div class="sal-col" id="salCol"><div class="sal-card"><p class="sal-lect">Cargando tu estado…</p></div></div></section>`;
}

// Zonas con palabra y color (el color nunca es lo único que informa). n: 0 bien, 1 atención, 2 alto/bajo, -1 sin dato
function saludZonas(e) {
  const av = e.avance, z = [];
  const fr = f => f === 'ayer' ? 'de ayer' : 'sin dato de hoy';
  z.push(['Agua', av.agua == null ? { n: -1, t: av.frescuraHungry === 'hoy' ? 'sin meta' : fr(av.frescuraHungry) } : av.agua < .3 ? { n: 2, t: 'sed' } : av.agua < .5 ? { n: 1, t: 'baja' } : av.agua > .85 ? { n: 0, t: 'llena' } : { n: 0, t: 'bien' }]);
  z.push(['Comida', av.comida == null ? { n: -1, t: fr(av.frescuraHungry) } : av.comida < .2 ? { n: 2, t: 'hambre' } : av.comida < .4 ? { n: 1, t: 'poca' } : av.comida > .88 ? { n: 0, t: 'llena' } : { n: 0, t: 'bien' }]);
  const en = av.entreno;
  z.push(['Entreno', !en ? { n: -1, t: fr(av.frescuraTemple) } : en.hoy ? { n: 0, t: 'hoy entrenaste' } : en.sesiones === 0 ? { n: 1, t: 'en reposo' } : { n: 0, t: 'en marcha' }]);
  z.push(['Mente', { n: -1, t: 'por conectar' }]); z.push(['Sueño', { n: -1, t: 'por conectar' }]);
  return z;
}
const SAL_COL = { '-1': '#8b90a3', 0: '#1de9b6', 1: '#ffb84d', 2: '#ff6b5a' };

function saludPinta() {
  const col = $('#salCol'), cv = $('#salCv'); if (!col || !cv || !saludEst) return;
  const e = saludEst, f = e.figura, av = e.avance;
  const ent = av.entreno ? Math.min(3, Math.round(av.entreno.dias ? av.entreno.sesiones / av.entreno.dias * 3 : 0)) : null;
  if (!saludFig || saludFig.cv !== cv) { if (saludFig) saludFig.f.parar(); saludFig = { cv, f: SaludFigura.montar(cv) }; }
  saludFig.f.set({ sexo: f.neutra && !f.sexo ? 'h' : f.sexo, cm: f.cm, kg: f.kg, agua: av.agua, com: av.comida, ent, hoy: av.entreno && av.entreno.hoy });
  const lin = e.lectura;
  const zonas = saludZonas(e);
  col.innerHTML = `<div class="sal-card"><p class="sal-lect">${esc(lin[0])}${lin[1] ? `<small>${esc(lin[1])}</small>` : ''}</p>
<div class="sal-chips" aria-label="Estado de cada zona">${zonas.map(([n, s]) => `<span class="sal-chip" style="--c:${SAL_COL[s.n]}"><i></i>${esc(n)} · ${esc(s.t)}</span>`).join('')}</div>
${e.sinInternet ? `<p class="sal-nota">Sin internet: es lo último que guardé.</p>` : ''}
${f.neutra ? `<p class="sal-nota">Figura neutra: falta ${esc(f.faltan.join(', '))} en tu perfil de Hungry.</p>` : ''}</div>
<div class="sal-card"><details><summary>Ver detalle</summary><ul>
<li>Agua: ${av.agua == null ? zonas[0][1].t : Math.round(av.agua * 100) + '% de tu meta'}</li>
<li>Comida: ${av.comida == null ? zonas[1][1].t : Math.round(av.comida * 100) + '% de tus kcal'}</li>
<li>Entreno: ${av.entreno ? av.entreno.sesiones + ' de ' + av.entreno.dias + ' esta semana' : zonas[2][1].t}</li>
<li>Mente y sueño: por conectar (necesitan el reloj)</li></ul></details></div>`;
}

async function saludCarga(forzar) {
  if (saludCargando) return;
  if (!forzar && saludEst && Date.now() - saludUlt < 60000) return;
  saludCargando = true;
  try { saludEst = await SaludDatos.leerSalud(datos.calendario || []); saludUlt = Date.now(); saludErr = ''; }
  catch (e) { saludErr = (e && e.code === 'nosesion') ? 'Entra a tu cuenta para ver tu estado.' : 'No pude leer tus datos y no hay copia guardada.'; }
  saludCargando = false;
  if (typeof vistaSel !== 'undefined' && vistaSel === 'sal') {
    if (saludEst) saludPinta();
    else { const c = $('#salCol'); if (c) c.innerHTML = `<div class="sal-card"><p class="sal-lect">${esc(saludErr || 'Sin datos todavía.')}<small>Abre Hungry o Temple para ver tu estado.</small></p></div>`; }
  }
}
// Se llama después de pintar la pestaña: reusa lo ya leído y lo refresca si pasó más de un minuto.
function saludPostRender() { if (saludEst) saludPinta(); saludCarga(false); }

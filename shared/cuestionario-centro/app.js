/* Cuestionario del centro: tutorial, una sección por pantalla, avance guardado en el navegador y envío a Supabase.
   La tabla solo acepta insertar: desde aquí nadie puede leer, editar ni borrar respuestas. */
(function () {
  'use strict';
  var C = CUESTIONARIO;
  var VERSION = 'v2';
  var SUPA = { url: 'https://tkuiwssnwljjxgcixhtr.supabase.co', key: 'sb_publishable_OGOh4KwojGkr4r2zUI6pGQ_hgSfFFgo', tabla: 'cuestionario_centro_respuestas' };
  var EN_VIVO = location.hostname === 'luishddez.github.io';
  var LLAVE = 'cuestionario-centro-' + VERSION;
  var raiz = document.getElementById('raiz');
  var H = window.claude && window.claude.hot;
  var S = (H && H.data && H.data.r) ? H.data : cargar();
  if (H && H.snapshot) H.snapshot(function () { return S; });

  function cargar() {
    try { var s = JSON.parse(localStorage.getItem(LLAVE)); if (s && s.r) return s; } catch (e) { /* nada */ }
    return { paso: 'tuto', tuto: 0, idx: 0, nombre: '', r: {}, enviado: null };
  }
  var tGuardar = null;
  function guardar() {
    clearTimeout(tGuardar);
    tGuardar = setTimeout(function () { try { localStorage.setItem(LLAVE, JSON.stringify(S)); } catch (e) { /* sin espacio */ } }, 250);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function limpio(o) { return String(o).replace(/:$/, ''); }
  function esOtro(o) { return /:$/.test(o); }

  // ---------- valores
  function val(q) { return S.r[q.id]; }
  function tieneValor(q) { return legible(q) !== ''; }
  function contadas(sec) { return sec.preguntas.filter(tieneValor).length; }

  // ---------- pantallas
  function pintar() {
    var html = barra();
    if (S.paso === 'tuto') html += tutorial();
    else if (S.paso === 'datos') html += datos();
    else if (S.paso === 'sec') html += seccion(C.secciones[S.idx]);
    else if (S.paso === 'revisar') html += revisar();
    else if (S.paso === 'listo') html += listo();
    raiz.innerHTML = html;
    window.scrollTo(0, 0);
  }

  function barra() {
    var total = C.secciones.length;
    var pct = S.paso === 'sec' ? Math.round((S.idx + 1) / (total + 1) * 100) : S.paso === 'revisar' ? 100 * total / (total + 1) : S.paso === 'listo' ? 100 : 0;
    var der = (S.paso === 'sec' || S.paso === 'revisar') ? '<button class="ibtn" data-a="indice" aria-haspopup="dialog">Secciones</button>' : '';
    return (EN_VIVO ? '' : '<div class="previa">Vista previa: aquí no se envía nada</div>') +
      '<header class="top"><div class="wrap"><div class="marca">Cuestionario del centro<small>Preparado por Luis</small></div><div class="sp"></div>' + der + '</div>' +
      (S.paso === 'sec' || S.paso === 'revisar' ? '<div class="wrap"><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '" aria-label="Avance"><i style="width:' + pct + '%"></i></div></div>' : '') +
      '</header>';
  }

  var ICON = {
    hola: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/></svg>',
    toque: '<svg viewBox="0 0 24 24"><path d="M9 11V5a2 2 0 0 1 4 0v5"/><path d="M13 10a2 2 0 0 1 4 0v1a2 2 0 0 1 3 1.7V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.6-2.2L5 15.5a1.8 1.8 0 0 1 2.6-2.5L9 14.4"/></svg>',
    guarda: '<svg viewBox="0 0 24 24"><path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/></svg>',
    listo: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/></svg>'
  };

  function tutorial() {
    var t = S.tuto, cuerpo;
    if (t === 0) {
      cuerpo = '<div class="ilus">' + ICON.hola + '</div><div class="kicker">Bienvenido(a)</div><h1 class="h1">Diseñemos juntos su sistema</h1>' +
        '<p class="lead">Gracias por darse el tiempo. Con sus respuestas voy a armar el sistema administrativo del centro a la medida de cómo ya trabajan.</p>' +
        '<div class="bloques">' + C.bloques.map(function (b) { return '<div><b>' + esc(b.titulo) + '</b><span>' + esc(b.sub) + '</span></div>'; }).join('') + '</div>';
    } else if (t === 1) {
      cuerpo = '<div class="ilus">' + ICON.toque + '</div><div class="kicker">Así se contesta</div><h1 class="h1">Toque, escriba y siga</h1>' +
        '<ul class="lista"><li><span>Toque todas las opciones que apliquen. Si dice «Otro», puede escribir cuál.</span></li><li><span>Escriba con sus palabras donde haga falta. No hay respuestas incorrectas.</span></li><li><span>Si una pregunta no le toca o no tiene el dato, déjela en blanco y siga.</span></li></ul>' +
        '<div class="demo"><p>Pruébelo aquí: ¿cómo prefiere su café?</p><div class="chips">' +
        ['Americano', 'Con leche', 'No tomo café'].map(function (o, i) { return '<label class="chip"><input type="checkbox" data-demo="' + i + '"><span>' + o + '</span></label>'; }).join('') +
        '</div><small id="demoOk" aria-live="polite"></small></div>';
    } else {
      cuerpo = '<div class="ilus">' + ICON.guarda + '</div><div class="kicker">Sin prisa</div><h1 class="h1">Su avance se guarda solo</h1>' +
        '<ul class="lista"><li><span>Puede cerrar y regresar después en este mismo celular o computadora.</span></li><li><span>Arriba está el botón <b>Secciones</b> para brincar a cualquier parte.</span></li><li><span>Al final revisa y toca <b>Enviar</b>. Cada quien contesta el suyo por separado.</span></li><li><span>Por favor no anote nombres ni datos de pacientes.</span></li></ul>';
    }
    var puntos = '<div class="puntos" aria-hidden="true">' + [0, 1, 2].map(function (i) { return '<i class="' + (i === t ? 'on' : '') + '"></i>'; }).join('') + '</div>';
    var pie = '<div class="pie"><div class="wrap">' +
      (t > 0 ? '<button class="btn txt" data-a="tutoAtras">Atrás</button>' : '<button class="btn txt" data-a="tutoSaltar">Saltar</button>') +
      '<button class="btn pri" data-a="tutoSig">' + (t < 2 ? 'Siguiente' : 'Empezar') + '</button></div></div>';
    return '<main class="wrap"><section class="tuto" aria-label="Tutorial, paso ' + (t + 1) + ' de 3">' + cuerpo + puntos + '</section></main>' + pie;
  }

  function datos() {
    return '<main class="wrap"><div class="kicker">Antes de empezar</div><h1 class="h1">¿Quién contesta?</h1>' +
      '<p class="lead">Así sé de quién es cada respuesta.</p>' +
      '<div class="q"><label class="lab" for="nom" style="margin-top:0">Su nombre</label><input type="text" id="nom" autocomplete="name" maxlength="120" value="' + esc(S.nombre) + '" placeholder="Nombre y apellido">' +
      '<p class="ayuda" id="nomErr" aria-live="polite"></p></div></main>' +
      '<div class="pie"><div class="wrap"><button class="btn txt" data-a="aTuto">Tutorial</button><button class="btn pri" data-a="datosSig">Empezar</button></div></div>';
  }

  function seccion(sec) {
    var blk = C.bloques.filter(function (b) { return b.n === sec.bloque; })[0];
    var h = '<main class="wrap"><div class="kicker">Bloque ' + esc(sec.bloque) + ' · ' + esc(blk.titulo) + '</div>' +
      '<div class="secHead" style="margin-top:8px"><div class="num">' + sec.n + '</div><div><h1>' + esc(sec.titulo) + '</h1>' +
      '<span class="tag ' + (sec.ambos ? '' : 'area') + '">' + (sec.ambos ? 'Para los dos' : 'Quien conozca el área') + '</span></div></div>' +
      (sec.nota ? '<p class="nota">' + esc(sec.nota) + '</p>' : '') +
      sec.preguntas.map(pregunta).join('') +
      '<p class="guardado">Su avance se guarda en este dispositivo.</p></main>';
    var ult = S.idx === C.secciones.length - 1;
    h += '<div class="pie"><div class="wrap"><button class="btn" data-a="secAtras">Anterior</button><button class="btn pri" data-a="secSig">' + (ult ? 'Revisar y enviar' : 'Siguiente') + '</button></div></div>';
    return h;
  }

  function pregunta(q) {
    var v = val(q), id = q.id, h = '<div class="q" id="q' + id.replace('.', '-') + '"><h3><span>' + id + '</span>' + esc(q.texto) + '</h3>';
    if (q.tipo === 'checks') {
      if (!q.una) h += '<p class="ayuda">Puede marcar varias.</p>';
      var sel = (v && v.sel) || [], otro = (v && v.otro) || {};
      h += '<div class="chips" role="group" aria-label="' + esc(q.texto) + '">' + q.opciones.map(function (o, i) {
        var on = sel.indexOf(o) > -1;
        return '<label class="chip' + (q.una ? ' una' : '') + '"><input type="' + (q.una ? 'radio' : 'checkbox') + '" name="o' + id + '" data-q="' + id + '" data-op="' + i + '"' + (on ? ' checked' : '') + '><span>' + esc(limpio(o)) + '</span></label>';
      }).join('') + '</div>';
      q.opciones.forEach(function (o, i) {
        if (esOtro(o) && sel.indexOf(o) > -1) h += '<div class="otro"><input type="text" maxlength="300" data-q="' + id + '" data-otro="' + i + '" value="' + esc(otro[o] || '') + '" placeholder="' + esc(limpio(o)) + ': escriba cuál" aria-label="' + esc(limpio(o)) + '"></div>';
      });
    } else if (q.tipo === 'line') {
      h += '<div class="campo"><input type="text" maxlength="500" data-q="' + id + '" value="' + esc(v || '') + '" aria-label="' + esc(q.texto) + '"></div>';
    } else if (q.tipo === 'box') {
      h += '<div class="campo"><textarea rows="' + Math.max(3, q.lineas + 1) + '" maxlength="4000" data-q="' + id + '" aria-label="' + esc(q.texto) + '">' + esc(v || '') + '</textarea></div>';
    } else if (q.tipo === 'pair') {
      h += '<div class="par">' + q.campos.map(function (c, i) {
        var num = /^(Hoy|En los|Tranquilo|Normal|Lleno|Personas|Clientes|Servicios|Proveedores|Aprox\.)/.test(c);
        return '<div><label class="lab" for="p' + id + i + '">' + esc(c) + '</label><input type="text" id="p' + id + i + '" maxlength="200"' + (num ? ' inputmode="numeric"' : '') + ' data-q="' + id + '" data-k="' + esc(c) + '" value="' + esc((v && v[c]) || '') + '"></div>';
      }).join('') + '</div>';
    } else if (q.tipo === 'table') {
      var cols = q.columnas.filter(function (c) { return c !== '#'; });
      if (q.filas) {
        var conEtiqueta = q.columnas[0] !== '#';
        var colsCampo = conEtiqueta ? q.columnas.slice(1) : cols;
        h += q.filas.map(function (f) {
          var fv = (v && v[f]) || {};
          return '<div class="fila"><b>' + esc(conEtiqueta ? f : '#' + f) + '</b><div class="par">' + colsCampo.map(function (c) {
            return '<div><label class="lab">' + esc(c) + '</label><input type="text" maxlength="300" data-q="' + id + '" data-f="' + esc(f) + '" data-k="' + esc(c) + '" value="' + esc(fv[c] || '') + '" aria-label="' + esc(f + ', ' + c) + '"></div>';
          }).join('') + '</div></div>';
        }).join('');
      } else {
        var filas = (v && v.length) ? v : [{}, {}, {}];
        h += filas.map(function (fv, r) {
          return '<div class="fila"><b>' + esc(cols[0]) + ' ' + (r + 1) + '</b><div class="par">' + cols.map(function (c) {
            return '<div><label class="lab">' + esc(c) + '</label><input type="text" maxlength="300" data-q="' + id + '" data-r="' + r + '" data-k="' + esc(c) + '" value="' + esc(fv[c] || '') + '" aria-label="' + esc(c + ' ' + (r + 1)) + '"></div>';
          }).join('') + '</div></div>';
        }).join('');
        if (filas.length < 12) h += '<button class="btn txt mas" data-a="masFila" data-q="' + id + '">+ Agregar ' + esc(cols[0].toLowerCase()) + '</button>';
      }
    } else if (q.tipo === 'matrix') {
      h += q.filas.map(function (f, r) {
        var fv = (v && v[f]) || [];
        var nombreOtro = esOtro(f) ? '<input type="text" maxlength="120" style="margin-top:6px" data-q="' + id + '" data-motro="' + esc(f) + '" value="' + esc((v && v['_' + f]) || '') + '" placeholder="¿Qué puesto?" aria-label="Otro puesto">' : '';
        return '<div class="rol"><b>' + esc(limpio(f)) + '</b>' + nombreOtro + '<div class="chips">' + q.columnas.map(function (c, j) {
          return '<label class="chip"><input type="checkbox" data-q="' + id + '" data-mf="' + esc(f) + '" data-mc="' + j + '"' + (fv.indexOf(c) > -1 ? ' checked' : '') + '><span>' + esc(c) + '</span></label>';
        }).join('') + '</div></div>';
      }).join('');
    }
    return h + '</div>';
  }

  function revisar() {
    var faltan = C.secciones.filter(function (s) { return contadas(s) === 0; }).length;
    var h = '<main class="wrap"><div class="kicker">Último paso</div><h1 class="h1">Revise y envíe</h1>' +
      '<p class="lead">' + (faltan ? 'Hay ' + faltan + (faltan > 1 ? ' secciones' : ' sección') + ' sin contestar. Puede enviarlo así o regresar a completarlas.' : 'Contestó todas las secciones. ¡Gracias!') + '</p>' +
      '<div class="q" style="padding:6px 10px">' + C.secciones.map(itemSec).join('') + '</div>' +
      (S.error ? '<div class="aviso err" role="alert">' + esc(S.error) + '</div>' : '') +
      '<p class="guardado">Se envía a Luis con su nombre: ' + esc(S.nombre) + '.</p></main>' +
      '<div class="pie"><div class="wrap"><button class="btn" data-a="aUltima">Anterior</button><button class="btn pri" data-a="enviar"' + (S.enviando ? ' disabled' : '') + '>' + (S.enviando ? 'Enviando…' : (S.enviado ? 'Enviar de nuevo' : 'Enviar respuestas')) + '</button></div></div>';
    return h;
  }
  function itemSec(s, i) {
    var n = contadas(s), t = s.preguntas.length;
    return '<button class="it' + (n === t ? ' lleno' : '') + '" data-a="ir" data-i="' + i + '"><span class="num">' + s.n + '</span><span class="t">' + esc(s.titulo) + '</span><small>' + n + ' de ' + t + '</small></button>';
  }

  function listo() {
    return '<main class="wrap fin"><div class="ilus">' + ICON.listo + '</div><div class="kicker">Enviado</div><h1 class="h1">¡Gracias, ' + esc(S.nombre.split(' ')[0]) + '!</h1>' +
      '<p class="lead">Sus respuestas ya me llegaron. Con esto preparo la propuesta para revisarla juntos.</p>' +
      '<p class="lead" style="margin-top:14px">Si tiene a la mano su lista de servicios y precios, un ejemplo de corte de caja o su lista de proveedores, compártamelos por WhatsApp, sin datos de pacientes.</p>' +
      '<p style="margin-top:14px;font-weight:700">Luis</p>' +
      '<p style="margin-top:28px"><button class="btn" data-a="aRevisar">Ver o cambiar mis respuestas</button></p></main>';
  }

  function indice() {
    var h = '<div class="velo" data-a="cerrar"><div class="hoja" role="dialog" aria-modal="true" aria-label="Secciones"><h2>Secciones</h2>';
    var b = null;
    C.secciones.forEach(function (s, i) {
      if (s.bloque !== b) { b = s.bloque; var bl = C.bloques.filter(function (x) { return x.n === b; })[0]; h += '<div class="blk">Bloque ' + b + ' · ' + esc(bl.titulo) + '</div>'; }
      h += itemSec(s, i);
    });
    h += '<div style="margin-top:14px;display:flex;gap:10px"><button class="btn" style="flex:1" data-a="cerrar">Cerrar</button><button class="btn pri" style="flex:1" data-a="aRevisarIdx">Revisar y enviar</button></div></div></div>';
    var d = document.createElement('div'); d.id = 'indice'; d.innerHTML = h; document.body.appendChild(d);
    var f = d.querySelector('.it'); if (f) f.focus();
  }
  function cerrarIndice() { var d = document.getElementById('indice'); if (d) d.remove(); }

  // ---------- respuestas legibles para Luis
  function legible(q) {
    var v = val(q); if (v == null) return '';
    if (typeof v === 'string') return v.trim();
    if (q.tipo === 'checks') return (v.sel || []).map(function (o) { return esOtro(o) ? limpio(o) + ': ' + ((v.otro || {})[o] || '').trim() : o; }).join(' · ');
    if (q.tipo === 'pair') return q.campos.filter(function (c) { return String(v[c] || '').trim(); }).map(function (c) { return c + ': ' + v[c].trim(); }).join(' · ');
    if (q.tipo === 'table' && q.filas) return q.filas.filter(function (f) { return v[f]; }).map(function (f) {
      var par = Object.keys(v[f]).filter(function (k) { return (v[f][k] || '').trim(); }).map(function (k) { return k + ' ' + v[f][k].trim(); });
      return par.length ? f + ': ' + par.join(', ') : '';
    }).filter(Boolean).join(' · ');
    if (q.tipo === 'table') return (Array.isArray(v) ? v : []).map(function (fv) { return Object.keys(fv).filter(function (k) { return (fv[k] || '').trim(); }).map(function (k) { return k + ' ' + fv[k].trim(); }).join(', '); }).filter(Boolean).join(' · ');
    if (q.tipo === 'matrix') return q.filas.filter(function (f) { return (v[f] || []).length; }).map(function (f) {
      var n = esOtro(f) ? (v['_' + f] || 'Otro') : f; return n + ': ' + v[f].join(', ');
    }).join(' · ');
    return JSON.stringify(v);
  }

  function enviar() {
    var detalle = [];
    C.secciones.forEach(function (s) { s.preguntas.forEach(function (q) { detalle.push({ id: q.id, seccion: s.titulo, pregunta: q.texto, respuesta: legible(q) }); }); });
    var rol = legible(C.secciones[0].preguntas[0]);
    var cuerpo = { nombre: S.nombre.trim().slice(0, 120), rol: rol.slice(0, 300), version: VERSION, respuestas: { detalle: detalle, crudo: S.r, enviado: new Date().toISOString() } };
    S.enviando = true; S.error = null; pintar();
    if (!EN_VIVO) {
      setTimeout(function () { S.enviando = false; S.enviado = Date.now(); S.paso = 'listo'; guardar(); pintar(); }, 700);
      return;
    }
    fetch(SUPA.url + '/rest/v1/' + SUPA.tabla, {
      method: 'POST',
      headers: { apikey: SUPA.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(cuerpo)
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      S.enviando = false; S.enviado = Date.now(); S.paso = 'listo'; guardar(); pintar();
    }).catch(function () {
      S.enviando = false;
      S.error = 'No se pudo enviar. Revise su conexión y vuelva a tocar Enviar. Sus respuestas siguen guardadas en este dispositivo.';
      pintar();
    });
  }

  // ---------- eventos
  function ir(paso, idx) { cerrarIndice(); S.paso = paso; if (idx != null) S.idx = idx; S.error = null; guardar(); pintar(); }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var a = b.getAttribute('data-a');
    if (a === 'cerrar' && e.target !== b && b.classList.contains('velo')) return; // clic dentro de la hoja
    if (a === 'tutoSig') { if (S.tuto < 2) { S.tuto++; guardar(); pintar(); } else ir(S.nombre ? 'sec' : 'datos'); }
    else if (a === 'tutoAtras') { S.tuto = Math.max(0, S.tuto - 1); pintar(); }
    else if (a === 'tutoSaltar') ir(S.nombre ? 'sec' : 'datos');
    else if (a === 'aTuto') { S.tuto = 0; ir('tuto'); }
    else if (a === 'datosSig') {
      var n = (document.getElementById('nom').value || '').trim();
      if (!n) { document.getElementById('nomErr').textContent = 'Escriba su nombre para empezar.'; document.getElementById('nom').focus(); return; }
      S.nombre = n; ir('sec', S.idx || 0);
    }
    else if (a === 'secSig') { if (S.idx < C.secciones.length - 1) ir('sec', S.idx + 1); else ir('revisar'); }
    else if (a === 'secAtras') { if (S.idx > 0) ir('sec', S.idx - 1); else ir('datos'); }
    else if (a === 'indice') indice();
    else if (a === 'cerrar') cerrarIndice();
    else if (a === 'ir') ir('sec', Number(b.getAttribute('data-i')));
    else if (a === 'aRevisar' || a === 'aRevisarIdx') ir('revisar');
    else if (a === 'aUltima') ir('sec', C.secciones.length - 1);
    else if (a === 'enviar') { if (!S.enviando) enviar(); }
    else if (a === 'masFila') {
      var qid = b.getAttribute('data-q'), arr = S.r[qid] || [{}, {}, {}];
      arr.push({}); S.r[qid] = arr; guardar();
      var y = window.scrollY; pintar(); window.scrollTo(0, y);
    }
  });

  function pq(id) { for (var i = 0; i < C.secciones.length; i++) for (var j = 0; j < C.secciones[i].preguntas.length; j++) if (C.secciones[i].preguntas[j].id === id) return C.secciones[i].preguntas[j]; }

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.hasAttribute('data-demo')) {
      var n = document.querySelectorAll('[data-demo]:checked').length;
      document.getElementById('demoOk').textContent = n ? '¡Así de fácil! Puede marcar una o varias.' : '';
      return;
    }
    var id = t.getAttribute('data-q'); if (!id) return;
    var q = pq(id);
    if (t.hasAttribute('data-op')) {
      var o = q.opciones[Number(t.getAttribute('data-op'))];
      var v = S.r[id] || { sel: [], otro: {} };
      if (q.una) v.sel = t.checked ? [o] : [];
      else { v.sel = v.sel.filter(function (x) { return x !== o; }); if (t.checked) v.sel.push(o); v.sel.sort(function (a, b) { return q.opciones.indexOf(a) - q.opciones.indexOf(b); }); }
      S.r[id] = v; guardar();
      var habiaOtro = q.opciones.some(esOtro);
      if (habiaOtro) { // mostrar u ocultar el campo «Otro» sin perder la posición
        var y = window.scrollY; pintar(); window.scrollTo(0, y);
        if (esOtro(o) && t.checked) { var c = document.querySelector('[data-q="' + id + '"][data-otro]'); if (c) c.focus(); }
      }
    } else if (t.hasAttribute('data-mf')) {
      var f = t.getAttribute('data-mf'), col = q.columnas[Number(t.getAttribute('data-mc'))];
      var m = S.r[id] || {}; var lst = (m[f] || []).filter(function (x) { return x !== col; });
      if (t.checked) lst.push(col);
      m[f] = q.columnas.filter(function (c) { return lst.indexOf(c) > -1; }); S.r[id] = m; guardar();
    }
  });

  document.addEventListener('input', function (e) {
    var t = e.target, id = t.getAttribute('data-q'); if (!id) return;
    var q = pq(id), v = t.value;
    if (t.hasAttribute('data-otro')) { var o = q.opciones[Number(t.getAttribute('data-otro'))]; var x = S.r[id] || { sel: [], otro: {} }; x.otro = x.otro || {}; x.otro[o] = v; S.r[id] = x; }
    else if (t.hasAttribute('data-motro')) { var m = S.r[id] || {}; m['_' + t.getAttribute('data-motro')] = v; S.r[id] = m; }
    else if (q.tipo === 'line' || q.tipo === 'box') S.r[id] = v;
    else if (q.tipo === 'pair') { var p = S.r[id] || {}; p[t.getAttribute('data-k')] = v; S.r[id] = p; }
    else if (q.tipo === 'table' && t.hasAttribute('data-f')) { var tb = S.r[id] || {}; var f = t.getAttribute('data-f'); tb[f] = tb[f] || {}; tb[f][t.getAttribute('data-k')] = v; S.r[id] = tb; }
    else if (q.tipo === 'table') { var arr = S.r[id] || [{}, {}, {}]; var r = Number(t.getAttribute('data-r')); while (arr.length <= r) arr.push({}); arr[r][t.getAttribute('data-k')] = v; S.r[id] = arr; }
    guardar();
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarIndice(); });
  window.addEventListener('pagehide', function () { try { localStorage.setItem(LLAVE, JSON.stringify(S)); } catch (e) { /* nada */ } });

  S.enviando = false;
  pintar();
})();

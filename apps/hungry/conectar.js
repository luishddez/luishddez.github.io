/* Hungry · Armar el régimen: funciona SIN IA (con tus datos, gustos y alergias) y, si quieres, se afina con TU Claude
   copiando y pegando (no hace falta llave ni cuenta de nadie más). */
(function () {
  const { $, esc, A, AM, r0, toast, perfil, gustos, alergias, bloqueado, nut } = window.HG;
  const S = () => HG.sub;
  const volver = `<button class="ghost" data-a="dsec" data-s="">‹ Volver</button>`;
  const macros = i => i.reduce((q, [id, g]) => { const n = nut(id, g); return { k: q.k + n.k, pr: q.pr + n.pr }; }, { k: 0, pr: 0 });
  const verPropuesta = () => { HG.tab = 'regimen'; S().rgmodo = 'plan'; S().rgver = 'prop'; S().dsec = null; window.scrollTo(0, 0); HG.render(); };

  // La conversación con Claude que ya existía (modo avanzado) se conserva en su propia sección
  HG.dsecs.claude = HG.dsecs.regimen;

  // ---------- sección «Mi régimen» ----------
  HG.dsecs.regimen = function () {
    const p = perfil(), m = HG.metas(p), prop = HDB.hijos('comida/plan_propuesto').filter(x => x && x.id), act = HG.plan();
    const sols = HDB.hijos('comida/solicitudes').length;
    let h = `${volver}<h1>Mi régimen</h1>`;
    if (act.length) h += `<div class="card" style="background:var(--ac2)"><b>✅ Régimen activo · ${act.length} comidas</b><div class="nota">Míralo y edítalo en la pestaña Régimen. Si quieres, creo tu alacena con los ingredientes y tú marcas lo que sí tienes.</div><div class="row" style="margin-top:8px"><button class="sm" data-a="alregimen">Crear mi alacena desde el régimen</button></div></div>`;
    if (!m) return h + `<div class="card"><b>Primero cuéntame de ti</b><div class="nota">Con tu edad, peso, estatura y objetivo calculo tus calorías y tu proteína.</div><button class="pri" data-a="dsec" data-s="datos" style="margin-top:8px">Llenar mis datos</button></div>`;
    h += `<div class="card" style="background:var(--ac2)"><b>${m.kcal} kcal · ${m.prot} g de proteína al día</b><div class="nota">Calculado con tus datos y tu objetivo.</div></div>`;
    h += `<div class="card"><b>1 · Armarlo con Hungry</b><div class="nota" style="margin:4px 0 8px">Usa tus datos, tus alergias y lo que marcaste en «Mis gustos» (lo excluido nunca aparece). Prefiere lo que ya tienes en la alacena. Sin internet y sin IA.</div><div class="row"><button class="pri sp" data-a="armar">${prop.length ? 'Volver a armarlo' : 'Armar mi régimen'}</button>${prop.length ? '<button data-a="rgprop">Ver propuesta</button>' : ''}</div></div>`;
    h += `<div class="card"><b>2 · Afinarlo con tu Claude <span class="mut">(opcional)</span></b><div class="nota" style="margin:4px 0 8px">¿Usas Claude? Copia un mensaje con tus datos, pégalo en tu Claude, y pega aquí lo que te conteste. Hungry revisa que todo sea válido y lo deja como propuesta: nada cambia hasta que tú lo uses.</div><div class="row"><button class="sm" data-a="clcopiar">📋 Copiar mensaje para mi Claude</button></div><textarea id="cl-resp" rows="5" placeholder="Pega aquí la respuesta de tu Claude (el bloque con llaves { })" style="width:100%;box-sizing:border-box;margin-top:10px;border-radius:12px;border:1px solid var(--br);background:var(--card);color:inherit;padding:10px;font:inherit"></textarea><div id="cl-m" class="nota" style="min-height:18px"></div><button class="sm" data-a="clcargar">Cargar respuesta de mi Claude</button></div>`;
    if (prop.length) h += `<div class="card" style="border-color:var(--warn)"><b>¿Usar este régimen?</b><div class="nota">Será tu régimen activo. Si ya tenías uno, guardo antes una copia por si quieres regresar. Después puedes editarlo en la pestaña Régimen.</div><div class="row" style="margin-top:8px"><button class="pri" data-a="usarreg">Usar este régimen</button>${HDB.hijos('comida/regimen_respaldo').length ? '<button data-a="volverreg">Regresar al anterior</button>' : ''}</div></div>`;
    if (sols) h += `<div class="card"><b>Conversación con Claude (avanzado)</b><div class="nota">Tu entrevista a fondo enviada a Claude y sus respuestas.</div><button class="sm ghost" data-a="dsec" data-s="claude" style="margin-top:6px">Abrir</button></div>`;
    return h;
  };
  HG.acc.rgprop = () => verPropuesta();

  // «Armar» (dieta.js) ya guarda la propuesta: aquí solo se limpia la nota de Claude y se lleva a verla
  const armarOriginal = HG.acc.armar;
  HG.acc.armar = () => {
    if (!HG.metas(perfil())) { toast('Primero llena Mis datos'); return; }
    const prev = HDB.hijos('comida/plan_propuesto').length;
    armarOriginal();
    const nueva = HDB.hijos('comida/plan_propuesto').filter(x => x && x.id);
    if (!nueva.length) return;
    HDB.del('comida/propuesta_info/actual');
    if (nueva.every(x => !(x.opciones || []).length)) { toast('Marca más alimentos con 👍 para poder armarlo'); return; }
    toast(prev ? 'Propuesta nueva lista' : 'Propuesta lista: revísala'); verPropuesta();
  };
  const usarOriginal = HG.acc.usarreg;
  HG.acc.usarreg = async () => { await usarOriginal(); if (!HDB.hijos('comida/plan_propuesto').length) { HDB.del('comida/propuesta_info/actual'); S().rgver = ''; } };

  // ---------- mensaje para tu Claude ----------
  function mensaje() {
    const p = perfil(), m = HG.metas(p), g = gustos(), nom = id => (AM[id] || {}).n || id;
    const si = Object.keys(g).filter(k => g[k] === 'si').map(nom), no = Object.keys(g).filter(k => g[k] === 'no').map(nom);
    const cat = A.filter(a => !bloqueado(a)).map(a => `${a.id}|${a.n}|${r0(a.k)} kcal|${Math.round(a.pr * 10) / 10} g prot (por 100 g)`).join('\n');
    const dat = [`Sexo: ${p.sexo === 'h' ? 'hombre' : 'mujer'}`, `Edad: ${p.edad || '?'} años`, `Peso: ${p.peso || '?'} kg`, `Estatura: ${p.estatura || '?'} cm`, `Objetivo: ${p.objetivo || '?'} (ritmo ${p.ritmo || 'normal'})`, `Actividad: ${p.actividad || '?'}`, `Días de gym por semana: ${p.dias_gym != null ? p.dias_gym : '?'}${p.hora_gym ? ' (hora ' + p.hora_gym + ')' : ''}`, `Comidas al día: ${p.comidas || 4}`, `Se levanta: ${/^(\d{1,2}):/.test(p.despertar || '') && +p.despertar.split(':')[0] < 13 ? p.despertar : 'no indicado'}`, `Cocina: ${p.cocina || '?'}`, `Alergias/intolerancias: ${(p.alergias || []).join(', ') || 'ninguna'}`, `Condiciones de salud: ${p.condiciones || 'ninguna indicada'}`, `Medicamentos: ${p.medicamentos || 'ninguno indicado'}`].join('\n');
    return `Eres un nutriólogo cuidadoso. Voy a usar tu respuesta en mi app Hungry. Si te falta información importante, primero hazme tus preguntas (máximo 6) y espera mi respuesta. Si tomo medicamentos o tengo una condición de salud, dímelo en "razon" y recomiéndame validar el plan con mi médico o nutriólogo.

MIS DATOS
${dat}
${m ? `Meta calculada por la app: ${m.kcal} kcal, ${m.prot} g de proteína, ${m.carb} g de carbohidratos, ${m.grasa} g de grasa por día.` : ''}

ALIMENTOS QUE ME GUSTAN (úsalos de preferencia): ${si.join(', ') || 'no he marcado'}
ALIMENTOS QUE NO QUIERO (nunca los uses): ${no.join(', ') || 'ninguno'}

QUÉ DEBES HACER
Arma mi régimen con ${p.comidas || 4} comidas${+p.dias_gym > 0 ? ' (incluye una "previa" al gym solo en días de entrenamiento)' : ''}. Cada comida debe tener de 3 a 5 opciones distintas, con ingredientes en gramos, y debe cuadrar con mi meta de calorías y proteína. Usa ÚNICAMENTE ingredientes de la lista de abajo (copia el id exacto). Para carnes y pescados, los gramos son en crudo.

Responde AL FINAL con un solo bloque de código JSON, sin texto dentro del bloque, con esta forma exacta:
{"comidas":[{"id":"desayuno","comida":"Desayuno","hora":"8:30","dias":"todos","minimo":"versión mínima si no hay tiempo","nota":"consejo corto","opciones":[{"n":"Nombre del platillo","i":[["id-del-alimento",150],["otro-id",40]]}]}],"resumen":"2 frases de lo que entendiste de mí","razon":"por qué este plan, y avisos de salud si aplica"}
Valores de "id" de comida: desayuno, comida, previa, cena, colacion. "dias": "todos" o "gym".

LISTA DE ALIMENTOS PERMITIDOS (id|nombre|valores por 100 g)
${cat}`;
  }
  HG.acc.clcopiar = async () => {
    const t = mensaje();
    try { await navigator.clipboard.writeText(t); toast('Copiado. Pégalo en tu Claude'); return; } catch (e) { }
    HG.abrir(`<h2>Mensaje para tu Claude</h2><div class="nota">Selecciona todo, cópialo y pégalo en tu Claude.</div><textarea readonly rows="12" style="width:100%;box-sizing:border-box;border-radius:12px;border:1px solid var(--br);background:var(--card);color:inherit;padding:10px;font-size:12px" onclick="this.select()">${esc(t)}</textarea><div class="row" style="margin-top:10px"><button class="pri sp" data-a="edcancel">Listo</button></div>`);
  };

  // ---------- cargar lo que contestó tu Claude (con validación) ----------
  function extraeJSON(txt) {
    const bloque = txt.match(/```(?:json)?\s*([\s\S]*?)```/i), c = bloque ? bloque[1] : txt, a = c.indexOf('{'), b = c.lastIndexOf('}');
    if (a < 0 || b <= a) throw new Error('No encontré el bloque con llaves { }. Pega la respuesta completa.');
    return JSON.parse(c.slice(a, b + 1));
  }
  const MOM = { desayuno: 'Desayuno', comida: 'Comida', previa: 'Previa al gym', cena: 'Cena', colacion: 'Colación' };
  HG.acc.clcargar = () => {
    const cajita = $('#cl-m'), txt = ($('#cl-resp').value || '').trim(), dice = (t, ok) => { cajita.textContent = t; cajita.style.color = ok ? 'var(--ok)' : 'var(--bad)'; };
    if (!txt) return dice('Pega primero la respuesta de tu Claude.', false);
    let J; try { J = extraeJSON(txt); } catch (e) { return dice(/JSON/.test(e.message) ? 'La respuesta no tiene el formato esperado (JSON inválido). Pídele a tu Claude que repita solo el bloque JSON.' : e.message, false); }
    if (!Array.isArray(J.comidas) || !J.comidas.length) return dice('No vi la lista de comidas ("comidas"). Pídele a tu Claude que siga el formato del mensaje.', false);
    const avisos = [], out = [], usados = new Set();
    J.comidas.forEach((c, ix) => {
      const ops = (Array.isArray(c.opciones) ? c.opciones : []).map((o, k) => {
        const items = (Array.isArray(o.i) ? o.i : []).map(x => [String(x[0]), Number(x[1])]).filter(([id, g]) => {
          if (!AM[id]) { avisos.push(`«${id}» no existe en el catálogo`); return false; }
          if (bloqueado(AM[id])) { avisos.push(`quité ${AM[id].n} (excluido o alergia)`); return false; }
          return g > 0 && g <= 2000;
        }).map(([id, g]) => [id, Math.round(g)]);
        return items.length ? { id: (String(o.n || 'op').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24) || 'op') + '-' + k, n: String(o.n || 'Opción ' + (k + 1)).slice(0, 80), i: items } : null;
      }).filter(Boolean);
      if (!ops.length) { avisos.push(`«${c.comida || c.id}» no trajo opciones válidas`); return; }
      let id = String(c.id || '').toLowerCase().replace(/[^a-z0-9]/g, '') || 'comida' + ix; while (usados.has(id)) id += 'b'; usados.add(id);
      const ms = ops.map(o => macros(o.i)), n = ms.length;
      out.push({ id, orden: out.length + 1, comida: String(c.comida || MOM[id] || 'Comida').slice(0, 40), hora: /^\d{1,2}:\d{2}$/.test(String(c.hora || '')) ? String(c.hora) : '14:00', dias: c.dias === 'gym' ? 'gym' : 'todos', kcal: Math.round(ms.reduce((s, q) => s + q.k, 0) / n / 10) * 10, proteina_g: r0(ms.reduce((s, q) => s + q.pr, 0) / n), minutos: 15, minimo: String(c.minimo || '').slice(0, 140), nota: String(c.nota || '').slice(0, 200), origen: 'Claude (pegado)', opciones: ops,
        que_lleva: ops.map((o, j) => 'ABCDEFG'[j] + '. ' + o.n + ': ' + o.i.map(([x, g]) => g + ' g de ' + AM[x].n.toLowerCase().replace(/ \((cruda|crudo)\)/, '')).join(' + ') + ' (' + r0(macros(o.i).k) + ' kcal)').join('\n') });
    });
    if (!out.length) return dice('Ninguna comida tenía ingredientes válidos. ' + avisos.slice(0, 3).join('; '), false);
    HDB.hijos('comida/plan_propuesto').forEach(x => x && x.id && HDB.del('comida/plan_propuesto/' + x.id));
    out.forEach(x => HDB.set('comida/plan_propuesto/' + x.id, x));
    HDB.set('comida/propuesta_info/actual', { id: 'actual', origen: 'Claude (pegado)', resumen: String(J.resumen || '').slice(0, 600), razon: String(J.razon || '').slice(0, 1500), avisos: avisos.slice(0, 8), ts: Date.now() });
    toast(avisos.length ? 'Cargada (con ' + avisos.length + ' ajustes). Revísala' : 'Propuesta de tu Claude cargada'); verPropuesta();
  };
})();

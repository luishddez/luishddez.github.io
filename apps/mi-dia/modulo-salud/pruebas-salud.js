// Pruebas de la capa de datos de Salud (Fase 4). Datos INVENTADOS. Ejecutar: node apps/mi-dia/modulo-salud/pruebas-salud.js
const S = require('../salud-datos.js');
let ok = 0, mal = 0;
const t = (n, c) => { if (c) ok++; else { mal++; console.log('FALLA:', n); } };
const eq = (n, a, b) => t(n + ' → ' + JSON.stringify(a), JSON.stringify(a) === JSON.stringify(b));
const hoy = '2026-11-30';
// palabra clave
t('Psicóloga con acento y mayúscula', S.esCita('Cita con la PSICÓLOGA'));
t('psicologa sin acento', S.esCita('psicologa Ana'));
t('otro título no cuenta', !S.esCita('Dentista 5pm'));
t('título vacío o nulo', !S.esCita('') && !S.esCita(null));
// citas del calendario
const ev = [{ titulo: 'Psicóloga', fecha: '2026-11-20' }, { titulo: 'Psicóloga', fecha: '2026-12-05' }, { titulo: 'Psicóloga', fecha: hoy, inicio: '16:00', fin: '17:00' }, { titulo: 'Gym', fecha: '2026-11-25' }];
eq('antes de la hora de hoy', S.citasCalendario(ev, hoy, '15:00'), ['2026-11-20']);
eq('después de la hora de hoy', S.citasCalendario(ev, hoy, '17:30').sort(), ['2026-11-20', hoy]);
eq('futuras no cuentan', S.citasCalendario([{ titulo: 'psicologa', fecha: '2026-12-05' }], hoy, '23:00'), []);
eq('sin lista', S.citasCalendario(null, hoy, '10:00'), []);
// unir y frecuencia
eq('unir sin duplicar y ordenar', S.unirCitas(['2026-11-20', '2026-11-10'], ['2026-11-20', '2026-11-25']), ['2026-11-10', '2026-11-20', '2026-11-25']);
eq('unir descarta fechas inválidas', S.unirCitas(['x', '2026-11-20'], [null]), ['2026-11-20']);
const rc = S.resumenCitas(['2026-10-15', '2026-11-10', '2026-11-25'], hoy);
eq('citas 30 días', rc, { total30: 2, ultima: '2026-11-25', diasDesdeUltima: 5 });
eq('sin citas', S.resumenCitas([], hoy), { total30: 0, ultima: null, diasDesdeUltima: null });
eq('límite 30 días (día 29 cuenta, día 30 no)', S.resumenCitas(['2026-11-01', '2026-10-31'], hoy).total30, 1);
// línea de citas
eq('línea: solo 90 días, con días atrás', S.lineaCitas(['2026-08-01','2026-10-15','2026-11-25','2026-12-02'], hoy), [{fecha:'2026-10-15',hace:46},{fecha:'2026-11-25',hace:5}]);
eq('línea vacía', S.lineaCitas(null, hoy), []);
// frescura
eq('hoy', S.frescura(hoy, hoy), 'hoy'); eq('ayer', S.frescura('2026-11-29', hoy), 'ayer'); eq('viejo', S.frescura('2026-11-20', hoy), 'viejo'); eq('sin', S.frescura(null, hoy), 'sin');
eq('cambio de mes', S.frescura('2026-10-31', '2026-11-01'), 'ayer');
// peso reciente
const ts = Date.parse('2026-11-28T12:00:00');
const pr = S.pesoReciente({ peso: { kg: 80, fecha: '2026-11-29' } }, { peso: 82, ts });
eq('gana el más reciente (Temple)', [pr.kg, pr.origen], [80, 'Temple']);
const pr2 = S.pesoReciente({ peso: { kg: 80, fecha: '2026-11-20' } }, { peso: 82, ts });
eq('gana el más reciente (Hungry)', [pr2.kg, pr2.origen], [82, 'Hungry']);
eq('sin pesos', S.pesoReciente(null, {}), null);
// perfil de figura
const pf = S.perfilFigura({ sexo: 'm', estatura: 165, peso: 60, edad: 30, ts }, null);
t('perfil completo no es neutra', !pf.neutra && pf.sexo === 'm' && pf.cm === 165 && pf.kg === 60 && pf.edad === 30);
const pn = S.perfilFigura({ estatura: '', peso: 70 }, null);
t('faltan sexo y estatura → neutra', pn.neutra && pn.faltan.join() === 'sexo,estatura');
t('sin perfil → neutra sin romper', S.perfilFigura(null, null).neutra);
// avance y frescura
const H = { fecha: hoy, kcal_hoy: 1200, meta_kcal: 2400, prot_hoy: 60, meta_prot: 120, agua_ml: 1500, meta_agua_ml: 3000 };
const T = { actualizado: Date.parse('2026-11-30T10:00:00'), hoy_entrenaste: true, sesiones_semana: 2, dias_semana: 3 };
const a = S.avance(H, T, hoy);
t('avance hoy', a.comida === 0.5 && a.proteina === 0.5 && a.agua === 0.5 && a.entreno.hoy === true);
const av = S.avance({ ...H, fecha: '2026-11-29' }, { ...T, actualizado: Date.parse('2026-11-29T10:00:00') }, hoy);
t('dato de ayer NO decide la figura', av.comida === null && av.agua === null && av.entreno === null && av.frescuraHungry === 'ayer');
t('sin meta_agua_ml → agua null (no inventa)', S.avance({ ...H, meta_agua_ml: undefined }, T, hoy).agua === null);
t('sin nada no revienta', S.avance(null, null, hoy).comida === null);
// lectura
eq('lectura de hoy', S.lectura(H, T, hoy), ['Llevas 1,200 de 2,400 kcal y 1.5 L de agua.', 'Hoy ya entrenaste · 2 de 3 esta semana']);
eq('lectura sin datos', S.lectura(null, null, hoy), ['Abre Hungry para ver tu comida y agua.']);
t('lectura de ayer lo dice', S.lectura({ ...H, fecha: '2026-11-29' }, null, hoy)[0].includes('de ayer'));
// privacidad: lo único que se escribe es la fecha
let escrito = null; global.SB = { guardar: async (p, d) => { escrito = [p, d]; }, borrar: async p => { escrito = ['borra', p]; } };
(async () => {
  await S.marcarCita('2026-11-30');
  eq('botón guarda solo la fecha', escrito, ['salud/citas/2026-11-30', { id: '2026-11-30', fecha: '2026-11-30' }]);
  await S.deshacerCita('2026-11-30');
  eq('deshacer borra ese documento', escrito, ['borra', 'salud/citas/2026-11-30']);
  console.log(mal ? `✗ ${mal} fallan, ${ok} pasan` : `✓ ${ok} pruebas pasan`); process.exit(mal ? 1 : 0);
})();

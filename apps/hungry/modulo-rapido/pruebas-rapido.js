// Pruebas del registro rápido (Fase 4). Datos INVENTADOS. Ejecutar: node apps/hungry/modulo-rapido/pruebas-rapido.js
global.window = global;
require('../alimentos.js');
const R = require('../rapido-datos.js');
let ok = 0, mal = 0;
const t = (n, c) => { if (c) ok++; else { mal++; console.log('FALLA:', n); } };
const eq = (n, a, b) => t(n + ' → ' + JSON.stringify(a), JSON.stringify(a) === JSON.stringify(b));
const cerca = (n, a, b, tol) => t(n + ' → ' + a + ' (esperado ' + b + ' ±' + tol + ')', Math.abs(a - b) <= tol);
const cat = R.catalogo();

// catálogo con gramos por unidad
t('303 alimentos', Object.keys(cat).length === 303);
t('todos con gu y un', Object.values(cat).every(a => a.gu > 0 && a.un));
eq('jamón: 20 g por rebanada', [cat['jamon-pavo'].gu, cat['jamon-pavo'].un], [20, 'rebanada']);
eq('tortilla de maíz: 30 g', [cat['tortilla-maiz'].gu, cat['tortilla-maiz'].un], [30, 'tortilla']);
eq('huevo: 50 g, unidad huevo', [cat['huevo'].gu, cat['huevo'].un], [50, 'huevo']);
t('todas las familias existen en el catálogo', Object.values(R.FAMILIAS).every(l => l.every(i => cat[i])));

// el ejemplo de Luis
const ej = [{ id: 'huevo-revuelto', qty: 4 }, { id: 'jamon-pavo', qty: 3 }, { id: 'tortilla-maiz', qty: 4 }];
const c1 = R.calcular(ej, cat, []);
cerca('ejemplo kcal (huevo revuelto)', c1.k, 623, 3); cerca('ejemplo proteína', c1.pr, 36, 1);
const c2 = R.calcular([{ id: 'huevo', qty: 4 }, ej[1], ej[2]], cat, []);
cerca('ejemplo con huevo crudo', c2.k, 611, 3);
const c3 = R.calcular([ej[0], { id: 'jamon-cerdo', qty: 3 }, ej[2]], cat, []);
cerca('ejemplo con jamón de cerdo', c3.k, 657, 4);
t('3 alimentos reconocidos, ninguno sin reconocer', c1.items.length === 3 && c1.sinReconocer.length === 0);

// no inventar
const c4 = R.calcular([{ id: 'cosa-que-no-existe', qty: 2 }, { id: 'jamon-pavo', qty: 3 }, { id: 'tortilla-maiz', qty: 0 }, { id: 'huevo', qty: -1 }, null], cat, []);
cerca('lo desconocido o sin cantidad no suma', c4.k, 64, 1); t('quedan 4 sin reconocer', c4.sinReconocer.length === 4);
t('todo desconocido → error, sin registro', !!R.construirRegistro([{ id: 'x', qty: 1 }], 'extra', cat, [], new Date()).error);
t('bandeja vacía → error', !!R.construirRegistro([], 'extra', cat, [], new Date()).error);

// alimentos propios
const np = R.nuevoPropio({ n: ' Barra de proteína ', pl: '1 barra', k: '210', pr: '20' }, 1700000000000);
t('propio válido', np.propio && np.propio.n === 'Barra de proteína' && np.propio.k === 210 && np.propio.pr === 20 && np.propio.pl === '1 barra');
t('propio sin nombre → error', R.nuevoPropio({ n: '  ', k: 100 }).error === 'Falta el nombre');
t('propio sin calorías → error', R.nuevoPropio({ n: 'Algo', k: 0 }).error === 'Faltan las calorías');
const cp = R.calcular([{ propio: np.propio.id, qty: 2 }, { propio: 'no-existe', qty: 1 }], cat, [np.propio]);
t('propio ×2 suma 420 kcal y el que no existe no suma', cp.k === 420 && cp.sinReconocer.length === 1);

// momento por la hora
const plan = [{ id: 'desayuno', hora: '08:30' }, { id: 'comida', hora: '14:00' }, { id: 'cena', hora: '20:00' }];
eq('7:50 → desayuno', R.momentoPorHora(plan, '07:50'), 'desayuno'); eq('13:10 → comida', R.momentoPorHora(plan, '13:10'), 'comida');
eq('18:30 → cena', R.momentoPorHora(plan, '18:30'), 'cena'); eq('sin plan → extra', R.momentoPorHora([], '12:00'), 'extra');
eq('hora inválida → extra', R.momentoPorHora(plan, 'x'), 'extra');

// registro con el formato de Hungry
const ahora = new Date(2026, 10, 30, 8, 45, 12);
const rr = R.construirRegistro(ej, 'desayuno', cat, [], ahora);
const reg = rr.registro;
t('mismas claves que el registro de Hungry', ['id', 'fecha', 'hora', 'ts', 'momento', 'aprox', 'origen', 'nombre', 'kcal', 'prot', 'carb', 'grasa', 'items'].every(k => k in reg));
t('id con fecha y hora', /^2026-11-30-084512-\d{2}$/.test(reg.id)); eq('fecha y hora', [reg.fecha, reg.hora], ['2026-11-30', '08:45']);
t('aproximado y de origen rápido', reg.aprox === true && reg.origen === 'rapido' && reg.momento === 'desayuno');
eq('nombre legible', reg.nombre, 'Huevo revuelto ×4, Jamón de pavo ×3, Tortilla de maíz ×4');
t('items con unidad y gramos', JSON.stringify(reg.items[1]) === JSON.stringify({ id: 'jamon-pavo', nombre: 'Jamón de pavo', cantidad: 3, unidad: 'rebanada', gramos: 60 }));
t('el registro no lleva texto libre ni datos personales', Object.keys(reg).every(k => ['id', 'fecha', 'hora', 'ts', 'momento', 'aprox', 'origen', 'nombre', 'kcal', 'prot', 'carb', 'grasa', 'items'].includes(k)));

// memoria
let h = R.aprender(null, [{ id: 'jamon-cerdo', qty: 2 }, { id: 'tortilla-maiz', qty: 4 }, { id: 'huevo-frito', qty: 3 }, { propio: np.propio.id, qty: 1 }], 'desayuno', 5);
eq('recuerda la variante elegida', R.varianteDe(h, 'jamon-pavo'), 'jamon-cerdo');
eq('recuerda la cantidad', R.cantidadDe(h, 'tortilla-maiz'), 4); eq('cantidad por defecto 1', R.cantidadDe(h, 'aguacate'), 1);
eq('familia del huevo recuerda el frito', R.varianteDe(h, 'huevo-revuelto'), 'huevo-frito');
t('los propios no se guardan en hábitos', !('p' + 1 in h.cantidad) && !Object.keys(h.cantidad).some(k => k.startsWith('p') && !cat[k]));
h = R.aprender(h, [{ id: 'tortilla-maiz', qty: 3 }], 'desayuno', 6);
eq('masUsados: lo más repetido primero, variante recordada', R.masUsados(h, 'desayuno', 3, ['jamon-pavo', 'aguacate']), ['tortilla-maiz', 'jamon-cerdo', 'huevo-frito']);
eq('masUsados sin historial usa la base', R.masUsados(null, 'cena', 2, ['aguacate', 'nopal', 'manzana']), ['aguacate', 'nopal']);
t('aprender no modifica el original', R.cantidadDe(R.aprender(h, [{ id: 'jamon-pavo', qty: 9 }], 'x', 1), 'jamon-pavo') === 9 && R.cantidadDe(h, 'jamon-pavo') === 1);
const hdatos = JSON.stringify(h);
t('hábitos: solo ids y números (sin texto libre)', !/Luis|Barra|nombre/i.test(hdatos));

// guardado en la cuenta (HDB simulado)
const docs = {};
global.HDB = { set: (p, d) => { docs[p] = d; }, get: p => docs[p], del: p => { delete docs[p]; }, hijos: pre => Object.keys(docs).filter(p => p.startsWith(pre + '/') && p.split('/').length === pre.split('/').length + 1).map(p => docs[p]) };
const gp = R.guardarPropio({ n: 'Barra', k: 200, pr: 15 });
t('guardarPropio escribe comida/propios/*', gp.propio && docs['comida/propios/' + gp.propio.id].n === 'Barra');
const g = R.guardar([{ id: 'huevo-revuelto', qty: 4 }, { propio: gp.propio.id, qty: 1 }], 'desayuno');
const rutas = Object.keys(docs).sort();
t('guardar escribe registro, hábitos y propios', rutas.some(p => p.startsWith('comida/registro/')) && rutas.includes('comida/habitos/datos'));
t('el registro guardado incluye el propio', docs['comida/registro/' + g.registro.id].kcal === 298 + 200);
R.deshacer(g.registro.id);
t('deshacer borra solo ese registro', !Object.keys(docs).some(p => p.startsWith('comida/registro/')) && !!docs['comida/habitos/datos']);
const rutasPermitidas = Object.keys(docs).every(p => /^comida\/(registro|propios)\/.+$|^comida\/habitos\/datos$/.test(p));
t('solo se escribe en las 3 rutas autorizadas', rutasPermitidas);
t('guardar sin alimentos reconocidos no escribe nada', (() => { const antes = Object.keys(docs).length; const r = R.guardar([{ id: 'x', qty: 1 }], 'extra'); return !!r.error && Object.keys(docs).length === antes; })());

// todo el catálogo se puede contar
t('los 303 alimentos se calculan con 1 unidad', Object.values(cat).every(a => R.calcItem({ id: a.id, qty: 1 }, cat, []) !== null));
t('1 unidad = gramos por unidad × kcal/100 g', Object.values(cat).every(a => Math.abs(R.calcItem({ id: a.id, qty: 1 }, cat, []).k - a.k * a.gu / 100) < 0.01));

console.log(mal ? `✗ ${mal} fallan, ${ok} pasan` : `✓ ${ok} pruebas pasan`); process.exit(mal ? 1 : 0);

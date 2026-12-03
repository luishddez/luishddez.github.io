// Pruebas del analizador de notas (Fase 6). Correr con: node apps/mi-dia/modulo-notas/pruebas-notas.js
// Fecha fija: lunes 2026-11-30, 13:00. Solo frases genéricas (el repositorio es público).
const P = require('../notas-parse.js');
const ahora = new Date(2026, 10, 30, 13, 0);
const casos = [
  ['llamar al proveedor mañana a las 5pm 20 min', { fecha: '2026-12-01', hora: '17:00', minutos: 20, titulo: 'Llamar al proveedor', dudas: 0 }],
  ['idea: curso de implantes', { tipo: 'idea', titulo: 'Curso de implantes', fecha: '', dudas: 0 }],
  ['revisar reporte mensual', { fecha: '', hora: '', titulo: 'Revisar reporte mensual', dudas: 0 }],
  ['pagar luz el 5', { fecha: '2026-12-05', titulo: 'Pagar luz' }],
  ['reunión urgente viernes 10', { fecha: '2026-12-04', prioridad: 1, dudas: 1, posible_evento: true }],
  ['comprar café', { fecha: '', hora: '', minutos: 30, prioridad: 3, tipo: 'tarea', trabajo: false, dudas: 0 }],
  ['trabajo: preparar presentación para MegaGen', { tipo: 'tarea', area: 'Profesional', trabajo: true, dudas: 0 }],
  ['enviar reporte a MegaGen mañana', { tipo: 'tarea', area: 'Profesional', trabajo: true, fecha: '2026-12-01', dudas: 0 }],
  ['proyecto contenido de redes', { dudas: 1 }],
  ['en 3 días revisar contrato', { fecha: '2026-12-03', titulo: 'Revisar contrato' }],
  ['ayer pagar renta', { fecha: '', dudas: 1 }],
  ['   ', { titulo: '' }],
  ['llamar a mamá por la mañana', { fecha: '' }],
  ['entregar el 15 de diciembre 1 hora', { fecha: '2026-12-15', minutos: 60 }],
  ['estudiar a las 9 de la noche', { hora: '21:00', dudas: 0 }],
  ['p1 pagar tarjeta hoy a las 18:30', { fecha: '2026-11-30', hora: '18:30', prioridad: 1 }],
  ['pasado mañana comprar pan', { fecha: '2026-12-02' }],
  ['revisar contrato el lunes', { fecha: '2026-12-07' }],
];
let mal = 0;
for (const [txt, esp] of casos) {
  const r = P.analizar(txt, ahora, ['Yo', 'Profesional']); r.dudas = r.dudas.length;
  const fallas = Object.keys(esp).filter(k => r[k] !== esp[k]);
  if (fallas.length) { mal++; console.log('❌', JSON.stringify(txt), fallas.map(k => `${k}: esperaba ${JSON.stringify(esp[k])}, salió ${JSON.stringify(r[k])}`).join(' | ')); }
  else console.log('✅', JSON.stringify(txt));
}
console.log(mal ? `\n${mal} caso(s) fallaron` : `\nTodos los ${casos.length} casos pasaron`);
process.exit(mal ? 1 : 0);

// Nota: lee apps/temple/index.html; solo pasa cuando la rama de Temple (resumen/temple) ya esta en main.
// prueba de calcResumen con datos inventados: extrae las funciones reales de Temple
const fs=require('fs'); const s=fs.readFileSync(require('path').join(__dirname,'..','..','apps','temple','index.html'),'utf8');
const grab=(re)=>{const m=s.match(re); if(!m) throw new Error('falta '+re); return m[0]};
const src=[ "const DAY=864e5; const DAY_COL={};", "const pad=n=>String(n).padStart(2,'0');",
 grab(/const dstr=d=>\{[^\n]*\}/), grab(/const weekStart=t=>\{[^\n]*\}/),
 grab(/const DEF_DAYS=\{[^\n]*\};/), "let DAYS={};", grab(/function applyDays\(\)\{[^\n]*\}/), grab(/const fixedDays=\(\)=>[^\n]*;/),
 "const sessList=()=>Object.values(S.sessions).sort((a,b)=>a.start-b.start);",
 grab(/function nextDay\(\)\{[\s\S]*?\r?\n\}/),
 s.slice(s.indexOf('let lastResumenAt=0;'), s.indexOf('async function pubResumen')) ].join('\n');
const run=(Sx,now)=>{ const f=new Function('S','now', src+'\napplyDays();return calcResumen(now);'); return f(Sx,now); };
const T0=new Date(2026,10,30,13,0).getTime(); // lunes 30-nov-2026 13:00
const H=(y,m,d,h,mi=0)=>new Date(y,m-1,d,h,mi).getTime();
const base=()=>({config:{profile:{days:3},routineAt:0},body:{w:[]},sessions:{},active:null});
let ok=0,mal=0; const t=(n,c)=>{ if(c){ok++;console.log('ok  ',n)} else {mal++;console.log('MAL ',n)} };
// 1 semana nueva sin sesiones
let S1=base(); S1.sessions={a:{id:'a',day:'A',start:H(2026,11,23,19),end:H(2026,11,23,20)},b:{id:'b',day:'B',start:H(2026,11,25,19),end:H(2026,11,25,20)}};
let r=run(S1,T0); t('semana nueva: 0 sesiones y rutina siguiente C', r.sesiones_semana===0 && r.rutina_hoy.clave==='C' && r.hoy_entrenaste===false && r.dias_semana===3);
// 2 semana cumplida
let S2=base(); S2.sessions={a:{id:'a',day:'A',start:H(2026,11,30,8),end:H(2026,11,30,9)},b:{id:'b',day:'B',start:H(2026,12,1,19),end:H(2026,12,1,20)},c:{id:'c',day:'C',start:H(2026,12,2,19),end:H(2026,12,2,20)}};
r=run(S2,H(2026,12,3,12)); t('semana cumplida: 3 sesiones, hoy no, siguiente es opcional D', r.sesiones_semana===3 && r.hoy_entrenaste===false && r.rutina_hoy.clave==='D');
// 3 sesion en curso hoy
let S3=base(); S3.active={start:H(2026,11,30,12),day:'A'}; r=run(S3,T0); t('sesion en curso hoy cuenta como hoy', r.hoy_entrenaste===true);
// 4 cambio de ciclo C -> A
let S4=base(); S4.sessions={c:{id:'c',day:'C',start:H(2026,11,20,19),end:H(2026,11,20,20)}}; r=run(S4,T0); t('ciclo C vuelve a A', r.rutina_hoy.clave==='A');
// 5 menos de 3 sesiones: sin hora; con 3+: mediana
t('menos de 3 sesiones: hora vacia', run(S4,T0).hora_gym==='');
let S5=base(); [19,19,20,18,19].forEach((h,i)=>{S5.sessions['s'+i]={id:'s'+i,day:'A',start:H(2026,11,10+i,h,15)}}); r=run(S5,T0); t('mediana 19:15 redondea hacia arriba a 19:30', r.hora_gym==='19:30'); let S5b=base(); [19,19,20,18,19].forEach((h,i)=>{S5b.sessions['s'+i]={id:'s'+i,day:'A',start:H(2026,11,10+i,h,10)}}); t('mediana 19:10 redondea a 19:00', run(S5b,T0).hora_gym==='19:00');
// 6 peso y tendencia
let S6=base(); S6.body.w=[{d:'2026-11-01',kg:60},{d:'2026-11-08',kg:60.2}]; t('2 pesos: sin tendencia', run(S6,T0).tendencia_peso==='' && run(S6,T0).peso.kg===60.2 && run(S6,T0).peso.fecha==='2026-11-08');
S6.body.w=[{d:'2026-11-01',kg:60},{d:'2026-11-08',kg:60.5},{d:'2026-11-15',kg:61.2}]; t('3 pesos subiendo: sube', run(S6,T0).tendencia_peso==='sube');
S6.body.w=[{d:'2026-11-01',kg:60},{d:'2026-11-08',kg:60.1},{d:'2026-11-15',kg:60.05}]; t('3 pesos casi iguales: estable', run(S6,T0).tendencia_peso==='estable');
// 7 sin peso
t('sin peso: peso null', run(base(),T0).peso===null);
// 8 nombre de rutina
t('nombre de rutina por defecto', run(base(),T0).rutina_hoy.nombre.length>0);
console.log(mal? '\n'+mal+' fallaron':'\nTodas pasaron ('+ok+')'); process.exit(mal?1:0);

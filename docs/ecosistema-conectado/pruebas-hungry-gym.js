// Nota: lee apps/hungry/app.js; pasa cuando la rama de Hungry (lee resumen/temple) ya esta en main.
const fs=require('fs'); const src=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'..','..','apps','hungry','app.js'),'utf8');
const a=src.indexOf('  const tplHoy = () => {'), b=src.indexOf('  const aplica = p =>');
const blk=src.slice(a,b);
const pad=n=>String(n).padStart(2,'0'); const fechaK=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const esc=s=>String(s);
let HOY=new Date(2026,10,30,13,0);
const mk=(cache,diaObj)=>{ const hoyK=()=>fechaK(HOY); const HDB={get:p=>cache[p]}; const dia=()=>diaObj||{id:'dia',fecha:hoyK(),gym:false};
  const RealDate=Date; // fija "hoy" dentro de tplHoy
  return new Function('HDB','fechaK','hoyK','dia','esc','H', 'const Date=function(...a){return a.length?new H(...a):new H(+'+HOY.getTime()+')};Date.now=()=>'+HOY.getTime()+';'+blk+';return {tplHoy,aplicaGym,gymHoy,fichaGym};')(HDB,fechaK,hoyK,dia,esc,RealDate); };
const H=(y,m,d,h)=>new Date(y,m-1,d,h).getTime();
const R=(o)=>({id:'temple',actualizado:H(2026,11,30,9),semana_inicio:'2026-11-30',dias_semana:3,sesiones_semana:1,hoy_entrenaste:false,rutina_hoy:{clave:'B',nombre:'Espalda'},hora_gym:'19:00',...o});
let ok=0,mal=0; const t=(n,c)=>{ if(c){ok++;console.log('ok  ',n)} else {mal++;console.log('MAL ',n)} };
let x=mk({'resumen/temple':R()});
t('toca gym: previa y cena aparecen', x.aplicaGym({id:'previa'})&&x.aplicaGym({id:'cena'})&&x.gymHoy());
t('ficha dice rutina y hora', /Hoy toca gym · Espalda · ventana 18:00 a 21:00/.test(x.fichaGym())&&/1 de 3/.test(x.fichaGym()));
x=mk({'resumen/temple':R({hoy_entrenaste:true})});
t('ya entrenaste: previa oculta, cena sigue', !x.aplicaGym({id:'previa'})&&x.aplicaGym({id:'cena'}));
x=mk({'resumen/temple':R({sesiones_semana:3})});
t('semana cumplida y no entrenaste hoy: descanso, nada de gym', !x.aplicaGym({id:'previa'})&&!x.aplicaGym({id:'cena'})&&!x.gymHoy()&&/descanso/i.test(x.fichaGym()));
x=mk({'resumen/temple':R({actualizado:H(2026,11,29,20)})});
t('resumen de ayer: no decide, dice dato de ayer', x.tplHoy().viejo===true&&/dato de ayer/.test(x.fichaGym()));
x=mk({'resumen/temple':R({semana_inicio:'2026-11-23'})}); t('resumen de otra semana: no decide', x.tplHoy().viejo===true);
x=mk({}); t('sin resumen: manual como antes (gym false)', !x.aplicaGym({id:'previa'})&&x.fichaGym()==='');
x=mk({},{id:'dia',fecha:'2026-11-30',gym:true}); t('sin resumen y manual gym: aparece', x.aplicaGym({id:'previa'}));
x=mk({'resumen/temple':R()},{id:'dia',fecha:'2026-11-30',gym:false,manual:true}); t('manual apagado manda sobre Temple', !x.aplicaGym({id:'previa'})&&!x.gymHoy());
console.log(mal?'\n'+mal+' fallaron':'\nTodas pasaron ('+ok+')'); process.exit(mal?1:0);

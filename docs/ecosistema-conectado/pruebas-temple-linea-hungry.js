// Nota: lee el codigo de la app; pasa cuando la rama de esa app (5.3) ya esta en main.
const fs=require('fs'); const s=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'..','..','apps','temple','index.html'),'utf8');
const a=s.indexOf('function lineaHungry(){'), b=s.indexOf('/*RESH-FIN*/'); const blk=s.slice(a,b);
const pad=n=>String(n).padStart(2,'0'); const dstr=d=>{d=new Date(d);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const H=(y,m,d,h)=>new Date(y,m-1,d,h).getTime(); const HOY='2026-11-30';
const mk=(r)=>new Function('RESH','dstr','todayStr',blk+';return lineaHungry;')(r,dstr,()=>HOY);
let ok=0,mal=0; const t=(n,c)=>{ if(c){ok++;console.log('ok  ',n)} else {mal++;console.log('MAL ',n)} };
let f=mk({actualizado:H(2026,11,30,12),kcal_hoy:1650,meta_kcal:2400,prot_hoy:110,meta_prot:140}); let h=f();
t('linea de hoy con kcal y proteina', /1,650 de 2,400 kcal/.test(h)&&/110 de 140 g de proteína/.test(h)&&/de Hungry/.test(h));
t('resumen de ayer: dato de ayer', /dato de ayer/.test(mk({actualizado:H(2026,11,29,20),kcal_hoy:1})()));
t('sin resumen: nada', mk(null)()==='');
t('sin meta: solo lo consumido', !/ de 0/.test(mk({actualizado:H(2026,11,30,12),kcal_hoy:500,meta_kcal:0,prot_hoy:0,meta_prot:0})())&&/500 kcal/.test(mk({actualizado:H(2026,11,30,12),kcal_hoy:500,meta_kcal:0,prot_hoy:0,meta_prot:0})()));
console.log(mal?'\n'+mal+' fallaron':'\nTodas pasaron ('+ok+')'); process.exit(mal?1:0);

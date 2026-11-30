// Nota: lee el codigo de la app; pasa cuando la rama de esa app (5.3) ya esta en main.
const fs=require('fs'); const src=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'..','..','apps','hungry','app.js'),'utf8');
const a=src.indexOf('  function pubResumen() {'), b=src.indexOf('  HG.pubResumen = pubResumen;'); const blk=src.slice(a,b);
let now=new Date(2026,10,30,13,0).getTime(), store={}, sets=[];
const mk=(o)=>new Function('HDB','suma','regHoy','hoyK','metaKcal','metaProt','aguaDoc','localStorage','Date2', 'const Date={now:()=>Date2.now()};'+blk+';return pubResumen;')(
 {sesion:()=>o.ses!==false,set:(p,d)=>sets.push([p,d])},(l)=>({k:o.k,pr:o.p}),()=>[],()=> '2026-11-30',()=>2400,()=>140,()=>({ml:o.ml||0}),{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v}},{now:()=>now});
let ok=0,mal=0; const t=(n,c)=>{ if(c){ok++;console.log('ok  ',n)} else {mal++;console.log('MAL ',n)} };
let o={k:1650.4,p:110.2,ml:1500}; let f=mk(o);
f(); t('primera vez publica resumen/hungry con campos', sets.length===1&&sets[0][0]==='resumen/hungry'&&sets[0][1].kcal_hoy===1650&&sets[0][1].prot_hoy===110&&sets[0][1].meta_kcal===2400&&sets[0][1].agua_ml===1500&&sets[0][1].id==='hungry');
f(); t('mismos datos: no vuelve a publicar', sets.length===1);
o.k=1800; now+=60*1000; f(); t('cambia a los 1 min: espera (tope 10 min)', sets.length===1);
now+=11*60*1000; f(); t('pasados 10 min: publica', sets.length===2&&sets[1][1].kcal_hoy===1800);
mk({k:0,p:0,ses:false})(); t('sin sesion: no publica', sets.length===2);
console.log(mal?'\n'+mal+' fallaron':'\nTodas pasaron ('+ok+')'); process.exit(mal?1:0);

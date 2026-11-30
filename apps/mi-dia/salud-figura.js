/* Salud · la figura de energía (Fase 5.1). Dibuja en un canvas; no lee datos ni toca la pantalla: recibe un estado y lo pinta.
   Estado: {sexo:'h'|'m'|null, cm, kg, agua:0..1|null, com:0..1|null, ent:0..3|null, hoy:bool}. Sin dato de hoy (null) la zona queda en calma. Mente, sueño y reloj salen "por conectar" hasta que exista el reloj.
   Colores de estado: bien / ámbar (atención) / coral (alto o bajo). Respeta "reducir movimiento". */
(function(root){
'use strict';
function montar(cv){
 var ctx=cv.getContext('2d'),W=300,H=560,reducir=false,vivo=true,raf=0;
 try{reducir=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
 var S={agua:.5,com:.5,ent:0,est:0,sue:7,hoy:false,reloj:false,sexo:'h',kg:70,cm:172},ND={agua:false,com:false};
var cl=function(x,a,b){return Math.max(a,Math.min(b,x))};
var mix=function(a,b,t){t=cl(t,0,1);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
var rgb=function(c,a){return 'rgba('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+','+(a===undefined?1:a)+')'};
var K={seco:[238,172,82],azul:[90,169,255],cian:[120,232,255],frio:[122,144,176],mint:[29,233,182],oro:[255,214,102],rep:[128,108,176],vio:[179,136,255],mag:[255,170,240],oroM:[255,226,154],atn:[255,170,70],alto:[255,96,84],lunaC:[150,150,182],lunaB:[205,218,255],blanco:[236,242,255],eq:[120,160,255]};
function estados(){
 var r=S.reloj;
 return {
  agua:S.agua<.3?{n:2,t:'sed'}:S.agua<.5?{n:1,t:'baja'}:S.agua>.85?{n:0,t:'llena'}:{n:0,t:'bien'},
  com:S.com<.2?{n:2,t:'hambre'}:S.com<.4?{n:1,t:'poca'}:S.com>.88?{n:0,t:'llena'}:{n:0,t:'bien'},
  ent:S.hoy?{n:0,t:'hoy entrenaste'}:S.ent===0?{n:1,t:'en reposo'}:S.ent>=3?{n:0,t:'a tope'}:{n:0,t:'en marcha'},
  est:!r?{n:-1,t:'por conectar'}:S.est>.7?{n:2,t:'alto'}:S.est>.4?{n:1,t:'atención'}:{n:0,t:'en calma'},
  sue:!r?{n:-1,t:'por conectar'}:S.sue<5?{n:2,t:'corto'}:S.sue<6.5?{n:1,t:'justo'}:{n:0,t:'bueno'}
 }}
/* contorno humano: mitad izquierda como curvas; la derecha se refleja */
var PTS_H=[[141,114],[120,118],[92,123],[73,134],[69,158],[69,184],[66,214],[63,246],[58,268],[60,288],[70,292],[76,276],[78,252],[82,220],[86,194],[89,168],[95,150],[94,178],[106,214],[104,250],[99,284],[97,320],[101,364],[107,408],[106,440],[102,470],[107,506],[110,528],[104,544],[122,552],[138,546],[139,530],[137,500],[140,452],[140,412],[144,362],[150,320]];
var PTS_F=[[142,115],[123,119],[98,125],[80,136],[76,158],[75,184],[72,214],[70,246],[66,268],[68,288],[77,292],[82,276],[83,252],[86,220],[89,194],[92,168],[98,152],[98,178],[110,214],[106,248],[93,284],[96,320],[100,364],[106,408],[106,440],[104,470],[107,506],[110,528],[104,544],[122,552],[138,546],[139,530],[137,500],[140,452],[140,412],[144,362],[150,320]];
function cuerpo(PTS){var p=new Path2D(),n=PTS.length,segs=[];p.moveTo(PTS[0][0],PTS[0][1]);
 for(var i=0;i<n-1;i++){var a=PTS[Math.max(i-1,0)],b=PTS[i],c=PTS[i+1],d=PTS[Math.min(i+2,n-1)];segs.push([b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1]])}
 segs.forEach(function(g){p.bezierCurveTo(g[0],g[1],g[2],g[3],g[4],g[5])});
 for(var j=segs.length-1;j>=0;j--){var g=segs[j],st=PTS[j];p.bezierCurveTo(300-g[2],g[3],300-g[0],g[1],300-st[0],st[1])}
 p.closePath();return p}
var BODY_H=cuerpo(PTS_H),BODY_F=cuerpo(PTS_F);
var BODY=BODY_H,HEAD=new Path2D(),HEAD_H,FACE=new Path2D(),HAIR=new Path2D();FACE.ellipse(150,70,23,30,0,0,Math.PI*2);
HAIR.moveTo(150,30);HAIR.bezierCurveTo(126,30,113,48,113,74);HAIR.bezierCurveTo(113,100,108,120,102,140);HAIR.lineTo(198,140);HAIR.bezierCurveTo(192,120,187,100,187,74);HAIR.bezierCurveTo(187,48,174,30,150,30);HAIR.closePath();
HEAD.moveTo(150,34);HEAD.bezierCurveTo(132,34,122,48,123,66);HEAD.bezierCurveTo(124,80,128,92,138,98);HEAD.bezierCurveTo(144,102,156,102,162,98);HEAD.bezierCurveTo(172,92,176,80,177,66);HEAD.bezierCurveTo(178,48,168,34,150,34);HEAD.closePath();HEAD_H=HEAD;
var NECK=new Path2D();NECK.rect(139,96,22,22);
var ESTR=[[0,-26],[-22,-14],[24,-12],[-14,2],[14,4],[-26,16],[26,18],[0,26]];
var ENL=[[0,1],[0,2],[1,3],[2,4],[3,4],[3,5],[4,6],[5,7],[6,7],[3,0],[4,0]];
var parts=[];for(var k=0;k<46;k++)parts.push({x:Math.random()*W,y:Math.random()*H,v:6+Math.random()*14,r:.6+Math.random()*1.4,c:k%3});
var burbujas=[];for(var b=0;b<14;b++)burbujas.push({x:70+Math.random()*160,y:Math.random(),v:.05+Math.random()*.08,r:1+Math.random()*2});
var chispas=[];for(var q0=0;q0<18;q0++)chispas.push({a:Math.random()*6.28,d:Math.random(),v:.2+Math.random()*.4});
function dpr(){var d=Math.min(window.devicePixelRatio||1,2),w=cv.clientWidth||300;cv.width=Math.round(w*d);cv.height=Math.round(w*d*H/W);return cv.width/W}
var sc=dpr();
function rnd(n){var x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)}
/* constelación: color y agitación según el estrés (0 calma, 1 alto) */
function constel(c,cx,cy,r,estres,t,conectado){
 c.save();c.translate(cx,cy);
 var h=conectado?estres:0,col=conectado?(h<.45?mix(K.oroM,K.atn,h/.45*.5):mix(K.atn,K.alto,(h-.45)/.55)):[139,144,163];
 if(conectado){var pa=.10+.30*h*(.6+.4*Math.sin(t*(2+h*9)));var g=c.createRadialGradient(0,0,0,0,0,r*1.7);g.addColorStop(0,rgb(col,pa+.12));g.addColorStop(1,rgb(col,0));c.fillStyle=g;c.beginPath();c.arc(0,0,r*1.7,0,6.3);c.fill()}
 var vel=2.2+h*9;
 var pos=ESTR.map(function(p,i){var j=conectado?h*h*5*r/26:0;return [p[0]*r/26+Math.sin(t*vel+i*1.7)*j,p[1]*r/26+Math.cos(t*vel*.9+i*1.3)*j]});
 c.lineWidth=1;
 ENL.forEach(function(l,i){var roto=conectado&&h>.6&&rnd(Math.floor(t*(3+h*6))+i)<(h-.5)*.9;if(roto)return;c.strokeStyle=conectado?rgb(col,.85-.3*h):'rgba(139,144,163,.45)';c.setLineDash(conectado&&h<.4?[]:[3,4]);c.beginPath();c.moveTo(pos[l[0]][0],pos[l[0]][1]);c.lineTo(pos[l[1]][0],pos[l[1]][1]);c.stroke()});
 c.setLineDash([]);
 pos.forEach(function(p,i){var tw=conectado?(.55+.45*Math.sin(t*(3+h*14)+i*2)):.55;c.beginPath();c.arc(p[0],p[1],(i===0||i===3||i===4?2.6:1.9)*r/26,0,6.3);c.fillStyle=conectado?rgb(col,tw):'rgba(139,144,163,.55)';c.shadowColor=conectado?rgb(col,1):'transparent';c.shadowBlur=conectado?8:0;c.fill();c.shadowBlur=0});
 if(conectado&&h>.7){c.strokeStyle=rgb(K.alto,.75);c.lineWidth=1;for(var s=0;s<3;s++){var yy=(rnd(Math.floor(t*12)+s)-.5)*r*1.6;c.beginPath();c.moveTo(-r*1.1,yy);c.lineTo(-r*.3-rnd(s+Math.floor(t*12))*r*.4,yy);c.stroke()}}
 c.restore()}
function aviso(c,x,y,col,t){c.save();c.translate(x,y);var p=.85+.15*Math.sin(t*8);c.scale(p,p);c.fillStyle=rgb(col,.2);c.strokeStyle=rgb(col,.95);c.lineWidth=1.6;c.lineJoin='round';c.beginPath();c.moveTo(0,-10);c.lineTo(9,7);c.lineTo(-9,7);c.closePath();c.fill();c.stroke();c.fillStyle=rgb(col,1);c.fillRect(-1,-4,2,6);c.fillRect(-1,4,2,2);c.restore()}
function compl(){var ref=22*Math.pow(S.cm/100,2),r=S.kg/ref;return {sx:cl(.88+(r-.7)*(.30/.8),.88,1.18),sy:cl(.90+(S.cm-150)/50*.10,.88,1.0)}}
function DET(){return S.sexo==='f'?[[112,172,128,198,148,186],[188,172,172,198,152,186],[114,200,119,236,112,262],[186,200,181,236,188,262],[112,330,106,372,111,404],[188,330,194,372,189,404],[117,440,112,470,119,500],[183,440,188,470,181,500]]:[[108,158,130,180,150,172],[192,158,170,180,150,172],[112,192,119,232,114,262],[188,192,181,232,186,262],[118,332,112,372,117,404],[182,332,188,372,183,404],[117,440,112,470,119,500],[183,440,188,470,181,500]]}
function frame(ts){
 var t=ts/1000;if(reducir)t=2;
 var E=estados(),rel=S.reloj,ao=S.sexo==='f'?6:0,cm=compl();
 var sed=cl((.3-S.agua)/.3,0,1),sueCorto=rel?cl((6.5-S.sue)/3.5,0,1):0,estA=rel?cl((S.est-.45)/.55,0,1):0,riesgo=Math.max(sed,sueCorto,estA);
 var w=cv.clientWidth;if(Math.abs(cv.width-Math.round(w*Math.min(window.devicePixelRatio||1,2)))>2)sc=dpr();
 ctx.setTransform(sc,0,0,sc,0,0);ctx.clearRect(0,0,W,H);
 var contorno=mix(K.eq,riesgo<.5?K.atn:K.alto,riesgo<.5?riesgo*2:(riesgo-.5)*2);if(riesgo<.05)contorno=K.eq;
 /* aura de fondo: azul en equilibrio, cálida si algo pide atención */
 var ag=ctx.createRadialGradient(150,230,10,150,230,260);ag.addColorStop(0,rgb(mix([80,110,230],[255,120,70],riesgo),.22));ag.addColorStop(.5,rgb(mix([60,40,140],[140,40,30],riesgo),.10));ag.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=ag;ctx.fillRect(0,0,W,H);
 parts.forEach(function(p){if(!reducir){p.y-=p.v*.016;if(p.y<-4){p.y=H+4;p.x=Math.random()*W}}var col=p.c===0?K.azul:p.c===1?K.mint:K.vio;ctx.fillStyle=rgb(mix(col,contorno,riesgo*.7),.25+.25*Math.sin(t*2+p.x));ctx.beginPath();ctx.arc(p.x+Math.sin(t+p.y/40)*5,p.y,p.r,0,6.3);ctx.fill()});
 ctx.save();ctx.translate(150,552);ctx.scale(cm.sx,cm.sy);ctx.translate(-150,-552);
 ctx.save();ctx.globalCompositeOperation='lighter';
 [[22,.035],[14,.05],[8,.08],[4,.12]].forEach(function(o){ctx.lineWidth=o[0];ctx.strokeStyle=rgb(contorno,o[1]*(1+riesgo*.6*Math.sin(t*3)));ctx.lineJoin='round';ctx.stroke(BODY);ctx.stroke(HEAD)});
 ctx.restore();
 if(S.sexo==='f'){ctx.fillStyle='rgba(26,32,62,.95)';ctx.fill(HAIR);ctx.strokeStyle='rgba(190,205,255,.35)';ctx.lineWidth=1;ctx.stroke(HAIR)}
 ctx.fillStyle='rgba(18,22,44,.78)';ctx.fill(BODY);ctx.fill(HEAD);ctx.fill(NECK);
 ctx.save();ctx.clip(BODY);
 ctx.strokeStyle='rgba(190,210,255,.17)';ctx.lineWidth=1;ctx.lineCap='round';
 [[112,128,130,123,148,130],[188,128,170,123,152,130]].forEach(function(l){ctx.beginPath();ctx.moveTo(l[0],l[1]);ctx.quadraticCurveTo(l[2],l[3],l[4],l[5]);ctx.stroke()});
 DET().forEach(function(l){ctx.beginPath();ctx.moveTo(l[0],l[1]);ctx.quadraticCurveTo(l[2],l[3],l[4],l[5]);ctx.stroke()});
 ctx.beginPath();ctx.moveTo(150,174);ctx.lineTo(150,262);(S.sexo==='f'?[]:[198,220,242]).forEach(function(y){ctx.moveTo(139,y);ctx.lineTo(161,y)});ctx.stroke();
 /* AGUA: líquido que sube. Con sed: arena, olas lentas y polvo; llena: cian con burbujas. Sin dato de hoy: no se dibuja */
 if(!ND.agua){
 var yN=548-(548-96)*S.agua,cA=S.agua<.3?mix(K.seco,K.azul,S.agua/.3*.4):S.agua>.85?mix(K.azul,K.cian,(S.agua-.85)/.15):K.azul;
 var vo=S.agua<.3?.5:1.6,amp=S.agua<.3?1.2:2.6;
 var gw=ctx.createLinearGradient(0,yN,0,548);gw.addColorStop(0,rgb(cA,.32));gw.addColorStop(1,rgb(cA,.06));ctx.fillStyle=gw;
 ctx.beginPath();ctx.moveTo(30,548);ctx.lineTo(30,yN);for(var x=30;x<=270;x+=6)ctx.lineTo(x,yN+Math.sin(x/16+t*vo)*amp);ctx.lineTo(270,548);ctx.closePath();ctx.fill();
 ctx.globalCompositeOperation='lighter';ctx.shadowColor=rgb(cA,1);ctx.shadowBlur=8;
 for(var s=0;s<15;s++){var bx=62+s*12.2;ctx.beginPath();ctx.strokeStyle=rgb(cA,.18+.35*((s%4)/3));ctx.lineWidth=1.4;var st=false;for(var y=548;y>=yN+3;y-=5){var xx=bx+Math.sin(y/22+t*vo+s)*3.2;if(!st){ctx.moveTo(xx,y);st=true}else ctx.lineTo(xx,y)}ctx.stroke()}
 ctx.shadowBlur=0;
 if(S.agua>.7)burbujas.forEach(function(bb,i){var yy=548-((bb.y+t*bb.v*(reducir?0:1))%1)*(548-yN);ctx.beginPath();ctx.arc(bb.x+Math.sin(t*2+i)*3,yy,bb.r,0,6.3);ctx.strokeStyle=rgb(K.blanco,.6);ctx.lineWidth=.8;ctx.stroke()});
 if(S.agua<.3){ctx.strokeStyle=rgb(K.seco,.35);ctx.lineWidth=.8;ctx.setLineDash([5,5]);for(var yd=yN-18;yd>130;yd-=26){ctx.beginPath();ctx.moveTo(70+rnd(yd)*20,yd);ctx.lineTo(230-rnd(yd+3)*20,yd+Math.sin(t+yd)*1.5);ctx.stroke()}ctx.setLineDash([])}
 ctx.beginPath();ctx.strokeStyle=rgb(mix(cA,K.blanco,.6),.9);ctx.lineWidth=1.8;for(var x2=30;x2<=270;x2+=4){var yy2=yN+Math.sin(x2/16+t*vo)*amp;if(x2===30)ctx.moveTo(x2,yy2);else ctx.lineTo(x2,yy2)}ctx.stroke();
 }
 ctx.globalCompositeOperation='lighter';
 /* ENTRENO: músculo con energía. Reposo respira; en marcha corre; a tope descarga rayos */
 var e=cl(S.ent/3*.75+(S.hoy?.25:0),0,1),cE=S.ent===0&&!S.hoy?K.rep:mix(K.vio,K.mag,e>.8?(e-.8)/.2:0);
 var respira=.35+.15*Math.sin(t*1.2),inten=S.ent===0&&!S.hoy?respira:.25+.7*e;
 ctx.shadowColor=rgb(cE,1);ctx.shadowBlur=14;ctx.lineCap='round';ctx.lineJoin='round';
 [-1,1].forEach(function(sd){var f=function(x){return sd<0?x+ao:300-x-ao};
  ctx.beginPath();ctx.moveTo(f(84),132);ctx.bezierCurveTo(f(74),160,f(74),190,f(70),222);ctx.bezierCurveTo(f(68),240,f(65),252,f(64),266);ctx.strokeStyle=rgb(cE,.12+.5*inten);ctx.lineWidth=7;ctx.stroke();
  var rayos=e>.5?Math.round(1+e*3):0;
  for(var ry=0;ry<rayos;ry++){var seed=Math.floor(t*(7+e*6))+ry*13+(sd<0?0:100);ctx.beginPath();var px=f(84),py=130;ctx.moveTo(px,py);for(var sp=1;sp<=8;sp++){var u=sp/8;var bx2=f(84-18*u+(rnd(seed+sp)-.5)*10*(1-u*.3)),by=130+120*u;ctx.lineTo(bx2,by)}ctx.strokeStyle=rgb(K.blanco,.5+.4*e);ctx.lineWidth=1.2;ctx.stroke()}
  ctx.beginPath();ctx.moveTo(f(100),134);ctx.quadraticCurveTo(f(122),120,f(142),132);ctx.strokeStyle=rgb(cE,.1+.7*inten);ctx.lineWidth=3;ctx.stroke();
  if(e>.2&&!reducir)for(var pp=0;pp<3;pp++){var sp2=(t*(.35+e*.5)+pp/3+(sd<0?0:.5))%1;ctx.fillStyle=rgb(K.blanco,.9*e);ctx.beginPath();ctx.arc(f(84-18*sp2),130+120*sp2,2,0,6.3);ctx.fill()}});
 ctx.beginPath();ctx.moveTo(112,152);ctx.lineTo(150,168);ctx.lineTo(188,152);ctx.strokeStyle=rgb(cE,.12+.75*inten);ctx.lineWidth=4;ctx.stroke();ctx.shadowBlur=0;
 if(S.hoy){var fl=(t*.5)%1;ctx.strokeStyle=rgb(cE,.5*(1-fl));ctx.lineWidth=2;ctx.beginPath();ctx.arc(150,200,20+fl*120,0,6.3);ctx.stroke()}
 /* COMIDA: fuego interno. Hambre = brasa fría y lenta; bien = llama pareja; llena = dorado radiante con chispas */
 var cc=S.com,cF=cc<.2?mix(K.frio,K.atn,cc/.2*.5):cc>.88?mix(K.mint,K.oro,(cc-.88)/.12):cc<.4?mix(K.atn,K.mint,(cc-.2)/.2):K.mint;
  if(ND.com)cF=K.frio;
 var vel=cc<.2?1.1:cc>.88?3.6:2.4,rr=12+cc*36,pu=1+.08*Math.sin(t*vel)+(cc>.2&&cc<.88?0:0);
 var fl2=ND.com?.3:cc<.2?.55:1,gc=ctx.createRadialGradient(150,206,0,150,206,rr*1.9*pu);gc.addColorStop(0,'rgba(245,255,250,'+(.95*fl2)+')');gc.addColorStop(.25,rgb(cF,.70*fl2));gc.addColorStop(1,rgb(cF,0));ctx.fillStyle=gc;ctx.beginPath();ctx.arc(150,206,rr*1.9*pu,0,6.3);ctx.fill();
 ctx.strokeStyle=rgb(cF,.25+.5*cc);ctx.lineWidth=1.3;
 for(var q=0;q<18;q++){var an=q/18*6.283+t*.35,r1=rr*.55,r2=rr*(1.05+.35*Math.sin(t*vel*.9+q)+(cc>.88?.2:0));ctx.beginPath();ctx.moveTo(150+Math.cos(an)*r1,206+Math.sin(an)*r1);ctx.lineTo(150+Math.cos(an)*r2,206+Math.sin(an)*r2);ctx.stroke()}
 ctx.save();ctx.translate(150,206);ctx.rotate(-.35);ctx.beginPath();ctx.ellipse(0,0,rr*1.55,rr*.5,0,0,6.3);ctx.setLineDash([3,6]);ctx.strokeStyle=rgb(cF,.35+.3*cc);ctx.stroke();ctx.setLineDash([]);
 for(var o=0;o<3;o++){var ao=t*(.5+vel*.25+o*.25)+o*2.1;ctx.beginPath();ctx.arc(Math.cos(ao)*rr*1.55,Math.sin(ao)*rr*.5,2,0,6.3);ctx.fillStyle=rgb(mix(cF,K.blanco,.7),1);ctx.fill()}ctx.restore();
 if(cc>.88)chispas.forEach(function(c2,i){var d=(c2.d+t*c2.v*.5)%1;ctx.fillStyle=rgb(K.oro,.9*(1-d));ctx.beginPath();ctx.arc(150+Math.cos(c2.a)*(rr+d*60),206+Math.sin(c2.a)*(rr+d*60)-d*20,1.6,0,6.3);ctx.fill()});
 ctx.restore();
 /* MENTE: constelación + alerta si el estrés está alto */
 constel(ctx,150,68,26,S.est,t,rel);
 if(rel&&S.est>.7)aviso(ctx,206,44,K.alto,t);
 ctx.save();ctx.lineWidth=1.5;
 if(rel){
  /* SUEÑO: luna que se apaga si duermes poco, y Zzz cuando es bueno */
  var sb=cl((S.sue-3)/6,0,1),cS=S.sue<5?mix(K.lunaC,K.atn,.0):S.sue<6.5?mix(K.lunaC,K.lunaB,.5):K.lunaB;
  var flick=S.sue<5?.6+.4*Math.sin(t*7):1;
  ctx.strokeStyle=rgb(cS,(.2+.75*sb)*flick);ctx.shadowColor=rgb(cS,1);ctx.shadowBlur=12*sb;ctx.lineWidth=1.4+sb*1.6;ctx.beginPath();ctx.arc(150,68,45,Math.PI*1.12,Math.PI*1.88);ctx.stroke();ctx.shadowBlur=0;
  if(S.sue>=6.5){ctx.fillStyle=rgb(K.lunaB,.85);ctx.font='600 12px Inter,system-ui,sans-serif';ctx.textAlign='left';for(var z=0;z<3;z++){var zz=(t*.25+z/3)%1;ctx.globalAlpha=1-zz;ctx.fillText('z',186+zz*26+z*2,34-zz*30);ctx.globalAlpha=1}}
  /* RELOJ: latido con ECG; se acelera y se vuelve cálido con el estrés */
  var bpm=62+S.est*38,cR=mix(K.mint,K.alto,cl((S.est-.4)/.6,0,1)),ph=(t*bpm/60)%1,lat=Math.exp(-ph*9);
  ctx.strokeStyle=rgb(cR,.55+.4*lat);ctx.shadowColor=rgb(cR,1);ctx.shadowBlur=6+10*lat;ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(64+ao,266,11+lat*2.5,0,6.3);ctx.stroke();ctx.shadowBlur=0;
  ctx.beginPath();ctx.lineWidth=1.2;ctx.strokeStyle=rgb(cR,.9);var x0=12,y0=266;ctx.moveTo(x0,y0);for(var ex=0;ex<=36;ex+=2){var pp2=((ex/36)+(-ph))%1;if(pp2<0)pp2+=1;var yv=0;if(pp2<.08)yv=-14*Math.sin(pp2/.08*3.14);else if(pp2<.14)yv=6*Math.sin((pp2-.08)/.06*3.14);ctx.lineTo(x0+ex,y0+yv)}ctx.stroke();
 }else{ctx.strokeStyle='rgba(139,144,163,.6)';ctx.setLineDash([3,4]);ctx.beginPath();ctx.arc(150,68,45,Math.PI*1.12,Math.PI*1.88);ctx.stroke();ctx.beginPath();ctx.arc(64+ao,266,11,0,6.3);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(139,144,163,.9)';ctx.font='12px Inter,system-ui,sans-serif';ctx.textAlign='left';ctx.fillText('Sueño',196,40);ctx.fillText('por conectar',196,54);ctx.fillText('Reloj',14,314);ctx.fillText('por conectar',14,328)}
 ctx.restore();
 ctx.strokeStyle=rgb(mix(K.blanco,contorno,riesgo*.6),.92);ctx.lineWidth=1.3;ctx.lineJoin='round';ctx.stroke(BODY);ctx.stroke(HEAD);
 ctx.restore();
 if(!reducir&&vivo&&cv.isConnected)raf=requestAnimationFrame(frame);else raf=0}
 function dibujar(){if(reducir||!raf){if(raf)cancelAnimationFrame(raf);raf=0;frame(2000)}}
 function set(n){n=n||{};ND.agua=n.agua==null;ND.com=n.com==null;S.agua=ND.agua?.5:Math.max(0,Math.min(1,n.agua));S.com=ND.com?.1:Math.max(0,Math.min(1,n.com));S.ent=n.ent==null?0:Math.max(0,Math.min(3,n.ent));S.hoy=!!n.hoy&&n.ent!=null;S.sexo=n.sexo==='m'?'f':'h';S.cm=n.cm||172;S.kg=n.kg||70;BODY=S.sexo==='f'?BODY_F:BODY_H;HEAD=S.sexo==='f'?FACE:HEAD_H;if(reducir)frame(2000)}
 function parar(){vivo=false;if(raf)cancelAnimationFrame(raf);raf=0}
 set({});sc=dpr();if(reducir)frame(2000);else raf=requestAnimationFrame(frame);
 return {set:set,parar:parar,redibujar:function(){sc=dpr();if(reducir)frame(2000)}}}
root.SaludFigura={montar:montar};
})(typeof window!=='undefined'?window:globalThis);

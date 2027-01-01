// Planta de descanso: discoteca, gimnasio y sofás. Los trabajadores bajan al salir o en su día libre.
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

/* Sitios: [x, z, giro, qué hace]. Cada día les toca uno distinto; en la cabina siempre está quien lleva el sonido. */
const SITIOS=[[-1.9,.6,.5,'baila'],[1.7,.9,-.5,'baila'],[-.3,2,Math.PI-.4,'baila'],[1.1,-1,.2,'baila'],[-1.6,-1.2,.7,'baila'],
 [-10.6,-3.9,0,'corre'],[-8.6,-3.9,0,'corre'],[-10.3,1.6,Math.PI/2,'banca'],[-7.5,1.9,.5,'pesas'],[-6.5,-1.3,Math.PI/2,'saco'],
 [8.15,-3.05,0,'sienta'],[9.75,-3.05,-.1,'sienta'],[11.25,-.2,-Math.PI/2,'sienta'],[6.6,.5,Math.PI/2-.2,'sienta']];
const ROPA=['#ff4d6d','#f1f2f4','#3f6df0','#f0b43c','#7a5cf0','#26a69a','#e8e2d6','#d8482f','#4b5563','#8fd0ff','#ef8fb0','#9ccc65','#c9a27a','#e9e9ef'];
export const ZONAS={todo:[0,1,-.6,0,9.2,17.5],disco:[0,1.2,-1.2,0,4.4,9.4],gimnasio:[-8.9,1,-1.4,-6.4,4.3,7.4],sofa:[8.9,.9,-1.3,6.6,3.9,6.8]};

export function crearDescanso(gente,dom,{lienzo,cielo}){
 const s=new T.Scene();s.background=new T.Color('#06060f');s.fog=new T.Fog('#0a0a16',70,620);cielo(s);
 const c=new T.PerspectiveCamera(46,1,.1,1600),V=T.Vector3;
 const mt=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.65,metalness:.05,...o}),lz=color=>new T.MeshBasicMaterial({color});
 const M={negro:mat('#20222b'),osc:mat('#14151c'),gris:mat('#7b818d',{metalness:.6,roughness:.35}),bl:mat('#eceef2'),sofa:mat('#d9d3c8',{roughness:.95}),coj:mat('#ff4d6d',{roughness:.95}),madera:mat('#8a5f3c'),verde:mat('#3e8f5a'),goma:mat('#2a2d36',{roughness:.95}),luz:lz('#ffffff'),calida:lz('#ffe0b0'),rosa:lz('#ff4d6d')};
 function mat(a,b){return mt(a,b)}
 const pon=(geo,m,x,y,z,rx=0,ry=0,rz=0,p=s)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o};
 const caja=(w,h,d,m,x,y,z,ry=0,p=s,r=.04)=>pon(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)),m,x,y,z,0,ry,0,p),cil=(r,h,m,x,y,z,rx=0,rz=0,p=s,r2=r)=>pon(new T.CylinderGeometry(r2,r,h,20),m,x,y,z,rx,0,rz,p);

 s.add(new T.HemisphereLight('#dfe3ff','#2b2734',1.5));const sol=new T.DirectionalLight('#ffffff',1.2);sol.position.set(4,12,10);s.add(sol);
 const foco=(col,i,x,y,z,d=12)=>{const l=new T.PointLight(col,i,d,1.6);l.position.set(x,y,z);s.add(l);return l};
 foco('#ffd9a6',34,9,3.4,-.5);foco('#eaf1ff',30,-8.8,4,0);const fa=foco('#ff4d6d',30,-2.6,3.4,1),fb=foco('#5a6bff',34,2.6,3.4,-.5);

 /* suelo, cristalera y techo técnico */
 caja(27,.3,40,M.osc,0,-.16,12,0,s,.1);
 for(let i=0;i<=18;i++)caja(.08,5.4,.14,M.negro,-13.4+i*26.8/18,2.7,-7.9,0,s,.01);
 caja(27,.1,.16,M.negro,0,5.4,-7.9);caja(27,.05,.05,M.luz,0,5.3,-7.8,0,s,.01);caja(27,.05,.05,M.luz,0,.03,-7.75,0,s,.01);
 [-5.1,5.1].forEach(x=>caja(.04,.02,39.4,M.luz,x,.01,12,0,s,.005));
 const letra=(t,x,z)=>{const m=new T.Mesh(new T.PlaneGeometry(3.4,.68),new T.MeshBasicMaterial({transparent:true,map:lienzo(640,128,(g,w,h)=>{g.fillStyle='#fff';g.font='800 84px "Hanken Grotesk",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+4)})}));m.position.set(x,4.55,z);s.add(m);return m};
 let letras=[];const pintaLetras=()=>{letras.forEach(l=>{s.remove(l);l.material.map.dispose()});letras=[letra('GIMNASIO',-9.2,-7.6),letra('SOFÁS',9.2,-7.6)]};pintaLetras();document.fonts.load('800 84px "Hanken Grotesk"').then(pintaLetras).catch(()=>{});

 /* discoteca: pista de luz, cabina, pantalla y focos lentos, sin destellos */
 const N=8,pista=new T.InstancedMesh(new RoundedBoxGeometry(.9,.1,.9,2,.03),new T.MeshBasicMaterial({color:'#fff'}),N*N),m4=new T.Matrix4(),col=new T.Color();
 for(let i=0;i<N*N;i++)pista.setMatrixAt(i,m4.makeTranslation((i%N-3.5)*.95,.03,(Math.floor(i/N)-3.5)*.95+.5));pista.frustumCulled=false;s.add(pista);
 const tonos=['#ff4d6d','#7a3cf0','#2b55ff','#ff8a5c'].map(x=>new T.Color(x));
 caja(3.6,1.05,.9,M.negro,0,.52,-5.1);caja(3.5,.04,.04,M.rosa,0,.95,-4.63,0,s,.01);caja(3.5,.04,.04,M.rosa,0,.1,-4.63,0,s,.01);
 pon(new T.PlaneGeometry(1.5,.38),new T.MeshBasicMaterial({transparent:true,map:lienzo(512,128,(g,w,h)=>{g.fillStyle='#fff';g.font='800 92px "Hanken Grotesk",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('JPA LABS',w/2,h/2+4)})}),0,.52,-4.64);
 const platos=[-.85,.85].map(x=>{cil(.36,.05,M.gris,x,1.08,-5.05);const d=cil(.31,.03,M.osc,x,1.12,-5.05);caja(.05,.012,.22,M.rosa,0,.02,.16,0,d,.005);return d});caja(.5,.06,.6,M.gris,0,1.08,-5.05);
 [-2.9,2.9].forEach(x=>{caja(1.05,2.5,.9,M.osc,x,1.25,-5.4);[.55,1.35,2.05].forEach((y,i)=>{cil(i==2?.18:.34,.06,M.gris,x,y,-4.94,Math.PI/2);cil(i==2?.1:.2,.08,M.negro,x,y,-4.92,Math.PI/2)})});
 const eqC=document.createElement('canvas');eqC.width=512;eqC.height=192;const eqT=new T.CanvasTexture(eqC);eqT.colorSpace=T.SRGBColorSpace;
 caja(7.2,2.75,.12,M.osc,0,3.55,-7.3);pon(new T.PlaneGeometry(7,2.6),new T.MeshBasicMaterial({map:eqT}),0,3.55,-7.22);
 function pantalla(t){const g=eqC.getContext('2d');g.fillStyle='#0b0a18';g.fillRect(0,0,512,192);for(let i=0;i<32;i++){const a=18+Math.abs(Math.sin(t*1.9+i*.55)*Math.cos(t*.8+i*.21))*135;g.fillStyle=i%8==0?'#fff':'#'+tonos[(i>>3)%4].getHexString();g.fillRect(8+i*15.6,184-a,10,a)}eqT.needsUpdate=true}pantalla(1);
 caja(7.4,.1,.1,M.gris,0,5.1,1.2);caja(7.4,.1,.1,M.gris,0,5.1,-3);[-3.7,3.7].forEach(x=>{caja(.1,.1,4.3,M.gris,x,5.1,-.9);[1.2,-3].forEach(z=>caja(.1,5.1,.1,M.gris,x,2.55,z))});
 const haz=new T.CylinderGeometry(.05,.75,4.9,24,1,true);haz.translate(0,-2.45,0);
 const focos=[[-2.7,1.2],[-.9,-3],[.9,1.2],[2.7,-3]].map(([x,z],i)=>{const g=new T.Group();g.position.set(x,5,z);g.add(new T.Mesh(haz,new T.MeshBasicMaterial({color:tonos[i],transparent:true,opacity:.11,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})));cil(.13,.24,M.negro,0,0,0,0,0,g);s.add(g);return g});

 /* gimnasio */
 caja(8,.05,11.6,M.goma,-9.2,.01,-.9,0,s,.02);
 [-10.6,-8.6].forEach(x=>{caja(.95,.2,2.1,M.negro,x,.12,-3.9);caja(.68,.03,1.9,M.osc,x,.235,-3.9,0,s,.01);[-.42,.42].forEach(d=>{caja(.06,1.25,.06,M.gris,x+d,.8,-2.95);caja(.05,.05,.8,M.gris,x+d,1.1,-3.3)});caja(.9,.42,.07,M.negro,x,1.42,-2.92);pon(new T.PlaneGeometry(.6,.26),M.rosa,x,1.42,-2.965,0,Math.PI)});
 const banco=new T.Group();banco.position.set(-10.3,0,1.6);banco.rotation.y=Math.PI/2;s.add(banco);caja(.42,.12,1.5,M.coj,0,.48,-.35,0,banco);[-.9,.2].forEach(z=>caja(.3,.42,.08,M.gris,0,.22,z,0,banco));[-.62,.62].forEach(x=>{caja(.07,1.25,.07,M.gris,x,.62,-1.0,0,banco);caja(.07,.06,.6,M.gris,x,.05,-.95,0,banco)});
 const disco=(p,x,r)=>cil(r,.07,M.negro,x,0,0,0,Math.PI/2,p),barra=new T.Group();cil(.022,2,M.gris,0,0,0,0,Math.PI/2,barra);[-.82,-.72,.72,.82].forEach(x=>disco(barra,x,.24));[-.88,.88].forEach(x=>cil(.05,.06,M.rosa,x,0,0,0,Math.PI/2,barra));banco.add(barra);
 caja(2.6,.06,.5,M.negro,-9.2,.95,-6.6);caja(2.6,.06,.5,M.negro,-9.2,.45,-6.6);[-1.25,1.25].forEach(x=>caja(.07,1,.5,M.gris,-9.2+x,.5,-6.6));
 const pesa=(p,x,y,z,r=.1)=>{const g=new T.Group();g.position.set(x,y,z);cil(.02,.3,M.gris,0,0,0,0,Math.PI/2,g);[-.13,.13].forEach(d=>cil(r,.1,M.osc,d,0,0,0,Math.PI/2,g));p.add(g);return g};for(let i=0;i<6;i++){pesa(s,-10.25+i*.42,1.08,-6.6,.08);pesa(s,-10.25+i*.42,.6,-6.6,.11)}
 const saco=new T.Group();saco.position.set(-5.75,4.2,-1.3);s.add(saco);cil(.015,1.6,M.gris,0,-.8,0,0,0,saco);pon(new T.CapsuleGeometry(.26,.95,6,20),M.coj,0,-2.35,0,0,0,0,saco);cil(.265,.1,M.negro,0,-2.1,0,0,0,saco);caja(.1,4.3,.1,M.gris,-5.75,2.15,-2.5);caja(.1,.1,1.3,M.gris,-5.75,4.25,-1.9);
 pon(new T.SphereGeometry(.42,24,18),mt('#5a6bff',{roughness:.5}),-12.5,.43,4.1);

 /* sofás */
 caja(7.4,.04,8.2,mt('#4a4254',{roughness:1}),9.1,.01,-.8,0,s,.02);cil(2.15,.03,mt('#8d8299',{roughness:1}),9,.04,-.7);
 const sof=(w,x,z,ry)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;s.add(g);caja(w,.3,1,M.sofa,0,.27,0,0,g,.1);caja(w,.72,.26,M.sofa,0,.62,-.46,0,g,.11);[-1,1].forEach(k=>caja(.24,.56,1,M.sofa,k*(w/2),.42,0,0,g,.1));const n=Math.round(w/.95);for(let i=0;i<n;i++)caja(w/n-.1,.14,.82,mt('#e6e1d8',{roughness:1}),-w/2+w/n*(i+.5),.46,.06,0,g,.06);return g};
 const s1=sof(4.1,8.95,-3.3,0);sof(3,11.5,-.2,-Math.PI/2);sof(1.15,6.3,.5,Math.PI/2-.2);[-1.65,1.65].forEach((x,i)=>{const q=caja(.5,.42,.16,i?M.coj:mt('#5a6bff',{roughness:1}),x,.76,-.24,0,s1,.07);q.rotation.x=-.25});
 cil(.75,.06,M.madera,9,.42,-.7);cil(.06,.4,M.negro,9,.2,-.7);cil(.4,.03,M.negro,9,.06,-.7);[[8.75,-.5],[9.3,-.85],[8.9,-1.05]].forEach(([x,z])=>cil(.05,.13,M.bl,x,.52,z,0,0,s,.06));
 const planta=(x,z,e)=>{const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(e);s.add(g);cil(.24,.5,M.bl,0,.25,0,0,0,g,.3);for(let i=0;i<11;i++){const h=new T.Mesh(new T.SphereGeometry(.5,10,8),M.verde);h.scale.set(.2,1,.06);h.position.set(Math.cos(i*2.4)*.24,.98+(i%3)*.14,Math.sin(i*2.4)*.24);h.rotation.set(Math.sin(i*2.4)*.55,-i*2.4,-Math.cos(i*2.4)*.55);g.add(h)}};planta(6.1,-4.2,1.1);planta(12.3,-3.3,1.25);planta(12.2,3,1);planta(-12.6,-6.4,1.1);
 cil(.03,1.7,M.gris,11.9,.85,-2.1);cil(.2,.04,M.gris,11.9,.03,-2.1);cil(.26,.34,M.calida,11.9,1.8,-2.1,0,0,s,.18);
 caja(3,1.1,.6,M.madera,8.9,.55,-6.6);caja(3.1,.06,.72,M.negro,8.9,1.13,-6.6);['#ff4d6d','#8fd0ff','#f0b43c','#9ccc65','#eceef2'].forEach((k,i)=>{cil(.05,.24,mt(k,{roughness:.3}),8+i*.24,1.28,-6.6);cil(.02,.1,mt(k),8+i*.24,1.45,-6.6)});caja(.5,.45,.45,M.negro,9.9,1.38,-6.6);

 /* personas articuladas: miran hacia +z */
 const G={tor:new T.CapsuleGeometry(.17,.3,6,16),cad:new T.CapsuleGeometry(.15,.1,5,14),cue:new T.CylinderGeometry(.06,.07,.12,10),cab:new T.SphereGeometry(.165,24,20),pel:new T.SphereGeometry(.18,24,18,0,6.29,0,1.85),lar:new T.CapsuleGeometry(.13,.16,5,14),bra:new T.CapsuleGeometry(.055,.2,4,10),ant:new T.CapsuleGeometry(.046,.2,4,10),man:new T.SphereGeometry(.055,10,8),mus:new T.CapsuleGeometry(.082,.28,4,12),pie:new T.CapsuleGeometry(.062,.3,4,12),zap:new RoundedBoxGeometry(.12,.09,.27,2,.04),cas:new T.TorusGeometry(.19,.02,8,24,Math.PI),caja:new T.BoxGeometry(.9,1.9,.9)};
 const zapas=mt('#f4f5f7'),inv=new T.MeshBasicMaterial({visible:false}),toca=[];
 function persona(g,i){const r=new T.Group(),b=new T.Group(),piel=mt(g.piel),pelo=mt(g.pelo,{roughness:.85}),ropa=mt(ROPA[i%ROPA.length],{roughness:.9}),pant=mt(['#2b3040','#3b4a6b','#1d1f27','#5b6270'][i%4],{roughness:.95});b.position.y=.9;r.add(b);
  const a=(geo,m,x,y,z,p,e)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);if(e)o.scale.set(...e);p.add(o);return o};
  a(G.cad,pant,0,.02,0,b,[1.05,1,.85]);const tr=new T.Group();b.add(tr);a(G.tor,ropa,0,.32,0,tr,[1.1,1,.78]);a(G.cue,piel,0,.62,0,tr);
  const ca=new T.Group();ca.position.set(0,.66,0);tr.add(ca);a(G.cab,piel,0,.12,.01,ca,[.94,1.08,1]);const h=a(G.pel,pelo,0,.145,-.012,ca,[1,1.05,1.02]);h.rotation.x=-.45;if(g.largo)a(G.lar,pelo,0,0,-.09,ca,[1.1,1,.7]);if(g.cascos)a(G.cas,M.negro,0,.14,0,ca);[-.06,.06].forEach(x=>a(G.man,M.osc,x,.13,.152,ca,[.32,.42,.3]));
  const br=[-1,1].map(k=>{const o=new T.Group();o.position.set(k*.235,.5,0);tr.add(o);a(G.bra,ropa,0,-.13,0,o);const c2=new T.Group();c2.position.y=-.28;o.add(c2);a(G.ant,piel,0,-.12,0,c2);const mn=a(G.man,piel,0,-.27,0,c2);return{o,c:c2,m:mn}});
  const pi=[-1,1].map(k=>{const o=new T.Group();o.position.set(k*.095,0,0);b.add(o);a(G.mus,pant,0,-.21,0,o);const c2=new T.Group();c2.position.y=-.43;o.add(c2);a(G.pie,pant,0,-.2,0,c2);a(G.zap,zapas,0,-.42,.05,c2);return{o,c:c2}});
  const tc=new T.Mesh(G.caja,inv);tc.position.y=.95;tc.userData.id=g.id;r.add(tc);toca.push(tc);s.add(r);return{g,r,b,tr,ca,br,pi,f:i*1.37,hace:'',tc}}
 const P=gente.map(persona),dj=gente.find(g=>g.cascos&&g.dep==='Vídeos')||gente[0];
 const mancs=[pesa(s,0,-9,0),pesa(s,0,-9,0)],taza=cil(.045,.12,M.bl,0,-9,0);
 function colocar(ids,dia){const resto=P.filter(p=>p.g!==dj);P.forEach(p=>{p.r.visible=p.tc.visible=ids.includes(p.g.id);if(!p.r.visible)toca.includes(p.tc)&&p.tc.position.setY(-99);else p.tc.position.setY(.95)});
  P.forEach(p=>{const d=p.g===dj?[0,-5.85,0,'dj']:SITIOS[(resto.indexOf(p)+dia*3)%SITIOS.length];p.hace=d[3];p.r.position.set(d[0],d[3]==='corre'?.25:d[3]==='baila'?.08:0,d[1]);p.r.rotation.set(0,d[2],0);
   [p.b,p.tr,p.ca,...p.br.flatMap(x=>[x.o,x.c]),...p.pi.flatMap(x=>[x.o,x.c])].forEach(o=>o.rotation.set(0,0,0));p.b.position.set(0,.9,0)});
  for(const[h,o]of[['pesas',mancs]]){const p=P.find(x=>x.hace===h&&x.r.visible);o.forEach((m,i)=>{m.removeFromParent();if(p){p.br[i].c.add(m);m.position.set(0,-.28,.02)}else{s.add(m);m.position.set(-9+i*.5,.1,-5.9)}})}
  const q=P.find(x=>x.hace==='sienta'&&x.r.visible);taza.removeFromParent();if(q){q.br[1].m.add(taza);taza.position.set(0,0,.07);taza.rotation.x=Math.PI/2}mueve(.6)}
 const sin=Math.sin,cos=Math.cos,mx=Math.max;
 const acto={
  baila(p,t){const k=t*3.6+p.f,e=p.f%2>1;p.b.position.y=.88+Math.abs(sin(k))*.05;p.b.position.x=sin(k/2)*.09;p.b.rotation.y=sin(k/2)*.28;p.tr.rotation.z=sin(k/2)*.13;p.ca.rotation.x=.08+sin(k)*.1;
   p.br.forEach((a,i)=>{const w=sin(k/2+i*Math.PI);if(e){a.o.rotation.set(-2.35-w*.35,0,(i?1:-1)*.35);a.c.rotation.x=-.5-w*.3}else{a.o.rotation.set(-.55-w*.45,0,(i?1:-1)*.3);a.c.rotation.x=-1.45+w*.3}});
   p.pi.forEach((a,i)=>{const w=mx(0,sin(k/2+i*Math.PI));a.o.rotation.x=-.12-w*.34;a.c.rotation.x=.24+w*.5})},
  dj(p,t){const k=t*3.6;p.ca.rotation.x=.2+sin(k)*.12;p.tr.rotation.x=.12;p.b.position.y=.9+Math.abs(sin(k))*.02;p.br.forEach((a,i)=>{const w=sin(t*1.1+i*2);if(i&&sin(t*.35)>.55){a.o.rotation.set(-2.6,0,.25);a.c.rotation.x=-.3+sin(k)*.15}else{a.o.rotation.set(-.75+w*.1,0,(i?1:-1)*.3);a.c.rotation.x=-.75}})},
  corre(p,t){const k=t*8+p.f;p.tr.rotation.x=.14;p.b.position.y=.9+Math.abs(sin(k))*.05;p.pi.forEach((a,i)=>{const w=sin(k+i*Math.PI);a.o.rotation.x=-.15-w*.72;a.c.rotation.x=.35+mx(0,cos(k+i*Math.PI))*1.05});p.br.forEach((a,i)=>{a.o.rotation.x=-.1+sin(k+i*Math.PI)*.65;a.c.rotation.x=-1.5})},
  banca(p,t){const b=.65+sin(t*1.7)*.42;p.b.position.set(0,.68,0);p.b.rotation.x=-Math.PI/2;p.pi.forEach((a,i)=>{a.o.rotation.set(.25,0,(i?1:-1)*.22);a.c.rotation.x=1.2});p.br.forEach((a,i)=>{a.o.rotation.set(-Math.PI/2+b,0,(i?1:-1)*.12);a.c.rotation.x=-2*b});barra.position.set(0,.7+.55*cos(b),-.5)},
  pesas(p,t){p.b.position.y=.9;p.ca.rotation.y=sin(t*.5)*.3;p.pi.forEach((a,i)=>{a.o.rotation.z=(i?1:-1)*.12});p.br.forEach((a,i)=>{a.o.rotation.set(-.12,0,(i?1:-1)*.1);a.c.rotation.x=-1.2-sin(t*2.1+i*Math.PI)*.95})},
  saco(p,t){const k=t*4.2;p.b.position.y=.86;p.b.rotation.y=sin(k)*.25;p.tr.rotation.x=.12;p.pi[0].o.rotation.x=-.42;p.pi[0].c.rotation.x=.4;p.pi[1].o.rotation.x=.3;p.pi[1].c.rotation.x=.25;p.br.forEach((a,i)=>{const w=mx(0,sin(k+i*Math.PI));a.o.rotation.set(-.75-w*.8,0,0);a.c.rotation.x=-2.1+w*1.9})},
  sienta(p,t){p.b.position.set(0,.66,-.02);p.b.rotation.x=-.12;p.ca.rotation.set(.1,sin(t*.45+p.f)*.45,0);p.pi.forEach((a,i)=>{a.o.rotation.set(-1.42,0,(i?1:-1)*.07);a.c.rotation.x=1.42});const w=mx(0,sin(t*.5+p.f));p.br[0].o.rotation.set(-.55,0,-.22);p.br[0].c.rotation.x=-.8;p.br[1].o.rotation.set(-.6-w*.45,0,.1);p.br[1].c.rotation.x=-.95-w*1.05}};
 function mueve(t){let h=0,pega=0;for(const p of P)if(p.r.visible){acto[p.hace](p,t);if(p.hace==='banca')h=1;if(p.hace==='saco')pega=1}
  if(!h)barra.position.set(0,1.27,-1);saco.rotation.x=pega?sin(t*4.2)*.05:0;saco.rotation.z=pega?sin(t*2.1)*.04:0;const hay=P.some(p=>p.r.visible),v=hay?1:.25;
  for(let i=0;i<N*N;i++){const x=i%N,y=Math.floor(i/N),k=(sin(x*.7+t*.8)+sin(y*.9-t*.6)+2)*.999,a=Math.floor(k)%4;col.copy(tonos[a]).lerp(tonos[(a+1)%4],k%1).multiplyScalar((.28+.3*(.5+.5*sin(t*1.6+x*1.1+y*1.7)))*v);pista.setColorAt(i,col)}pista.instanceColor.needsUpdate=true;
  focos.forEach((f,i)=>{f.visible=hay;f.rotation.set(sin(t*.5+i*1.6)*.32,0,cos(t*.42+i*2.1)*.36)});fa.intensity=(26+sin(t*1.2)*8)*v;fb.intensity=(28-sin(t*1.2)*8)*v;if(hay)platos.forEach(d=>d.rotation.y=-t*3);pantalla(hay?t:1)}

 const oc=new OrbitControls(c,dom);oc.enableDamping=true;oc.enablePan=false;oc.minDistance=4;oc.maxDistance=30;oc.minPolarAngle=.6;oc.maxPolarAngle=1.45;oc.minAzimuthAngle=-.8;oc.maxAzimuthAngle=.8;oc.enabled=false;
 let zona='todo',asp=1,va=null;const d1=new V(),p1=new V();
 const meta=()=>{const z=ZONAS[zona],lej=zona==='todo'?Math.min(1.5,Math.max(1,1.68/asp)):(asp<.8?1.15:1);d1.set(z[0],z[1],z[2]);p1.set(z[3],z[4],z[5]).sub(d1).multiplyScalar(lej).add(d1)};
 const ir=(z,ya)=>{zona=z;meta();if(ya){oc.target.copy(d1);c.position.copy(p1);oc.update();va=null}else va=1};oc.addEventListener('start',()=>va=null);
 return{s,c,oc,toca,colocar,ir,medir(a){asp=a;c.aspect=a;c.fov=a<.8?66:a<1.2?56:46;c.setViewOffset(a,1,0,a<.8?.13:.07,a,1);c.updateProjectionMatrix();if(!oc.enabled)ir(zona,true)},
  paso(t,quieto){if(va){oc.target.lerp(d1,quieto?1:.07);c.position.lerp(p1,quieto?1:.07);if(c.position.distanceTo(p1)<.03)va=null}oc.update();if(!quieto)mueve(t)},bloom:.42};
}

// Escena 3D de la Torre JPA LABS: la torre de noche y la oficina acristalada.
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {crearDescanso} from './descanso.js';

const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(77);
const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};

/* ---------- pantallas: un dibujo por oficio ---------- */
const dib={
 plan(c,w,h){for(let i=0;i<7;i++)for(let j=0;j<4;j++){c.fillStyle=(i*3+j)%4?'#3a3f47':'#f4f6f8';c.fillRect(14+i*34,40+j*24,28,18)}},
 red(c,w,h){for(let i=0;i<3;i++){c.fillStyle=i==1?'#f4f6f8':'#565c66';c.fillRect(18+i*78,36,64,96);c.fillStyle='#15181d';c.beginPath();c.moveTo(42+i*78,72);c.lineTo(62+i*78,84);c.lineTo(42+i*78,96);c.fill()}},
 texto(c,w,h){for(let i=0;i<8;i++){c.fillStyle=i%3?'#8a919c':'#fff';c.fillRect(18,36+i*13,90+((i*53)%120),5)}},
 barras(c,w,h){for(let i=0;i<9;i++){const a=20+((i*37)%70);c.fillStyle=i==6?'#ff4d6d':'#dfe4ea';c.fillRect(20+i*25,134-a,15,a)}},
 onda(c,w,h){c.fillStyle='#f4f6f8';for(let i=0;i<44;i++){const a=8+Math.abs(Math.sin(i*.7)*Math.cos(i*.23))*80;c.fillRect(16+i*5.2,84-a/2,3,a)}},
 pelicula(c,w,h){c.fillStyle='#8a919c';c.fillRect(60,32,136,56);for(let j=0;j<3;j++)for(let i=0;i<4;i++){c.fillStyle=['#fff','#6d7480','#c9cfd6'][(i+j)%3];c.fillRect(14+i*58+j*6,98+j*14,48-j*8,9)}c.fillStyle='#ff4d6d';c.fillRect(124,94,2,46)},
 color(c,w,h){for(let i=0;i<3;i++){c.strokeStyle='#e7ebef';c.lineWidth=5;c.beginPath();c.arc(54+i*74,84,28,0,7);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(54+i*74+[9,-8,4][i],84+[-6,7,10][i],5,0,7);c.fill()}},
 cajas(c,w,h){c.strokeStyle='#dfe4ea';c.lineWidth=3;c.strokeRect(18,36,80,100);c.strokeRect(108,36,130,44);c.strokeRect(108,90,60,46);c.fillStyle='#f4f6f8';c.fillRect(178,90,60,46)},
 codigo(c,w,h){for(let i=0;i<9;i++){c.fillStyle=['#fff','#7b828d','#b9c0c8'][i%3];c.fillRect(16+(i%4)*14,32+i*12,50+((i*71)%110),5)}},
 mapa(c,w,h){c.strokeStyle='#5d646f';c.lineWidth=2;for(let i=0;i<6;i++){c.beginPath();c.moveTo(10,40+i*20);c.lineTo(246,30+i*23);c.stroke();c.beginPath();c.moveTo(20+i*44,26);c.lineTo(34+i*40,146);c.stroke()}c.fillStyle='#ff4d6d';[[70,70],[150,98],[196,58]].forEach(p=>{c.beginPath();c.arc(p[0],p[1],7,0,7);c.fill()})},
 factura(c,w,h){c.fillStyle='#f4f6f8';c.fillRect(74,28,108,116);c.fillStyle='#15181d';for(let i=0;i<5;i++)c.fillRect(84,38+i*9,50+((i*31)%36),3);for(let i=0;i<7;i++)for(let j=0;j<7;j++)if((i*j+i+j*3)%3)c.fillRect(86+i*6,92+j*6,5,5)},
 visto(c,w,h){c.strokeStyle='#fff';c.lineWidth=12;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(88,88);c.lineTo(118,116);c.lineTo(172,56);c.stroke()},
 globos(c,w,h){[[20,38,130,24],[100,72,136,24],[20,106,104,24]].forEach((r,i)=>{c.fillStyle=i==1?'#f4f6f8':'#4a505a';c.beginPath();c.roundRect(...r,10);c.fill()})}
};
const pantalla=k=>lienzo(256,160,(c,w,h)=>{c.fillStyle='#14171c';c.fillRect(0,0,w,h);c.fillStyle='#2a2f37';c.fillRect(0,0,w,20);c.fillStyle='#fff';[10,20,30].forEach(x=>c.fillRect(x,8,5,5));(dib[k]||dib.codigo)(c,w,h)});
const rotulo=(txt,on)=>{const c=document.createElement('canvas'),x=c.getContext('2d'),F='800 44px "Hanken Grotesk",Arial,sans-serif';x.font=F;const w=Math.ceil(x.measureText(txt).width)+48;c.width=w;c.height=76;x.font=F;x.fillStyle=on?'#ff4d6d':'#0a0c10';x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.roundRect(3,3,w-6,70,12);x.fill();x.stroke();x.fillStyle=on?'#1b0710':'#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,w/2,40);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return{t,r:w/76}};

/* ---------- mar de nubes, compartido por las dos vistas ---------- */
function nubes(rd){
 const rt=new T.WebGLRenderTarget(1024,1024,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 rt.texture.wrapS=rt.texture.wrapT=T.MirroredRepeatWrapping;rt.texture.anisotropy=8;
 const m=new T.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float b(vec2 p){float s=0.,a=.5;for(int i=0;i<7;i++){s+=a*abs(n(p)*2.-1.);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return 1.-s;}
 void main(){vec2 p=u*9.;vec2 w=p+.35*vec2(n(p*1.7+3.),n(p*1.7+9.));float d=b(w),l=d-b(w+vec2(.04,.06));
 float v=smoothstep(.34,.86,d);vec3 c=mix(vec3(.02,.022,.032),vec3(.34,.35,.385),v)+max(l,0.)*vec3(1.9,1.9,2.)*v-max(-l,0.)*.9*v;
 float g=smoothstep(.52,.8,n(p*.6+20.))*(1.-smoothstep(.35,.95,v));c+=g*vec3(1.7,.78,.2)*(.3+1.5*pow(n(p*34.),2.));gl_FragColor=vec4(max(c,0.),1.);}`});
 const s=new T.Scene();s.add(new T.Mesh(new T.PlaneGeometry(2,2),m));rd.setRenderTarget(rt);rd.render(s,new T.Camera());rd.setRenderTarget(null);return rt.texture;
}
function cielo(sc,tex,y){
 const t=tex;t.repeat.set(9,9);
 const g=new T.Mesh(new T.PlaneGeometry(2400,2400),new T.MeshBasicMaterial({map:t,fog:true,depthWrite:false,color:'#dfe3ee'}));g.renderOrder=-2;g.rotation.x=-Math.PI/2;g.position.y=y;sc.add(g);
 const st=new T.BufferGeometry(),p=[];for(let i=0;i<500;i++){const a=rnd()*6.28,e=.06+rnd()*1.2;p.push(Math.cos(a)*Math.cos(e)*800,Math.sin(e)*800,Math.sin(a)*Math.cos(e)*800)}
 st.setAttribute('position',new T.Float32BufferAttribute(p,3));sc.add(new T.Points(st,new T.PointsMaterial({color:'#aebbd0',size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:.7})));
 return t;
}
const ventanas=(cols,fil,p,banda)=>lienzo(cols*8,fil*8,(c,w,h)=>{c.fillStyle='#07080b';c.fillRect(0,0,w,h);for(let j=0;j<fil;j++)for(let i=0;i<cols;i++){const on=rnd()<p;c.fillStyle=on?(rnd()<.3?'#ffd39a':'#eef3fb'):'#14171d';c.fillRect(i*8+1,j*8+2,6,4)}if(banda){c.fillStyle='#fff';c.fillRect(0,h*.45,w,h*.12)}});
function edificio(sc,x,z,y,e){const t=ventanas(24,60,.42);const g=new T.Group();[[3,40],[2.3,54],[1.4,64]].forEach(([r,h])=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,h,10),new T.MeshBasicMaterial({map:t}));m.position.y=h/2;g.add(m)});g.position.set(x,y,z);g.scale.setScalar(e);sc.add(g)}

export function crear(cont,gente,{alTocar,alEntrar}){
 const rd=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
 rd.toneMapping=T.ACESFilmicToneMapping;rd.toneMappingExposure=1.08;cont.appendChild(rd.domElement);
 let pr=Math.min(devicePixelRatio||1,1.6);rd.setPixelRatio(pr);
 const tn=nubes(rd);

 /* ===== 1. torre ===== */
 const s1=new T.Scene();s1.background=new T.Color('#05060d');s1.fog=new T.Fog('#070912',160,720);
 const c1=new T.PerspectiveCamera(38,1,.5,1600),t1=cielo(s1,tn,-34);
 const torre=new T.Group();s1.add(torre);
 // planta de ocho lados, con aletas de luz y corona: diseño propio de JPA
 const tramos=[[9.6,-60,-16],[8.2,-16,2],[6.7,2,17],[5.2,17,30],[3.7,30,41],[2.2,41,49]];
 tramos.forEach(([r,a,b],i)=>{const h=b-a,tx=ventanas(64,Math.round(h*2.2),.62,i==2);tx.minFilter=T.LinearMipmapLinearFilter;
  const m=new T.Mesh(new T.CylinderGeometry(r*.94,r,h,8,1),new T.MeshBasicMaterial({map:tx,color:'#c9ced8'}));m.position.y=(a+b)/2;m.rotation.y=Math.PI/8;torre.add(m);
  const an=new T.Mesh(new T.CylinderGeometry(r*.98,r*.98,.35,8),new T.MeshBasicMaterial({color:'#ffffff'}));an.position.y=b;an.rotation.y=Math.PI/8;torre.add(an);
  for(let k=0;k<8;k++){const f=new T.Mesh(new T.BoxGeometry(.13,h,.13),new T.MeshBasicMaterial({color:k%2?'#9aa4b4':'#ffffff'}));const an2=k*Math.PI/4;f.position.set(Math.sin(an2)*r*.98,(a+b)/2,Math.cos(an2)*r*.98);torre.add(f)}});
 const aguja=new T.Mesh(new T.CylinderGeometry(.05,.5,20,8),new T.MeshBasicMaterial({color:'#dfe6f2'}));aguja.position.y=59;torre.add(aguja);
 const faro=new T.Mesh(new T.SphereGeometry(.45,12,12),new T.MeshBasicMaterial({color:'#ff4d6d'}));faro.position.y=69;torre.add(faro);
 const letrero=new T.Mesh(new T.PlaneGeometry(10.4,2.6),new T.MeshBasicMaterial({transparent:true,map:lienzo(1024,256,(c,w,h)=>{c.fillStyle='#05060a';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='800 170px "Hanken Grotesk",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('JPA LABS',w/2,h/2+8)})}));letrero.position.set(0,20.6,5.6);torre.add(letrero);
 edificio(s1,-88,-120,-52,1);edificio(s1,-76,-136,-48,1.05);edificio(s1,96,-150,-46,1.1);edificio(s1,108,-140,-52,1);edificio(s1,-190,-260,-50,1.1);
 const bola=lienzo(256,256,(c,w)=>{for(let i=0;i<46;i++){const a=rnd()*6.28,d=rnd()*64,x=128+Math.cos(a)*d*1.3,y=136+Math.sin(a)*d*.6,r=26+rnd()*34,g=c.createRadialGradient(x,y-r*.25,0,x,y,r);const v=(y<136?168:84)+rnd()*56|0;g.addColorStop(0,`rgba(${v},${v},${v+10},.34)`);g.addColorStop(1,'rgba(20,22,30,0)');c.fillStyle=g;c.fillRect(0,0,w,w)}});
 const copos=(sc,y,n,d0,d1,atras)=>{for(let i=0;i<n;i++){const a=atras?-Math.PI*(.06+rnd()*.88):rnd()*6.28,d=d0+(d1-d0)*Math.sqrt(rnd()),s=new T.Sprite(new T.SpriteMaterial({map:bola,transparent:true,opacity:.5+rnd()*.3,depthWrite:false,rotation:(rnd()-.5)*.5}));const e=(30+rnd()*40)*(.7+d/240);s.position.set(Math.cos(a)*d,y+rnd()*5,Math.sin(a)*d);s.scale.set(e*1.3,e*.5,1);sc.add(s)}};copos(s1,-32,90,14,250)

 /* ===== 2. oficina ===== */
 const s2=new T.Scene();s2.background=new T.Color('#04050b');s2.fog=new T.Fog('#090b13',60,620);
 const c2=new T.PerspectiveCamera(46,1,.1,1600),t2=cielo(s2,tn,-26);
 copos(s2,-24,70,60,330,true);edificio(s2,-46,-130,-44,.8);edificio(s2,-40,-140,-46,.85);edificio(s2,62,-150,-46,.9);edificio(s2,150,-170,-48,1);
 s2.add(new T.HemisphereLight('#eef1fb','#3a3d47',1.9));
 const sol=new T.DirectionalLight('#ffffff',1.7);sol.position.set(-5,14,9);s2.add(sol);
 const con=new T.DirectionalLight('#9fb4ff',.25);con.position.set(6,6,-12);s2.add(con);
 const R=16,sala=new T.Group(),reflejo=new T.Group();reflejo.scale.y=-1;s2.add(sala,reflejo);
 const doble=m=>{sala.add(m);const k=m.isInstancedMesh?Object.assign(new T.InstancedMesh(m.geometry,m.material,m.count),{instanceMatrix:m.instanceMatrix,instanceColor:m.instanceColor,frustumCulled:false}):m.clone();reflejo.add(k);return m};
 const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.6,metalness:.05,...o}),luz=new T.MeshBasicMaterial({color:'#ffffff'});
 // suelo brillante: se ve el reflejo de la sala por debajo
 const sh=new T.Shape(),A0=1.95;for(let i=0;i<=60;i++){const a=-A0+2*A0*i/60,x=Math.sin(a)*R,y=Math.cos(a)*R;i?sh.lineTo(x,y):sh.moveTo(x,y)}sh.lineTo(34,-34);sh.lineTo(-34,-34);
 const baldosa=lienzo(256,256,(c,w)=>{c.fillStyle='#2b2d33';c.fillRect(0,0,w,w);c.strokeStyle='#3b3e47';c.lineWidth=2;c.strokeRect(0,0,w,w)});baldosa.wrapS=baldosa.wrapT=T.RepeatWrapping;baldosa.repeat.set(.5,.5);
 const su=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshStandardMaterial({map:baldosa,roughness:.8,metalness:0,transparent:true,opacity:.8}));su.rotation.x=-Math.PI/2;su.renderOrder=2;s2.add(su);
 const tapa=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({color:'#030409'}));tapa.rotation.x=-Math.PI/2;tapa.position.y=-8.4;s2.add(tapa);

 const piezas={},M4=T.Matrix4,V=T.Vector3;
 const loc=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new M4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),Array.isArray(s)?new V(...s):new V(s,s,s));
 const pon=(k,geo,ma,base,l,col)=>{const p=piezas[k]||(piezas[k]={geo,ma,m:[],c:[]});p.m.push(base.clone().multiply(l));p.c.push(col);return p.m.length-1};
 const G={mesa:new RoundedBoxGeometry(1.86,.07,.86,2,.02),faldon:new T.BoxGeometry(1.86,.5,.04),led:new T.BoxGeometry(1.84,.022,.022),pata:new T.BoxGeometry(.05,.72,.7),mon:new RoundedBoxGeometry(1.2,.7,.045,2,.02),pie:new T.BoxGeometry(.07,.3,.05),tecl:new RoundedBoxGeometry(.46,.025,.16,1,.01),papel:new T.BoxGeometry(.24,.012,.32),
  resp:new RoundedBoxGeometry(.56,.62,.1,4,.05),asiento:new RoundedBoxGeometry(.56,.1,.52,3,.05),tubo:new T.CylinderGeometry(.03,.03,.36,8),base:new T.BoxGeometry(.62,.035,.05),
  torso:new T.CapsuleGeometry(.2,.3,6,18),cuello:new T.CylinderGeometry(.065,.075,.12,10),cab:new T.SphereGeometry(.172,24,20),pelo:new T.SphereGeometry(.187,24,18,0,6.29,0,1.95),largo:new T.CapsuleGeometry(.135,.16,5,14),brazo:new T.CapsuleGeometry(.062,.27,4,10),ante:new T.CapsuleGeometry(.052,.26,4,10),mano:new T.SphereGeometry(.06,10,8),casco:new T.TorusGeometry(.19,.018,8,24,Math.PI)};
 const mm={negro:mat('#24272e',{roughness:.35,metalness:.35}),blanco:mat('#eef0f3',{roughness:.5}),piel:mat('#ffffff',{roughness:.65}),pelo:mat('#ffffff',{roughness:.85}),ropa:mat('#ffffff',{roughness:.9}),gris:mat('#565c66',{metalness:.5,roughness:.35})};
 let fle=[];const puestos=[],toca=[],cajaT=new T.BoxGeometry(1.8,2.3,2),inv=new T.MeshBasicMaterial({visible:false}),xs=matchMedia('(max-width:760px)').matches;
 const sitios={};const arco=(ids,a,b,r)=>ids.forEach((id,i)=>{sitios[id]=[a+(b-a)*(ids.length>1?i/(ids.length-1):.5),r]});
 arco(gente.filter(g=>g.zona=='izq').map(g=>g.id),-1.27,-.5,9.4);arco(gente.filter(g=>g.zona=='der').map(g=>g.id),.5,1.27,9.4);arco(gente.filter(g=>g.zona=='fondo').map(g=>g.id),-.33,.33,12.6);
 gente.forEach((g,n)=>{
  const jefe=g.zona=='jefe';let b;
  if(jefe)b=loc(0,0,3.6,0,0,0,1.22);else{const[a,r]=sitios[g.id];b=loc(Math.sin(a)*r,0,-Math.cos(a)*r,0,-a,0,1)}
  const P=(k,l,ma,col,geo)=>pon(k,geo||G[k],ma,b,l,col);
  P('mesa',loc(0,.75,-.95,0,0,0,jefe?[1.5,1,1.1]:1),mm.negro);P('faldon',loc(0,.5,-1.34,0,0,0,jefe?[1.5,1,1]:1),mm.negro);P('led',loc(0,.72,-.51,0,0,0,jefe?[1.5,1,1]:1),luz);P('led',loc(0,.04,-1.33,0,0,0,jefe?[1.5,1,1]:1),luz);
  [-1,1].forEach(s=>P('pata',loc(s*(jefe?1.3:.9),.37,-.95),mm.negro));
  P('mon',loc(0,1.3,-1.17,-.05),mm.negro);P('pie',loc(0,.9,-1.2),mm.gris);P('tecl',loc(-.03,.8,-.72),mm.blanco);P('papel',loc(.62,.795,-.78,0,.25),mm.blanco);if(jefe)P('papel',loc(-.85,.795,-.8,0,-.3),mm.blanco);
  const pa=new T.Mesh(new T.PlaneGeometry(1.12,.62),new T.MeshBasicMaterial({map:pantalla(g.pant),color:'#e6e9ee'}));pa.matrixAutoUpdate=false;pa.matrix.copy(b).multiply(loc(0,1.3,-1.142,-.05));doble(pa).matrixAutoUpdate=false;
  reflejo.children.at(-1).matrixAutoUpdate=false;reflejo.children.at(-1).matrix.copy(pa.matrix);
  P('resp',loc(0,.98,.4,.08),mm.blanco);P('asiento',loc(0,.52,.06),mm.blanco);P('tubo',loc(0,.3,.08),mm.gris);for(let k=0;k<3;k++)P('base',loc(0,.07,.08,0,k*Math.PI/3),mm.gris);
  const ro=new T.Color(g.ropa||'#f1f2f4'),pi=new T.Color(g.piel),pe=new T.Color(g.pelo);
  const it=P('torso',loc(0,.92,.1,-.06,0,0,[1.12,1,.82]),mm.ropa,ro),ik=P('cuello',loc(0,1.27,.07),mm.piel,pi);
  const ic=P('cab',loc(0,1.45,.05,0,0,0,[.94,1.08,1]),mm.piel,pi),ip=P('pelo',loc(0,1.475,.068,.5,0,0,[1,1.05,1.02]),mm.pelo,pe),il=g.largo?P('largo',loc(0,1.33,.15,.1,0,0,[1.1,1,.7]),mm.pelo,pe):-1,ih=g.cascos?P('casco',loc(0,1.47,.05),mm.gris):-1;
  const br=[-1,1].map(s=>[P('brazo',loc(s*.27,1.0,-.03,.75,0,s*.14),mm.ropa,ro),P('ante',loc(s*.24,.87,-.36,1.45,0,s*-.22),mm.ropa,ro),P('mano',loc(s*.17,.845,-.58),mm.piel,pi)]);
  const ca=new T.Mesh(cajaT,inv);ca.matrixAutoUpdate=false;ca.matrix.copy(b).multiply(loc(0,1.15,-.5));ca.userData.id=g.id;s2.add(ca);toca.push(ca);
  const et=new T.Sprite(new T.SpriteMaterial({depthTest:false,transparent:true}));et.renderOrder=5;et.position.set(0,jefe?2.02:1.92,-1.15).applyMatrix4(b);s2.add(et);
  puestos.push({g,b,ic,ip,il,ih,it,ik,br,et,f:n*1.7,on:null,fuera:false});
 });
 const inst={};for(const k in piezas){const p=piezas[k],I=new T.InstancedMesh(p.geo,p.ma,p.m.length);p.m.forEach((m,i)=>{I.setMatrixAt(i,m);if(p.c[i])I.setColorAt(i,p.c[i])});I.frustumCulled=false;inst[k]=doble(I)}
 // quien está descansando deja su silla vacía
 const cero=new M4().makeScale(0,0,0);function silla(p,fuera){if(p.fuera===fuera)return;p.fuera=fuera;const c=[['torso',p.it],['cuello',p.ik],['cab',p.ic],['pelo',p.ip],['largo',p.il],['casco',p.ih],...p.br.flatMap(b=>[['brazo',b[0]],['ante',b[1]],['mano',b[2]]])];
  for(const[k,i]of c)if(i>=0){inst[k].setMatrixAt(i,fuera?cero:piezas[k].m[i]);inst[k].instanceMatrix.needsUpdate=true}}
 const marca=(p,on)=>{if(p.on===on)return;p.on=on;const{t,r}=rotulo(p.g.rotulo,on);p.et.material.map?.dispose();p.et.material.map=t;p.et.material.needsUpdate=true;const h=p.g.zona=='jefe'?.5:xs?.52:.42;p.et.scale.set(h*r,h,1)};
 document.fonts.load('800 44px "Hanken Grotesk"').catch(()=>{}).then(()=>{puestos.forEach(p=>{const o=!!p.on;p.on=null;marca(p,o)});vivo=1});
 puestos.forEach(p=>marca(p,false));
 // cristalera inclinada hacia fuera
 const nV=27,mon=new T.InstancedMesh(new T.BoxGeometry(.09,8.2,.16),mm.negro,nV);for(let i=0;i<nV;i++){const a=-A0+2*A0*i/(nV-1);mon.setMatrixAt(i,new M4().makeRotationY(-a).multiply(loc(0,3.95,-R-.55,-.14)))}mon.frustumCulled=false;doble(mon);
 const aro=(r,y,g,m)=>{const t=new T.Mesh(new T.TorusGeometry(r,g,6,90,2*A0),m);t.rotation.set(-Math.PI/2,0,Math.PI/2-A0);t.position.y=y;t.updateMatrix();return doble(t)};
 aro(R-.05,.07,.035,luz);aro(R+1.12,7.95,.13,mm.negro);aro(R+1.0,7.8,.035,luz);aro(R+.55,4.2,.035,mm.negro);

 const oc=new OrbitControls(c2,rd.domElement);oc.target.set(0,2.1,-3.2);oc.enableDamping=true;oc.enablePan=false;oc.minDistance=7;oc.maxDistance=30;oc.minPolarAngle=.75;oc.maxPolarAngle=1.42;oc.minAzimuthAngle=-.75;oc.maxAzimuthAngle=.75;oc.enabled=false;
 let usado=0;oc.addEventListener('start',()=>usado=performance.now());

 let comp=null,bl=null,sin=false;const pase=new RenderPass(s1,c1);
 {const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});comp=new EffectComposer(rd,rt);comp.addPass(pase);bl=new UnrealBloomPass(new T.Vector2(4,4),.34,.5,.9);comp.addPass(bl);comp.addPass(new OutputPass())}
 let s3=null,quienes=[],dia=0;const planta=()=>{if(!s3){s3=crearDescanso(gente,rd.domElement,{lienzo,cielo:sc=>{cielo(sc,tn,-26);copos(sc,-24,70,60,330,true);edificio(sc,-60,-130,-44,.8);edificio(sc,48,-150,-46,.9);edificio(sc,110,-170,-48,1)}});s3.medir(W/H);s3.colocar(quienes,dia)}return s3};
 let vista='torre',activo=true,vivo=1,tr=null,W=0,H=0;
 function medir(){const r=cont.getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;H=r.height;fle.forEach(f=>f.w=0);rd.setSize(W,H);comp.setPixelRatio(pr);comp.setSize(W,H);const a=W/H;
  c1.aspect=a;c1.fov=a<.8?52:38;c1.updateProjectionMatrix();c2.aspect=a;c2.fov=a<.8?74:a<1.2?56:46;c2.updateProjectionMatrix();s3?.medir(a);if(vista=='oficina'&&!tr&&performance.now()-usado>4000)casa();vivo=1}
 const casa=()=>{const a=W/H;c2.position.set(0,a<.8?11:7.6,a<.8?20:16.6);oc.update()};
 const obs=new ResizeObserver(medir);obs.observe(cont);medir();
 const ini=new V(0,26,134),fin=new V(0,10.6,10.5),mira=new V();
 function pose(k){c1.position.lerpVectors(ini,fin,k);mira.set(0,T.MathUtils.lerp(W/H<.8?18:25,9.8,Math.min(1,k*1.6)),0);c1.lookAt(mira)}pose(0);
 const ray=new T.Raycaster(),pt=new T.Vector2();let d0=null;
 rd.domElement.addEventListener('pointerdown',e=>d0=[e.clientX,e.clientY]);
 rd.domElement.addEventListener('pointerup',e=>{if(!d0||Math.hypot(e.clientX-d0[0],e.clientY-d0[1])>8)return;if(vista=='torre')return entrar();const r=rd.domElement.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);const q3=vista=='descanso';ray.setFromCamera(pt,q3?s3.c:c2);const h=ray.intersectObjects(q3?s3.toca:toca)[0];alTocar(h?h.object.userData.id:null)});
 rd.domElement.addEventListener('pointermove',e=>{if(vista=='torre'){rd.domElement.style.cursor='pointer';return}if(e.buttons)return;const r=rd.domElement.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);const q3=vista=='descanso';ray.setFromCamera(pt,q3?s3.c:c2);rd.domElement.style.cursor=ray.intersectObjects(q3?s3.toca:toca).length?'pointer':'grab'});
 function pasar(v){vista=v;if(v=='descanso')planta();pase.scene=v=='torre'?s1:v=='descanso'?s3.s:s2;pase.camera=v=='torre'?c1:v=='descanso'?s3.c:c2;bl.strength=v=='descanso'?s3.bloom:.34;oc.enabled=v=='oficina';if(s3)s3.oc.enabled=v=='descanso';if(v=='oficina')casa();else if(v=='descanso')s3.ir('todo',true);else pose(0);cont.style.opacity=1;tr=null;vivo=1;alEntrar(v)}
 function entrar(ya){if(vista=='oficina'||tr&&!ya)return;if(ya||quieto||vista=='descanso')return pasar('oficina');tr={t:performance.now(),d:1700}}
 function salir(){if(vista=='torre')return;pasar('torre')}

 // flechas: qué hace ahora cada trabajador activo. Si dos chocan, la segunda sube y su línea se alarga
 const capa=document.createElement('div');capa.className='flechas';cont.after(capa);const pf=new T.Vector3();
 function tareas(l){const firma=JSON.stringify(l);if(firma===tareas.f)return;tareas.f=firma;capa.textContent='';
  fle=l.map(({id,n,t})=>{const p=puestos.find(x=>x.g.id===id);if(!p)return;const b=document.createElement('button'),e=document.createElement('strong'),s=document.createElement('span'),i=document.createElement('i');b.type='button';e.textContent=n;s.textContent=t;b.append(e,s);b.onclick=()=>alTocar(id);i.style.animationDelay=-p.f%1.6+'s';capa.append(i,b);return{p,b,i,w:0,h:0}}).filter(Boolean);vivo=1}
 function flechas(){const ver=vista==='oficina'&&!tr&&fle.length>0;capa.hidden=!ver;if(!ver)return;
  const l=[];for(const f of fle){if(!f.w){f.w=f.b.offsetWidth;f.h=f.b.offsetHeight}f.p.et.getWorldPosition(pf);pf.y+=f.p.et.scale.y*.5+.04;pf.project(c2);f.x=(pf.x+1)/2*W;f.y=(1-pf.y)/2*H;const fuera=pf.z>1||f.x<-20||f.x>W+20||f.y<40||f.y>H;f.b.hidden=f.i.hidden=fuera||f.p.fuera;if(!f.b.hidden)l.push(f)}
  const hechas=[];for(const f of l.sort((a,b)=>b.y-a.y||a.x-b.x)){const x=Math.max(8,Math.min(W-f.w-8,f.x-f.w/2));let y=f.y-f.h-24;for(let k=0;k<20;k++){const c=hechas.find(o=>x<o.X+o.w+6&&x+f.w+6>o.X&&y<o.Y+o.h+6&&y+f.h+6>o.Y);if(!c)break;y=c.Y-f.h-7}
   f.X=x;f.Y=Math.max(66,y);hechas.push(f);f.b.style.transform=`translate(${x.toFixed(1)}px,${f.Y.toFixed(1)}px)`;const tx=Math.max(x+10,Math.min(x+f.w-10,f.x));f.i.style.transform=`translate(${tx.toFixed(1)}px,${(f.Y+f.h).toFixed(1)}px)`;f.i.style.height=Math.max(12,f.y-f.Y-f.h)+'px'}}
 const tmp=new M4(),q=new M4();
 function gente3d(t){for(const p of puestos){if(p.fuera)continue;const v=p.on?1:.35,gy=Math.sin(t*.5+p.f)*.22*(Math.sin(t*.17+p.f)>.3?1.5:.3),gx=Math.sin(t*.9+p.f)*.04;
   q.copy(p.b).multiply(tmp.makeTranslation(0,1.3,.07)).multiply(tmp.makeRotationFromEuler(new T.Euler(gx,gy,0)));
   const s=(k,i,l)=>{if(i>=0)inst[k].setMatrixAt(i,tmp.copy(q).multiply(l))};s('cab',p.ic,L.cab);s('pelo',p.ip,L.pelo);s('largo',p.il,L.largo);s('casco',p.ih,L.casco);
   p.br.forEach((b,j)=>{const y=Math.max(0,Math.sin(t*(p.on?13:5)+j*2+p.f))*.03*v;inst.mano.setMatrixAt(b[2],tmp.copy(p.b).multiply(loc((j?1:-1)*.17,.845+y,-.58)))})}
  ['cab','pelo','largo','casco','mano'].forEach(k=>{if(inst[k])inst[k].instanceMatrix.needsUpdate=true})}
 const L={cab:loc(0,.15,-.02,0,0,0,[.94,1.08,1]),pelo:loc(0,.175,-.002,.5,0,0,[1,1.05,1.02]),largo:loc(0,.03,.08,.1,0,0,[1.1,1,.7]),casco:loc(0,.17,-.02)};
 let n=0,ac=0,ult=0;
 function paso(ms){requestAnimationFrame(paso);if(!activo||!W||document.hidden){ult=0;return}if(quieto&&!vivo)return;
  const t=ms/1000,dt=ult?ms-ult:16;ult=ms;
  if(tr){const k=Math.min(1,(ms-tr.t)/tr.d);pose(k*k*(3-2*k));cont.style.opacity=k>.72?Math.max(0,1-(k-.72)/.28):1;if(k>=1)pasar('oficina')}
  else if(vista=='torre'){pose(0);if(!quieto){c1.position.x=Math.sin(t*.12)*9;c1.lookAt(mira)}}
  else if(vista=='descanso')s3.paso(t,quieto);
  else{if(!quieto&&ms-usado>6000)oc.target.x=Math.sin(t*.13)*.5;oc.update();if(!quieto)gente3d(t)}
  if(!quieto){t1.offset.x=t*.0007;t2.offset.x=t*.0006;faro.visible=t%2<1.3}
  flechas();sin?rd.render(pase.scene,pase.camera):comp.render();vivo=quieto&&!(vista=='descanso'&&n<40)?0:1;
  // si el aparato va justo, se baja la calidad una sola vez
  if(dt<400){ac+=dt;if(++n==50){const m=ac/n;if(m>42&&!sin){sin=true;pr=1;rd.setPixelRatio(1);medir()}n=ac=0}}}
 oc.addEventListener('change',()=>vivo=1);requestAnimationFrame(paso);
 return{entrar,salir,tareas,activar:v=>{activo=v;if(v){medir();vivo=1}},trabajando:ids=>{puestos.forEach(p=>marca(p,ids.includes(p.g.id)));vivo=1},descanso:()=>{if(vista!='descanso')pasar('descanso')},zona:z=>{s3?.ir(z);vivo=1},
  libres:(ids,d=0)=>{quienes=ids;dia=d;puestos.forEach(p=>silla(p,ids.includes(p.g.id)));s3?.colocar(ids,d);vivo=1},vista:()=>vista};
}

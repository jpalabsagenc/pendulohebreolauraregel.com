// El cerebro de la oficina: Hoy, Negocios, Memoria y voz. Los datos viven en la base privada de la página, nunca en este archivo.
const DIA=864e5,pad=n=>String(n).padStart(2,'0');
export const iso=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
export const suma=(dias,d=new Date())=>iso(new Date(d.getFullYear(),d.getMonth(),d.getDate()+dias,12));
export const FASES=[['nuevo','Nuevo'],['contactado','Contactado'],['respondio','Respondió'],['reunion','Reunión'],['cliente','Cliente'],['descartado','Descartado']];
// Máximo 3 mensajes por negocio: el segundo a los 4 días y el tercero a los 7.
export function trasEscribir(n,canal,hoy=new Date()){const c=[...(n.contactos||[]),{fecha:iso(hoy),canal}];return{contactos:c,fase:n.fase==='nuevo'?'contactado':n.fase,proximo:c.length===1?suma(4,hoy):c.length===2?suma(7,hoy):''}}
export const toca=(n,hoy=iso())=>n.fase==='contactado'&&!!n.proximo&&n.proximo<=hoy&&(n.contactos||[]).length<3;
export function numero(t){let d=String(t||'').replace(/[^\d+]/g,'');if(d.startsWith('00'))d='+'+d.slice(2);if(d.startsWith('0'))d='+41'+d.slice(1);return/^\+\d{9,15}$/.test(d)?d:''}
export const esMovil=t=>/^\+41(7[4-9])\d{7}$/.test(numero(t));
export function conFirma(m,cfg){if(!m)return'';const f=`Freundliche Grüsse\n${[cfg.firma||'William',cfg.empresa||'JPA LABS Agency',cfg.telefono].filter(Boolean).join('\n')}`;return/Freundliche Grüsse[\s\S]*$/.test(m)?m.replace(/Freundliche Grüsse[\s\S]*$/,f):m}
export const segura=u=>/^https:\/\/[^\s"'<>]+$/i.test(u||'')?u:'';
export const lista=n=>!!n.mensaje&&!n.comprobar&&!n.sin_publicidad;
export function enlaces(n,texto){if(n.sin_publicidad)return[];const e=encodeURIComponent,l=[],num=numero(n.telefono);
 if(esMovil(n.telefono))l.push(['WhatsApp',`https://wa.me/${num.slice(1)}?text=${e(texto)}`]);
 if(/^[^\s@?&<>"']+@[^\s@?&<>"']+\.\w+$/.test(n.email||''))l.push(['Email',`mailto:${n.email}?subject=${e(n.asunto||'JPA LABS')}&body=${e(texto)}`]);
 if(num)l.push(['Llamar','tel:'+num]);if(segura(n.instagram))l.push(['Instagram',n.instagram]);return l}
export function trozos(t,max=1800){const r=[];for(const p of String(t).split(/\n+/).map(s=>s.trim()).filter(Boolean))for(let i=0;i<p.length;i+=max)r.push(p.slice(i,i+max));return r}

const CFG=[['telefono','Teléfono de la firma','Sale al final de tus mensajes'],['precio_web','Precio de una web','Para propuestas y respuestas'],['region','Región por la que empezamos','Por ejemplo: Solothurn y Berna'],['firma','Nombre de la firma','William']];

export function montar({$,esc,ico,quien,CAL,ir,encargar}){
 const s={neg:[],inf:[],mem:[],cfg:{},ords:[],db:null,tts:null,f:'nuevo',sec:'',q:'',ab:null,edit:{}};
 const por=f=>s.neg.filter(n=>n.fase===f),hoy=()=>iso(),fd=d=>{const x=new Date(d+'T12:00');return isNaN(x)?'':x.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'})};
 const nom=f=>FASES.find(x=>x[0]===f)?.[1]||f;

 /* Hoy */
 const fila=(t,sub,a,at)=>`<button class="fi" type="button" ${at}><span><b>${esc(t)}</b><small>${esc(sub)}</small></span><i>${esc(a)}</i></button>`;
 function pintaHoy(){const pre=s.ords.filter(o=>o.estado==='pregunta'),bor=s.ords.filter(o=>o.estado==='borrador'),mar=s.ords.filter(o=>o.estado==='en curso'||o.estado==='pendiente'),seg=s.neg.filter(n=>toca(n)&&!n.sin_publicidad),res=por('respondio'),reu=por('reunion'),falta=CFG.slice(0,3).filter(c=>!s.cfg[c[0]]),lis=por('nuevo').filter(lista),c=CAL.find(x=>x[0]===hoy()),i=s.inf[0];
  $('hFecha').textContent=fd(hoy());
  const d=[...pre.map(o=>fila(o.trabajo||o.texto.slice(0,60),'El equipo te pregunta algo','Responder','data-ir="curso"')),...res.map(n=>fila(n.nombre,'Ha respondido','Preparar respuesta',`data-n="${esc(n.id)}"`)),...reu.map(n=>fila(n.nombre,'Reunión','Ver ficha',`data-n="${esc(n.id)}"`)),...seg.map(n=>fila(n.nombre,`Mensaje ${(n.contactos||[]).length+1} de 3`,'Volver a escribir',`data-n="${esc(n.id)}"`)),...bor.map(o=>fila(o.trabajo||'Borrador','Guardado para luego','Enviar o borrar','data-ir="curso"'))];
  if(falta.length)d.push(fila('Faltan datos de la empresa',falta.map(x=>x[1]).join(', '),'Completar','data-ir="memoria"'));
  $('hDec').innerHTML=d.slice(0,12).join('')||'<p class="vac">Nada pendiente de ti.</p>';
  $('hEsc').innerHTML=lis.slice(0,5).map(n=>fila(n.nombre,[n.ciudad,n.servicio].filter(Boolean).join(' · '),'Leer mensaje',`data-n="${esc(n.id)}"`)).join('')+(s.neg.length?`<button class="btn" type="button" data-ir="negocios" style="margin-top:12px">Ver los ${s.neg.length} negocios</button>`:'<p class="vac">Todavía no hay negocios guardados.</p>');
  $('hMar').innerHTML=mar.slice(0,6).map(o=>fila(o.trabajo||o.texto.slice(0,60),`${quien(o.para)} · ${o.estado==='en curso'?'trabajando':'esperando'}`,'Ver','data-ir="curso"')).join('')||'<p class="vac">No hay encargos en marcha.</p>';
  $('hReel').textContent=c?`${c[1]}. Te llega a las 16:55, en español y alemán.`:'Hoy no hay Reel en el calendario.';
  $('hInf').innerHTML=i?`<p class="mut peq">${esc(fd(i.id))}</p><div class="tx">${esc(i.texto)}</div>`:'<p class="vac">El primer informe aparecerá aquí.</p>';$('hOir').hidden=!i||!s.tts;
  const ant=s.inf.slice(1,8);$('hAnt').hidden=!ant.length;$('hAntL').innerHTML=ant.map(x=>`<details><summary>${esc(fd(x.id))}</summary><div class="tx">${esc(x.texto)}</div></details>`).join('');
  $('hEmb').innerHTML=FASES.slice(0,5).map(f=>`<button type="button" data-f="${f[0]}"><b>${por(f[0]).length}</b>${esc(f[1])}</button>`).join('')}

 /* Negocios */
 function pintaNeg(){const secs=[...new Set(s.neg.map(n=>n.sector).filter(Boolean))].sort(),q=s.q.toLowerCase();
  $('nFas').innerHTML=FASES.map(f=>`<button type="button" data-f="${f[0]}" aria-pressed="${s.f===f[0]}">${esc(f[1])} ${por(f[0]).length}</button>`).join('');
  $('nSec').innerHTML='<option value="">Todos los sectores</option>'+secs.map(x=>`<option ${x===s.sec?'selected':''}>${esc(x)}</option>`).join('');
  const l=s.neg.filter(n=>(q?true:n.fase===s.f)&&(!s.sec||n.sector===s.sec)&&(!q||`${n.nombre} ${n.ciudad} ${n.sector}`.toLowerCase().includes(q))).sort((a,b)=>(toca(b)-toca(a))||(!!a.sin_publicidad-!!b.sin_publicidad)||(!!b.mensaje-!!a.mensaje)||(!!a.comprobar-!!b.comprobar)||a.nombre.localeCompare(b.nombre));
  $('nLis').innerHTML=l.map(n=>`<button type="button" class="fi" data-n="${esc(n.id)}" aria-pressed="${s.ab===n.id}"><span><b>${esc(n.nombre)}</b><small>${esc([n.ciudad,n.sector,q?nom(n.fase):''].filter(Boolean).join(' · '))}</small></span><i>${n.sin_publicidad?'No escribir':toca(n)?'Toca escribir':n.comprobar?'Por comprobar':n.mensaje?'Mensaje listo':'Sin mensaje'}</i></button>`).join('')||'<p class="vac">No hay negocios aquí.</p>';}
 function pintaFicha(){const n=s.neg.find(x=>x.id===s.ab),b=$('nFic');$('v-negocios').classList.toggle('abierta',!!n);if(!n){b.innerHTML='<p class="vac">Elige un negocio para ver su ficha y el mensaje.</p>';return}
  const msg=s.edit[n.id]??(n.editado?n.mensaje:conFirma(n.mensaje,s.cfg)),con=n.contactos||[],web=segura(n.web);
  b.innerHTML=`<button class="btn vol" type="button" data-a="vol">Volver a la lista</button><h2>${esc(n.nombre)}</h2><p class="mut">${esc([n.sector,n.direccion||n.ciudad].filter(Boolean).join(' · '))}</p>
  <p class="peq" style="margin-top:6px">${web?`<a href="${esc(web)}" target="_blank" rel="noopener">Abrir su web</a>`:n.web?esc(n.web):'No le hemos encontrado web.'} ${n.telefono?' · '+esc(n.telefono):''}</p>
  ${n.sin_publicidad?'<p class="ojo"><b>No le escribas ni le llames.</b> En la guía telefónica pide no recibir publicidad (asterisco «Wünscht keine Werbung»).</p>':''}${n.comprobar?'<p class="ojo">Hay datos por comprobar. Míralos antes de escribir.</p>':''}
  <label class="cam">Fase<select data-a="fase">${FASES.map(f=>`<option value="${f[0]}" ${f[0]===n.fase?'selected':''}>${esc(f[1])}</option>`).join('')}</select></label>
  ${n.falta?.length?`<h3>Qué le falta</h3><ul>${n.falta.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${n.oferta?`<h3>Qué ofrecerle</h3><p>${esc(n.oferta)}</p>`:''}
  ${n.visto?.length?`<details><summary>Qué hemos visto</summary><ul>${n.visto.map(x=>`<li>${esc(x.t)}${x.ok?'':' <b>(por comprobar)</b>'}</li>`).join('')}</ul></details>`:''}${n.nota?`<p class="mut peq">${esc(n.nota)}</p>`:''}
  <h3>Mensaje</h3>${n.sin_publicidad?'<p class="mut">Bloqueado. Si algún día te escribe o te pide información, pídeselo al equipo.</p>':msg||s.edit[n.id]!=null?`<textarea id="nMsg" aria-label="Mensaje" rows="9">${esc(msg)}</textarea>${n.mensaje_es?`<details><summary>Qué dice en español</summary><p>${esc(n.mensaje_es)}</p></details>`:''}<div class="ac"><button class="btn ac" type="button" data-a="cop">Copiar mensaje</button>${enlaces(n,msg).map(e=>`<a class="btn" href="${esc(e[1])}" target="_blank" rel="noopener">${esc(e[0])}</a>`).join('')}<button class="btn" type="button" data-a="gua">Guardar cambios</button></div><p class="mut peq">Se abre con el texto puesto. Lo envías tú.</p>`:`<p class="mut">Todavía no hay mensaje.</p>${enlaces(n,'').length?`<div class="ac">${enlaces(n,'').map(e=>`<a class="btn" href="${esc(e[1])}" target="_blank" rel="noopener">${esc(e[0])}</a>`).join('')}</div>`:''}`}
  <h3>Seguimiento</h3><p class="peq">${con.length?con.map((c,i)=>`Mensaje ${i+1}: ${esc(c.fecha)}`).join('<br>'):'Aún no le has escrito.'}${n.proximo&&n.fase==='contactado'?`<br>Volver a escribir: ${esc(fd(n.proximo))}`:''}</p>
  <div class="ac">${n.sin_publicidad?'':con.length<3?`<button class="btn" type="button" data-a="esc">Ya le he escrito</button>`:'<p class="mut peq">Ya son 3 mensajes. No le escribas más.</p>'}<button class="btn" type="button" data-a="ped">Pedir algo al equipo</button></div>
  <label class="cam">Notas<textarea data-a="not" rows="3">${esc(n.notas||'')}</textarea></label><p class="av" id="nAv" role="status"></p>`}
 const di=(t,mal)=>{const a=$('nAv');if(a){a.textContent=t;a.className='av'+(mal?' mal':'')}};
 async function pon(id,d,ok){if(!s.db)return di('Sin conexión. No se ha guardado.',1);try{await s.db.doc('negocios/'+id).update({...d,actualizada:new Date().toISOString()});di(ok)}catch{di('No se ha podido guardar. Prueba otra vez.',1)}}
 function abre(id){s.ab=id;const n=s.neg.find(x=>x.id===id);if(n)s.f=n.fase;ir('negocios');pintaNeg();pintaFicha();$('nFic').scrollTop=0}
 $('nFas').onclick=e=>{const b=e.target.closest('[data-f]');if(b){s.f=b.dataset.f;s.ab=null;pintaNeg();pintaFicha()}};$('nSec').onchange=e=>{s.sec=e.target.value;pintaNeg()};$('nBus').oninput=e=>{s.q=e.target.value.trim();pintaNeg()};
 $('nLis').onclick=e=>{const b=e.target.closest('[data-n]');if(b){s.ab=b.dataset.n;pintaNeg();pintaFicha();$('v-negocios').scrollTop=0}};
 $('nFic').oninput=e=>{if(e.target.id==='nMsg')s.edit[s.ab]=e.target.value};
 $('nFic').onchange=e=>{const a=e.target.dataset.a,n=s.neg.find(x=>x.id===s.ab);if(!n)return;if(a==='fase')pon(n.id,{fase:e.target.value,...(e.target.value==='contactado'?{}:{proximo:''})},'Fase cambiada.');if(a==='not')pon(n.id,{notas:e.target.value.slice(0,4000)},'Notas guardadas.')};
 $('nFic').onclick=async e=>{const b=e.target.closest('[data-a]'),n=s.neg.find(x=>x.id===s.ab);if(!b||!n)return;const a=b.dataset.a;
  if(b.tagName==='A'||e.target.closest('a.btn'))return;
  if(a==='vol'){s.ab=null;pintaNeg();pintaFicha()}
  if(a==='cop')try{await navigator.clipboard.writeText($('nMsg').value);di('Mensaje copiado.')}catch{$('nMsg').select();di('Selecciónalo y cópialo a mano.',1)}
  if(a==='gua'){const t=$('nMsg').value.slice(0,6000);await pon(n.id,{mensaje:t,editado:true},'Mensaje guardado.');delete s.edit[n.id]}
  if(a==='esc'){b.disabled=true;await pon(n.id,trasEscribir(n,'William'),'Apuntado. Te aviso cuando toque volver a escribir.')}
  if(a==='ped')encargar('clientes','grace',`Negocio: ${n.nombre} (${n.ciudad||''}). Fase: ${nom(n.fase)}. Necesito: `)};
 // Al tocar un enlace se usa el texto que hay ahora en la caja, no el guardado.
 $('nFic').addEventListener('click',e=>{const a=e.target.closest('a.btn'),n=s.neg.find(x=>x.id===s.ab);if(a&&n&&$('nMsg')){const l=enlaces(n,$('nMsg').value).find(x=>x[0]===a.textContent);if(l)a.href=l[1]}},true);

 /* Memoria */
 function pintaMem(){if(!$('v-memoria').contains(document.activeElement)||!['INPUT','TEXTAREA'].includes(document.activeElement.tagName))$('mCfg').innerHTML=CFG.map(c=>`<label class="cam">${esc(c[1])}<input data-c="${c[0]}" value="${esc(s.cfg[c[0]]||'')}" autocomplete="off"><small>${esc(c[2])}</small></label>`).join('');
  $('mLis').innerHTML=s.mem.map(m=>`<div class="arch"><span class="tx">${esc(m.texto)}</span><button type="button" data-b="${esc(m.id)}">Borrar</button></div>`).join('')||'<p class="vac">Aún no hay nada apuntado.</p>'}
 const dm=(t,mal)=>{$('mAv').textContent=t;$('mAv').className='av'+(mal?' mal':'')};
 const SECRETO=/(sk-[\w-]{12}|gh[pousr]_\w{16}|EAA\w{16}|contrase(ñ|n)a|password|passwort|\bpin\b|CH\d{2}[\s\d]{15})/i;
 async function apunta(t){t=String(t||'').trim().slice(0,600);if(!t)return'Vacío';if(SECRETO.test(t))return'secreto';if(!s.db)return'sin conexión';try{await s.db.doc('memoria/m'+Date.now()).set({texto:t,creada:new Date().toISOString()});return'ok'}catch{return'error'}}
 $('mCfg').onchange=async e=>{const c=e.target.dataset.c;if(!c)return;const v=e.target.value.trim().slice(0,200);if(SECRETO.test(v))return dm('Aquí no guardes contraseñas ni datos del banco.',1);if(!s.db)return dm('Sin conexión. No se ha guardado.',1);try{await s.db.doc('config/empresa').set({...s.cfg,[c]:v});dm('Guardado. Todo el equipo lo usa desde ahora.')}catch{dm('No se ha podido guardar.',1)}};
 $('fMem').onsubmit=async e=>{e.preventDefault();const r=await apunta($('mTxt').value);if(r==='ok'){$('mTxt').value='';dm('Apuntado.')}else dm(r==='secreto'?'Aquí no guardes contraseñas ni datos del banco.':'No se ha podido guardar.',1)};
 $('mLis').onclick=async e=>{const b=e.target.closest('[data-b]');if(!b||!s.db)return;if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Toca otra vez';return}try{await s.db.doc('memoria/'+b.dataset.b).delete()}catch{dm('No se ha podido borrar.',1)}};

 $('v-hoy').onclick=e=>{const b=e.target.closest('[data-ir],[data-n],[data-f]');if(!b)return;if(b.dataset.n)abre(b.dataset.n);else if(b.dataset.f){s.f=b.dataset.f;s.ab=null;pintaNeg();pintaFicha();ir('negocios')}else ir(b.dataset.ir)};
 /* voz */
 let leyendo=false;$('hOir').onclick=async()=>{if(leyendo){s.tts.stop();return}const i=s.inf[0];if(!i||!s.tts)return;try{await s.tts.speak(trozos(i.texto).map(text=>({text,language:'es'})))}catch(x){if(x?.code==='not_granted')$('hOir').hidden=true}};
 const todo=()=>{pintaHoy();pintaNeg();if(!$('nFic').contains(document.activeElement)||document.activeElement.tagName!=='TEXTAREA')pintaFicha();pintaMem()};
 todo();
 return{
  datos(db){s.db=db;const f=q=>q.docs.map(x=>({...x.data(),id:x.id})),no=()=>{};
   db.collection('negocios').limit(200).onSnapshot(q=>{s.neg=f(q);pintaHoy();pintaNeg();if(!$('nFic').contains(document.activeElement)||document.activeElement.tagName!=='TEXTAREA')pintaFicha()},no);
   db.collection('informes').orderBy('creada','desc').limit(10).onSnapshot(q=>{s.inf=f(q);pintaHoy()},no);
   db.collection('memoria').orderBy('creada','desc').limit(80).onSnapshot(q=>{s.mem=f(q);pintaMem()},no);
   db.collection('config').limit(5).onSnapshot(q=>{const c=f(q).find(x=>x.id==='empresa')||{};delete c.id;s.cfg=c;pintaMem();pintaHoy();pintaFicha()},no)},
  voz(t){s.tts=t;if(t)t.onState(({state})=>{leyendo=state==='speaking';$('hOir').textContent=leyendo?'Parar':'Escuchar'});pintaHoy()},
  ordenes(o){s.ords=o;pintaHoy()},apunta,
  contexto:()=>`Datos de la empresa: ${JSON.stringify(s.cfg)}. Memoria de la oficina: ${JSON.stringify(s.mem.slice(0,40).map(m=>m.texto))}. Negocios por fase: ${FASES.map(f=>f[1]+' '+por(f[0]).length).join(', ')}. Tocan hoy: ${JSON.stringify(s.neg.filter(n=>toca(n)&&!n.sin_publicidad).map(n=>n.nombre).slice(0,15))}.`,
  busca(q){const p=String(q||'').toLowerCase().split(/\s+/).filter(x=>x.length>2);return s.neg.map(n=>[p.filter(x=>`${n.nombre} ${n.ciudad} ${n.sector} ${nom(n.fase)}`.toLowerCase().includes(x)).length,n]).filter(x=>x[0]||!p.length).sort((a,b)=>b[0]-a[0]).slice(0,8).map(([,n])=>({nombre:n.nombre,ciudad:n.ciudad,sector:n.sector,fase:nom(n.fase),falta:n.falta,oferta:n.oferta,por_comprobar:!!n.comprobar,no_quiere_publicidad:!!n.sin_publicidad,mensajes:(n.contactos||[]).length,notas:n.notas||''}))}
 }}

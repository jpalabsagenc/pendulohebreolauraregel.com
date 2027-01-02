// Captura la demo fotograma a fotograma (sin tocar el archivo original)
const{chromium}=require('playwright');const fs=require('fs');
const ss=(t,a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*x*(x*(6*x-15)+10)};
const scroll=t=>790*ss(t,1.3,3.7)+20*Math.min(1,Math.max(0,(t-3.2)/1.4))+912*ss(t,4.3,6.5)-1722*ss(t,10.9,13.7);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:2});
await p.addInitScript(()=>{let q=[];window.requestAnimationFrame=f=>{q.push(f);return q.length};window.__tick=m=>{const c=q;q=[];c.forEach(f=>f(m))}});
await p.goto('file:///home/user/pendulohebreolauraregel.com/jpa-labs-web/muestras/elfzahn/index.html');
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(900);
await p.addStyleTag({content:'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}'});
await p.evaluate(()=>{for(let i=0;i<=40;i++)__tick(i*50)});
// texturas del peine
const only=process.argv[2];
const q=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:4});
await q.goto('file:///home/user/pendulohebreolauraregel.com/jpa-labs-web/muestras/elfzahn/index.html');await q.waitForTimeout(900);
await q.addStyleTag({content:`.zahn label,.zahn input:disabled+label{width:90%!important;justify-content:space-between!important;padding:0 20px 0 14px!important;background:#fff!important;color:#0a1533!important;transition:none!important}.zahn input:disabled+label::before{display:none!important}.zahn input:disabled+label b{text-decoration:none!important;width:auto!important}.zahn input:checked+label{width:100%!important;background:#ffb81c!important}.kamm{background:#fff}`});
await q.evaluate(()=>{const e=document.querySelector('#zeit-9');e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}));document.querySelectorAll('.zahn span').forEach((s,i)=>{if([1,2,7].includes(i))s.textContent='frei'})});
await q.waitForTimeout(600);await q.locator('.kamm').screenshot({path:'tex/kammA.png'});
await q.addStyleTag({content:'.zahn span{visibility:hidden}'});await q.locator('.kamm').screenshot({path:'tex/kammB.png'});await q.close();
let sel=null;
const fr=only?only.split(',').map(Number):[...Array(450).keys()];
for(const f of fr){const t=f/30;
 if(t>=6.8&&!sel){sel=6.8;await p.evaluate(()=>{const e=document.querySelector('#zeit-9');e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}))})}
 await p.evaluate(([y,ms,d,o])=>{scrollTo(0,y);document.getAnimations().forEach(a=>{a.pause();a.currentTime=d});document.querySelector('.kamm').style.opacity=o;__tick(ms)},[scroll(t),2000+t*1000,sel?(t-sel)*1000:1e5,1-ss(t,7.5,7.85)]);
 await p.screenshot({path:`web/${String(f).padStart(4,'0')}.jpg`,type:'jpeg',quality:96})}
await b.close();console.log('fin')})()

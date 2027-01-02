const{chromium}=require('playwright');const fs=require('fs');
const ft=fs.readFileSync('/home/user/pendulohebreolauraregel.com/jpa-labs-video/public/web3d/figtree.woff2').toString('base64');
const T={es:['Tu barbería,<br>abierta también<br>de noche.','Eligen día y hora<br>en tu web.','Escribe <i>WEB</i><br>y te enseño una.'],
de:['Dein Barbershop.<br>Auch nachts<br>erreichbar.','Tag und Zeit wählen,<br>auf deiner Website.','Schreib <i>WEB</i> und<br>ich zeig dir eine.']};
const S=[112,92,98];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
const sh=async(h,f)=>{await p.setContent(`<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${ft});font-weight:300 900}body{margin:0;background:transparent;font-family:F;color:#fdf4e3}i{font-style:normal;color:#ffb81c}.t{position:absolute;left:78px;top:322px;font-weight:800;line-height:1.02;letter-spacing:-.03em;white-space:nowrap;text-shadow:0 2px 26px rgba(25,12,4,.45)}</style>${h}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);await p.screenshot({path:f,omitBackground:true});
 const r=await p.evaluate(()=>{const e=document.querySelector('.t');if(!e)return 0;const q=e.getBoundingClientRect();return[q.left,q.top,q.right,q.bottom].map(Math.round)});console.log(f,r)};
for(const l of['es','de'])for(let i=0;i<3;i++)await sh(`<div class=t style="font-size:${S[i]}px">${T[l][i]}</div>`,`tex/t_${l}_${i}.png`);
await sh('<div style="position:absolute;left:80px;top:258px;font-weight:700;font-size:28px;line-height:42px;padding:0 17px;border-radius:21px;background:#ffb81c;color:#0a1533">Demo</div>','tex/t_demo.png');
await sh('<div style="position:absolute;right:130px;top:258px;font-weight:800;font-size:30px;line-height:42px;letter-spacing:.06em">JPA LABS</div>','tex/t_jpa.png');
await b.close()})()

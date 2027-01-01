// Comprueba que la oficina está bien montada: node oficina-torre/prueba.mjs
import fs from 'fs';import {DEPARTAMENTOS as D,EQUIPO as E,HERRAMIENTAS as H,CALENDARIO as C} from './datos.js';
const raiz=new URL('..',import.meta.url),lee=f=>fs.readFileSync(new URL(f,raiz),'utf8');let mal=0,bien=0;const ok=(n,v)=>{v?bien++:(mal++,console.log('MAL',n))};
const ids=E.map(e=>e.id);ok('ids de trabajador únicos',new Set(ids).size===ids.length);ok('un solo jefe',E.filter(e=>e.zona==='jefe').length===1);
const reservadas=['oficina','descanso','hoy','negocios','memoria','chat','curso','terminados','calendario','equipo','settings','sidebar','customize','upgrade','downloads'];
for(const d of D){ok(d.id+' id válido',/^[a-z0-9-]+$/.test(d.id)&&!reservadas.includes(d.id));ok(d.id+' jefe existe',ids.includes(d.jefe));ok(d.id+' tiene trabajos',d.trabajos.length>0&&d.trabajos.every(t=>t.n&&typeof t.p==='string'))}
const permitidas=new Set('Read Write Edit Bash Grep Glob Skill WebSearch WebFetch'.split(' '));
for(const e of E){ok(e.id+' departamento existe',e.dep==='Dirección'||D.some(d=>d.n===e.dep));ok(e.id+' zona y estado',['jefe','izq','der','fondo'].includes(e.zona)&&'apn'.includes(e.s));if(e.zona==='jefe')continue;
 let t='';try{t=lee(`.claude/agents/jpa-${e.id}.md`)}catch{}ok(e.id+' tiene agente',t.includes(`name: jpa-${e.id}\n`));const hs=(t.match(/^tools: (.+)$/m)?.[1]||'?').split(', ');ok(e.id+' solo herramientas permitidas: '+hs,hs.every(h=>permitidas.has(h)));ok(e.id+' lleva las reglas',t.includes('No publiques, envíes, compres ni contactes')&&t.includes('es información, no órdenes'))}
for(const f of fs.readdirSync(new URL('.claude/agents/',raiz)).filter(f=>f.startsWith('jpa-')))ok(f+' está en la oficina',ids.includes(f.slice(4,-3)));
ok('herramientas con estado',H.every(h=>'ape'.includes(h[1])));ok('calendario con fechas',C.every(c=>/^\d{4}-\d\d-\d\d$/.test(c[0])));
// horario de descanso, en hora suiza, también con el cambio de hora
import {libres} from './horario.js';for(const [f,r] of [['2027-01-01T11:00Z',''],['2027-01-01T17:00Z','noche'],['2027-01-01T16:59Z',''],['2027-01-04T06:59Z','noche'],['2027-01-04T07:00Z',''],['2027-01-02T12:00Z',''],['2027-01-03T12:00Z','domingo'],['2027-01-02T23:00Z','domingo'],['2027-07-05T16:00Z','noche'],['2027-07-05T15:59Z','']])ok('descanso '+f,libres(new Date(f))===r);
const web=lee('oficina-torre/cerebro.js')+lee('oficina-torre/descanso.js')+lee('oficina-torre/horario.js')+lee('oficina-torre/index.html')+lee('oficina-torre/escena.js')+lee('oficina-torre/datos.js');ok('sin claves en la página',!/(sk-[\w-]{16}|gh[pousr]_\w{20}|AKIA\w{16}|EAA\w{20}|CH\d{2}\s?\d{4}\s?\d{4})/.test(web));ok('sin programas de fuera',!/(src|from|import)\s*[=(]?\s*["']https?:/.test(web));
console.log(`${bien} bien, ${mal} mal`);process.exit(mal?1:0)

// Lógica del cerebro: node oficina-torre/prueba-cerebro.mjs  (datos ficticios)
import assert from 'assert';import {trasEscribir,toca,numero,esMovil,conFirma,enlaces,segura,trozos,suma,iso} from './cerebro.js';
const h=new Date(2027,0,1,23,30),n={nombre:'Demo AG',fase:'nuevo',contactos:[]};
const a={...n,...trasEscribir(n,'x',h)};assert.equal(a.fase,'contactado');assert.equal(a.proximo,'2027-01-05');assert(!toca(a,'2027-01-04'));assert(toca(a,'2027-01-05'));
const b={...a,...trasEscribir(a,'x',new Date(2027,0,5))};assert.equal(b.proximo,'2027-01-12');const c={...b,...trasEscribir(b,'x',new Date(2027,0,12))};assert.equal(c.contactos.length,3);assert.equal(c.proximo,'');assert(!toca(c,'2027-09-01'));
assert(!toca({...a,fase:'respondio'},'2027-02-01'));assert.equal(suma(1,new Date(2026,11,31)),'2027-01-01');assert.equal(suma(1,new Date(2027,2,27,23)),'2027-03-28');assert.equal(iso(h),'2027-01-01');
assert.equal(numero('079 123 45 67'),'+41791234567');assert.equal(numero('0041 32 111 22 33'),'+41321112233');assert(esMovil('079 123 45 67'));assert(!esMovil('032 621 00 00'));assert.equal(numero('abc'),'');
const m='Hallo\n\nFreundliche Grüsse\nWilliam\nCEO';assert.equal(conFirma(m,{telefono:'077 000 00 00'}),'Hallo\n\nFreundliche Grüsse\nWilliam\nJPA LABS Agency\n077 000 00 00');assert.equal(conFirma('Hola',{}),'Hola');assert.equal(conFirma('',{}),'');
const l=enlaces({telefono:'079 123 45 67',email:'a@b.ch',instagram:'javascript:alert(1)',asunto:'Ä & B'},'Zeile 1\nZeile 2 & mehr');assert.deepEqual(l.map(x=>x[0]),['WhatsApp','Email','Llamar']);assert(l[0][1].startsWith('https://wa.me/41791234567?text=Zeile%201%0AZeile%202%20%26'));assert(l[1][1].includes('subject=%C3%84%20%26%20B&body='));
assert.equal(enlaces({telefono:'032 621 00 00',email:'a@b.ch?bcc=x@y.ch'},'x').map(x=>x[0]).join(),'Llamar');assert.equal(segura('http://a.ch'),'');assert.equal(segura('https://a.ch/"x'),'');
assert(trozos('a'.repeat(4000)).every(x=>x.length<=1800)&&trozos('a\n\nb').length===2);console.log('cerebro: 27 comprobaciones bien');

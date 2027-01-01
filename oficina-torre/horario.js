/* Horario de la oficina, siempre en hora suiza: de lunes a sábado de 8 a 18. El domingo es libre. */
export const HORARIO={de:8,a:18,libre:'Sun'};
export function libres(d=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Zurich',weekday:'short',hour:'2-digit',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,x.value])),h=+p.hour;return p.weekday===HORARIO.libre?'domingo':h<HORARIO.de||h>=HORARIO.a?'noche':''}


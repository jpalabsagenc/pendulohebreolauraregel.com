// Aquí se añade un departamento, un trabajo, un trabajador o una herramienta nueva: la oficina se dibuja sola con estas listas.
// Página privada, pero este archivo está en un repositorio público: nada de clientes, precios ni datos personales.

export const DEPARTAMENTOS=[
 {id:'videos',n:'Vídeos',ico:'film',sub:'Editar y crear vídeos con las herramientas instaladas.',jefe:'noah',trabajos:[
  {n:'Montar mi material',p:'Monta un vídeo con lo que te subo. Estilo: limpio y de cine. Duración: unos 30 segundos.',f:1},
  {n:'Crear un Reel desde cero',p:'Crea un Reel sobre: '},
  {n:'Sacar clips de un vídeo largo',p:'Saca los mejores momentos de este vídeo en clips verticales.',f:1},
  {n:'Subtítulos',p:'Pon subtítulos a este vídeo.',f:1},
  {n:'Vídeo en 3D',p:'Crea un vídeo en 3D de: '},
  {n:'Portada',p:'Haz la portada para el vídeo: '}]},
 {id:'marketing',n:'Marketing',ico:'mega',sub:'Ideas, calendario, textos y análisis para tus redes.',jefe:'maya',trabajos:[
  {n:'Ideas y ganchos',p:'Busca 10 ideas de Reel con gancho para: '},
  {n:'Calendario del mes',p:'Prepara el calendario de Reels del próximo mes, en español y alemán.'},
  {n:'Descripción y hashtags',p:'Escribe la descripción y los hashtags para: '},
  {n:'Analizar una cuenta',p:'Analiza esta cuenta de Instagram y dime qué le funciona: @'},
  {n:'Preparar un anuncio',p:'Prepara un anuncio (texto y vídeo, sin lanzarlo) para: '}]},
 {id:'clientes',n:'Clientes',ico:'pin',sub:'Buscar negocios y llegar preparado a cada reunión. Aquí nunca se escribe a nadie por ti.',jefe:'leo',trabajos:[
  {n:'Buscar negocios',p:'Busca negocios que necesiten nuestros servicios. Zona: Solothurn. Sector: '},
  {n:'Informe de un negocio',p:'Revisa la web de este negocio y haz un informe en alemán para enseñárselo: '},
  {n:'Escribir un mensaje',p:'Prepara un mensaje cercano, sin emojis, para: '},
  {n:'Preparar una reunión',p:'Prepárame la reunión con: '},
  {n:'Hacer una propuesta',p:'Prepara una propuesta en alemán para: '}]},
 {id:'webs',n:'Webs',ico:'code',sub:'Páginas, cartas digitales, demos y revisión en Google.',jefe:'liam',trabajos:[
  {n:'Demo de una web',p:'Crea una web de muestra, marcada como demo, para: '},
  {n:'Carta digital',p:'Crea una carta digital para móvil para: '},
  {n:'Revisar una web',p:'Revisa esta web y dime qué mejorar para salir mejor en Google: '},
  {n:'Cambiar nuestra web',p:'Prepara este cambio para jpalabsagency.ch: '}]},
 {id:'admin',n:'Administración',ico:'doc',sub:'Facturas, ofertas y orden en la empresa. Aquí no se paga ni se compra nada.',jefe:'daniel',trabajos:[
  {n:'Factura suiza con QR',p:'Prepara una factura para: '},
  {n:'Resumen de la semana',p:'Resume qué se ha hecho esta semana y qué falta.'},
  {n:'Ordenar documentos',p:'Ordena estos documentos y dime qué falta.',f:1},
  {n:'Otra cosa',p:''}]}
];

// s: 'a' trabaja ya · 'p' funciona cuando lo pides · 'n' todavía no está montado
export const EQUIPO=[
 {id:'alex',n:'Alex',rotulo:'JPA',zona:'jefe',dep:'Dirección',r:'Dirige el equipo',s:'a',pant:'codigo',piel:'#d9a27c',pelo:'#2a1a12',h:['Lee tus encargos','Reparte el trabajo','Te pregunta si falta algo'],t:'Claude',nota:'Es quien te contesta en el chat.'},
 {id:'olivia',n:'Olivia',rotulo:'GUIONES',zona:'izq',dep:'Vídeos',r:'Guiones y ganchos',s:'p',pant:'texto',piel:'#eec1a0',pelo:'#c99a4a',largo:1,h:['Ganchos','Guiones en español y alemán','Descripciones'],t:'Skills de copywriting y redes'},
 {id:'noah',n:'Noah',rotulo:'MONTAJE',zona:'izq',dep:'Vídeos',r:'Monta los vídeos',s:'a',pant:'pelicula',piel:'#b07a55',pelo:'#17110e',h:['Montar tu material','Clips de vídeos largos','Subtítulos'],t:'FFmpeg, Remotion y Whisper'},
 {id:'ethan',n:'Ethan',rotulo:'3D Y EFECTOS',zona:'izq',dep:'Vídeos',r:'Escenas en 3D',s:'p',pant:'cajas',piel:'#f0c8a8',pelo:'#a4501f',h:['Productos y coches en 3D','Animación','Esta oficina'],t:'Three.js y HyperFrames'},
 {id:'luna',n:'Luna',rotulo:'DISEÑO',zona:'izq',dep:'Vídeos',r:'Color y portadas',s:'a',pant:'color',piel:'#e6b48f',pelo:'#3a2318',largo:1,h:['Portadas','Color de cine','Carteles'],t:'Remotion'},
 {id:'emma',n:'Emma',rotulo:'VOZ',zona:'izq',dep:'Vídeos',r:'Voz y sonido',s:'p',pant:'onda',piel:'#f1c9ab',pelo:'#7b4a24',largo:1,cascos:1,h:['Voz en español y alemán','Música y volumen'],t:'Higgsfield para la voz',nota:'La voz gasta créditos. Solo se usa si tú lo apruebas.'},
 {id:'maya',n:'Maya',rotulo:'MARKETING',zona:'der',dep:'Marketing',r:'Estrategia y calendario',s:'a',pant:'plan',piel:'#c98f68',pelo:'#1d1410',largo:1,h:['Calendario','Ideas de Reels','Campañas sin lanzar'],t:'16 skills de marketing'},
 {id:'sofia',n:'Sofia',rotulo:'REDES',zona:'der',dep:'Marketing',r:'El Reel de cada día',s:'a',pant:'red',piel:'#f0c5a3',pelo:'#d0a04e',largo:1,h:['Te manda el Reel a las 16:55','Descripciones','Portadas'],t:'Tarea programada',nota:'Los vídeos los publicas tú.'},
 {id:'jack',n:'Jack',rotulo:'ANÁLISIS',zona:'der',dep:'Marketing',r:'Datos y competencia',s:'p',pant:'barras',piel:'#8a5a3c',pelo:'#120d0b',h:['Qué funciona en tu sector','Cuentas de la competencia','Estadísticas'],t:'API de Meta, solo lectura'},
 {id:'leo',n:'Leo',rotulo:'CLIENTES',zona:'der',dep:'Clientes',r:'Busca negocios',s:'p',pant:'mapa',piel:'#e2ab84',pelo:'#4a2d1a',h:['Negocios de la zona','Qué necesita cada uno','Informes para enseñar'],t:'Búsqueda web y Claude SEO',nota:'Nunca contacta con nadie.'},
 {id:'grace',n:'Grace',rotulo:'MENSAJES',zona:'der',dep:'Clientes',r:'Borradores de mensajes',s:'p',pant:'globos',piel:'#efc3a2',pelo:'#8c2f1b',largo:1,cascos:1,h:['Mensajes de Instagram','Emails','Respuestas a comentarios'],t:'Skill de mensajes en frío',nota:'Solo escribe borradores. Los envías tú.'},
 {id:'liam',n:'Liam',rotulo:'WEBS',zona:'fondo',dep:'Webs',r:'Webs y Google',s:'p',pant:'codigo',piel:'#edc09b',pelo:'#5c3a20',h:['Webs de muestra','Cartas digitales','Revisión para Google'],t:'Claude SEO y Vercel'},
 {id:'nora',n:'Nora',rotulo:'CALIDAD',zona:'fondo',dep:'Dirección',r:'Revisa antes de entregar',s:'a',pant:'visto',piel:'#a56f4c',pelo:'#0f0b0a',largo:1,h:['Mira cada vídeo','Comprueba datos','Nada inventado'],t:'Claude'},
 {id:'daniel',n:'Daniel',rotulo:'FACTURAS',zona:'fondo',dep:'Administración',r:'Facturas y orden',s:'p',pant:'factura',piel:'#f2cbae',pelo:'#8b8f96',h:['Facturas suizas con QR','Ofertas','Resumen semanal'],t:'SwissQRBill',nota:'Faltan tu IBAN y tu dirección para hacer facturas reales.'}
];

// estado: a instalada · p probada, falta algo · e gasta dinero o créditos
export const HERRAMIENTAS=[
 ['Remotion y HyperFrames','a','Crear y animar vídeos'],['FFmpeg','a','Cortar, unir, color y sonido'],['Whisper','a','Pasar voz a texto y hacer subtítulos'],['Three.js','a','Escenas en 3D'],
 ['Skills de marketing','a','16 guías: ofertas, textos, precios, redes'],['Claude SEO','a','Revisar webs y negocios locales'],['SwissQRBill','a','Facturas suizas con QR'],['GitHub y Vercel','a','Guardar el trabajo y publicar webs'],
 ['Instagram (API de Meta)','p','Estadísticas. Falta confirmar hasta cuándo vale el permiso'],['Umami','p','Contar visitas de webs. Falta un servidor'],['Easy!Appointments','p','Reservas online para clientes. Falta un servidor'],
 ['Higgsfield','e','Voz e imágenes con IA. Gasta créditos: siempre se pregunta antes']
];

export const CALENDARIO=[["2026-12-20", "Instagram"], ["2026-12-21", "Peluquería"], ["2026-12-22", "Taller"], ["2026-12-23", "Sistema a medida"], ["2026-12-24", "Sistema a medida"], ["2026-12-25", "Presupuestos"], ["2026-12-26", "Tienda online"], ["2026-12-27", "Consulta con IA"], ["2026-12-28", "Gimnasio"], ["2026-12-29", "Barbería"], ["2026-12-30", "Concesionario"], ["2026-12-31", "Rent a car"], ["2027-01-01", "Restaurante"], ["2027-01-02", "Taller"]];

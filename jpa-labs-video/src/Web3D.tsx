// Reel «10 webs en 3D» (ES/DE): ventana de navegador con diez demos de webs con marcas inventadas, 2 s cada una.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';

export const FPS_W = 30;
const T = 60;
export const DUR_WEB3D = T * 10 + 15;
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const r = (n: string) => staticFile(`web3d/${n}`);
const F = "'Fig', sans-serif";
const S = "'Fra', serif";
const CREMA = '#fbead2';
const NAR = '#ff9d2e';
type L = 'es' | 'de';
type Par = [string, string];

type Web = {
  estilo: Par; marca: string; menu: [Par, Par, Par]; t1: Par; s1: Par; b1: Par; t2: Par; s2: Par; b2: Par;
  color: string; boton: string; letra: string; fuente?: string; peso?: number; italica?: boolean; tam?: number; espacio?: number;
};
const WEBS: Web[] = [
  {estilo: ['Se monta solo', 'Baut sich auf'], marca: 'GLUTHAUS', menu: [['Carta', 'Karte'], ['Local', 'Lokal'], ['Reservar', 'Reservieren']], t1: ['Hecha\nal fuego.', 'Vom Feuer\ngeküsst.'], s1: ['Raclette Burger · CHF 24', 'Raclette Burger · CHF 24'], b1: ['Pedir ahora', 'Jetzt bestellen'], t2: ['Capa\na capa.', 'Schicht für\nSchicht.'], s2: ['Raclette Burger · CHF 24', 'Raclette Burger · CHF 24'], b2: ['Reservar mesa', 'Tisch reservieren'], color: '#fff3e0', boton: NAR, letra: '#1b1005', peso: 800, tam: 56},
  {estilo: ['Cristal líquido', 'Flüssiges Glas'], marca: 'F I R N', menu: [['Fórmula', 'Formel'], ['Ritual', 'Ritual'], ['Tienda', 'Shop']], t1: ['Pureza\nglaciar.', 'Rein wie\nGletscher.'], s1: ['Sérum de día', 'Tagesserum'], b1: ['Descubrir', 'Entdecken'], t2: ['Tu piel,\nen calma.', 'Haut, die\naufatmet.'], s2: ['30 ml', '30 ml'], b2: ['Comprar', 'Kaufen'], color: '#12335c', boton: '#174a8c', letra: '#fff', peso: 300},
  {estilo: ['Mundo de arcilla', 'Welt aus Ton'], marca: 'Café Wölkli', menu: [['Cafés', 'Kaffee'], ['Tartas', 'Kuchen'], ['Dónde', 'Standort']], t1: ['Tu pausa\nfavorita.', 'Deine\nLieblingspause.'], s1: ['Café recién tostado', 'Frisch geröstet'], b1: ['Ver la carta', 'Zur Karte'], t2: ['Ven como\neres.', 'Komm, wie\ndu bist.'], s2: ['Abierto cada día', 'Täglich offen'], b2: ['Cómo llegar', 'So findest du uns'], color: '#5a3a2e', boton: '#4fa58b', letra: '#fff', peso: 800, tam: 52},
  {estilo: ['Papel recortado', 'Papierschnitt'], marca: 'BERGWEG', menu: [['Rutas', 'Routen'], ['Trenes', 'Züge'], ['Viajes', 'Reisen']], t1: ['El camino\nbonito.', 'Der schönere\nWeg.'], s1: ['Viajes en tren por los Alpes', 'Bahnreisen durch die Alpen'], b1: ['Ver rutas', 'Routen ansehen'], t2: ['Un poco\nmás alto.', 'Ein Stück\nhöher.'], s2: ['Escapadas de 3 días', '3-Tages-Ausflüge'], b2: ['Reservar', 'Buchen'], color: '#173f4a', boton: '#d9583b', letra: '#fff', fuente: S, peso: 700},
  {estilo: ['Viaje de cine', 'Wie im Kino'], marca: 'WOLKENALP', menu: [['Suites', 'Suiten'], ['Spa', 'Spa'], ['Mesa', 'Küche']], t1: ['Por encima\nde las nubes.', 'Über den\nWolken.'], s1: ['Hotel de montaña', 'Berghotel'], b1: ['Reservar', 'Zimmer buchen'], t2: ['Quédate\nun día más.', 'Bleib einen\nTag länger.'], s2: ['Spa con vistas', 'Spa mit Aussicht'], b2: ['Ver suites', 'Suiten ansehen'], color: '#fff1dc', boton: '#e9b063', letra: '#231507', fuente: S, italica: true, peso: 400},
  {estilo: ['Casa por piezas', 'Haus in Teilen'], marca: 'HOLZ+LICHT', menu: [['Obras', 'Projekte'], ['Proceso', 'Ablauf'], ['Equipo', 'Team']], t1: ['Pensada\npara ti.', 'Für dich\ngeplant.'], s1: ['Arquitectura en madera', 'Architektur aus Holz'], b1: ['Ver proyectos', 'Projekte ansehen'], t2: ['Tu casa,\nhecha realidad.', 'Dein Haus\nwird real.'], s2: ['Del plano a la llave', 'Vom Plan zum Schlüssel'], b2: ['Pedir cita', 'Termin buchen'], color: '#2b2118', boton: '#2b2118', letra: '#fff', peso: 700},
  {estilo: ['Rayos X', 'Röntgenblick'], marca: 'ZEITKERN', menu: [['Relojes', 'Uhren'], ['Taller', 'Atelier'], ['Tienda', 'Shop']], t1: ['Mira\ndentro.', 'Schau\nhinein.'], s1: ['Movimiento automático', 'Automatikwerk'], b1: ['Ver el reloj', 'Uhr ansehen'], t2: ['Cada pieza\ncuenta.', 'Jedes Teil\nzählt.'], s2: ['Movimiento automático', 'Automatikwerk'], b2: ['Conocer el taller', 'Zum Atelier'], color: '#eafcff', boton: '#dff8fc', letra: '#06222a', peso: 700},
  {estilo: ['Partículas de oro', 'Goldpartikel'], marca: 'AURUMEL', menu: [['Aromas', 'Düfte'], ['Historia', 'Geschichte'], ['Tienda', 'Shop']], t1: ['Nace\nde la luz.', 'Aus Licht\ngeboren.'], s1: ['Eau de parfum', 'Eau de Parfum'], b1: ['Descubrir', 'Entdecken'], t2: ['Hecho para\nquedarse.', 'Ein Duft,\nder bleibt.'], s2: ['Ámbar y vainilla', 'Amber und Vanille'], b2: ['Comprar', 'Kaufen'], color: '#ffe6bd', boton: '#e5ab52', letra: '#2a0d12', fuente: S, peso: 400},
  {estilo: ['Macro de lujo', 'Luxus-Makro'], marca: 'S M A R E L L E', menu: [['Anillos', 'Ringe'], ['A medida', 'Nach Mass'], ['Cita', 'Termin']], t1: ['Única,\ncomo ella.', 'Einzigartig\nwie sie.'], s1: ['Joyería a medida', 'Schmuck nach Mass'], b1: ['Ver colección', 'Zur Kollektion'], t2: ['Cada faceta\nbrilla.', 'Jede Facette\nfunkelt.'], s2: ['Hecho a mano', 'Von Hand gefertigt'], b2: ['Pedir cita', 'Termin buchen'], color: '#eafff4', boton: '#e8b79a', letra: '#0b2a20', fuente: S, peso: 400},
  {estilo: ['Estampado vivo', 'Lebendiger Print'], marca: 'STEIBOCK', menu: [['Ropa', 'Kleidung'], ['Diseños', 'Designs'], ['Cesta', 'Korb']], t1: ['Salta de\nla tela.', 'Springt aus\ndem Stoff.'], s1: ['Camiseta · CHF 49', 'T-Shirt · CHF 49'], b1: ['Comprar', 'Kaufen'], t2: ['Salvaje\npor fuera.', 'Wild\ngetragen.'], s2: ['S · M · L · XL', 'S · M · L · XL'], b2: ['A la cesta', 'In den Korb'], color: '#3a2314', boton: '#a83a24', letra: '#fff', peso: 800},
];

// Velos para que se lean el texto y el menú sobre la imagen
const VELO: Record<number, string> = {1: '12,10,9', 4: '253,240,214', 5: '24,14,18', 8: '26,6,14'};
const CLARA = [2, 3, 4, 6, 10];
const VW = 1000;
const VH = 580;
const BARRA = 54;

const Texto: React.FC<{w: Web; t: string; s: string; b: string; y: number; op: number}> = ({w, t, s, b, y, op}) => (
  <div style={{position: 'absolute', left: 52, top: 172, transform: `translateY(${y}px)`, opacity: op, color: w.color, textShadow: w.color.startsWith('#f') || w.color.startsWith('#e') ? '0 2px 16px rgba(0,0,0,.45)' : 'none'}}>
    <div style={{fontFamily: w.fuente ?? F, fontWeight: w.peso ?? 700, fontStyle: w.italica ? 'italic' : 'normal', fontSize: w.tam ?? 64, lineHeight: 1.02, letterSpacing: -1.5, whiteSpace: 'pre-line'}}>{t}</div>
    <div style={{fontFamily: F, fontWeight: 500, fontSize: 25, marginTop: 16}}>{s}</div>
    <div style={{display: 'inline-block', marginTop: 22, background: w.boton, color: w.letra, textShadow: 'none', fontFamily: F, fontWeight: 700, fontSize: 24, padding: '13px 28px', borderRadius: 40}}>{b}</div>
  </div>
);

const Pagina: React.FC<{i: number; l: 0 | 1}> = ({i, l}) => {
  const f = useCurrentFrame();
  const w = WEBS[i];
  // El desplazamiento de la página: el primer bloque sube y entra el segundo
  const sc = interpolate(f, [26, 40], [0, 1], {...lim, easing: Easing.inOut(Easing.cubic)});
  const n = i + 1;
  const xr = interpolate(f, [10, 42], [-6, 112], {...lim, easing: Easing.inOut(Easing.cubic)});
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#111'}}>
      {n === 7 ? (
        <AbsoluteFill style={{transform: `scale(${1.04 + f * 0.0012})`, transformOrigin: '70% 50%'}}>
          <Img src={r('7a.jpg')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover'}} />
          <Img src={r('7b.jpg')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', clipPath: `polygon(0 0, ${xr + 4}% 0, ${xr - 4}% 100%, 0 100%)`}} />
          <div style={{position: 'absolute', top: -20, bottom: -20, left: `${xr}%`, width: 5, marginLeft: -2, background: '#aef6ff', boxShadow: '0 0 18px 5px #35d9f5, 0 0 60px 14px rgba(53,217,245,.5)', transform: 'rotate(7.8deg)', opacity: xr > 105 ? 0 : 1}} />
        </AbsoluteFill>
      ) : (
        <OffthreadVideo src={r(`${n}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      )}
      {VELO[n] ? <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(${VELO[n]},.93) 26%, rgba(${VELO[n]},0) 62%)`, opacity: n === 4 ? 1 : 0.75}} /> : null}
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 120, background: `linear-gradient(rgba(${CLARA.includes(n) ? '255,250,240,.88' : '0,0,0,.75'}) 35%, transparent)`}} />
      <Texto w={w} t={w.t1[l]} s={w.s1[l]} b={w.b1[l]} y={-sc * 420} op={1 - sc} />
      <Texto w={w} t={w.t2[l]} s={w.s2[l]} b={w.b2[l]} y={(1 - sc) * 420} op={n === 10 ? sc * interpolate(f, [55, 60], [1, 0], lim) : sc} />
      <div style={{position: 'absolute', top: 24, left: 52, right: 40, display: 'flex', alignItems: 'center', color: w.color, fontFamily: F}}>
        <div style={{fontFamily: w.fuente ?? F, fontWeight: 800, fontSize: 29}}>{w.marca}</div>
        <div style={{marginLeft: 'auto', display: 'flex', gap: 30, fontWeight: 600, fontSize: 20, textShadow: w.color.startsWith('#f') || w.color.startsWith('#e') ? '0 1px 8px rgba(0,0,0,.7)' : '0 0 8px rgba(255,255,255,.5)'}}>{w.menu.map((m) => <span key={m[1]}>{m[l]}</span>)}</div>
      </div>
      <div style={{position: 'absolute', right: 7, top: interpolate(sc, [0, 1], [12, VH - 170]), width: 6, height: 150, borderRadius: 4, background: 'rgba(160,160,160,.6)'}} />
    </AbsoluteFill>
  );
};

export const Web3D: React.FC<{lengua: L}> = ({lengua}) => {
  const f = useCurrentFrame();
  const l = lengua === 'es' ? 0 : 1;
  const act = Math.min(9, Math.floor(f / T));
  const loc = f - act * T;
  const cta = l === 0 ? 'Comenta WEB' : 'Kommentiere WEB';
  const letras = Math.round(interpolate(f, [6, 34], [l === 0 ? 8 : 12, cta.length], lim));
  const pulso = f > 540 ? 1 + 0.035 * Math.max(0, Math.sin(((f - 540) / 15) * Math.PI)) : 1;
  const entra = interpolate(loc, [0, 5], [act === 0 ? 1 : 1.045, 1], {...lim, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{background: '#070403', fontFamily: F}}>
      <style>{`@font-face{font-family:'Fig';src:url(${r('figtree.woff2')});font-weight:300 900}@font-face{font-family:'Fra';src:url(${r('fraunces.woff2')});font-weight:100 900}@font-face{font-family:'Fra';font-style:italic;src:url(${r('fraunces-it.woff2')});font-weight:100 900}`}</style>
      <AbsoluteFill style={{background: `radial-gradient(760px 330px at 50% 520px, rgba(255,110,25,${0.55 + 0.1 * Math.sin(f / 14)}), transparent 75%), radial-gradient(760px 260px at 50% 1120px, rgba(255,100,20,.35), transparent 75%)`}} />
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', color: CREMA}}>
        <div style={{fontWeight: 900, fontSize: 134, lineHeight: 0.98, letterSpacing: -5}}>{l === 0 ? <>10 webs<br />en 3D</> : <>10 Websites<br />in 3D</>}</div>
        <div style={{fontWeight: 500, fontSize: 41, marginTop: 20}}>{l === 0 ? '¿Cuál le va a tu negocio?' : 'Welche passt zu deinem Business?'}</div>
      </div>
      <div style={{position: 'absolute', left: 40, top: 520, width: VW, height: VH + BARRA, borderRadius: 24, overflow: 'hidden', background: '#17130f', border: '2px solid rgba(255,190,130,.35)', boxSizing: 'border-box', boxShadow: '0 0 90px rgba(255,110,25,.38), 0 30px 60px rgba(0,0,0,.7)'}}>
        <div style={{height: BARRA, display: 'flex', alignItems: 'center', gap: 11, padding: '0 24px'}}>
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 15, height: 15, borderRadius: 9, background: c}} />)}
          <div style={{marginLeft: 16, flex: 1, height: 34, borderRadius: 17, background: '#2a241e', color: '#e9ddcf', fontSize: 20, fontWeight: 500, lineHeight: '34px', paddingLeft: 20}}>{l === 0 ? 'Demo · marca inventada' : 'Demo · erfundene Marke'}</div>
        </div>
        <div style={{position: 'relative', width: VW, height: VH, overflow: 'hidden'}}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${entra})`}}>
            {WEBS.map((_, i) => <Sequence key={i} from={i * T} durationInFrames={i === 9 ? T + 15 : T}><Pagina i={i} l={l} /></Sequence>)}
          </div>
          <AbsoluteFill style={{background: '#fff', opacity: act === 0 ? 0 : interpolate(loc, [0, 4], [0.35, 0], lim)}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 1196, left: 40, width: 1000}}>
        {WEBS.map((w, i) => {
          const on = i === act;
          return (
            <div key={i} style={{position: 'absolute', left: i < 5 ? 0 : 505, top: (i % 5) * 63, width: 490, height: 57, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, paddingLeft: 20, borderRadius: 16, fontSize: 33, fontWeight: on ? 800 : 600, color: on ? NAR : '#d9cdbf', border: on ? `2px solid ${NAR}` : '2px solid transparent', background: on ? 'rgba(255,130,30,.14)' : 'transparent'}}>
              <span style={{width: 42}}>{String(i + 1).padStart(2, '0')}</span><span>{w.estilo[l]}</span>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1545, left: 0, right: 0, textAlign: 'center', color: CREMA}}>
        <div style={{fontWeight: 900, fontSize: 74, letterSpacing: -2, transform: `scale(${pulso})`}}>{cta.slice(0, letras)}<span style={{color: NAR, fontWeight: 300, opacity: f < 60 && Math.floor(f / 8) % 2 === 0 ? 1 : 0, position: 'absolute'}}>|</span></div>
        <div style={{fontWeight: 600, fontSize: 36, marginTop: 6}}>{l === 0 ? 'y te digo qué estilo le va a tu negocio' : 'und ich sage dir, welcher Stil zu dir passt'}</div>
      </div>
      <Audio src={r('musica.mp3')} volume={interpolate(f, [DUR_WEB3D - 14, DUR_WEB3D], [1, 0], lim)} />
    </AbsoluteFill>
  );
};

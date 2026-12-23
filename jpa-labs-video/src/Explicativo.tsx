import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Vídeo explicativo animado (ilustración plana hecha con código, sin IA de vídeo).
// Estructura: portada -> 4 escenas problema/solución -> cierre. Cada escena dura lo que su voz.

export type Idioma = 'es' | 'de';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Tx = any;
export type Objeto = 'sillon' | 'mesa' | 'coche';
export type Tipo = 'telefono' | 'noshow' | 'vuelve' | 'resenas' | 'respuesta';
export type ExplicativoProps = {
  idioma: Idioma;
  objeto: Objeto;
  icono: string;
  tipos: Tipo[];
  cambio: number[];
  textos: Tx;
  voz: {carpeta: string; duraciones: number[]};
};
const Cfg = React.createContext<{objeto: Objeto; icono: string; a: string}>({objeto: 'sillon', icono: '💈', a: '#00D9FF'});

const FPS = 30;
const CYAN = '#00D9FF';
const RED = '#FF4D6D';
const GREEN = '#2EE59D';
const font = 'Inter, system-ui, sans-serif';
const mono = '"JetBrains Mono", ui-monospace, monospace';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Color de acento por idioma: así se distinguen en el perfil (ES cian, DE dorado)
export const ACENTO: Record<Idioma, string> = {es: CYAN, de: '#FFC145'};

// Momento (fracción de la escena) en que se pasa del problema a la solución

export const tramosExp = (p: ExplicativoProps) =>
  p.voz.duraciones.map((d, i) => Math.ceil((d + (i === p.voz.duraciones.length - 1 ? 1.4 : 0.5)) * FPS));
export const duracionExp = (p: ExplicativoProps) => tramosExp(p).reduce((a, b) => a + b, 0);

// ---------- piezas comunes ----------
const Fondo: React.FC<{acento: string}> = ({acento}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 35%, #0e2233 0%, #06090d 65%)'}}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${acento}12 1px, transparent 1px), linear-gradient(90deg, ${acento}12 1px, transparent 1px)`,
          backgroundSize: '90px 90px',
          backgroundPosition: `0px ${f * 0.6}px`,
          maskImage: 'radial-gradient(circle at 50% 45%, black 20%, transparent 75%)',
        }}
      />
    </AbsoluteFill>
  );
};

export const Cabecera: React.FC<{idioma: Idioma}> = ({idioma}) => {
  const a = ACENTO[idioma];
  return (
    <>
      <div style={{position: 'absolute', top: 120, width: '100%', textAlign: 'center', fontFamily: font, fontWeight: 900, fontSize: 40, color: 'white', letterSpacing: 2}}>
        JPA <span style={{color: CYAN}}>LABS</span>
      </div>
      <div style={{position: 'absolute', top: 118, right: 70, fontFamily: mono, fontWeight: 800, fontSize: 30, color: '#06090d', background: a, padding: '6px 16px', borderRadius: 10}}>
        {idioma.toUpperCase()}
      </div>
    </>
  );
};

// Persona plana: cabeza + cuerpo
const Persona: React.FC<{x: number; y: number; s?: number; color?: string; piel?: string; pelo?: string; opacity?: number}> = ({x, y, s = 1, color = '#3a5068', piel = '#e9b98f', pelo = '#2b1d14', opacity = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <path d="M -70 170 Q -70 70 0 70 Q 70 70 70 170 Z" fill={color} />
    <circle cx={0} cy={20} r={46} fill={piel} />
    <path d="M -46 14 Q -44 -32 0 -30 Q 44 -32 46 14 Q 30 -6 0 -6 Q -30 -6 -46 14 Z" fill={pelo} />
  </g>
);

// Sillón de barbero con cliente y capa
const Sillon: React.FC<{x: number; y: number; cliente?: boolean; opacity?: number}> = ({x, y, cliente = true, opacity = 1}) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    <rect x={-20} y={190} width={40} height={90} fill="#5b6b7a" />
    <rect x={-110} y={270} width={220} height={22} rx={11} fill="#5b6b7a" />
    <rect x={-100} y={110} width={200} height={90} rx={24} fill="#8a1c2b" />
    <rect x={-90} y={-10} width={180} height={140} rx={28} fill="#a32435" />
    {cliente && (
      <>
        <circle cx={0} cy={-40} r={46} fill="#d9a074" />
        <path d="M -46 -46 Q -42 -92 0 -90 Q 42 -92 46 -46 Q 26 -66 0 -66 Q -26 -66 -46 -46 Z" fill="#111" />
        <path d="M -95 140 L -60 0 Q 0 -10 60 0 L 95 140 Z" fill="#e8eef3" />
      </>
    )}
  </g>
);

// Barbero con tijeras que se mueven
const Barbero: React.FC<{x: number; y: number}> = ({x, y}) => {
  const f = useCurrentFrame();
  const corte = Math.sin(f / 2.5) * 12;
  return (
    <g transform={`translate(${x} ${y})`}>
      <Persona x={0} y={0} s={1.15} color="#1d2b38" pelo="#3b2618" />
      <g transform={`translate(-95 120) rotate(${corte})`}>
        <circle cx={0} cy={0} r={10} fill="none" stroke="#cfd8df" strokeWidth={6} />
        <circle cx={0} cy={26} r={10} fill="none" stroke="#cfd8df" strokeWidth={6} />
        <path d="M 8 6 L -50 -20 M 8 20 L -50 46" stroke="#cfd8df" strokeWidth={7} strokeLinecap="round" />
      </g>
    </g>
  );
};

// Poste de barbería con rayas que giran
const Poste: React.FC<{x: number; y: number; h?: number}> = ({x, y, h = 260}) => {
  const f = useCurrentFrame();
  const off = (f * 3) % 60;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id={`poste-${x}`}>
          <rect x={-28} y={0} width={56} height={h} rx={10} />
        </clipPath>
      </defs>
      <rect x={-36} y={-24} width={72} height={26} rx={8} fill="#cfd8df" />
      <rect x={-28} y={0} width={56} height={h} rx={10} fill="white" />
      <g clipPath={`url(#poste-${x})`}>
        {Array.from({length: 12}).map((_, i) => (
          <path key={i} d={`M -40 ${i * 60 - 60 + off} L 40 ${i * 60 - 100 + off} L 40 ${i * 60 - 80 + off} L -40 ${i * 60 - 40 + off} Z`} fill={i % 2 ? '#d62839' : '#1d5fd6'} />
        ))}
      </g>
      <rect x={-36} y={h - 2} width={72} height={26} rx={8} fill="#cfd8df" />
    </g>
  );
};

// Móvil plano
const Movil: React.FC<{x: number; y: number; w?: number; h?: number; children?: React.ReactNode; rot?: number}> = ({x, y, w = 300, h = 560, children, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={44} fill="#0b1118" stroke="#cfd8df" strokeWidth={8} />
    <rect x={-40} y={-h / 2 + 18} width={80} height={14} rx={7} fill="#2a3440" />
    {children}
  </g>
);

const Burbuja: React.FC<{x: number; y: number; w: number; texto: string; color?: string; tc?: string; s?: number; fs?: number}> = ({x, y, w, texto, color = '#1f8a5b', tc = 'white', s = 1, fs = 34}) => (
  <foreignObject x={x} y={y} width={w} height={400} style={{overflow: 'visible'}}>
    <div style={{transform: `scale(${s})`, transformOrigin: 'left top', display: 'inline-block', background: color, color: tc, fontFamily: font, fontWeight: 600, fontSize: fs, lineHeight: 1.3, padding: '20px 26px', borderRadius: 26, borderTopLeftRadius: 6, maxWidth: w, whiteSpace: 'pre-wrap', boxShadow: '0 10px 30px rgba(0,0,0,.35)'}}>
      {texto}
    </div>
  </foreignObject>
);

// Rótulo inferior: PROBLEMA -> SOLUCIÓN
export const Rotulo: React.FC<{n: number; textos: {p: string; s: string}; t: Tx; cambio: number; acento: string}> = ({n, textos, t, cambio, acento}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const a = spring({frame: f, fps, config: {damping: 14}});
  const b = spring({frame: f - cambio, fps, config: {damping: 13}});
  const enSol = f >= cambio;
  const color = enSol ? GREEN : RED;
  return (
    <div style={{position: 'absolute', top: 1290, left: 80, right: 80, fontFamily: font}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: a}}>
        <div style={{fontWeight: 900, fontSize: 130, color: acento, lineHeight: 1}}>{n}</div>
        <div style={{fontFamily: mono, fontWeight: 800, fontSize: 32, letterSpacing: 4, color, border: `3px solid ${color}`, padding: '6px 16px', borderRadius: 10}}>
          {enSol ? `✓ ${t.solucion}` : `✕ ${t.problema}`}
        </div>
      </div>
      <div style={{position: 'relative', height: 230, marginTop: 20}}>
        <div style={{position: 'absolute', fontWeight: 900, fontSize: 66, lineHeight: 1.12, color: 'white', opacity: 1 - b, transform: `translateY(${-b * 40}px)`}}>{textos.p}</div>
        <div style={{position: 'absolute', fontWeight: 900, fontSize: 66, lineHeight: 1.12, color: GREEN, opacity: b, transform: `translateY(${(1 - b) * 40}px)`}}>{textos.s}</div>
      </div>
    </div>
  );
};

// Contenedor de ilustración (zona superior)
const Ilustracion: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1000" style={{position: 'absolute', top: 250, left: 0, width: 1080, height: 1000}}>
    {children}
  </svg>
);


// Coche plano (mismo "suelo" que el sillón: ruedas en y+255)
const Coche: React.FC<{x: number; y: number; ocupado?: boolean; opacity?: number; color?: string}> = ({x, y, ocupado = true, opacity = 1, color = '#d62839'}) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    <path d="M -190 250 L -190 190 Q -185 160 -150 155 L -110 150 L -70 95 Q -60 85 -40 85 L 60 85 Q 80 85 95 100 L 140 150 L 170 155 Q 190 160 190 190 L 190 250 Z" fill={color} />
    <path d="M -95 150 L -60 105 L -5 105 L -5 150 Z" fill="#9fd8ef" />
    <path d="M 10 150 L 10 105 L 55 105 Q 70 105 80 115 L 115 150 Z" fill="#9fd8ef" />
    {ocupado && <circle cx={-38} cy={132} r={19} fill="#d9a074" />}
    <rect x={172} y={180} width={18} height={14} rx={4} fill="#ffe08a" />
    <rect x={-190} y={180} width={14} height={14} rx={4} fill="#ff8a8a" />
    {[-110, 110].map((cx) => (
      <g key={cx}>
        <circle cx={cx} cy={255} r={38} fill="#1a1f26" />
        <circle cx={cx} cy={255} r={16} fill="#8a96a3" />
      </g>
    ))}
  </g>
);

// Mesa de restaurante con dos sillas
const Mesa: React.FC<{x: number; y: number; ocupado?: boolean; opacity?: number}> = ({x, y, ocupado = true, opacity = 1}) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    <rect x={-215} y={100} width={70} height={190} rx={12} fill="#7a4e33" />
    <rect x={145} y={100} width={70} height={190} rx={12} fill="#7a4e33" />
    {ocupado && (
      <>
        <Persona x={-130} y={30} s={0.9} color="#4a5d70" />
        <Persona x={130} y={30} s={0.9} color="#6b4a70" pelo="#7a4a1f" />
      </>
    )}
    <rect x={-140} y={196} width={16} height={94} fill="#a8734a" />
    <rect x={124} y={196} width={16} height={94} fill="#a8734a" />
    <rect x={-175} y={170} width={350} height={28} rx={8} fill="#c98b5a" />
    <ellipse cx={-70} cy={166} rx={48} ry={11} fill="white" />
    <ellipse cx={70} cy={166} rx={48} ry={11} fill="white" />
    <rect x={-8} y={130} width={16} height={36} rx={4} fill="#9fd8ef" opacity={0.8} />
  </g>
);

const Objeto: React.FC<{x: number; y: number; ocupado?: boolean; opacity?: number; s?: number}> = ({x, y, ocupado = true, opacity = 1, s = 1}) => {
  const {objeto} = React.useContext(Cfg);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
      {objeto === 'coche' ? (
        <Coche x={x} y={y} ocupado={ocupado} opacity={opacity} />
      ) : objeto === 'mesa' ? (
        <Mesa x={x} y={y} ocupado={ocupado} opacity={opacity} />
      ) : (
        <Sillon x={x} y={y} cliente={ocupado} opacity={opacity} />
      )}
    </g>
  );
};

const Trabajador: React.FC<{x: number; y: number}> = ({x, y}) => {
  const {objeto} = React.useContext(Cfg);
  if (objeto === 'sillon') return <Barbero x={x} y={y} />;
  return (
    <g>
      <Persona x={x} y={y} s={1.15} color={objeto === 'mesa' ? '#2b2b2b' : '#1d4e89'} pelo="#3b2618" />
      {objeto === 'mesa' ? (
        <ellipse cx={x - 110} cy={y + 110} rx={70} ry={12} fill="#cfd8df" />
      ) : (
        <path d={`M ${x - 140} ${y + 140} l 60 -60 m -10 -10 l 25 25`} stroke="#cfd8df" strokeWidth={14} strokeLinecap="round" />
      )}
    </g>
  );
};

// Señal del negocio: poste de barbería o cartel con icono
const Senal: React.FC<{x: number; y: number; h?: number}> = ({x, y, h = 260}) => {
  const {objeto, icono, a} = React.useContext(Cfg);
  if (objeto === 'sillon') return <Poste x={x} y={y} h={h} />;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-9} y={120} width={18} height={h - 100} fill="#5b6b7a" />
      <circle cx={0} cy={60} r={72} fill="#13202c" stroke={a} strokeWidth={7} />
      <text x={0} y={86} textAnchor="middle" fontSize={72}>{icono}</text>
    </g>
  );
};

// ---------- escenas ----------
const Portada: React.FC<{idioma: Idioma; t: Tx}> = ({idioma, t}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {objeto} = React.useContext(Cfg);
  const a = ACENTO[idioma];
  const e = spring({frame: f, fps, config: {damping: 14}});
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 330, width: '100%', display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: mono, fontWeight: 800, fontSize: 44, letterSpacing: 8, color: '#06090d', background: a, padding: '12px 34px', borderRadius: 14, transform: `scale(${e})`}}>
          {t.etiqueta}
        </div>
      </div>
      <svg viewBox="0 0 1080 700" style={{position: 'absolute', top: 430, left: 0, width: 1080, height: 700}}>
        {/* fachada de barbería */}
        <g opacity={e} transform={`translate(0 ${(1 - e) * 60})`}>
          <rect x={210} y={140} width={660} height={500} rx={20} fill="#13202c" stroke={a} strokeWidth={6} />
          <rect x={210} y={140} width={660} height={110} rx={20} fill={a} />
          <text x={540} y={218} textAnchor="middle" fontFamily={font} fontWeight={900} fontSize={Math.min(66, Math.floor(600 / (t.rotulo.length * 0.72)))} fill="#06090d" letterSpacing={6}>{t.rotulo}</text>
          <rect x={260} y={290} width={330} height={300} rx={12} fill="#0b2a3a" />
          <rect x={630} y={290} width={190} height={350} rx={10} fill="#0b1720" stroke="#2d3e4d" strokeWidth={4} />
          <circle cx={650} cy={470} r={9} fill="#cfd8df" />
          <Objeto x={425} y={objeto === 'coche' ? 420 : 380} s={objeto === 'coche' ? 0.78 : objeto === 'mesa' ? 0.85 : 1} ocupado={false} />
          <Senal x={150} y={260} h={300} />
          <Senal x={930} y={260} h={300} />
        </g>
      </svg>
      <div style={{position: 'absolute', top: 1180, width: '100%', textAlign: 'center', fontFamily: font, fontWeight: 900, fontSize: 92, lineHeight: 1.08, color: 'white', padding: '0 70px', boxSizing: 'border-box'}}>
        {t.portada.map((l: string, i: number) => {
          const s = spring({frame: f - 6 - i * 5, fps, config: {damping: 13}});
          return (
            <div key={i} style={{opacity: s, transform: `translateY(${(1 - s) * 40}px)`}}>
              {l.split(' ').map((w: string, j: number) => (
                <span key={j} style={{color: w.replace(/[,.]/g, '') === t.destacado ? RED : 'white'}}>{w} </span>
              ))}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Escena1: React.FC<{t: Tx; cambio: number; a: string}> = ({t, cambio, a}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enSol = f >= cambio;
  const vib = enSol ? 0 : Math.sin(f * 2.2) * 6;
  const perdidas = Math.min(3, Math.floor(f / 18) + 1);
  const s = spring({frame: f - cambio, fps, config: {damping: 12}});
  const slots = [0, 1, 2, 3, 4];
  return (
    <Ilustracion>
      <g opacity={1 - s * 0.85}>
        <Objeto x={330} y={420} ocupado />
        <Trabajador x={560} y={300} />
      </g>
      {/* móvil sonando / app de reservas */}
      <Movil x={840 - s * 420} y={430} rot={vib * (1 - s)}>
        {!enSol ? (
          <>
            {[0, 1, 2].map((i) => {
              const r = ((f * 4 + i * 40) % 120) + 150;
              return <circle key={i} cx={0} cy={-40} r={r} fill="none" stroke={RED} strokeWidth={5} opacity={1 - (r - 150) / 120} />;
            })}
            <text x={0} y={-10} textAnchor="middle" fontSize={130}>📞</text>
            <text x={0} y={120} textAnchor="middle" fontFamily={font} fontWeight={900} fontSize={70} fill={RED}>{perdidas}</text>
            <text x={0} y={170} textAnchor="middle" fontFamily={font} fontWeight={700} fontSize={26} fill="#cfd8df">{t.llamadas}</text>
          </>
        ) : (
          <>
            <text x={0} y={-190} textAnchor="middle" fontFamily={font} fontWeight={800} fontSize={34} fill="white">{t.hoy}</text>
            {slots.map((i) => {
              const ll = spring({frame: f - cambio - 8 - i * 7, fps, config: {damping: 14}});
              return (
                <g key={i}>
                  <rect x={-115} y={-160 + i * 66} width={230} height={52} rx={12} fill="#1b2733" />
                  <rect x={-115} y={-160 + i * 66} width={230 * ll} height={52} rx={12} fill={a} />
                  <text x={-95} y={-125 + i * 66} fontFamily={mono} fontWeight={700} fontSize={24} fill={ll > 0.5 ? '#06090d' : '#8aa0b2'}>{`${9 + i}:00`}</text>
                </g>
              );
            })}
            <g opacity={spring({frame: f - cambio - 45, fps})}>
              <rect x={-135} y={180} width={270} height={60} rx={30} fill={GREEN} />
              <text x={0} y={219} textAnchor="middle" fontFamily={font} fontWeight={800} fontSize={20} fill="#06290f">✓ {t.reserva}</text>
            </g>
          </>
        )}
      </Movil>
      {enSol && (
        <g opacity={s}>
          <Objeto x={860} y={420} ocupado />
          <text x={860} y={300} textAnchor="middle" fontFamily={font} fontWeight={900} fontSize={90} fill={a}>24/7</text>
        </g>
      )}
    </Ilustracion>
  );
};

const Escena2: React.FC<{t: Tx; cambio: number; a: string}> = ({t, cambio, a}) => {
  const {objeto} = React.useContext(Cfg);
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enSol = f >= cambio;
  const s = spring({frame: f - cambio, fps, config: {damping: 12}});
  const x = spring({frame: f - 20, fps, config: {damping: 10}});
  const reloj = (f * 6) % 360;
  return (
    <Ilustracion>
      {!enSol ? (
        <g>
          <Objeto x={300} y={430} ocupado={false} />
          {/* reloj */}
          <g transform="translate(300 160)">
            <circle r={90} fill="#13202c" stroke="#cfd8df" strokeWidth={8} />
            <line x1={0} y1={0} x2={0} y2={-60} stroke="white" strokeWidth={8} strokeLinecap="round" transform={`rotate(${reloj})`} />
            <line x1={0} y1={0} x2={40} y2={0} stroke="white" strokeWidth={8} strokeLinecap="round" />
          </g>
          {/* agenda */}
          <g transform="translate(560 120)">
            <rect width={420} height={560} rx={24} fill="#13202c" stroke="#2d3e4d" strokeWidth={4} />
            {(t.horas ?? ['9:00', '10:00', '11:00', '12:00']).map((h: string, i: number) => (
              <g key={h} transform={`translate(30 ${40 + i * 125})`}>
                <text y={40} fontFamily={mono} fontWeight={700} fontSize={28} fill="#8aa0b2">{h}</text>
                <rect x={120} y={0} width={240} height={70} rx={12} fill={i === 1 ? '#3a1520' : '#1b2733'} stroke={i === 1 ? RED : 'none'} strokeWidth={4} />
                <text x={140} y={46} fontFamily={font} fontWeight={700} fontSize={30} fill="white">{t.nombres[i]}</text>
              </g>
            ))}
            <g transform={`translate(360 205) scale(${x})`}>
              <circle r={44} fill={RED} />
              <path d="M -18 -18 L 18 18 M 18 -18 L -18 18" stroke="white" strokeWidth={10} strokeLinecap="round" />
            </g>
            <text x={210} y={720} textAnchor="middle" fontFamily={font} fontWeight={800} fontSize={40} fill={RED} opacity={x}>{t.noVino}</text>
          </g>
        </g>
      ) : (
        <g>
          <Movil x={540} y={470} w={560} h={780}>
            <rect x={-280} y={-390} width={560} height={110} rx={44} fill="#128c5e" />
            <circle cx={-200} cy={-335} r={30} fill={a} />
            <text x={-150} y={-322} fontFamily={font} fontWeight={800} fontSize={34} fill="white">{t.chat}</text>
            <Burbuja x={-250} y={-240} w={460} texto={t.recordatorio} color="#1f2c34" s={s} />
            <g opacity={spring({frame: f - cambio - 40, fps})}>
              <Burbuja x={-10} y={60} w={300} texto={t.confirmo} color="#1f8a5b" fs={32} />
            </g>
          </Movil>
          <g opacity={spring({frame: f - cambio - 55, fps})}>
            <Objeto x={955} y={560} ocupado s={objeto === 'sillon' ? 1 : 0.55} />
          </g>
        </g>
      )}
    </Ilustracion>
  );
};

const Escena3: React.FC<{t: Tx; cambio: number; a: string}> = ({t, cambio, a}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enSol = f >= cambio;
  const s = spring({frame: f - cambio, fps, config: {damping: 12}});
  const va = interpolate(f, [0, cambio], [0, 1], clamp);
  return (
    <Ilustracion>
      {!enSol ? (
        <g>
          <Senal x={160} y={200} h={320} />
          {/* cliente que se aleja */}
          <Persona x={480 + va * 380} y={360} s={1.4 - va * 0.5} color="#4a5d70" opacity={1 - va * 0.7} />
          {/* calendario de 4 semanas */}
          <g transform="translate(300 640)">
            {Array.from({length: 28}).map((_, i) => {
              const on = i < Math.floor(va * 28);
              return <rect key={i} x={(i % 7) * 70} y={Math.floor(i / 7) * 60} width={56} height={46} rx={8} fill={on ? '#3a1520' : '#1b2733'} stroke={on ? RED : 'none'} strokeWidth={3} />;
            })}
            <text x={240} y={300} textAnchor="middle" fontFamily={font} fontWeight={800} fontSize={40} fill={RED}>{t.semanas}</text>
          </g>
        </g>
      ) : (
        <g>
          <Movil x={360} y={460} w={460} h={760}>
            <rect x={-230} y={-380} width={460} height={100} rx={44} fill="#128c5e" />
            <text x={-170} y={-317} fontFamily={font} fontWeight={800} fontSize={32} fill="white">{t.chat}</text>
            <Burbuja x={-200} y={-230} w={380} texto={t.vuelve} color="#1f2c34" s={s} />
            <g opacity={spring({frame: f - cambio - 30, fps})} transform={`scale(${1 + Math.sin(f / 5) * 0.03})`}>
              <rect x={-150} y={120} width={300} height={84} rx={42} fill={a} />
              <text x={0} y={175} textAnchor="middle" fontFamily={font} fontWeight={900} fontSize={36} fill="#06090d">{t.reservar}</text>
            </g>
          </Movil>
          {/* el cliente vuelve */}
          <g opacity={spring({frame: f - cambio - 40, fps})}>
            <Persona x={1000 - spring({frame: f - cambio - 40, fps, config: {damping: 16}}) * 200} y={380} s={1.2} color="#4a5d70" />
            <Senal x={1000} y={160} h={240} />
          </g>
        </g>
      )}
    </Ilustracion>
  );
};

const Escena4: React.FC<{t: Tx; cambio: number; a: string}> = ({t, cambio, a}) => {
  const {icono} = React.useContext(Cfg);
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enSol = f >= cambio;
  const llenas = enSol ? Math.min(5, 3 + interpolate(f, [cambio + 20, cambio + 70], [0, 2], clamp)) : 3;
  const s = spring({frame: f - cambio, fps, config: {damping: 12}});
  const pops = enSol ? Math.floor((f - cambio) / 20) : 0;
  return (
    <Ilustracion>
      {/* ficha tipo Google */}
      <g transform="translate(140 120)">
        <rect width={800} height={360} rx={28} fill="#f4f7fa" />
        <rect x={40} y={40} width={120} height={120} rx={20} fill="#13202c" />
        <text x={100} y={120} textAnchor="middle" fontSize={70}>{icono}</text>
        <text x={190} y={95} fontFamily={font} fontWeight={900} fontSize={46} fill="#13202c">{t.negocio}</text>
        <text x={190} y={145} fontFamily={font} fontWeight={600} fontSize={30} fill="#5b6b7a">Google</text>
        {[0, 1, 2, 3, 4].map((i) => {
          const fill = Math.max(0, Math.min(1, llenas - i));
          return (
            <g key={i} transform={`translate(${70 + i * 130} 270)`}>
              <text x={0} y={0} fontSize={100} fill="#d5dde4" textAnchor="middle" dominantBaseline="middle">★</text>
              <g style={{clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)`}}>
                <text x={0} y={0} fontSize={100} fill="#fbbc04" textAnchor="middle" dominantBaseline="middle">★</text>
              </g>
            </g>
          );
        })}
      </g>
      {!enSol ? (
        <g>
          <Persona x={540} y={620} s={1.3} color="#4a5d70" />
          {[0, 1, 2].map((i) => (
            <text key={i} x={430 + i * 110} y={560 - Math.abs(Math.sin(f / 8 + i)) * 30} textAnchor="middle" fontFamily={font} fontWeight={900} fontSize={80} fill={RED}>?</text>
          ))}
        </g>
      ) : (
        <g>
          <Movil x={340} y={720} w={380} h={460}>
            <Burbuja x={-160} y={-170} w={320} texto={t.resena} color="#1f2c34" s={s} fs={30} />
          </Movil>
          {Array.from({length: Math.min(pops, 6)}).map((_, i) => {
            const st = f - cambio - i * 20;
            const y = interpolate(st, [0, 40], [0, -160], clamp);
            const o = interpolate(st, [0, 8, 30, 40], [0, 1, 1, 0], clamp);
            return (
              <text key={i} x={760 + (i % 2) * 90} y={900 + y} textAnchor="middle" fontFamily={font} fontWeight={900} fontSize={54} fill={a} opacity={o}>
                +1 ★
              </text>
            );
          })}
          <g opacity={s}>
            <path d="M 760 820 L 860 700 L 960 820 Z" fill={GREEN} />
            <rect x={830} y={810} width={60} height={110} fill={GREEN} />
          </g>
        </g>
      )}
    </Ilustracion>
  );
};


// Respuesta: el cliente pregunta y nadie contesta -> respuesta automática al momento
const EscenaRespuesta: React.FC<{t: Tx; cambio: number; a: string}> = ({t, cambio, a}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enSol = f >= cambio;
  const p = spring({frame: f - 4, fps, config: {damping: 13}});
  const s = spring({frame: f - cambio, fps, config: {damping: 12}});
  const reloj = (f * 8) % 360;
  const latido = 0.6 + Math.abs(Math.sin(f / 7)) * 0.4;
  return (
    <Ilustracion>
      <Movil x={540} y={480} w={600} h={800}>
        <rect x={-300} y={-400} width={600} height={110} rx={44} fill="#128c5e" />
        <circle cx={-220} cy={-345} r={30} fill={a} />
        <text x={-170} y={-332} fontFamily={font} fontWeight={800} fontSize={34} fill="white">{t.chat}</text>
        <Burbuja x={-270} y={-250} w={430} texto={t.pregunta} color="#1f2c34" s={p} fs={32} />
        {!enSol ? (
          <g opacity={interpolate(f, [25, 40], [0, 1], clamp)}>
            <g transform="translate(0 60)">
              <circle r={70} fill="none" stroke={RED} strokeWidth={8} opacity={latido} />
              <line x1={0} y1={0} x2={0} y2={-46} stroke={RED} strokeWidth={8} strokeLinecap="round" transform={`rotate(${reloj})`} />
              <line x1={0} y1={0} x2={30} y2={0} stroke={RED} strokeWidth={8} strokeLinecap="round" />
            </g>
            <text x={0} y={200} textAnchor="middle" fontFamily={font} fontWeight={900} fontSize={38} fill={RED}>{t.espera}</text>
          </g>
        ) : (
          <>
            <Burbuja x={-170} y={-40} w={430} texto={t.autoRespuesta} color="#005c4b" s={s} fs={32} />
            <g opacity={spring({frame: f - cambio - 25, fps})}>
              <rect x={-150} y={250} width={300} height={64} rx={32} fill={GREEN} />
              <text x={0} y={292} textAnchor="middle" fontFamily={font} fontWeight={900} fontSize={28} fill="#06290f">{t.rapido}</text>
            </g>
          </>
        )}
      </Movil>
    </Ilustracion>
  );
};

export const Cierre: React.FC<{idioma: Idioma; t: Tx}> = ({idioma, t}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const logo = spring({frame: f, fps, config: {damping: 12}});
  const boton = spring({frame: f - 40, fps, config: {damping: 9}});
  const pulso = 1 + Math.sin(f / 5) * 0.025;
  return (
    <AbsoluteFill style={{alignItems: 'center', fontFamily: font}}>
      <div style={{marginTop: 360, transform: `scale(${logo})`, fontWeight: 900, fontSize: 140, color: 'white'}}>
        JPA <span style={{color: CYAN}}>LABS</span>
      </div>
      <div style={{opacity: logo, fontFamily: mono, fontWeight: 800, fontSize: 40, letterSpacing: 22, color: CYAN}}>AGENCY</div>
      <div style={{opacity: logo, fontWeight: 800, fontSize: 52, color: ACENTO[idioma], marginTop: 40}}>{t.cierreSub}</div>
      <div style={{marginTop: 50, display: 'flex', flexDirection: 'column', gap: 26}}>
        {t.escenas.map((e: {s: string}, i: number) => {
          const s = spring({frame: f - 10 - i * 6, fps, config: {damping: 14}});
          return (
            <div key={i} style={{opacity: s, transform: `translateX(${(1 - s) * -60}px)`, fontWeight: 700, fontSize: 40, color: 'white', display: 'flex', gap: 20, maxWidth: 920}}>
              <span style={{color: GREEN}}>✓</span>
              {e.s}
            </div>
          );
        })}
      </div>
      <div style={{marginTop: 90, transform: `scale(${boton * pulso})`, background: CYAN, color: '#06090d', fontWeight: 900, fontSize: 60, padding: '28px 60px', borderRadius: 22, boxShadow: `0 0 60px ${CYAN}88`}}>
        {t.cta}
      </div>
    </AbsoluteFill>
  );
};

// ---------- composición ----------
const ESCENAS: Record<Tipo, React.FC<{t: Tx; cambio: number; a: string}>> = {
  telefono: Escena1,
  noshow: Escena2,
  vuelve: Escena3,
  resenas: Escena4,
  respuesta: EscenaRespuesta,
};

export const Explicativo: React.FC<ExplicativoProps> = (props) => {
  const {idioma, voz, textos: t, objeto, icono, tipos, cambio: CAMBIO} = props;
  const a = ACENTO[idioma];
  const tr = tramosExp(props);
  const inicio = tr.map((_, i) => tr.slice(0, i).reduce((x, y) => x + y, 0));
  return (
    <Cfg.Provider value={{objeto, icono, a}}>
      <AbsoluteFill style={{background: '#06090d'}}>
        <Fondo acento={a} />
        <Sequence from={0} durationInFrames={tr[0]} name="Portada">
          <Portada idioma={idioma} t={t} />
        </Sequence>
        {tipos.map((tipo, i) => {
          const E = ESCENAS[tipo];
          const cambio = Math.round(tr[i + 1] * CAMBIO[i]);
          return (
            <Sequence key={i} from={inicio[i + 1]} durationInFrames={tr[i + 1]} name={`Escena ${i + 1} (${tipo})`}>
              <E t={t} cambio={cambio} a={a} />
              <Rotulo n={i + 1} textos={t.escenas[i]} t={t} cambio={cambio} acento={a} />
            </Sequence>
          );
        })}
        <Sequence from={inicio[5]} name="Cierre">
          <Cierre idioma={idioma} t={t} />
        </Sequence>
        <Cabecera idioma={idioma} />
        {voz.duraciones.map((_, i) => (
          <Sequence key={i} from={inicio[i] + 4} name={`Voz ${i}`}>
            <Audio src={staticFile(`${voz.carpeta}/${i}.mp3`)} />
          </Sequence>
        ))}
      </AbsoluteFill>
    </Cfg.Provider>
  );
};

// Portada fija para subir como imagen de portada del Reel
export const PortadaExplicativo: React.FC<ExplicativoProps> = ({idioma, textos, objeto, icono}) => (
  <Cfg.Provider value={{objeto, icono, a: ACENTO[idioma]}}>
    <AbsoluteFill style={{background: '#06090d'}}>
      <Fondo acento={ACENTO[idioma]} />
      <Sequence from={-60}>
        <Portada idioma={idioma} t={textos} />
      </Sequence>
      <Cabecera idioma={idioma} />
    </AbsoluteFill>
  </Cfg.Provider>
);

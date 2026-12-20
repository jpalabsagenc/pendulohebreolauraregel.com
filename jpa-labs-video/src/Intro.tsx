import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

const CYAN = '#00D9FF';

// Plantilla de prueba: logo JPA LABS animado
export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 12}});
  const sub = interpolate(frame, [20, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const bar = interpolate(frame, [30, 70], [0, 520], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #0d1b2a, #05070a 70%)', justifyContent: 'center', alignItems: 'center', fontFamily: 'Inter, sans-serif'}}>
      <div style={{transform: `scale(${pop})`, fontSize: 150, fontWeight: 900, color: 'white', letterSpacing: 4}}>
        JPA <span style={{color: CYAN}}>LABS</span>
      </div>
      <div style={{opacity: sub, fontSize: 44, color: CYAN, letterSpacing: 24, marginTop: 10, fontFamily: 'JetBrains Mono, monospace', fontWeight: 800}}>AGENCY</div>
      <div style={{height: 8, width: bar, background: CYAN, marginTop: 50, borderRadius: 4, boxShadow: `0 0 30px ${CYAN}`}} />
      <div style={{opacity: sub, fontSize: 40, color: 'white', marginTop: 50, fontWeight: 700}}>Marketing · Automatización · IA</div>
    </AbsoluteFill>
  );
};

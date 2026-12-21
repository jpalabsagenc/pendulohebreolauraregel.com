import {Composition} from 'remotion';
import {Intro} from './Intro';
import {Consejos, ConsejosProps, duracion, FPS} from './Consejos';
import temas from './temas.json';
import temasDe from './temas_de.json';
import {Explicativo, PortadaExplicativo, duracionExp, ExplicativoProps} from './Explicativo';
import {Portada} from './Portada';
import {Still} from 'remotion';
import {Historia, duracionHistoria} from './Historia';
import historias from './historias.json';

// Ejemplo de Reel de consejos. Para crear otro, copia este bloque y cambia los textos.
const restaurante: ConsejosProps = {
  tipo: 'error',
  gancho: '3 errores que hacen perder clientes a tu restaurante',
  destacado: 'perder clientes',
  consejos: [
    {titulo: 'Tardar horas en responder', texto: 'Si alguien pregunta por una mesa y no le contestas rápido, reserva en otro sitio.'},
    {titulo: 'No tener la carta en Google', texto: 'Mucha gente decide dónde comer mirando fotos y la carta antes de salir de casa.'},
    {titulo: 'Publicar sin constancia', texto: 'Un post al mes no basta. Mostrar tus platos cada semana te mantiene en su cabeza.'},
  ],
  cta: 'Comenta «INFO» 👇',
  // Voz de André (Higgsfield). Duraciones medidas de cada mp3 en public/voz/restaurante/
  voz: {carpeta: 'voz/restaurante', duraciones: [3.24, 8.28, 9.25, 9.17, 3.63]},
};

export const Root: React.FC = () => (
  <>
    <Composition id="Intro" component={Intro} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition
      id="Consejos"
      component={Consejos}
      durationInFrames={duracion(restaurante)}
      calculateMetadata={({props}) => ({durationInFrames: duracion(props)})}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={restaurante}
    />
    {/* Portadas de destacadas de Instagram (imagen fija) */}
    {['contacto', 'ia', 'marketing', 'trabajos', 'servicios'].map((i) => (
      <Still key={i} id={`Portada-${i}`} component={Portada} width={1080} height={1920} defaultProps={{icono: i}} />
    ))}
    {/* Historias de las destacadas (src/historias.json) */}
    {historias.map((h) => {
      const props = {...h, voz: `voz/historias/${h.id}.mp3`};
      return <Composition key={h.id} id={`Historia-${h.id}`} component={Historia} durationInFrames={duracionHistoria(props)} fps={30} width={1080} height={1920} defaultProps={props} />;
    })}
    {/* Un Reel por cada tema de src/temas.json (id: Consejos-<tema>) */}
    {temas.map((t) => {
      const props: ConsejosProps = {
        tipo: t.tipo as 'error' | 'consejo',
        gancho: t.gancho,
        destacado: t.destacado,
        consejos: t.consejos,
        cta: t.cta,
        voz: t.vozArchivos,
      };
      return (
        <Composition key={t.id} id={`Consejos-${t.id}`} component={Consejos} durationInFrames={duracion(props)} fps={FPS} width={1080} height={1920} defaultProps={props} />
      );
    })}
    {/* Versiones en alemán (src/temas_de.json, id: Consejos-<tema>-de) */}
    {temasDe.map((t) => {
      const props: ConsejosProps = {
        idioma: 'de',
        tipo: t.tipo as 'error' | 'consejo',
        gancho: t.gancho,
        destacado: t.destacado,
        consejos: t.consejos,
        cta: t.cta,
        voz: t.vozArchivos,
      };
      return (
        <Composition key={t.id + '-de'} id={`Consejos-${t.id}-de`} component={Consejos} durationInFrames={duracion(props)} fps={FPS} width={1080} height={1920} defaultProps={props} />
      );
    })}
    {/* Vídeos explicativos animados: barberías (ES y DE) */}
    {(() => { const p: ExplicativoProps = {idioma: 'es', voz: {carpeta: 'voz/barberia-es', duraciones: [5.49, 12.04, 8.91, 8.83, 10.03, 6.77]}}; return <Composition id="Explicativo-barberia-es" component={Explicativo} durationInFrames={duracionExp(p)} fps={30} width={1080} height={1920} defaultProps={p} />; })()}
    <Still id="PortadaExplicativo-barberia-es" component={PortadaExplicativo} width={1080} height={1920} defaultProps={{idioma: 'es' as const}} />
    {(() => { const p: ExplicativoProps = {idioma: 'de', voz: {carpeta: 'voz/barberia-de', duraciones: [5.07, 11.08, 7.89, 9.87, 8.99, 7.0]}}; return <Composition id="Explicativo-barberia-de" component={Explicativo} durationInFrames={duracionExp(p)} fps={30} width={1080} height={1920} defaultProps={p} />; })()}
    <Still id="PortadaExplicativo-barberia-de" component={PortadaExplicativo} width={1080} height={1920} defaultProps={{idioma: 'de' as const}} />
  </>
);

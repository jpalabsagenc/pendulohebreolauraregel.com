import React from 'react';
import {Composition} from 'remotion';
import {Intro} from './Intro';
import {Consejos, ConsejosProps, duracion, FPS} from './Consejos';
import temas from './temas.json';
import temasDe from './temas_de.json';
import {Explicativo, PortadaExplicativo, duracionExp, ExplicativoProps, Objeto, Tipo} from './Explicativo';
import explicativos from './explicativos.json';
import {Prueba3D} from './Escena3D';
import {Explicativo3D, PortadaExplicativo3D} from './Explicativo3D';
import {CARTA, CartaDigital3D, PortadaCarta3D, duracionCarta} from './CartaDigital3D';
import {Portada} from './Portada';
import {DUR_PROMO, PortadaCoches, PromoCoches} from './PromoCoches';
import {LuxuscarReel, DUR_LUX} from './Luxuscar';
import {Web3D, DUR_WEB3D} from './Web3D';
import {LuxuscarFila, DUR_FILA} from './LuxuscarFila';
import {LuxuscarAlpes, DUR_LUX_ALPES} from './LuxuscarAlpes';
import {ALAB_BI, AlabastrumReel, DUR_ALAB, FPS_ALAB} from './Alabastrum';
import {Still} from 'remotion';
import {Historia, duracionHistoria} from './Historia';
import historias from './historias.json';
import historiasDe from './historias-de.json';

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
    {historiasDe.map((h) => {
      const props = {...h, voz: `voz/historias-de/${h.id}.mp3`};
      return <Composition key={h.id} id={`Historia-de-${h.id}`} component={Historia} durationInFrames={duracionHistoria(props)} fps={30} width={1080} height={1920} defaultProps={props} />;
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
    {/* Vídeos explicativos animados por sector (src/explicativos.json): Explicativo-<sector>-<es|de> */}
    {explicativos.map((e) =>
      (['es', 'de'] as const).map((l) => {
        const tx = e[l];
        const p: ExplicativoProps = {idioma: l, objeto: e.objeto as Objeto, icono: e.icono, tipos: e.tipos as Tipo[], cambio: e.cambio, textos: tx, voz: {carpeta: `voz/${e.id}-${l}`, duraciones: tx.duraciones}};
        return (
          <React.Fragment key={e.id + l}>
            <Composition id={`Explicativo-${e.id}-${l}`} component={Explicativo} durationInFrames={duracionExp(p)} fps={30} width={1080} height={1920} defaultProps={p} />
            <Still id={`PortadaExplicativo-${e.id}-${l}`} component={PortadaExplicativo} width={1080} height={1920} defaultProps={p} />
            {e.objeto === 'coche' && (
              <>
                <Composition id={`Explicativo3D-${e.id}-${l}`} component={Explicativo3D} durationInFrames={duracionExp(p)} fps={30} width={1080} height={1920} defaultProps={p} />
                <Still id={`PortadaExplicativo3D-${e.id}-${l}`} component={PortadaExplicativo3D} width={1080} height={1920} defaultProps={p} />
              </>
            )}
          </React.Fragment>
        );
      }),
    )}
    <Composition id="Prueba3D" component={Prueba3D} durationInFrames={150} fps={30} width={1080} height={1920} />
    {(['es', 'de'] as const).map((l) => (
      <React.Fragment key={`carta-${l}`}>
        <Composition id={`CartaDigital3D-${l}`} component={CartaDigital3D} durationInFrames={duracionCarta(CARTA[l])} fps={30} width={1080} height={1920} defaultProps={CARTA[l]} />
        <Still id={`PortadaCarta3D-${l}`} component={PortadaCarta3D} width={1080} height={1920} defaultProps={CARTA[l]} />
      </React.Fragment>
    ))}
      <Composition id="Alabastrum" component={AlabastrumReel} durationInFrames={DUR_ALAB} fps={FPS_ALAB} width={1080} height={1920} defaultProps={ALAB_BI} />
    <Composition id="Web3D" component={Web3D} durationInFrames={DUR_WEB3D} fps={30} width={1080} height={1920} defaultProps={{lengua: 'es' as const}} />
    <Composition id="Web3DDE" component={Web3D} durationInFrames={DUR_WEB3D} fps={30} width={1080} height={1920} defaultProps={{lengua: 'de' as const}} />
    <Composition id="LuxuscarFila" component={LuxuscarFila} durationInFrames={DUR_FILA} fps={30} width={1080} height={1920} />
    <Composition id="LuxuscarAlpes" component={LuxuscarAlpes} durationInFrames={DUR_LUX_ALPES} fps={30} width={1080} height={1920} />
    <Composition id="Luxuscar" component={LuxuscarReel} durationInFrames={DUR_LUX} fps={30} width={1080} height={1920} />
    {(['es', 'de'] as const).map((l) => (
      <Composition key={l} id={`PortadaCoches-${l}`} component={PortadaCoches} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{idioma: l}} />
    ))}
    {(['es', 'de'] as const).map((l) => (
      <Composition key={l} id={`PromoCoches-${l}`} component={PromoCoches} durationInFrames={DUR_PROMO} fps={30} width={1080} height={1920} defaultProps={{idioma: l}} />
    ))}
  </>
);

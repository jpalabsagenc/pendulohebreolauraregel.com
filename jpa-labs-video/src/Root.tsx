import {Composition} from 'remotion';
import {Intro} from './Intro';

// Formato Reel vertical: 1080x1920, 30 fps
export const Root: React.FC = () => (
  <Composition id="Intro" component={Intro} durationInFrames={120} fps={30} width={1080} height={1920} />
);

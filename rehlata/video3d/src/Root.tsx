import {Composition} from 'remotion';
import {Demo3D} from './Demo3D';
import {DemoMap} from './DemoMap';
import {Video1, VIDEO1_FRAMES} from './Video1';

export const Root: React.FC = () => (
  <>
    <Composition
      id="Demo3D"
      component={Demo3D}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={90}
    />
    <Composition
      id="DemoMap"
      component={DemoMap}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={90}
    />
    <Composition
      id="Video1"
      component={Video1}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={VIDEO1_FRAMES}
    />
  </>
);

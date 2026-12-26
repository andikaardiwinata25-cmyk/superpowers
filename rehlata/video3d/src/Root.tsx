import {Composition} from 'remotion';
import {Demo3D} from './Demo3D';
import {DemoMap} from './DemoMap';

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
  </>
);

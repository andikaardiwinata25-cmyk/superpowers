import {Composition} from 'remotion';
import {Demo3D} from './Demo3D';
import {DemoMap} from './DemoMap';
import {PaketMerdeka} from './merdeka/PaketMerdeka';
import {DURATION} from './merdeka/timeline';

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
      id="PaketMerdeka"
      component={PaketMerdeka}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={Math.round(DURATION * 30)}
      defaultProps={{quality: 1, sound: true}}
    />
  </>
);

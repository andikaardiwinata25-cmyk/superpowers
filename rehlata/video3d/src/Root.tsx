import {Composition} from 'remotion';
import {Demo3D} from './Demo3D';
import {DemoMap} from './DemoMap';
import {Video1, VIDEO1_FRAMES} from './Video1';
import {Video1Wide} from './Video1Wide';
import {durasi, Perjalanan} from './Perjalanan';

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
    <Composition
      id="Video1Wide"
      component={Video1Wide}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={VIDEO1_FRAMES}
    />
    {[2, 3, 4].map((v) => (
      <Composition
        key={v}
        id={`Video${v}Wide`}
        component={Perjalanan}
        defaultProps={{v}}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={durasi(v)}
      />
    ))}
  </>
);

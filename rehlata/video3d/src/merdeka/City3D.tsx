import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {staticFile, useCurrentFrame, useDelayRender, useVideoConfig} from 'remotion';
import {World} from './world';

export const City3D: React.FC<{quality: number}> = ({quality}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  const [world, setWorld] = useState<World | null>(null);
  const [handle] = useState(() => delayRender('Building the 3D city', {timeoutInMilliseconds: 120000}));

  useEffect(() => {
    Promise.all([
      fetch(staticFile('merdeka/city.json')).then((r) => r.json()),
      fetch(staticFile('merdeka/city.bin')).then((r) => r.arrayBuffer()),
      document.fonts.load('800 40px Montserrat'),
    ])
      .then(([j, b]) => {
        setWorld(new World(ref.current!, Math.round(width * quality), Math.round(height * quality), j, b));
      })
      .catch(cancelRender);
  }, [cancelRender, height, quality, width]);

  useLayoutEffect(() => {
    if (!world) return;
    world.render(frame / fps);
    continueRender(handle);
  }, [continueRender, fps, frame, handle, world]);

  return <canvas ref={ref} style={{position: 'absolute', width, height}} />;
};

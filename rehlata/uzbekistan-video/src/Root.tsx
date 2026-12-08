import React from 'react';
import {Composition} from 'remotion';
import {Video, DURATION} from './Video';

export const RemotionRoot: React.FC = () => (
  <Composition id="Uzbekistan" component={Video} durationInFrames={DURATION} fps={30} width={1080} height={1920} />
);

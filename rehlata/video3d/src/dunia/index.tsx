import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {AwanShot} from './Awan';
import {KabinShot, PadatShot} from './Bandara';
import {Giza} from './Giza';
import {HaramShot} from './Haram';
import {PapanShot} from './Papan';
import {TiketShot} from './Tiket';

const DUNIA: Record<string, React.FC<{t: number}>> = {giza: Giza, kabin: KabinShot, papan: PapanShot, awan: AwanShot, padat: PadatShot, haram: HaramShot, tiket: TiketShot};
export const Dunia: React.FC<{m: string; t: number}> = ({m, t}) => {
  const C = DUNIA[m];
  return <AbsoluteFill style={{background: '#0b1512'}}><ThreeCanvas width={1920} height={1080} shadows={{type: THREE.PCFSoftShadowMap}} gl={{toneMapping: THREE.ACESFilmicToneMapping, antialias: true}} camera={{fov: 40, position: [0, 0, 10]}}><C t={t} /></ThreeCanvas></AbsoluteFill>;
};

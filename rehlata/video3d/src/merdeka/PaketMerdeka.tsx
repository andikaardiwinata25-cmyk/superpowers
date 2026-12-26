import {Audio} from '@remotion/media';
import {AbsoluteFill, staticFile} from 'remotion';
import {City3D} from './City3D';
import {BigText, Hud, Subtitles} from './Hud';

export type PaketProps = {quality: number; sound: boolean};
export const PaketMerdeka: React.FC<PaketProps> = ({quality, sound}) => (
  <AbsoluteFill style={{backgroundColor: '#04070c'}}>
    <City3D quality={quality} />
    <Hud />
    <Subtitles />
    <BigText />
    {sound ? <Audio src={staticFile('merdeka/mix.mp3')} /> : null}
  </AbsoluteFill>
);

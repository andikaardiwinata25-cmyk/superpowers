import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Easing, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {CYAN, FONT} from './ui';

export const FOV = 50;
const ASPECT = 1080 / 1920;

export type V3 = [number, number, number];
export type Shot = {
  photo: string; // file stem in public/photos
  aspect: number; // w/h of the photo
  dur: number;
  pos: [V3, V3]; // camera from -> to
  look: [V3, V3]; // look-at from -> to
  strength?: number; // depth extrusion
  grade?: 'warm' | 'winter' | 'none' | 'night';
  snow?: number; // 0..1 density
  snowFrom?: number; // frame snow starts
};

const H = 10; // plane height in world units

/** world coords for a point on the photo (u,v in 0..1 from top-left) */
export const uvToWorld = (shot: Shot, u: number, v: number, depth = 0.5): V3 => [
  (u - 0.5) * H * shot.aspect,
  (0.5 - v) * H,
  depth * (shot.strength ?? 2.2),
];

const camEase = Easing.bezier(0.33, 0, 0.3, 1);
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export const camAt = (shot: Shot, frame: number) => {
  const t = interpolate(frame, [0, shot.dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: camEase});
  return {pos: lerp3(shot.pos[0], shot.pos[1], t), look: lerp3(shot.look[0], shot.look[1], t)};
};

/** project a world point to screen pixels for the overlay */
export const project = (shot: Shot, frame: number, p: V3): [number, number] => {
  const {pos, look} = camAt(shot, frame);
  const cam = new THREE.PerspectiveCamera(FOV, ASPECT, 0.1, 200);
  cam.position.set(...pos);
  cam.lookAt(...look);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam);
  return [(v.x * 0.5 + 0.5) * 1080, (-v.y * 0.5 + 0.5) * 1920];
};

const useTextures = (urls: string[]) => {
  const [tex, setTex] = useState<THREE.Texture[] | null>(null);
  const [handle] = useState(() => delayRender('textures ' + urls.join(',')));
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    Promise.all(urls.map((u) => loader.loadAsync(u))).then((t) => {
      t.forEach((x, i) => {
        x.colorSpace = i === 0 ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        x.minFilter = THREE.LinearFilter;
        x.generateMipmaps = false;
      });
      setTex(t);
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle))));
    });
  }, []);
  return tex;
};

const vert = `
uniform sampler2D depthMap; uniform float strength;
varying vec2 vUv; varying float vD;
void main(){
  vUv = uv;
  float d = texture2D(depthMap, uv).r;
  vD = d;
  vec3 p = position; p.z += d * strength;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0);
}`;
const frag = `
uniform sampler2D map; uniform int grade; uniform float gradeAmt;
varying vec2 vUv; varying float vD;
void main(){
  vec3 c = texture2D(map, vUv).rgb;
  float l = dot(c, vec3(0.299,0.587,0.114));
  if (grade == 1) { // winter
    vec3 w = mix(c, vec3(l), 0.3);
    w = w * vec3(0.98,1.04,1.14) * 1.12 + vec3(0.07,0.09,0.13);
    w = mix(w, vec3(0.88,0.93,1.0), 0.22 * (1.0 - vD)); // cold haze far away
    c = mix(c, w, gradeAmt);
  } else if (grade == 2) { // warm
    c = mix(c, c * vec3(1.08,1.0,0.88), gradeAmt);
  } else if (grade == 3) { // night punch
    c = mix(c, pow(c, vec3(0.9)) * vec3(1.05,1.0,1.08), gradeAmt);
  }
  gl_FragColor = vec4(c, 1.0);
}`;

const CameraRig: React.FC<{shot: Shot}> = ({shot}) => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const {pos, look} = camAt(shot, frame);
  camera.position.set(...pos);
  camera.lookAt(...look);
  (camera as THREE.PerspectiveCamera).fov = FOV;
  camera.updateProjectionMatrix();
  return null;
};

const dotTexture = (() => {
  let t: THREE.Texture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.5, 'rgba(255,255,255,0.8)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    t = new THREE.CanvasTexture(c);
    return t;
  };
})();

export const Snow3D: React.FC<{density: number; center: V3; seed?: string; speed?: number}> = ({density, center, seed = 's', speed = 1}) => {
  const frame = useCurrentFrame();
  const n = Math.round(1400 * density);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const fall = (0.02 + random(seed + 'v' + i) * 0.03) * speed;
    const y0 = random(seed + 'y' + i) * 16;
    const y = ((y0 - frame * fall) % 16 + 16) % 16 - 8;
    pos[i * 3] = center[0] + (random(seed + 'x' + i) - 0.5) * 16 + Math.sin(frame / 30 + i) * 0.15;
    pos[i * 3 + 1] = center[1] + y;
    pos[i * 3 + 2] = center[2] + random(seed + 'z' + i) * 9 - 1;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  if (n === 0) return null;
  return (
    <points geometry={geo}>
      <pointsMaterial map={dotTexture()} size={0.09} transparent depthWrite={false} color="white" opacity={0.95} sizeAttenuation />
    </points>
  );
};

const GRADE = {none: 0, winter: 1, warm: 2, night: 3};

const PhotoMesh: React.FC<{shot: Shot; tex: THREE.Texture[]; gradeAmt: number}> = ({shot, tex, gradeAmt}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: {
          map: {value: tex[0]},
          depthMap: {value: tex[1]},
          strength: {value: shot.strength ?? 2.2},
          grade: {value: GRADE[shot.grade ?? 'none']},
          gradeAmt: {value: 1},
        },
      }),
    [tex],
  );
  mat.uniforms.gradeAmt.value = gradeAmt;
  const geo = useMemo(() => new THREE.PlaneGeometry(H * shot.aspect, H, 360, Math.round(360 / shot.aspect)), []);
  return <mesh geometry={geo} material={mat} />;
};

/** A photo turned into a 3D relief with a moving camera. Children = HTML overlay (pins). */
export const Photo3D: React.FC<{shot: Shot; gradeAmt?: number; children?: React.ReactNode}> = ({shot, gradeAmt = 1, children}) => {
  const frame = useCurrentFrame();
  const tex = useTextures([staticFile(`photos/${shot.photo}.jpg`), staticFile(`photos/${shot.photo}-depth.jpg`)]);
  const snowAmt = shot.snow ? shot.snow * interpolate(frame, [shot.snowFrom ?? 0, (shot.snowFrom ?? 0) + 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const {look} = camAt(shot, frame);
  return (
    <AbsoluteFill style={{background: '#0b1824'}}>
      <ThreeCanvas width={1080} height={1920} camera={{fov: FOV, near: 0.1, far: 200}} gl={{antialias: true}}>
        <CameraRig shot={shot} />
        {tex && <PhotoMesh shot={shot} tex={tex} gradeAmt={gradeAmt} />}
        {snowAmt > 0 && <Snow3D density={snowAmt} center={[look[0], look[1], 1]} seed={shot.photo} />}
      </ThreeCanvas>
      {children}
    </AbsoluteFill>
  );
};

/** Pin whose leader line follows a 3D point through the camera move */
export const Pin3D: React.FC<{shot: Shot; at: number; label: string; target: V3; offset: [number, number]; dot?: string; size?: number}> = ({
  shot,
  at,
  label,
  target,
  offset,
  dot = CYAN,
  size = 30,
}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const [tx, ty] = project(shot, frame, target);
  const half = (label.length * size * 0.62 + size * 2) / 2;
  const x = Math.min(1080 - half - 30, Math.max(half + 30, tx + offset[0]));
  const y = ty + offset[1];
  const p = interpolate(frame, [at, at + 8], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
  const line = interpolate(frame, [at, at + 10], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={x} y1={y} x2={x + (tx - x) * line} y2={y + (ty - y) * line} stroke={CYAN} strokeWidth={3.5} />
        <circle cx={tx} cy={ty} r={10 * line} fill="none" stroke={CYAN} strokeWidth={3} />
        <circle cx={tx} cy={ty} r={4.5 * line} fill={CYAN} />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          transform: `translate(-50%,-50%) scale(${p})`,
          background: 'white',
          borderRadius: 999,
          padding: `${size * 0.38}px ${size * 0.75}px`,
          display: 'flex',
          alignItems: 'center',
          gap: size * 0.4,
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: size,
          color: '#101820',
          whiteSpace: 'nowrap',
          boxShadow: '0 6px 24px rgba(0,0,0,0.35)',
        }}
      >
        <div style={{width: size * 0.42, height: size * 0.42, borderRadius: 99, background: dot}} />
        {label}
      </div>
    </>
  );
};

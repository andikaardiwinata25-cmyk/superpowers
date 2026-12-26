import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {useLayoutEffect} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

// All motion must come from useCurrentFrame(), never from useFrame() or a clock.
const OrbitCamera: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const camera = useThree((s) => s.camera);
  const angle = interpolate(frame, [0, durationInFrames - 1], [-0.5, 0.5]);

  useLayoutEffect(() => {
    camera.position.set(Math.sin(angle) * 13, 6, Math.cos(angle) * 13);
    camera.lookAt(0, 1, 0);
  }, [angle, camera]);

  return null;
};

const Tree: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh castShadow position={[0, 0.5, 0]}>
      <cylinderGeometry args={[0.12, 0.16, 1, 12]} />
      <meshStandardMaterial color="#8a5a35" />
    </mesh>
    <mesh castShadow position={[0, 1.6, 0]}>
      <icosahedronGeometry args={[0.8, 1]} />
      <meshStandardMaterial color="#5fb354" flatShading />
    </mesh>
  </group>
);

export const Demo3D: React.FC = () => {
  const {width, height} = useVideoConfig();

  return (
    <AbsoluteFill style={{background: 'linear-gradient(#5db9f5, #d8f1ff)'}}>
      <ThreeCanvas width={width} height={height} shadows camera={{fov: 45}}>
        <OrbitCamera />
        <ambientLight intensity={1.2} />
        <directionalLight castShadow position={[5, 9, 6]} intensity={2.5} />
        <mesh receiveShadow position={[0, -0.15, 0]}>
          <boxGeometry args={[6, 0.3, 6]} />
          <meshStandardMaterial color="#8fd16a" />
        </mesh>
        <mesh position={[0, -1.05, 0]}>
          <boxGeometry args={[6, 1.5, 6]} />
          <meshStandardMaterial color="#a86f43" />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.9, 0]}>
          <boxGeometry args={[2.2, 1.8, 2]} />
          <meshStandardMaterial color="#fff3dc" />
        </mesh>
        <mesh castShadow position={[0, 2.4, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[2, 1.2, 4]} />
          <meshStandardMaterial color="#e2653f" />
        </mesh>
        <mesh position={[0, 0.55, 1.01]}>
          <boxGeometry args={[0.55, 1.1, 0.06]} />
          <meshStandardMaterial color="#7a4a2b" />
        </mesh>
        <Tree position={[-2.1, 0, 1]} />
        <Tree position={[2.1, 0, -0.8]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

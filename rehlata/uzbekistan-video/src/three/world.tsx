import React, {useMemo} from 'react';
import {random} from 'remotion';
import * as THREE from 'three';
import {ArchWall, Box, C, Cyl, Dome, Madrasa, mat, Minaret, People, Trees, Cars, V3} from './kit';

/* ================= Registan square, Samarkand ================= */
export const Registan: React.FC<{night?: number; snow?: number}> = ({night = 0, snow = 0}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mat(snow ? C.snow : '#3a3530', {flat: false, rough: snow ? 0.9 : 0.35})}>
      <planeGeometry args={[600, 600]} />
    </mesh>
    {/* sunken plaza tiles */}
    <Box size={[46, 0.3, 40]} color={snow ? '#eef2f6' : '#7d6c5a'} position={[0, 0.15, -6]} m={mat(snow ? '#eef2f6' : '#6e5e4e', {flat: false, rough: snow ? 0.9 : 0.25, metal: snow ? 0 : 0.2})} />
    {/* fence along the front */}
    {new Array(23).fill(0).map((_, i) => (
      <Box key={i} size={[0.15, 1.1, 0.15]} color="#222" position={[-22 + i * 2, 0.7, 14]} />
    ))}
    <Box size={[46, 0.12, 0.12]} color="#222" position={[0, 1.2, 14]} />
    {/* Tilla-Kari (back) */}
    <Madrasa w={44} h={17} night={night} snow={snow} dome="plain" domeSide={-15} position={[0, 0, -30]} />
    {/* Ulugbek (left, facing right) */}
    <Madrasa w={38} h={21} night={night} snow={snow} position={[-26, 0, -6]} rotation={[0, Math.PI / 2, 0]} />
    {/* Sher-Dor (right, facing left) with ribbed dome */}
    <Madrasa w={38} h={21} night={night} snow={snow} dome="ribbed" domeSide={-12} position={[26, 0, -6]} rotation={[0, -Math.PI / 2, 0]} />
    {night > 0 && (
      <>
        <pointLight position={[0, 6, -18]} color="#ffb860" intensity={night * 900} distance={60} decay={2} />
        <pointLight position={[-14, 6, -6]} color="#ffb860" intensity={night * 700} distance={50} decay={2} />
        <pointLight position={[14, 6, -6]} color="#ffb860" intensity={night * 700} distance={50} decay={2} />
      </>
    )}
    <People area={[-14, 14, -14, 8]} n={14} seed="rp" />
  </group>
);

export const Snowman: React.FC<{position: V3; scale?: number}> = ({position, scale = 1}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 1.1, 0]} material={mat(C.snow, {flat: false})}>
      <sphereGeometry args={[1.2, 16, 12]} />
    </mesh>
    <mesh position={[0, 2.7, 0]} material={mat(C.snow, {flat: false})}>
      <sphereGeometry args={[0.8, 16, 12]} />
    </mesh>
    <mesh position={[0, 3.8, 0]} material={mat(C.snow, {flat: false})}>
      <sphereGeometry args={[0.55, 16, 12]} />
    </mesh>
    <mesh position={[0, 3.8, 0.6]} rotation={[Math.PI / 2, 0, 0]} material={mat('#f0603f')}>
      <coneGeometry args={[0.1, 0.5, 8]} />
    </mesh>
    <Cyl rt={0.62} rb={0.62} h={0.18} color="#d8344a" position={[0, 3.3, 0]} />
    {[-0.2, 0.2].map((x) => (
      <mesh key={x} position={[x, 3.95, 0.48]} material={mat('#222')}>
        <sphereGeometry args={[0.07, 8, 6]} />
      </mesh>
    ))}
  </group>
);

/* ================= Minor mosque, Tashkent ================= */
export const MinorMosque: React.FC<{snow?: number}> = ({snow = 0.6}) => {
  const W = C.marble;
  const tile = C.tileLight;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat(snow ? '#e9eef2' : '#6f8f5a', {flat: false})}>
        <planeGeometry args={[800, 800]} />
      </mesh>
      {/* main hall */}
      <Box size={[36, 7, 24]} color={W} position={[0, 3.5, -2]} />
      <Box size={[36.4, 0.6, 24.4]} color={tile} position={[0, 7.2, -2]} />
      <Box size={[36.6, 0.25, 24.6]} color={C.snow} position={[0, 7.6, -2]} visible={snow > 0} />
      <ArchWall w={36} h={6} d={0.6} color={W} inner={tile} openings={new Array(11).fill(0).map((_, i) => [-15 + i * 3, 0.4, 1.6, 4.6] as [number, number, number, number])} position={[0, 0, 10]} />
      {/* portal */}
      <ArchWall w={10} h={13} d={1.6} color={W} inner="#1b4f8c" openings={[[0, 0, 5, 10]]} position={[0, 0, 10.2]} />
      <ArchWall w={7.4} h={11.6} d={0.2} color={tile} openings={[[0, 0, 5.4, 10.3]]} position={[0, 0, 11.85]} />
      <Box size={[10.2, 0.3, 1.8]} color={C.snow} position={[0, 13.1, 11]} visible={snow > 0} />
      {/* domes */}
      <Dome r={5.2} color="#2479c9" drum={3.2} drumColor={W} position={[0, 7, -5]} seg={28} snow={snow} />
      <Dome r={2.6} color="#2479c9" drum={1.6} drumColor={W} position={[-10, 7, 3]} seg={24} snow={snow} />
      <Dome r={2.6} color="#2479c9" drum={1.6} drumColor={W} position={[10, 7, 3]} seg={24} snow={snow} />
      {[-14, 14].map((x) => (
        <Dome key={x} r={1.2} color="#2479c9" drum={0.8} drumColor={W} position={[x, 7, -10]} seg={18} snow={snow} />
      ))}
      {/* minarets */}
      {[-21, 21].map((x) => (
        <Minaret key={x} h={34} r={1.4} color={W} band="#d9d2c2" cap="#2479c9" position={[x, 0, 11]} snow={snow} />
      ))}
      {/* garden */}
      <Box size={[44, 0.2, 30]} color="#d8d3ca" position={[0, 0.1, 27]} />
      {[
        [-12, 20],
        [12, 20],
        [-12, 32],
        [-1, 32],
      ].map(([x, z], i) => (
        <group key={i}>
          <Box size={[9, 0.5, 7]} color="#4f8a55" position={[x, 0.35, z]} />
          <Box size={[9.05, 0.12, 7.05]} color={C.snow} position={[x, 0.66, z]} visible={snow > 0} />
        </group>
      ))}
      <Cyl rt={2.4} rb={2.4} h={0.4} color={tile} position={[0, 0.3, 24]} seg={28} />
      {/* small domed pavilion */}
      <group position={[10, 0, 31]}>
        <Box size={[6, 6, 6]} color={W} position={[0, 3, 0]} />
        <ArchWall w={4} h={5.5} d={0.4} color={W} inner={tile} openings={[[0, 0, 2.2, 4.4]]} position={[0, 0, 3]} />
        <Dome r={2.7} color="#2479c9" drum={1.8} drumColor={W} position={[0, 6, 0]} snow={snow} />
      </group>
      <Trees area={[-60, 60, -60, -18]} n={90} seed="mt" snow={snow} />
      <Trees area={[-70, -26, -10, 40]} n={30} seed="ml" snow={snow} />
      <Trees area={[26, 70, -10, 40]} n={30} seed="mr" snow={snow} />
      {/* road */}
      <Box size={[400, 0.1, 16]} color="#4a4f55" position={[0, 0.06, 50]} />
      {[-6, 6].map((z) => (
        <Box key={z} size={[400, 0.12, 0.25]} color="#d9d9d9" position={[0, 0.08, 50 + z * 0.0]} visible={z < 0} />
      ))}
      <Cars z={50} lanes={[-5, -2, 2, 5]} n={22} seed="mc" range={[-120, 120]} speed={0.35} />
      <People area={[-15, 15, 16, 40]} n={12} seed="mp" walk={0.02} />
    </group>
  );
};

/* ================= Kalyan minaret, Bukhara ================= */
export const Kalyan: React.FC<{snow?: number}> = ({snow = 1}) => {
  const rings = useMemo(() => new Array(14).fill(0).map((_, i) => i), []);
  const H = 46;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat(C.snow, {flat: false})}>
        <planeGeometry args={[600, 600]} />
      </mesh>
      <Cyl rt={4.1} rb={5.2} h={H} color={C.brick} position={[0, H / 2, 0]} seg={24} />
      {rings.map((i) => {
        const y = 3 + i * 3;
        const r = 5.2 - (1.1 * y) / H + 0.08;
        return <Cyl key={i} rt={r} rb={r} h={i % 3 === 0 ? 0.9 : 0.35} color={i % 3 === 0 ? '#9c7040' : '#b3854f'} position={[0, y, 0]} seg={24} />;
      })}
      <Cyl rt={4.25} rb={4.25} h={1.1} color={C.turq} position={[0, H - 4, 0]} seg={24} />
      {/* rotunda with 16 arches */}
      <Cyl rt={4.9} rb={4.1} h={1.5} color={C.brick} position={[0, H + 0.7, 0]} seg={24} />
      <Cyl rt={4.4} rb={4.4} h={4.2} color={C.brick} position={[0, H + 3.5, 0]} seg={24} />
      {new Array(16).fill(0).map((_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <Box key={i} size={[1.1, 2.8, 0.4]} color="#2a1d16" position={[Math.sin(a) * 4.35, H + 3.5, Math.cos(a) * 4.35]} rotation={[0, a, 0]} />;
      })}
      <Cyl rt={4.9} rb={4.5} h={1.2} color="#a87b48" position={[0, H + 6.2, 0]} seg={24} />
      <Cyl rt={3.4} rb={3.4} h={0.8} color={C.snow} position={[0, H + 7.0, 0]} seg={24} visible={snow > 0} />
      {/* Kalyan mosque portal + dome beside */}
      <group position={[22, 0, -8]} rotation={[0, -0.35, 0]}>
        <ArchWall w={16} h={22} d={2} color={C.sand} inner="#21406e" openings={[[0, 0, 8.5, 17]]} />
        <ArchWall w={12} h={19.5} d={0.3} color={C.tile} openings={[[0, 0, 9, 17.5]]} position={[0, 0, 2.1]} />
        <Box size={[16.2, 0.5, 2.4]} color={C.snow} position={[0, 22.1, 1]} />
        <Box size={[40, 12, 30]} color={C.sandDark} position={[10, 6, -16]} />
        <Dome r={7} color={C.turq} drum={5} drumColor={C.sand} position={[12, 12, -20]} snow={snow} seg={32} />
      </group>
      <group position={[-20, 0, -6]} rotation={[0, 0.4, 0]}>
        <Box size={[24, 9, 16]} color={C.sandDark} position={[0, 4.5, -4]} />
        <ArchWall w={24} h={9} d={0.8} color={C.sand} inner="#3a2a20" openings={new Array(5).fill(0).map((_, i) => [-9.6 + i * 4.8, 0.5, 2.8, 6.8] as [number, number, number, number])} position={[0, 0, 4]} />
        <Box size={[24.2, 0.4, 16.2]} color={C.snow} position={[0, 9.2, -4]} />
      </group>
      <People area={[-12, 14, 8, 26]} n={10} seed="kp" walk={0.015} />
      <Trees area={[-80, 80, -90, -40]} n={50} seed="kt" snow={1} color="#3a5a4a" />
    </group>
  );
};

/* ================= Imam Bukhari mausoleum ================= */
export const BukhariMausoleum: React.FC<{snow?: number}> = ({snow = 0.5}) => {
  const M = '#f4f2ee';
  const pat = '#7d97b0';
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat(snow ? '#eef2f5' : '#d9d5cc', {flat: false})}>
        <planeGeometry args={[600, 600]} />
      </mesh>
      <Box size={[30, 0.6, 30]} color="#e7e3db" position={[0, 0.3, 0]} />
      <Box size={[16, 1.2, 16]} color="#d5d0c6" position={[0, 0.9, 0]} />
      <group position={[0, 1.5, 0]}>
        <Box size={[13.6, 13, 13.6]} color={M} position={[0, 6.5, 0]} />
        {[0, 1, 2, 3].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
            <ArchWall w={14} h={13.4} d={0.6} color={M} inner="#5d7891" openings={[[0, 0, 6, 10.6]]} position={[0, 0, 6.8]} />
            <ArchWall w={9.4} h={11.8} d={0.15} color={pat} openings={[[0, 0, 7, 11]]} position={[0, 0, 7.42]} />
            <Box size={[14, 0.5, 0.2]} color={pat} position={[0, 12.6, 7.45]} />
            {[-5.6, 5.6].map((x) => (
              <Box key={x} size={[0.5, 12, 0.2]} color={pat} position={[x, 6.6, 7.45]} />
            ))}
          </group>
        ))}
        <Box size={[14.2, 0.35, 14.2]} color={C.snow} position={[0, 13.5, 0]} visible={snow > 0} />
        <Dome r={5.4} color="#2a9d9a" drum={3.4} drumColor={M} position={[0, 13, 0]} seg={30} snow={snow} />
      </group>
      {/* surrounding courtyard walls */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box size={[60, 5, 2]} color="#efe9df" position={[0, 2.5, s * 34]} visible={s < 0} />
          <Box size={[2, 5, 70]} color="#efe9df" position={[s * 30, 2.5, 0]} />
        </group>
      ))}
      <Trees area={[-28, 28, -32, 32]} n={40} seed="bt" snow={snow} avoid={(x, z) => Math.abs(x) < 17 && Math.abs(z) < 17} />
      <People area={[-12, 12, 10, 20]} n={8} seed="bp" walk={0.015} />
    </group>
  );
};

/* ================= Tashkent TV tower ================= */
const Leg: React.FC<{from: V3; to: V3; r: number; color: string}> = ({from, to, r, color}) => {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const len = a.distanceTo(b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return (
    <mesh position={mid} quaternion={q} material={mat(color, {flat: false, rough: 0.5})}>
      <cylinderGeometry args={[r * 0.8, r, len, 14]} />
    </mesh>
  );
};

export const TVTower: React.FC = () => {
  const city = useMemo(() => {
    const n = 700;
    const g = new THREE.BoxGeometry(1, 1, 1);
    const cols = ['#d8d2c6', '#c9c2b5', '#b9b3a8', '#e5e0d6', '#9aa4ae'];
    const meshes = cols.map((c) => new THREE.InstancedMesh(g, mat(c), n));
    const counts = cols.map(() => 0);
    const m = new THREE.Matrix4();
    for (let i = 0; i < n * 2; i++) {
      const ang = random('ca' + i) * Math.PI * 2;
      const rad = 35 + random('cr' + i) * 320;
      const x = Math.sin(ang) * rad;
      const z = Math.cos(ang) * rad;
      if (Math.abs(x + 20) < 6) continue; // avenue
      const h = 3 + Math.pow(random('ch' + i), 3) * 40;
      const w = 4 + random('cw' + i) * 10;
      const k = i % cols.length;
      if (counts[k] >= n) continue;
      m.compose(new THREE.Vector3(x, h / 2, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, random('cy' + i) * 0.4, 0)), new THREE.Vector3(w, h, w * (0.6 + random('cd' + i))));
      meshes[k].setMatrixAt(counts[k]++, m);
    }
    meshes.forEach((me, i) => (me.count = counts[i]));
    return meshes;
  }, []);
  const legs: V3[] = [0, 1, 2].map((i) => {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    return [Math.sin(a) * 15, 0, Math.cos(a) * 15];
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat('#7a9a62', {flat: false})}>
        <planeGeometry args={[1400, 1400]} />
      </mesh>
      <Box size={[12, 0.1, 900]} color="#55595f" position={[-20, 0.06, 0]} />
      <Cyl rt={16} rb={16} h={0.6} color="#e8e4dc" position={[0, 0.3, 0]} seg={40} />
      {city.map((c, i) => (
        <primitive key={i} object={c} />
      ))}
      <Trees area={[-120, 120, -120, 120]} n={260} seed="tt" color="#4f7a45" avoid={(x, z) => Math.hypot(x, z) < 20 || Math.abs(x + 20) < 7} />
      {/* shaft */}
      <Cyl rt={1.0} rb={1.3} h={80} color="#3c5f97" position={[0, 40, 0]} seg={16} />
      {legs.map((p, i) => (
        <Leg key={i} from={p} to={[p[0] * 0.08, 30, p[2] * 0.08]} r={1.2} color="#efeeea" />
      ))}
      <Cyl rt={2.2} rb={1.4} h={5} color="#efeeea" position={[0, 31, 0]} seg={20} />
      <Cyl rt={3.4} rb={3.2} h={3.2} color="#2f4f86" position={[0, 35, 0]} seg={24} />
      <Cyl rt={3.5} rb={3.5} h={1.1} color="#2aa7a0" position={[0, 34.6, 0]} seg={24} />
      <Cyl rt={1.6} rb={3.3} h={1.8} color="#efeeea" position={[0, 37.4, 0]} seg={24} />
      <Cyl rt={2.9} rb={2.9} h={3.6} color="#c9b78f" position={[0, 62, 0]} seg={24} />
      <Cyl rt={3.1} rb={3.1} h={0.6} color="#3c5f97" position={[0, 64, 0]} seg={24} />
      <Cyl rt={0.5} rb={0.9} h={30} color="#dcdcdc" position={[0, 80, 0]} seg={10} />
      <Cyl rt={0.18} rb={0.3} h={14} color="#e8e8e8" position={[0, 101, 0]} seg={8} />
    </group>
  );
};

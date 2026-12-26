import * as THREE from 'three';
import {Builder} from './builder';

const MARBLE = '#e9e4da';
const GOLD = '#ffb02e';

export const PLACES = {
  gambir: {x: 390, z: 132},
  istiqlal: {x: 417, z: -624},
  istana: {x: -326, z: -583},
  museum: {x: -560, z: 85},
  monas: {x: 0, z: 0},
};

export const landmarks = () => {
  const b = new Builder();

  // ---- Monas: 132 m obelisk, 45 m wide cup at 17 m, flame on an 11 m platform
  b.group([1, 0, 1], 0, () => {
    b.square([[24, 0], [24, 1.2], [20, 1.2], [20, 2.4], [15, 2.4], [15, 3.4], [0, 3.4]], {c: '#b9b2a6', lit: 0.5, top: 0.6});
    b.square([[9, 3.4], [8.2, 6], [9, 9], [12.5, 12.5], [18.5, 15.6], [22.5, 17]], {c: MARBLE, lit: 0.9, top: 1.0});
    b.square([[22.5, 17], [22.5, 19.4], [21.6, 19.4], [21.6, 18.2], [5, 18.2]], {c: MARBLE, lit: 0.8, top: 0.8});
    for (let i = 0; i < 4; i++)
      b.group([0, 0, 0], (i * Math.PI) / 2, () => {
        for (let k = -3; k <= 3; k++) b.box(0.5, 0.15, 0.1, k * 5.6, 18.4, 22.55, {c: '#ffe2ac', glow: 2, lit: 0, edge: false});
        b.box(4.2, 5, 0.3, 0, 3.4, 8.7, {c: '#ffcf86', glow: 0.9, lit: 0, edge: false});
      });
    const ob: [number, number][] = [];
    for (let i = 0; i <= 14; i++) {
      const v = i / 14;
      ob.push([2.35 + 5.0 * Math.pow(1 - v, 2.6), 18 + v * 96]);
    }
    b.square(ob, {c: MARBLE, lit: 1.25, top: 0.62});
    for (let i = 0; i < 4; i++)
      b.group([0, 0, 0], (i * Math.PI) / 2, () => {
        for (const sx of [-0.5, 0.5])
          b.add(new THREE.BoxGeometry(0.12, 92, 0.14), {at: [sx * 2.2, 66, 4.0], rot: [-0.022, 0, 0], c: '#8f897c', lit: 0.5, edge: false});
      });
    b.square([[2.4, 112], [3.2, 114], [5.5, 115.4], [5.5, 118], [5.2, 118], [5.2, 117], [0, 117]], {c: MARBLE, lit: 1.0, top: 1.2});
    b.square([[5.55, 116.2], [5.55, 116.7]], {c: '#ffe2ac', glow: 1.6, lit: 0, edge: false});
    // flame: twisted, faceted gold
    const fl = new THREE.LatheGeometry(
      [[1.6, 0], [2.6, 1.6], [3.1, 3.6], [2.9, 6], [2.2, 8.6], [1.3, 11], [0.55, 13], [0.02, 14.6]].map(([r, y]) => new THREE.Vector2(r, y)),
      18,
    );
    const p = fl.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const a = Math.atan2(z, x) + y * 0.16;
      const r = Math.hypot(x, z) * (1 + 0.16 * Math.sin(a * 6 + y * 0.5));
      p.setXYZ(i, Math.cos(a) * r + Math.sin(y * 0.35) * 0.35, y, Math.sin(a) * r);
    }
    const ff = fl.toNonIndexed();
    ff.computeVertexNormals();
    b.add(ff, {at: [0, 117.2, 0], c: '#ff9a1a', lit: 1.7, top: 1.0, glow: 0.22, edge: 24});
  });

  // ---- Masjid Istiqlal: 45 m dome, column-screen block, 66 m minaret + spire
  b.group([416, 0, -623], -0.405, () => {
    b.box(76, 1.2, 76, 0, 0, 0, {c: '#a7a39a', lit: 0.5});
    b.box(66, 20, 66, 0, 1.2, 0, {c: '#ffca82', glow: 0.32, lit: 0.1, edge: false});
    b.box(78, 1.6, 78, 0, 21, 0, {c: MARBLE, lit: 0.9});
    b.box(78, 0.9, 78, 0, 11, 0, {c: MARBLE, lit: 0.9});
    for (let i = 0; i < 4; i++)
      b.group([0, 0, 0], (i * Math.PI) / 2, () => {
        for (let k = -9; k <= 9; k++) b.box(0.9, 20, 1.8, k * 4.1, 1.2, 38, {c: MARBLE, lit: 1.15, top: 0.5});
        for (let k = -36; k <= 36; k++) b.box(0.16, 9, 0.3, k * 1.02, 12, 35.2, {c: '#d8d2c4', lit: 0.7, edge: false});
        for (let k = -9; k < 9; k++) b.box(3.2, 0.4, 0.3, (k + 0.5) * 4.1, 7, 35.5, {c: '#d8d2c4', lit: 0.8, edge: false});
      });
    b.box(50, 2.4, 50, 0, 22.6, 0, {c: MARBLE, lit: 0.8});
    b.cyl(23.4, 23, 3, 0, 25, 0, {c: MARBLE, lit: 1, n: 48, edge: 60});
    b.cyl(23.1, 23.1, 1.3, 0, 26, 0, {c: '#ffd694', glow: 1.0, lit: 0, n: 48, edge: false});
    b.add(new THREE.SphereGeometry(22.6, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), {at: [0, 28, 0], c: '#eef1f0', lit: 1.05, top: 0.42, edge: 4});
    b.cyl(0.35, 0.1, 15, 0, 50, 0, {c: '#dfe6e6', lit: 0.9, top: 0.9});
    b.add(new THREE.TorusGeometry(1.7, 0.22, 6, 20, 4.6), {at: [0, 65.5, 0], rot: [0, 0, -0.7], c: GOLD, glow: 0.8, edge: 60});
  });
  b.group([452, 0, -492], 0, () => {
    b.cyl(2.7, 2.5, 66, 0, 0, 0, {c: MARBLE, lit: 1.2, top: 0.6, n: 12, edge: 20});
    for (let y = 8; y < 66; y += 9.5) b.cyl(3.4, 3.4, 0.8, 0, y, 0, {c: MARBLE, lit: 1, n: 12, edge: 40});
    b.cyl(1.5, 0.15, 30, 0, 66, 0, {c: '#dfe6e6', lit: 0.8, top: 0.8, n: 8});
  });

  // ---- Istana Merdeka: white neoclassical palace facing south, towards Monas
  b.group([-326, 0, -575], 0, () => {
    b.box(70, 1.6, 48, 0, 0, 0, {c: '#cfcabf', lit: 0.8});
    b.box(64, 11.5, 40, 0, 1.6, -3, {c: '#f4f0e6', lit: 1.0, top: 0.55});
    b.box(68, 1.4, 46, 0, 13.1, -1, {c: '#ffffff', lit: 1.0});
    b.box(62, 2.2, 38, 0, 14.5, -3, {c: '#f4f0e6', lit: 0.7});
    b.add(new THREE.ConeGeometry(30, 6, 4, 1), {at: [0, 19, -4], rot: [0, Math.PI / 4, 0], s: [1.35, 1, 0.8], c: '#6d4436', lit: 0.25});
    for (let k = -8; k <= 8; k++) {
      const x = k * 3.9;
      if (Math.abs(k) > 2) {
        b.box(1.9, 5.6, 0.3, x, 3.4, 17.1, {c: '#ffd08a', glow: 0.95, lit: 0});
        b.add(new THREE.CylinderGeometry(0.95, 0.95, 0.3, 14), {at: [x, 9, 17.1], rot: [Math.PI / 2, 0, 0], c: '#ffd08a', glow: 0.95, lit: 0});
      } else b.box(2.3, 7.4, 0.3, x, 1.8, 17.1, {c: '#ffdca6', glow: 1.15, lit: 0});
    }
    for (let k = -3; k <= 3; k++)
      if (k !== 0) {
        b.cyl(0.78, 0.64, 10.6, (k - Math.sign(k) * 0.5) * 5.2, 1.6, 25, {c: '#ffffff', lit: 1.35, top: 0.8, n: 20, edge: 50});
        b.box(1.9, 0.6, 1.9, (k - Math.sign(k) * 0.5) * 5.2, 12, 25, {c: '#ffffff', lit: 1});
      }
    b.box(31, 1.8, 9.5, 0, 12.6, 21.5, {c: '#ffffff', lit: 1.1, top: 1});
    const tri = new THREE.Shape([new THREE.Vector2(-15.5, 0), new THREE.Vector2(15.5, 0), new THREE.Vector2(0, 5)]);
    b.add(new THREE.ExtrudeGeometry(tri, {depth: 9, bevelEnabled: false}), {at: [0, 14.4, 17], c: '#ffffff', lit: 0.95, top: 0.8});
    for (let k = 0; k < 6; k++) b.box(30 + k * 1.2, 0.27, 1, 0, 1.35 - k * 0.27, 27 + k * 0.8, {c: '#e3ded3', lit: 0.8, edge: false});
    b.cyl(8, 8, 0.7, 0, 0, 62, {c: '#d9d4c9', lit: 0.8, n: 32, edge: 50});
    b.cyl(0.3, 0.1, 5, 0, 0.7, 62, {c: '#cfe6ff', glow: 1.3, lit: 0, edge: false});
    for (let k = -34; k <= 34; k++) if (Math.abs(k) > 3) b.box(0.12, 2.6, 0.12, k * 1.7, 0, 104, {c: '#e8e4da', lit: 0.5, edge: false});
    for (const y of [0.4, 2.2]) for (const sx of [-1, 1]) b.box(52, 0.12, 0.12, sx * 32, y, 104, {c: '#e8e4da', lit: 0.5});
    for (const sx of [-1, 1]) b.box(1.6, 4.2, 1.6, sx * 5.5, 0, 104, {c: '#ffffff', lit: 0.9});
  });

  // ---- Museum Nasional: Doric front facing east, bronze elephant in the forecourt
  b.group([-560, 0, 85], Math.PI / 2, () => {
    b.box(118, 1.4, 52, 0, 0, -4, {c: '#cfcabf', lit: 0.8});
    b.box(116, 9.5, 46, 0, 1.4, -8, {c: '#f1ede2', lit: 0.95, top: 0.5});
    b.box(118, 1.4, 50, 0, 10.9, -7, {c: '#ffffff', lit: 0.8});
    for (let k = -13; k <= 13; k++)
      if (Math.abs(k) > 3) b.box(1.7, 5.4, 0.3, k * 4.1, 3, 15.1, {c: '#ffd08a', glow: 0.8, lit: 0});
    b.box(22, 9.2, 0.3, 0, 1.4, 15.1, {c: '#ffd9a0', glow: 0.75, lit: 0, edge: false});
    for (let k = 0; k < 8; k++) {
      b.cyl(0.85, 0.68, 9.2, (k - 3.5) * 3.3, 1.4, 23, {c: '#ffffff', lit: 1.35, top: 0.8, n: 18, edge: 50});
      b.box(2, 0.5, 2, (k - 3.5) * 3.3, 10.4, 23, {c: '#ffffff', lit: 1});
    }
    b.box(28.5, 1.7, 9.5, 0, 10.9, 19.6, {c: '#ffffff', lit: 1.1, top: 1});
    const tri = new THREE.Shape([new THREE.Vector2(-14.2, 0), new THREE.Vector2(14.2, 0), new THREE.Vector2(0, 5.2)]);
    b.add(new THREE.ExtrudeGeometry(tri, {depth: 9, bevelEnabled: false}), {at: [0, 12.6, 15.4], c: '#ffffff', lit: 0.95, top: 0.8});
    for (let k = 0; k < 5; k++) b.box(27, 0.28, 1, 0, 1.1 - k * 0.28, 25 + k * 0.8, {c: '#e3ded3', lit: 0.8, edge: false});
  });
  b.group([-512, 0, 85], 0, () => {
    b.box(5.6, 0.5, 3.6, 0, 0, 0, {c: '#d9d4c9', lit: 0.8});
    b.box(4.4, 2.2, 2.4, 0, 0.5, 0, {c: '#efeadf', lit: 1, top: 0.7});
    b.box(4.8, 0.25, 2.8, 0, 2.7, 0, {c: '#ffffff', lit: 0.9});
    const br = {c: '#6e4a24', lit: 1.15, top: 0.6, edge: 40 as const};
    const ball = (x: number, y: number, z: number, sx: number, sy: number, sz: number) =>
      b.add(new THREE.IcosahedronGeometry(1, 3), {...br, edge: 14, at: [x, y, z], s: [sx, sy, sz]});
    ball(-0.25, 4.75, 0, 1.5, 0.98, 0.86);
    ball(1.35, 5.25, 0, 0.72, 0.8, 0.62);
    ball(1.7, 5.75, 0, 0.42, 0.4, 0.44);
    for (const sz of [-1, 1]) {
      b.add(new THREE.CylinderGeometry(0.85, 0.85, 0.09, 18), {...br, at: [1.02, 5.2, sz * 0.8], rot: [Math.PI / 2, 0, sz * 0.5], s: [0.75, 1, 1.05]});
      for (const x of [-1.15, 0.65]) {
        b.cyl(0.3, 0.38, 1.7, x, 2.95, sz * 0.46, {...br, n: 12});
        b.cyl(0.36, 0.33, 0.25, x, 2.95, sz * 0.46, {...br, n: 12});
      }
      b.limb([1.85, 4.85, sz * 0.32], [2.55, 4.65, sz * 0.4], 0.075, {c: '#fff3d8', lit: 1});
    }
    const tr: [number, number, number][] = [[1.95, 5.2, 0], [2.3, 4.6, 0], [2.35, 3.95, 0], [2.3, 3.5, 0], [2.55, 3.2, 0]];
    tr.slice(1).forEach((q, i) => b.limb(tr[i], q, 0.27 - i * 0.045, br));
    b.limb([-1.7, 5, 0], [-1.95, 3.9, 0], 0.06, br);
  });

  // ---- Stasiun Gambir: elevated tracks under big green pitched roofs
  b.group([383, 0, 133], 0.285, () => {
    for (const s of [-1, 1]) b.box(17, 1.3, 360, 0, 9.6, s * 256, {c: '#b7b4ac', lit: 0.35, hero: 0.4});
    for (let z = -430; z <= 430; z += 22) if (Math.abs(z) > 78) b.box(3, 9.6, 2, 0, 0, z, {c: '#a5a29a', lit: 0.45, hero: 0.4});
    b.box(40, 9, 152, 0, 0, 0, {c: '#2f6f52', lit: 0.5, edge: 28});
    for (let k = -18; k <= 18; k++) {
      b.box(0.3, 6.4, 3.2, 20.1, 1, k * 4.1, {c: '#ffdca0', glow: 0.8, lit: 0, edge: false});
      b.box(1, 9, 0.7, 20.8, 0, k * 4.1 + 2.05, {c: '#43b184', lit: 1.1, top: 0.7});
    }
    b.box(46, 1.2, 158, 0, 9, 0, {c: '#d9d6cc', lit: 0.8});
    b.box(9, 0.8, 70, 26, 6.4, 0, {c: '#43b184', lit: 0.9, top: 0.9});
    for (let k = -4; k <= 4; k++) b.cyl(0.35, 0.35, 6.4, 29.5, 0, k * 8.3, {c: '#e8e4da', lit: 1, n: 10, edge: 60});
    for (let k = -9; k <= 9; k++) for (const s of [-1, 1]) b.box(0.8, 9, 0.8, s * 19, 10.2, k * 8, {c: '#43b184', lit: 1, top: 0.8});
    b.box(37, 0.2, 148, 0, 18.4, 0, {c: '#fff0cf', glow: 0.75, lit: 0, edge: false});
    // joglo-like roofs, three bays
    for (const z of [-51, 0, 51]) {
      const big = z === 0 ? 1.18 : 1;
      b.add(new THREE.CylinderGeometry(0.45, 1, 1, 4, 1), {at: [0, 21.5, z], rot: [0, Math.PI / 4, 0], s: [33 * big, 6, 38 * big], c: '#1f8a5f', lit: 0.65, top: 0.4});
      b.add(new THREE.CylinderGeometry(0.06, 1, 1, 4, 1), {at: [0, 28.5 * 1.0 + (big - 1) * 6, z], rot: [0, Math.PI / 4, 0], s: [14 * big, 9 * big, 17 * big], c: '#27a673', lit: 0.8, top: 0.45});
    }
  });
  return b;
};

export const train = () => {
  const b = new Builder();
  for (let k = 0; k < 8; k++) {
    b.box(3, 3.4, 19.4, 0, 0, k * 20, {c: '#d8dde2', lit: 0.6, hero: 0.6});
    b.box(3.06, 1.1, 17.6, 0, 1.6, k * 20, {c: '#ffe9bf', glow: 1.3, lit: 0, edge: false});
    b.box(3.08, 0.35, 19.4, 0, 0.8, k * 20, {c: '#ff7a2b', lit: 0.9, edge: false});
  }
  return b;
};

const G = '#0f9a5a';

/** Motorbike facing -z. Origin on the ground between the wheels. */
const bike = (b: Builder) => {
  for (const z of [-0.66, 0.62]) {
    b.add(new THREE.TorusGeometry(0.27, 0.065, 8, 22), {at: [0, 0.33, z], rot: [0, Math.PI / 2, 0], c: '#15171a', lit: 0.4, edge: false});
    b.add(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 12), {at: [0, 0.33, z], rot: [0, 0, Math.PI / 2], c: '#9aa3ab', lit: 0.5, edge: false});
  }
  b.limb([0, 0.35, -0.66], [0, 0.98, -0.42], 0.04, {c: '#a7b0b8'});
  b.limb([0, 0.5, -0.32], [0, 0.55, 0.4], 0.12, {c: '#23272d'});
  b.limb([0, 0.62, -0.42], [0, 0.42, -0.1], 0.13, {c: G});
  b.box(0.24, 0.14, 0.82, 0, 0.74, 0.3, {c: '#101215', lit: 0.4, edge: false});
  b.box(0.2, 0.2, 0.6, 0, 0.56, 0.38, {c: G, lit: 0.6, edge: false});
  b.limb([-0.3, 1.02, -0.38], [0.3, 1.02, -0.38], 0.025, {c: '#2b3036'});
  b.box(0.2, 0.26, 0.12, 0, 0.86, -0.54, {c: G, lit: 0.6, edge: false});
  b.add(new THREE.SphereGeometry(0.075, 12, 8), {at: [0, 0.9, -0.61], c: '#fff6dd', glow: 5, edge: false});
  b.box(0.16, 0.07, 0.04, 0, 0.7, 0.73, {c: '#ff2a1c', glow: 3.4, lit: 0, edge: false});
  b.limb([0.14, 0.34, 0.1], [0.16, 0.4, 0.75], 0.05, {c: '#8b949c'});
  // delivery box
  b.box(0.56, 0.52, 0.5, 0, 0.86, 0.56, {c: G, lit: 0.7, glow: 0.12, edge: false});
  b.box(0.58, 0.05, 0.52, 0, 1.2, 0.56, {c: '#eafff3', lit: 0.8, glow: 0.2, edge: false});
};

const head = (b: Builder, y: number, z: number) => {
  const E = {edge: false as const, hero: 0.8};
  // face, open-face helmet shell, dark visor, chin strap
  b.add(new THREE.SphereGeometry(0.112, 20, 16), {...E, at: [0, y - 0.035, z - 0.03], s: [0.92, 1.12, 1], c: '#b07a52', lit: 0.3});
  b.add(new THREE.SphereGeometry(0.158, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), {...E, at: [0, y, z], rot: [0.12, 0, 0], s: [1, 1.08, 1.12], c: G, lit: 0.6});
  b.add(new THREE.SphereGeometry(0.156, 24, 14, Math.PI * 1.0, Math.PI, Math.PI * 0.4, Math.PI * 0.38), {...E, at: [0, y, z + 0.012], s: [1, 1.05, 1.08], rot: [0, Math.PI, 0], c: G, lit: 0.5});
  b.add(new THREE.SphereGeometry(0.163, 24, 10, Math.PI * 1.14, Math.PI * 0.72, Math.PI * 0.34, Math.PI * 0.24), {...E, at: [0, y, z - 0.01], s: [1, 1.05, 1.12], c: '#0a0d12', lit: 0.15});
  b.add(new THREE.TorusGeometry(0.16, 0.009, 6, 28), {...E, at: [0, y + 0.045, z - 0.004], rot: [Math.PI / 2, 0, 0], s: [1, 1.12, 1], c: '#eafff3', lit: 0.7, glow: 0.2});
};

export const riding = () => {
  const b = new Builder();
  bike(b);
  b.limb([0, 0.95, 0.12], [0, 1.36, -0.02], 0.165, {c: G, lit: 0.6});
  b.box(0.36, 0.05, 0.34, 0, 1.12, 0.05, {c: '#eafff3', glow: 0.35, edge: false});
  for (const s of [-1, 1]) {
    b.limb([s * 0.19, 1.38, -0.02], [s * 0.29, 1.16, -0.2], 0.06, {c: G});
    b.limb([s * 0.29, 1.16, -0.2], [s * 0.26, 1.05, -0.38], 0.048, {c: G});
    b.limb([s * 0.1, 0.88, 0.14], [s * 0.17, 0.78, -0.24], 0.085, {c: '#1b1f26'});
    b.limb([s * 0.17, 0.78, -0.24], [s * 0.17, 0.4, -0.12], 0.065, {c: '#1b1f26'});
    b.box(0.1, 0.09, 0.26, s * 0.17, 0.3, -0.18, {c: '#e8ecef', edge: false});
  }
  head(b, 1.66, -0.06);
  return b;
};

export const parkedBike = () => {
  const b = new Builder();
  bike(b);
  return b;
};

/** Standing courier facing -z, holding the parcel in front. */
export const standing = () => {
  const b = new Builder();
  for (const s of [-1, 1]) {
    b.limb([s * 0.11, 0.9, 0], [s * 0.13, 0.5, 0.01], 0.085, {c: '#1b1f26'});
    b.limb([s * 0.13, 0.5, 0.01], [s * 0.13, 0.12, 0.03], 0.068, {c: '#1b1f26'});
    b.box(0.11, 0.09, 0.28, s * 0.13, 0, -0.04, {c: '#e8ecef', edge: false});
    b.limb([s * 0.23, 1.4, 0], [s * 0.29, 1.12, -0.04], 0.066, {c: G});
    b.limb([s * 0.29, 1.12, -0.04], [s * 0.2, 1.06, -0.32], 0.054, {c: G});
    b.add(new THREE.SphereGeometry(0.055, 10, 8), {at: [s * 0.2, 1.05, -0.36], c: '#16181c', edge: false});
  }
  b.limb([0, 0.98, 0], [0, 1.36, 0], 0.185, {c: G, lit: 0.6});
  b.box(0.42, 0.05, 0.36, 0, 1.14, 0, {c: '#eafff3', glow: 0.35, edge: false});
  b.limb([0, 1.5, 0], [0, 1.57, 0], 0.062, {c: '#0c7a47'});
  b.box(0.012, 0.5, 0.02, 0, 0.93, -0.185, {c: '#eafff3', lit: 0.5, edge: false});
  for (const s of [-1, 1]) b.box(0.05, 0.42, 0.03, s * 0.1, 1.0, -0.172, {c: '#0b1512', lit: 0.4, edge: false});
  b.cyl(0.19, 0.185, 0.1, 0, 0.86, 0, {c: '#12161b', lit: 0.4, edge: false});
  head(b, 1.72, 0);
  return b;
};

export const parcel = () => {
  const b = new Builder();
  b.box(0.42, 0.3, 0.32, 0, 0, 0, {c: '#c08a55', lit: 0.6, edge: 28});
  b.box(0.08, 0.305, 0.325, 0, 0, 0, {c: '#17b26a', lit: 0.7, glow: 0.3, edge: false});
  b.box(0.425, 0.04, 0.325, 0, 0.13, 0, {c: '#17b26a', lit: 0.7, glow: 0.3, edge: false});
  return b;
};

export const carGeo = () => {
  const b = new Builder();
  b.box(1.8, 0.62, 4.3, 0, 0.35, 0, {c: '#9aa1a8', lit: 0.35, hero: 0.2});
  b.add(new THREE.CylinderGeometry(0.72, 1, 1, 4, 1), {at: [0, 1.24, 0.15], rot: [0, Math.PI / 4, 0], s: [1.2, 0.58, 1.75], c: '#1a1e24', lit: 0.2, hero: 0.2});
  for (const s of [-1, 1]) {
    b.box(0.4, 0.17, 0.06, s * 0.62, 0.66, -2.17, {c: '#fff3d6', glow: 6, lit: 0, edge: false});
    b.box(0.42, 0.14, 0.06, s * 0.62, 0.72, 2.17, {c: '#ff2414', glow: 4.2, lit: 0, edge: false});
    for (const z of [-1.35, 1.35]) b.add(new THREE.CylinderGeometry(0.33, 0.33, 0.2, 10), {at: [s * 0.86, 0.33, z], rot: [0, 0, Math.PI / 2], c: '#0c0d0f', lit: 0.1, edge: false});
  }
  return b;
};

export const treeGeo = () => {
  const b = new Builder();
  b.cyl(0.24, 0.16, 3.2, 0, 0, 0, {c: '#4a3a2a', lit: 0.4, n: 5, hero: 0.3, edge: false});
  const blob = (x: number, y: number, z: number, r: number, c: string) => {
    const g = new THREE.IcosahedronGeometry(r, 1);
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const k = 0.82 + 0.36 * Math.abs(Math.sin(p.getX(i) * 9.1 + p.getY(i) * 7.3 + p.getZ(i) * 5.7));
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.85, p.getZ(i) * k);
    }
    g.setAttribute('normal', p.clone());
    g.getAttribute('normal').needsUpdate = true;
    (g.getAttribute('normal') as THREE.BufferAttribute).normalized = false;
    g.normalizeNormals();
    b.add(g, {at: [x, y, z], c, lit: 0.42, top: 0.06, hero: 0.45, edge: false});
  };
  blob(0, 4.9, 0, 2.3, '#3f7a35');
  blob(1.3, 4.1, 0.6, 1.5, '#35692f');
  blob(-1.1, 4.3, -0.8, 1.6, '#467f38');
  return b;
};

export const lampGeo = () => {
  const b = new Builder();
  b.cyl(0.09, 0.06, 8, 0, 0, 0, {c: '#59616a', lit: 0.4, n: 5, hero: 0, edge: false});
  b.box(0.08, 0.08, 1.8, 0, 7.95, -0.8, {c: '#59616a', hero: 0, edge: false});
  b.box(0.4, 0.12, 0.8, 0, 7.8, -1.7, {c: '#ffd9a0', glow: 5, lit: 0, hero: 0, edge: false});
  return b;
};

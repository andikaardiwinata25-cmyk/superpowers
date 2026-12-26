import * as THREE from 'three';

type Opt = {
  c?: string; // colour
  lit?: number; // warm uplight strength at the bottom
  top?: number; // uplight strength at the top
  glow?: number; // self-emission
  hero?: number; // accent tint in hologram mode
  edge?: number | false; // edge angle threshold, or no edges
  at?: [number, number, number];
  rot?: [number, number, number];
  s?: [number, number, number];
};

/** Collects primitives into one mesh plus hologram edge lines. */
export class Builder {
  pos: number[] = [];
  nor: number[] = [];
  col: number[] = [];
  dat: number[] = [];
  edges: number[] = [];
  private stack = [new THREE.Matrix4()];

  group(at: [number, number, number], ry: number, fn: () => void) {
    const m = new THREE.Matrix4().makeRotationY(ry).setPosition(...at);
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(m));
    fn();
    this.stack.pop();
  }

  add(geo: THREE.BufferGeometry, o: Opt = {}) {
    const {c = '#ffffff', lit = 0.5, top = lit * 0.35, glow = 0, hero = 1, edge = 28} = o;
    const local = new THREE.Matrix4().compose(
      new THREE.Vector3(...(o.at ?? [0, 0, 0])),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot ?? [0, 0, 0]))),
      new THREE.Vector3(...(o.s ?? [1, 1, 1])),
    );
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(local);
    g.computeBoundingBox();
    const {min, max} = g.boundingBox!;
    const m = this.stack[this.stack.length - 1];
    if (edge !== false) {
      const e = new THREE.EdgesGeometry(g, edge).applyMatrix4(m).getAttribute('position');
      for (let i = 0; i < e.count; i++) this.edges.push(e.getX(i), e.getY(i), e.getZ(i));
    }
    g.applyMatrix4(m);
    const p = g.getAttribute('position'), n = g.getAttribute('normal');
    const k = new THREE.Color(c);
    const y0 = m.elements[13] + min.y, dy = Math.max(0.01, max.y - min.y);
    for (let i = 0; i < p.count; i++) {
      const v = (p.getY(i) - y0) / dy;
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i));
      this.nor.push(n.getX(i), n.getY(i), n.getZ(i));
      this.col.push(k.r, k.g, k.b);
      this.dat.push(lit + (top - lit) * v, glow, hero);
    }
    return this;
  }

  box(w: number, h: number, d: number, x: number, y: number, z: number, o: Opt = {}) {
    return this.add(new THREE.BoxGeometry(w, h, d), {...o, at: [x, y + h / 2, z]});
  }

  cyl(r0: number, r1: number, h: number, x: number, y: number, z: number, o: Opt & {n?: number} = {}) {
    return this.add(new THREE.CylinderGeometry(r1, r0, h, o.n ?? 16), {...o, at: [x, y + h / 2, z]});
  }

  /** Limb between two points. */
  limb(a: [number, number, number], b: [number, number, number], r: number, o: Opt = {}) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const g = new THREE.CapsuleGeometry(r, A.distanceTo(B), 4, 10);
    g.applyMatrix4(
      new THREE.Matrix4().compose(
        A.clone().lerp(B, 0.5),
        new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()),
        new THREE.Vector3(1, 1, 1),
      ),
    );
    return this.add(g, {edge: false, ...o});
  }

  /** Square cross-section lathe: profile of [halfWidth, y]. */
  square(profile: [number, number][], o: Opt = {}) {
    const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r * Math.SQRT2, y)), 4, Math.PI / 4);
    const flat = g.toNonIndexed();
    flat.computeVertexNormals();
    return this.add(flat, o);
  }

  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('col', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('dat', new THREE.Float32BufferAttribute(this.dat, 3));
    return g;
  }
}

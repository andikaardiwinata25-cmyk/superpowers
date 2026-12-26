import * as THREE from 'three';
import {Builder} from './builder';
import * as M from './models';
import * as S from './shaders';
import {BEAMS, Cam, PLACES_FX, ROUTE, V3, cameraAt, clamp, courierAt, flashAt, freezeAmount, glitchAt, prog, routeAt, scanAt, smooth, worldTime} from './timeline-fx';

type City = {meta: Record<string, [number, number]>; roads: {c: string; o: number; b: string; p: [number, number][]}[]; areas: {c: string; r: [number, number][][]}[]};
const W: Record<string, number> = {motorway: 14, trunk: 13, primary: 12.5, secondary: 9.5, tertiary: 8, minor: 5.5, path: 3.4, rail: 3};
const NEAR = 720, FAR = 2400;
const GREEN = new THREE.Color('#2fe08a'), RED = new THREE.Color('#ff3b30');

const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

export class World {
  gl: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  cam = new THREE.PerspectiveCamera(60, 1, 0.25, 6000);
  private mir = new THREE.PerspectiveCamera(60, 1, 0.25, 6000);
  private u: Record<string, THREE.IUniform>;
  private rt: THREE.WebGLRenderTarget;
  private refl: THREE.WebGLRenderTarget;
  private b: THREE.WebGLRenderTarget[] = [];
  private post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private postScene = new THREE.Scene();
  private pc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private mb: THREE.ShaderMaterial;
  private mu: THREE.ShaderMaterial;
  private mf: THREE.ShaderMaterial;
  private noRefl: THREE.Object3D[] = [];
  private sky!: THREE.Mesh;
  private edgeLines: THREE.Mesh[] = [];
  private route!: THREE.Mesh;
  private arcs!: THREE.Mesh;
  private rain!: THREE.LineSegments;
  private beams!: THREE.Group;
  private actors: Record<string, THREE.Mesh> = {};
  private cars!: THREE.InstancedMesh;
  private carPaths: {p: [number, number][]; cum: number[]; off: number; v: number; s: number}[] = [];
  private trains: THREE.Mesh[] = [];
  private grass!: Uint8ClampedArray;
  private res: THREE.Vector2;

  constructor(canvas: HTMLCanvasElement, private w: number, private h: number, city: City, bin: ArrayBuffer) {
    this.gl = new THREE.WebGLRenderer({canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
    this.gl.setPixelRatio(1);
    this.gl.setSize(w, h, false);
    this.gl.toneMapping = THREE.NoToneMapping;
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.gl.autoClear = true;
    this.res = new THREE.Vector2(w, h);
    this.u = {uScan: {value: new THREE.Vector3()}, uTime: {value: 0}, uCam: {value: new THREE.Vector3()}, uAccent: {value: GREEN.clone()}, uGray: {value: 0}, uAlpha: {value: 1}};
    const half = {type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter};
    this.rt = new THREE.WebGLRenderTarget(w, h, {...half, samples: 4, depthTexture: new THREE.DepthTexture(w, h, THREE.FloatType)});
    this.refl = new THREE.WebGLRenderTarget(w >> 1, h >> 1, half);
    for (const d of [4, 4, 12, 12]) this.b.push(new THREE.WebGLRenderTarget(Math.round(w / d), Math.round(h / d), {...half, depthBuffer: false}));
    const pm = (f: string, uniforms: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({vertexShader: S.quadVert, fragmentShader: f, uniforms, depthTest: false, depthWrite: false});
    this.mb = pm(S.brightFrag, {t: {value: null}, px: {value: new THREE.Vector2(1 / w, 1 / h)}});
    this.mu = pm(S.blurFrag, {t: {value: null}, px: {value: new THREE.Vector2()}});
    this.mf = pm(S.finalFrag, {
      t: {value: this.rt.texture}, tD: {value: this.rt.depthTexture}, b1: {value: this.b[0].texture}, b2: {value: this.b[2].texture},
      uInv: {value: new THREE.Matrix4()}, uPrev: {value: new THREE.Matrix4()}, uBlur: {value: 1}, uFlash: {value: 0}, uFlashC: {value: new THREE.Color()}, uGlitch: {value: 0}, uSeed: {value: 0},
    });
    this.post.frustumCulled = false;
    this.postScene.add(this.post);
    this.build(city, bin);
  }

  private mat(extra: Record<string, THREE.IUniform> = {}) {
    return new THREE.ShaderMaterial({
      vertexShader: S.solidVert, fragmentShader: S.solidFrag, side: THREE.DoubleSide,
      uniforms: {...this.u, uKeepReal: {value: 0}, uBoost: {value: 0}, ...extra},
    });
  }

  private lines(seg: ArrayLike<number>, color: (i: number) => THREE.Color, mode: number, width: number, lt?: number[]) {
    const n = seg.length / 6;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const ib = new THREE.InstancedInterleavedBuffer(seg instanceof Float32Array ? seg : new Float32Array(seg), 6);
    g.setAttribute('a', new THREE.InterleavedBufferAttribute(ib, 3, 0));
    g.setAttribute('b', new THREE.InterleavedBufferAttribute(ib, 3, 3));
    const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) color(i).toArray(c, i * 3);
    g.setAttribute('lc', new THREE.InstancedBufferAttribute(c, 3));
    g.setAttribute('lt', new THREE.InstancedBufferAttribute(new Float32Array(lt ?? new Array(n * 2).fill(0)), 2));
    g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      vertexShader: S.lineVert, fragmentShader: S.lineFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation,
      uniforms: {...this.u, uRes: {value: this.res}, uWidth: {value: (width * this.w) / 1080}, uMode: {value: mode}, uTint: {value: 0}, uProg: {value: new THREE.Vector2(0, 1)}, uGain: {value: 1}},
    }));
    m.frustumCulled = false;
    m.renderOrder = 5;
    this.noRefl.push(m);
    this.scene.add(m);
    return m;
  }

  private build(city: City, bin: ArrayBuffer) {
    const {scene} = this;
    const at = (k: string, T: any) => new T(bin, city.meta[k][0], city.meta[k][1]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(at('position', Float32Array), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(at('normal', Int8Array), 3, true));
    g.setAttribute('uv', new THREE.BufferAttribute(at('uv', Float32Array), 2));
    g.setAttribute('seed', new THREE.BufferAttribute(at('seed', Float32Array), 1));
    g.setIndex(new THREE.BufferAttribute(at('index', Uint32Array), 1));
    const cm = new THREE.Mesh(g, new THREE.ShaderMaterial({vertexShader: S.cityVert, fragmentShader: S.cityFrag, uniforms: this.u, side: THREE.DoubleSide}));
    cm.frustumCulled = false;
    scene.add(cm);
    const ce = new THREE.Color(0.42, 0.50, 0.58);
    this.edgeLines.push(this.lines(at('edges', Float32Array), () => ce, 0, 1.6));

    // Landmarks
    const lm = M.landmarks();
    const mesh = new THREE.Mesh(lm.geometry(), this.mat());
    mesh.frustumCulled = false;
    scene.add(mesh);
    const le = new THREE.Color(0.10, 0.95, 0.52);
    this.edgeLines.push(this.lines(lm.edges, () => le, 0, 1.7));
    (this.edgeLines[1].material as THREE.ShaderMaterial).uniforms.uTint.value = 1;
    for (let i = 0; i < 2; i++) {
      const tr = new THREE.Mesh(M.train().geometry(), this.mat());
      tr.frustumCulled = false;
      this.trains.push(tr);
      scene.add(tr);
    }

    this.ground(city);
    this.scatter(city);
    this.sign('STASIUN GAMBIR', [383 + 22.2 * Math.cos(0.285) , 8.1, 133 - 22.2 * Math.sin(0.285)], Math.PI / 2 + 0.285, 26, 2.3, '#eafff2', 1.6, 8.6);
    this.sign('MUSEUM NASIONAL', [-535.4, 11.75, 85], Math.PI / 2, 17, 1.15, '#ffe9c4', 1.3);

    // Actors
    const act = (k: string, b: Builder, alpha = 0) => {
      const m = new THREE.Mesh(b.geometry(), this.mat({uKeepReal: {value: 1}, uBoost: {value: 0.75}, uAlpha: {value: alpha}}));
      m.frustumCulled = false;
      this.actors[k] = m;
      scene.add(m);
    };
    act('ride', M.riding()); act('stand', M.standing(), 1); act('bike', M.parkedBike(), 1); act('parcel', M.parcel(), 1);

    // Route
    const rs: number[] = [], rt: number[] = [];
    const cum = [0];
    ROUTE.forEach((p, i) => i && cum.push(cum[i - 1] + Math.hypot(p[0] - ROUTE[i - 1][0], p[1] - ROUTE[i - 1][1])));
    const T = cum[cum.length - 1];
    for (let i = 1; i < ROUTE.length; i++) {
      const n = Math.max(1, Math.round((cum[i] - cum[i - 1]) / 8));
      for (let k = 0; k < n; k++) {
        const q = (f: number) => [ROUTE[i - 1][0] + (ROUTE[i][0] - ROUTE[i - 1][0]) * f, ROUTE[i - 1][1] + (ROUTE[i][1] - ROUTE[i - 1][1]) * f];
        const a = q(k / n), b = q((k + 0.72) / n);
        rs.push(a[0], 1.2, a[1], b[0], 1.2, b[1]);
        rt.push((cum[i - 1] + ((cum[i] - cum[i - 1]) * k) / n) / T, (cum[i - 1] + ((cum[i] - cum[i - 1]) * (k + 1)) / n) / T);
      }
    }
    this.route = this.lines(rs, () => new THREE.Color(0.1, 1.1, 0.58), 1, 2.6, rt);

    // Arcs flowing into the parcel (positions are rebuilt per frame)
    const r = rng(5), lt: number[] = [], cols: THREE.Color[] = [];
    for (let i = 0; i < 70; i++) {
      const o = r() * 0.35, cc = r() < 0.55 ? new THREE.Color(0.12, 1.2, 0.62) : new THREE.Color(1.1, 1.0, 0.85);
      for (let k = 0; k < 22; k++) { lt.push(k / 22 + o, (k + 1) / 22 + o); cols.push(cc); }
    }
    this.arcs = this.lines(new Float32Array(70 * 22 * 6), (i) => cols[i], 1, 1.7, lt);

    // Rain, wrapped around the camera on the GPU
    const N = 1500, rp = new Float32Array(N * 6), re = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) {
      const p = [r() * 36, r() * 24, r() * 36];
      rp.set([...p, ...p], i * 6);
      re.set([0, 1], i * 2);
    }
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.BufferAttribute(rp, 3));
    rg.setAttribute('e', new THREE.BufferAttribute(re, 1));
    this.rain = new THREE.LineSegments(rg, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      uniforms: {...this.u, uFall: {value: 0}, uLen: {value: 0.8}, uOp: {value: 0.1}},
      vertexShader: `attribute float e; uniform vec3 uCam; uniform float uFall,uLen; varying float vA; void main(){ vec3 B=vec3(36.,24.,36.); vec3 p=position; p.y-=uFall; p=mod(p-uCam,B)-B*.5+uCam; float d=distance(p,uCam); p.y+=e*uLen; p.x+=e*uLen*.08; vA=smoothstep(1.,3.,d)*(1.-smoothstep(10.,18.,d))*step(0.,p.y); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `uniform float uOp; varying float vA; void main(){ gl_FragColor=vec4(vec3(.75,.85,1.)*vA*uOp,0.); }`,
    }));
    this.rain.frustumCulled = false;
    this.rain.renderOrder = 6;
    this.noRefl.push(this.rain);
    scene.add(this.rain);

    this.beams = new THREE.Group();
    for (const [i, p] of PLACES_FX.entries()) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true).translate(0, 0.5, 0), new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
        uniforms: {uC: {value: new THREE.Color()}, uA: {value: 0}, uCam: this.u.uCam},
        vertexShader: `varying float vY; varying vec3 vN,vW; void main(){ vY=position.y; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(vec3(position.x,0.,position.z)); gl_Position=projectionMatrix*viewMatrix*w; }`,
        fragmentShader: `uniform vec3 uC,uCam; uniform float uA; varying float vY; varying vec3 vN,vW; void main(){ vec3 V=uCam-vW; V.y=0.; float f=abs(dot(normalize(V),vN)); gl_FragColor=vec4(uC*pow(f,2.5)*pow(1.-vY,1.3)*uA,0.); }`,
      }));
      m.position.set(p[0], 0, p[1]);
      m.userData.i = i;
      m.frustumCulled = false;
      m.renderOrder = 4;
      this.beams.add(m);
    }
    scene.add(this.beams);

    this.sky = new THREE.Mesh(new THREE.SphereGeometry(4500, 32, 24), new THREE.ShaderMaterial({vertexShader: S.groundVert, fragmentShader: S.skyFrag, uniforms: {...this.u, uSky: {value: 0}}, side: THREE.BackSide, depthWrite: false}));
    this.sky.renderOrder = -10;
    this.sky.frustumCulled = false;
    scene.add(this.sky);
  }

  private sign(text: string, p: V3, ry: number, w: number, h: number, color: string, gain: number, dx = 0) {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = Math.round((1024 * h) / w);
    const x = c.getContext('2d')!;
    x.font = `800 ${c.height * 0.86}px Montserrat, sans-serif`;
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, 512, c.height * 0.54, 1000);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide, uniforms: {...this.u, tT: {value: new THREE.CanvasTexture(c)}, uC: {value: new THREE.Color(color).multiplyScalar(gain)}},
      vertexShader: `varying vec2 vU; varying vec3 vW; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `${S.COMMON} uniform sampler2D tT; uniform vec3 uC; varying vec2 vU; varying vec3 vW; void main(){ float a=texture2D(tT,vU).a; if(a<.05) discard; gl_FragColor=vec4(mix(uAccent*.5,uC,realAt(vW)),a); }`,
    }));
    m.position.set(p[0] + Math.cos(0.285) * dx, p[1], p[2] - Math.sin(0.285) * dx);
    m.rotation.y = ry;
    this.scene.add(m);
  }

  private ground(city: City) {
    const paint = (size: number, half: number, near: boolean) => {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const x = c.getContext('2d', {willReadFrequently: near})!;
      const k = size / (2 * half);
      x.fillStyle = '#000'; x.fillRect(0, 0, size, size);
      x.setTransform(k, 0, 0, k, size / 2, size / 2);
      x.lineCap = 'round'; x.lineJoin = 'round';
      const trace = (r: [number, number][]) => r.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
      for (const a of city.areas) {
        if (a.c === 'pitch') continue;
        x.beginPath(); a.r.forEach((r) => { trace(r); x.closePath(); });
        x.fillStyle = a.c === 'water' ? '#a00000' : '#00c800'; x.fill('evenodd');
      }
      const roads = city.roads.filter((r) => r.c !== 'rail' && r.b !== 'tunnel');
      const stroke = (sel: (c: string) => boolean, extra: number, style: string) => {
        x.strokeStyle = style;
        for (const r of roads) if (sel(r.c)) { x.lineWidth = W[r.c] + extra; x.beginPath(); trace(r.p); x.stroke(); }
      };
      const isPath = (c: string) => c === 'path', car = (c: string) => c !== 'path';
      if (near) { stroke(isPath, 1.0, '#0000b0'); stroke(isPath, 0, '#000000'); }
      // Paved plaza around the monument and clear forecourts
      x.fillStyle = '#0000c0'; x.beginPath(); x.arc(0, 0, 91, 0, 7); x.fill();
      x.fillStyle = '#000'; x.beginPath(); x.arc(0, 0, 90, 0, 7); x.fill();
      if (near) {
        x.fillRect(-14, 80, 28, 95);
        x.save(); x.translate(404, 126); x.rotate(-0.285); x.fillRect(-6, -78, 27, 156); x.restore();
        x.fillRect(-534, 60, 36, 50);
      }
      stroke(car, near ? 1.4 : 3, '#0000ff'); stroke(car, 0, '#ff0000');
      if (near) {
        x.lineCap = 'butt'; x.setLineDash([3.2, 5]); x.strokeStyle = '#ff00d0'; x.lineWidth = 0.24;
        for (const r of roads) if (/primary|secondary|trunk/.test(r.c)) for (const o of [-2, 2]) { x.save(); x.beginPath(); trace(offset(r.p, o)); x.stroke(); x.restore(); }
        x.setLineDash([]);
      }
      const t = new THREE.CanvasTexture(c);
      t.flipY = false; t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace;
      if (near) {
        const s = document.createElement('canvas'); s.width = s.height = 1440;
        const sx = s.getContext('2d')!; sx.drawImage(c, 0, 0, 1440, 1440);
        this.grass = sx.getImageData(0, 0, 1440, 1440).data;
      }
      return t;
    };
    const offset = (p: [number, number][], o: number) => p.map((q, i): [number, number] => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [q[0] - ((b[1] - a[1]) / L) * o, q[1] + ((b[0] - a[0]) / L) * o];
    });
    const near = paint(4096, NEAR, true), far = paint(2048, FAR, false);

    // Street lamps and their light pools
    const lc = document.createElement('canvas'); lc.width = lc.height = 2048;
    const x = lc.getContext('2d')!; const k = 2048 / (2 * NEAR);
    x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 2048); x.globalCompositeOperation = 'lighter';
    const pool = (px: number, pz: number, r: number, col: string, a: number) => {
      const X = (px + NEAR) * k, Y = (pz + NEAR) * k, R = r * k, gr = x.createRadialGradient(X, Y, 0, X, Y, R);
      gr.addColorStop(0, col); gr.addColorStop(0.35, col + '66'); gr.addColorStop(1, col + '00');
      x.globalAlpha = a; x.fillStyle = gr; x.fillRect(X - R, Y - R, 2 * R, 2 * R);
    };
    const lamps: THREE.Matrix4[] = [];
    const placed: [number, number][] = [];
    for (const r of city.roads) {
      if (!/primary|secondary|trunk|tertiary/.test(r.c) || r.b === 'tunnel') continue;
      for (const side of [-1, 1]) {
        const p = offset(r.p, side * (W[r.c] / 2 + 0.9));
        let d = 14;
        for (let i = 1; i < p.length; i++) {
          const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
          while (d < L) {
            const f = d / L, X = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, Z = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f;
            d += 34;
            if (Math.max(Math.abs(X), Math.abs(Z)) > NEAR - 10 || placed.some((q) => Math.hypot(q[0] - X, q[1] - Z) < 16)) continue;
            placed.push([X, Z]);
            const dx = (p[i][0] - p[i - 1][0]) / L, dz = (p[i][1] - p[i - 1][1]) / L;
            const tx = dz * side, tz = -dx * side; // towards the road
            lamps.push(new THREE.Matrix4().makeRotationY(Math.atan2(-tx, -tz)).setPosition(X, 0, Z));
            pool(X + tx * 2, Z + tz * 2, 19, '#ffb163', 0.34);
          }
          d -= L;
        }
      }
    }
    // Garden lamps along the Monas park paths
    const garden: [number, number][] = [];
    for (const r of city.roads) if (r.c === 'path') for (const [px, pz] of r.p) if (Math.hypot(px, pz) < 420 && Math.hypot(px, pz) > 95 && !garden.some((q) => Math.hypot(q[0] - px, q[1] - pz) < 24)) { garden.push([px, pz]); pool(px, pz, 15, '#ffcf96', 0.5); }
    for (const [px, pz, r, a] of [[0, 0, 85, 0.5], [0, 118, 34, 0.4], [410, 122, 55, 0.5], [416, -623, 92, 0.45], [-326, -520, 75, 0.45], [-518, 85, 42, 0.5]]) pool(px, pz, r, '#ffc27a', a);
    const light = new THREE.CanvasTexture(lc); light.flipY = false; light.colorSpace = THREE.NoColorSpace;
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000, 60, 60).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      vertexShader: S.groundVert, fragmentShader: S.groundFrag, side: THREE.DoubleSide,
      uniforms: {...this.u, tNear: {value: near}, tFar: {value: far}, tLight: {value: light}, tRefl: {value: this.refl.texture}, uNear: {value: NEAR}, uFar: {value: FAR}},
    }));
    gm.frustumCulled = false;
    this.noRefl.push(gm);
    this.scene.add(gm);
    const li = new THREE.InstancedMesh(M.lampGeo().geometry(), this.mat(), lamps.length);
    lamps.forEach((m, i) => li.setMatrixAt(i, m));
    li.frustumCulled = false;
    this.scene.add(li);
  }

  private scatter(city: City) {
    const r = rng(11);
    const clear: [number, number, number][] = [[0, 118, 26], [0, 0, 92], [-326, -500, 46], [-512, 85, 24], [410, 122, 26], [395, -530, 40], [-300, -455, 16], [-200, -475, 34], [-250, -480, 36], [-300, -490, 40], [-360, -490, 40], [-150, -470, 30], [-95, 128, 30], [-130, 165, 30], [-165, 205, 26]];
    const ms: THREE.Matrix4[] = [];
    for (let i = 0; i < 26000 && ms.length < 1700; i++) {
      const x = (r() - 0.5) * 1380, z = (r() - 0.5) * 1380;
      const px = (Math.round(z + 720) * 1440 + Math.round(x + 720)) * 4;
      if (this.grass[px + 1] < 120 || this.grass[px] > 60 || clear.some((c) => Math.hypot(c[0] - x, c[1] - z) < c[2])) continue;
      const s = 0.75 + r() * 0.95;
      ms.push(new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 7), new THREE.Vector3(s, s * (0.9 + r() * 0.4), s)));
    }
    const im = new THREE.InstancedMesh(M.treeGeo().geometry(), this.mat(), ms.length);
    ms.forEach((m, i) => im.setMatrixAt(i, m));
    im.frustumCulled = false;
    this.scene.add(im);

    const cand = city.roads.filter((q) => /primary|secondary|trunk|tertiary|motorway/.test(q.c) && !q.b && Math.min(...q.p.map((p) => Math.hypot(...p))) < 1150);
    for (const q of cand) {
      const cum = [0];
      q.p.forEach((p, i) => i && cum.push(cum[i - 1] + Math.hypot(p[0] - q.p[i - 1][0], p[1] - q.p[i - 1][1])));
      const L = cum[cum.length - 1];
      if (L < 50) continue;
      for (let d = r() * 30; d < L && this.carPaths.length < 620; d += 16 + r() * 48) this.carPaths.push({p: q.p, cum, off: (r() < 0.5 ? -1 : 1) * W[q.c] * 0.22, v: 8 + r() * 6, s: d});
    }
    this.cars = new THREE.InstancedMesh(M.carGeo().geometry(), this.mat(), this.carPaths.length);
    this.cars.frustumCulled = false;
    this.scene.add(this.cars);
  }

  private apply(c: Cam, cam: THREE.PerspectiveCamera) {
    cam.fov = c.fov; cam.aspect = this.w / this.h;
    cam.near = c.p.y < 12 ? 0.2 : 1;
    cam.updateProjectionMatrix();
    cam.up.set(0, 1, 0);
    cam.position.copy(c.p);
    cam.lookAt(c.l);
    cam.rotateZ(c.roll);
    cam.updateMatrixWorld(true);
  }

  render(t: number) {
    const {u} = this;
    const cam = cameraAt(t), wt = worldTime(t), fz = freezeAmount(t), scan = scanAt(t), co = courierAt(t);
    u.uTime.value = wt; u.uCam.value.copy(cam.p); u.uScan.value.set(...scan); u.uGray.value = fz * 0.7;
    const red = smooth(prog(t, 51.7, 52.4));
    u.uAccent.value.copy(GREEN).lerp(RED, red);
    (this.sky.material as THREE.ShaderMaterial).uniforms.uSky.value = clamp(scan[2] / 1500);
    this.sky.position.copy(cam.p);

    // City traffic
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), zero = new THREE.Vector3(0, 0, 0);
    this.carPaths.forEach((c, i) => {
      const L = c.cum[c.cum.length - 1], d = (c.s + wt * c.v) % L;
      let j = 1; while (c.cum[j] < d) j++;
      const a = c.p[j - 1], b = c.p[j], l = c.cum[j] - c.cum[j - 1] || 1, f = (d - c.cum[j - 1]) / l;
      const dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
      const x = a[0] + (b[0] - a[0]) * f - dz * c.off, z = a[1] + (b[1] - a[1]) * f + dx * c.off;
      const hide = Math.hypot(x - co.p[0], z - co.p[2]) < 7.5 || Math.hypot(x - cam.p.x, z - cam.p.z) < 6 || d < 3 || L - d < 3;
      m4.compose(new THREE.Vector3(x, 0, z), q4.setFromAxisAngle(up, Math.atan2(-dx, -dz)), hide ? zero : one);
      this.cars.setMatrixAt(i, m4);
    });
    this.cars.instanceMatrix.needsUpdate = true;
    this.trains.forEach((tr, i) => {
      const s = i ? 4 : -4, z = i ? -560 + ((wt * 16 + 300) % 900) : 430 - ((wt * 13 + 60) % 900);
      const c = Math.cos(0.285), sn = Math.sin(0.285);
      tr.position.set(383 + s * c + z * sn, 10.9, 133 - s * sn + z * c);
      tr.rotation.y = 0.285;
      tr.visible = z > -500 && z < 300;
    });

    // Courier
    const A = this.actors;
    A.ride.visible = co.mode === 'ride'; A.stand.visible = co.mode === 'stand'; A.bike.visible = !!co.bike;
    const who = co.mode === 'ride' ? A.ride : A.stand;
    who.position.set(co.p[0], co.moving ? Math.sin(wt * 31) * 0.008 : 0, co.p[2]);
    who.rotation.set(0, co.yaw, co.moving ? Math.sin(wt * 1.7) * 0.05 : 0, 'YXZ');
    if (co.bike) { A.bike.position.set(...co.bike); A.bike.rotation.y = co.bikeYaw!; }
    A.parcel.visible = co.mode === 'stand';
    const open = smooth(prog(t, 50.9, 51.7));
    const fw = new THREE.Vector3(0, 1.02 + open * 0.06, -0.42).applyAxisAngle(up, co.yaw);
    A.parcel.position.set(co.p[0] + fw.x, fw.y, co.p[2] + fw.z);
    A.parcel.rotation.set(0, co.yaw, 0);
    const pg = (A.parcel.material as THREE.ShaderMaterial).uniforms;
    pg.uBoost.value = 0.4 + open * 5 * (0.75 + 0.25 * Math.sin(t * 40));
    const boost = scan[2] > 1 ? 0.32 : 0.2;
    for (const k of ['ride', 'stand', 'bike']) (A[k].material as THREE.ShaderMaterial).uniforms.uBoost.value = boost;

    // Effects
    const rm = this.route.material as THREE.ShaderMaterial;
    const rp = routeAt(t);
    rm.uniforms.uProg.value.set(-0.1, rp);
    const inShot = scan[2] > 1200 && cam.p.y < 30 ? 0 : 1;
    rm.uniforms.uGain.value = inShot * (t > 58.6 ? 1.4 : 1);
    this.route.visible = rp > 0 && inShot > 0;
    if (t > 51.7) (this.route.geometry.getAttribute('lc') as THREE.InstancedBufferAttribute).array.forEach((_, i, a) => ((a as Float32Array)[i] = [1.3, 0.16, 0.12][i % 3]));
    else (this.route.geometry.getAttribute('lc') as THREE.InstancedBufferAttribute).array.forEach((_, i, a) => ((a as Float32Array)[i] = [0.1, 1.1, 0.58][i % 3]));
    this.route.geometry.getAttribute('lc').needsUpdate = true;
    this.updateArcs(t, co.p);

    const ru = (this.rain.material as THREE.ShaderMaterial).uniforms;
    ru.uFall.value = (wt * 17) % 240; ru.uLen.value = 0.75 * (1 - fz) + 0.07;
    ru.uOp.value = 0.16 * clamp(scan[2] / 900) * (1 + fz * 4.5) * (t > 48 ? 0.5 : 1);
    this.rain.visible = cam.p.y < 60;

    this.beams.children.forEach((m) => {
      const i = m.userData.i as number, on = smooth(prog(t, BEAMS[i], BEAMS[i] + 0.6));
      const b = m as THREE.Mesh, bu = (b.material as THREE.ShaderMaterial).uniforms;
      const r = i === 4 ? 7 : 3.6;
      b.visible = on > 0; b.scale.set(r, 460 * on + 0.01, r);
      bu.uC.value.setRGB(...((i % 2 ? [1.1, 1.0, 0.98] : [1.5, 0.16, 0.12]) as V3));
      bu.uA.value = on * (0.5 + 0.35 * smooth(prog(t, 58.6, 60)));
    });
    this.edgeLines.forEach((l) => (l.visible = scan[2] < 3000));

    // Reflection, then main pass
    const gl = this.gl;
    this.apply(cam, this.cam);
    this.mir.projectionMatrix.copy(this.cam.projectionMatrix); this.mir.projectionMatrixInverse.copy(this.cam.projectionMatrixInverse);
    this.mir.matrixAutoUpdate = false;
    this.mir.matrix.makeScale(1, -1, 1).multiply(this.cam.matrixWorld);
    this.mir.updateMatrixWorld(true);
    if (scan[2] > 1 && cam.p.y < 220) {
      const vis = this.noRefl.map((o) => o.visible);
      this.noRefl.forEach((o) => (o.visible = false));
      gl.setRenderTarget(this.refl); gl.render(this.scene, this.mir);
      this.noRefl.forEach((o, i) => (o.visible = vis[i]));
    }
    gl.setRenderTarget(this.rt); gl.render(this.scene, this.cam);

    // Post
    const pass = (m: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null) => { this.post.material = m; gl.setRenderTarget(target); gl.render(this.postScene, this.pc); };
    this.mb.uniforms.t.value = this.rt.texture; pass(this.mb, this.b[0]);
    const blur = (a: number, b: number, n: number) => { for (let i = 0; i < n; i++) for (const [s, d, x, y] of [[a, b, 1, 0], [b, a, 0, 1]]) { this.mu.uniforms.t.value = this.b[s].texture; this.mu.uniforms.px.value.set(x / this.b[s].width, y / this.b[s].height); pass(this.mu, this.b[d]); } };
    blur(0, 1, 1);
    this.mu.uniforms.t.value = this.b[0].texture; this.mu.uniforms.px.value.set(1 / this.b[0].width, 0); pass(this.mu, this.b[2]);
    blur(2, 3, 3);
    const f = this.mf.uniforms;
    f.uInv.value.copy(this.cam.projectionMatrix).multiply(this.cam.matrixWorldInverse).invert();
    const prev = new THREE.PerspectiveCamera();
    this.apply(cameraAt(t - 1 / 30, cam.shot), prev); prev.near = this.cam.near; prev.far = this.cam.far; prev.updateProjectionMatrix();
    f.uPrev.value.copy(prev.projectionMatrix).multiply(prev.matrixWorldInverse);
    f.uBlur.value = 0.75;
    const fl = flashAt(t); f.uFlash.value = fl.a; f.uFlashC.value.set(fl.c).convertLinearToSRGB();
    f.uGlitch.value = glitchAt(t); f.uSeed.value = Math.floor(t * 15) % 97;
    pass(this.mf, null);
  }

  private updateArcs(t: number, to: V3) {
    // [start, end, source x, y, z, spread, height spread]
    const ev: [number, number, number, number, number, number, number][] = [
      [16.9, 21, 416, 40, -623, 24, 18], [26.4, 29.2, -326, 9, -550, 30, 9], [35.9, 38.6, -513, 5, 85, 4, 3], [44.9, 48, 1, 124, 1, 3, 7],
    ];
    const e = ev.find((q) => t >= q[0] && t < q[1]);
    this.arcs.visible = !!e;
    if (!e) return;
    const [a, b, x, y, z, sp, hs] = e;
    const tgt = a > 40 ? new THREE.Vector3(0, 1.1, 118.4) : new THREE.Vector3(to[0], 1.2, to[2]);
    const buf = (this.arcs.geometry.getAttribute('a') as THREE.InterleavedBufferAttribute).data;
    const arr = buf.array as Float32Array, r = rng(77);
    for (let i = 0; i < 70; i++) {
      const an = r() * 6.283, s = new THREE.Vector3(x + Math.cos(an) * sp * Math.sqrt(r()), y + (r() - 0.5) * hs, z + Math.sin(an) * sp * Math.sqrt(r()));
      const D = s.distanceTo(tgt), mid = s.clone().lerp(tgt, 0.35 + r() * 0.3);
      mid.y += D * (0.12 + r() * 0.35); mid.x += (r() - 0.5) * D * 0.5; mid.z += (r() - 0.5) * D * 0.5;
      const c = new THREE.QuadraticBezierCurve3(s, mid, tgt);
      let p = c.getPoint(0);
      for (let k = 0; k < 22; k++) { const n = c.getPoint((k + 1) / 22); arr.set([p.x, p.y, p.z, n.x, n.y, n.z], (i * 22 + k) * 6); p = n; }
    }
    buf.needsUpdate = true;
    const k = prog(t, a, b);
    const mu = (this.arcs.material as THREE.ShaderMaterial).uniforms;
    mu.uProg.value.set(k * 2.4 - 0.95, k * 2.4); mu.uGain.value = 0.8;
  }
}

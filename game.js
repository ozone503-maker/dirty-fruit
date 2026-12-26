// Jungle Smuggler: drive real Eden Roc and Mountain View roads, haul fruit and Fruity Puppy jars.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as W from './world.js';

const $ = id => document.getElementById(id);
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const QUALITY = isTouch ? 0.8 : 1.2;
const rand = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

// ---------- renderer, scene ----------
const canvas = $('world');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isTouch, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const HORIZON = new THREE.Color('#c9d4cc');
scene.fog = new THREE.FogExp2(HORIZON.getHex(), 0.0026);
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 4500);

const hemi = new THREE.HemisphereLight(0xd6e6ee, 0x3b4a2a, 1.35);
const sun = new THREE.DirectionalLight(0xfff0d8, 1.9);
sun.position.set(-0.45, 0.8, 0.35);
scene.add(hemi, sun);

// sky: overcast Puna sky with drifting cloud banks
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { t: { value: 0 }, rain: { value: 0 } },
  vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `varying vec3 vD; uniform float t; uniform float rain;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p*=2.03; a*=.5; } return s; }
    void main(){ vec3 d = normalize(vD); float y = d.y;
      vec3 zen = mix(vec3(.47,.62,.72), vec3(.45,.49,.52), rain), hor = mix(vec3(.79,.83,.80), vec3(.66,.69,.68), rain);
      vec3 c = mix(hor, zen, smoothstep(-.02,.55,y));
      vec2 uv = d.xz/(y+.18)*1.4 + vec2(t*.004, t*.0015);
      float cl = smoothstep(.42 - rain*.25, .85, fbm(uv));
      c = mix(c, mix(vec3(.96,.96,.94), vec3(.58,.6,.6), rain*.8 + smoothstep(.6,1.,fbm(uv*1.7))*.35), cl*smoothstep(-.02,.25,y));
      gl_FragColor = vec4(c,1.); }`
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 24, 12), skyMat);
scene.add(sky);

// ---------- canvas textures ----------
function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t;
}
const speck = (g, w, h, n, cols, rmin, rmax) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const r = rmin + rand() * (rmax - rmin); g.beginPath(); g.ellipse(rand() * w, rand() * h, r, r * (0.5 + rand() * 0.6), rand() * 3, 0, 7); g.fill(); } };
const texGround = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#b8b8a8'; g.fillRect(0, 0, w, h);
  speck(g, w, h, 900, ['#9fa391', '#d2d4c0', '#8e957e', '#c7c9b1'], 1, 4);
  g.strokeStyle = 'rgba(70,90,50,.35)'; g.lineWidth = 1;
  for (let i = 0; i < 160; i++) { const x = rand() * w, y = rand() * h, a = rand() * 6.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.stroke(); }
});
const texAsphalt = (lines) => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#4a4946'; g.fillRect(0, 0, w, h);
  speck(g, w, h, 2600, ['#3b3a37', '#5a5853', '#444340', '#615e58'], 0.6, 1.8);
  g.fillStyle = 'rgba(30,30,28,.45)'; for (let i = 0; i < 5; i++) g.fillRect(rand() * w * 0.7, rand() * h, 30 + rand() * 60, 20 + rand() * 70);
  g.strokeStyle = 'rgba(25,25,22,.6)'; g.lineWidth = 1.2;
  for (let i = 0; i < 14; i++) { let x = rand() * w, y = rand() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rand() - .5) * 26; y += rand() * 22; g.lineTo(x, y); } g.stroke(); }
  g.fillStyle = 'rgba(70,110,40,.5)'; g.fillRect(0, 0, 6, h); g.fillRect(w - 6, 0, 6, h);
  if (lines) {
    g.fillStyle = '#d9b437'; g.fillRect(w / 2 - 7, 0, 5, h); g.fillRect(w / 2 + 2, 0, 5, h);
    g.fillStyle = '#e8e6dc'; g.fillRect(16, 0, 5, h); g.fillRect(w - 21, 0, 5, h);
  }
});
const texCinder = canvasTex(256, 512, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, w, 0);
  grd.addColorStop(0, '#5d6a3a'); grd.addColorStop(0.08, '#7a5442'); grd.addColorStop(0.3, '#6a4536'); grd.addColorStop(0.42, '#6e5a3a');
  grd.addColorStop(0.5, '#5f6d38'); grd.addColorStop(0.58, '#6e5a3a'); grd.addColorStop(0.7, '#6a4536'); grd.addColorStop(0.92, '#7a5442'); grd.addColorStop(1, '#5d6a3a');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  speck(g, w, h, 3200, ['#8a5a45', '#4a3328', '#9a6b52', '#3a2a24', '#6b6b66'], 0.7, 2.6);
  g.fillStyle = 'rgba(40,28,24,.35)'; g.fillRect(w * 0.24, 0, w * 0.1, h); g.fillRect(w * 0.66, 0, w * 0.1, h);
  g.fillStyle = 'rgba(60,85,40,.55)'; for (let i = 0; i < 260; i++) g.fillRect(w * 0.46 + (rand() - .5) * 26, rand() * h, 1.5, 5 + rand() * 6);
  g.fillStyle = 'rgba(80,90,95,.5)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(w * (0.3 + rand() * 0.4), rand() * h, 18 + rand() * 20, 30 + rand() * 30, 0, 0, 7); g.fill(); }
});
const texLeaf = (base, cols, red) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { g.fillStyle = cols[i % cols.length]; g.save(); g.translate(rand() * w, rand() * h); g.rotate(rand() * 6.3); g.beginPath(); g.ellipse(0, 0, 2 + rand() * 4, 1 + rand() * 1.6, 0, 0, 7); g.fill(); g.restore(); }
  if (red) { for (let i = 0; i < 70; i++) { const x = rand() * w, y = rand() * h; g.fillStyle = i % 3 ? '#d4232a' : '#f04a3a'; for (let k = 0; k < 9; k++) { g.fillRect(x + (rand() - .5) * 7, y + (rand() - .5) * 7, 1.4, 1.4); } } }
});
const texOhia = texLeaf('#20381c', ['#2e4f27', '#3c6331', '#466f36', '#25421f', '#5a7d3f'], true);
const texAlbizia = texLeaf('#33542a', ['#4f7a39', '#62903f', '#3f6830', '#73a04a'], false);
const texFrond = canvasTex(128, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (let y = 6; y < h - 4; y += 4) {
    const t = y / h, L = (w / 2 - 6) * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 0.7;
    g.fillStyle = ['#4f8a33', '#5c9a3a', '#467c2d'][y % 3];
    for (const sd of [-1, 1]) { g.save(); g.translate(w / 2, y); g.rotate(sd * (0.35 + 0.3 * t)); g.beginPath(); g.ellipse(sd * L / 2, 0, L / 2, 2.1, 0, 0, 7); g.fill(); g.restore(); }
  }
  g.fillStyle = '#5a4a2a'; g.fillRect(w / 2 - 1.5, 0, 3, h);
}, false);
const texBanana = canvasTex(128, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = '#6fa63c';
  g.beginPath(); g.moveTo(w / 2, 2); g.quadraticCurveTo(w - 4, h * 0.3, w / 2 + 3, h - 2); g.lineTo(w / 2 - 3, h - 2); g.quadraticCurveTo(4, h * 0.3, w / 2, 2); g.fill();
  g.strokeStyle = 'rgba(40,70,20,.5)'; for (let y = 10; y < h; y += 6) { g.beginPath(); g.moveTo(w / 2, y); g.lineTo(6, y + 10); g.moveTo(w / 2, y); g.lineTo(w - 6, y + 10); g.stroke(); }
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const y = rand() * h, sd = rand() < .5; g.fillRect(sd ? 0 : w / 2 + 4, y, w / 2 - 4, 1.5); }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#c9d68a'; g.fillRect(w / 2 - 2, 0, 4, h);
}, false);
const texBark = canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#5a4a3c'; g.fillRect(0, 0, w, h); speck(g, w, h, 300, ['#3d3128', '#6e5c4a', '#4a3d31'], 0.5, 2); g.fillStyle = 'rgba(90,120,60,.35)'; g.fillRect(0, h * 0.6, w, h * 0.4); });
const texFur = canvasTex(64, 128, (g, w, h) => { g.fillStyle = '#4a3220'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6b4a2c'; for (let i = 0; i < 400; i++) { const x = rand() * w, y = rand() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rand() - .5) * 4, y + 4); g.stroke(); } });

function textTex(lines, { w = 512, h = 128, bg = '#1e5b3a', fg = '#fff', font = 'Rubik', border = '#fff', size = 64 } = {}) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = border; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((ln, i) => { const s = i === 0 ? size : size * 0.5; g.font = `700 ${s}px ${font}, sans-serif`; let fs = s; while (g.measureText(ln).width > w - 40 && fs > 10) { fs -= 2; g.font = `700 ${fs}px ${font}, sans-serif`; } g.fillText(ln, w / 2, h / 2 + (i - (lines.length - 1) / 2) * s * 0.95); });
  }, false);
}

// ---------- materials ----------
const M = {
  terrain: new THREE.MeshLambertMaterial({ vertexColors: true, map: texGround }),
  far: new THREE.MeshLambertMaterial({ vertexColors: true }),
  hwy: new THREE.MeshLambertMaterial({ map: texAsphalt(true), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  paved: new THREE.MeshLambertMaterial({ map: texAsphalt(false), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  cinder: new THREE.MeshLambertMaterial({ map: texCinder, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  bark: new THREE.MeshLambertMaterial({ map: texBark }),
  ohia: new THREE.MeshLambertMaterial({ map: texOhia, vertexColors: true }),
  albizia: new THREE.MeshLambertMaterial({ map: texAlbizia, vertexColors: true }),
  frond: new THREE.MeshLambertMaterial({ map: texFrond, alphaTest: 0.45, side: THREE.DoubleSide, vertexColors: true }),
  fur: new THREE.MeshLambertMaterial({ map: texFur }),
  bush: new THREE.MeshLambertMaterial({ map: texOhia, vertexColors: true }),
  banana: new THREE.MeshLambertMaterial({ map: texBanana, alphaTest: 0.45, side: THREE.DoubleSide }),
  stem: new THREE.MeshLambertMaterial({ color: 0x7a9a4a }),
  palmTrunk: new THREE.MeshLambertMaterial({ color: 0x8a7a66 }),
  rock: new THREE.MeshLambertMaterial({ color: 0x302d2b, flatShading: true }),
  white: new THREE.MeshLambertMaterial({ color: 0xffffff }),
  wood: new THREE.MeshLambertMaterial({ color: 0x7a5636 }),
  post: new THREE.MeshLambertMaterial({ color: 0x5b5249 }),
};

// ---------- plant geometries ----------
function jitter(geo, amt, seed) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = W.noise(x * 1.7 + seed, z * 1.7 + y * 1.3) * amt;
    p.setXYZ(i, x * (1 + n), y * (1 + n * 0.7), z * (1 + n));
  }
  geo.computeVertexNormals(); return geo;
}
function colorize(geo, c1, c2, seed = 0) {
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color(c1), b = new THREE.Color(c2), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const t = 0.5 + 0.5 * W.noise(p.getX(i) * 0.8 + seed, p.getZ(i) * 0.8 + p.getY(i)); c.copy(a).lerp(b, t); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
}
const clean = g => { g.deleteAttribute('uv') ; return g; };
function trunkGeo(r0, r1, h, bend, seed) {
  const g = new THREE.CylinderGeometry(r1, r0, h, 7, 6, true); g.translate(0, h / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + Math.sin(y * 0.55 + seed) * bend); p.setZ(i, p.getZ(i) + Math.cos(y * 0.4 + seed) * bend * 0.6); }
  g.computeVertexNormals(); return g;
}
function clumps(list, c1, c2, seed) {
  const gs = list.map(([x, y, z, r, sy], i) => { const g = new THREE.IcosahedronGeometry(r, 2); g.scale(1, sy, 1); jitter(g, 0.32, seed + i * 3.1); g.translate(x, y, z); return g; });
  const m = mergeGeometries(gs); colorize(m, c1, c2, seed); return m;
}
function fronds(n, len, width, droop, y0, seed, tint) {
  const pos = [], uv = [], idx = [], col = []; const tc = new THREE.Color(tint);
  for (let f = 0; f < n; f++) {
    const a = f / n * Math.PI * 2 + W.noise(f, seed) * 0.6, th0 = 0.95 + 0.25 * W.noise(seed, f), L = len * (0.8 + 0.25 * Math.abs(W.noise(f * 2.1, seed)));
    const sx = -Math.sin(a), sz = Math.cos(a), base = pos.length / 3, S = 9;
    for (let s = 0; s <= S; s++) {
      const t = s / S, th = th0 - droop * t ** 1.4, r = L * t, ww = width * Math.sin(Math.PI * Math.min(1, t * 1.08 + 0.04)) ** 0.8;
      const hx = Math.cos(a) * r * Math.cos(th * 0.6), hy = y0 + L * 0.55 * Math.sin(th) * t - (L * 0.25 * t * t * droop), hz = Math.sin(a) * r * Math.cos(th * 0.6);
      pos.push(hx - sx * ww / 2, hy, hz - sz * ww / 2, hx + sx * ww / 2, hy, hz + sz * ww / 2);
      uv.push(0, 1 - t, 1, 1 - t);
      const k = 0.75 + 0.25 * t; col.push(tc.r * k, tc.g * k, tc.b * k, tc.r * k, tc.g * k, tc.b * k);
      if (s < S) { const q = base + s * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const PLANT_PARTS = {
  ohia: [
    [mergeGeometries([trunkGeo(0.34, 0.16, 7.5, 0.35, 1), (() => { const b = trunkGeo(0.14, 0.06, 3.5, 0.2, 4); b.rotateZ(0.7); b.translate(0.2, 4.6, 0); return b; })(), (() => { const b = trunkGeo(0.13, 0.06, 3.2, 0.2, 7); b.rotateZ(-0.8); b.rotateY(1.9); b.translate(-0.1, 5.2, 0.1); return b; })()]), M.bark],
    [clumps([[0, 8.2, 0, 2.3, 0.75], [2.1, 7.4, 0.6, 1.8, 0.7], [-1.9, 7.8, -0.4, 1.9, 0.7], [0.5, 7.0, -2.0, 1.7, 0.7], [-0.6, 9.4, 1.2, 1.5, 0.75], [1.2, 9.0, -1.0, 1.4, 0.7]], '#cfe0c4', '#8fa883', 3), M.ohia]
  ],
  albizia: [
    [mergeGeometries([trunkGeo(0.75, 0.45, 13, 0.4, 2), ...[0, 2.1, 4.2].map((a, i) => { const b = trunkGeo(0.42, 0.18, 8, 0.3, i); b.rotateZ(0.75); b.rotateY(a); b.translate(0, 12, 0); return b; })]), new THREE.MeshLambertMaterial({ color: 0xb7b0a0 })],
    [clumps([[0, 19, 0, 6, 0.35], [6, 17.5, 2, 5, 0.35], [-5.5, 18, -2, 5, 0.35], [2, 17, -6, 4.5, 0.35], [-2, 17.5, 6, 4.8, 0.35], [7, 16.5, -4, 3.8, 0.35]], '#e3edd5', '#a8b994', 9), M.albizia]
  ],
  fern: [
    [(() => { const g = new THREE.CylinderGeometry(0.17, 0.22, 2.4, 7, 3, true); g.translate(0, 1.2, 0); return g; })(), M.fur],
    [fronds(11, 2.9, 0.72, 1.4, 2.35, 3, '#9fd07a'), M.frond]
  ],
  gfern: [[fronds(9, 1.5, 0.48, 1.2, 0.05, 5, '#b6d77c'), M.frond]],
  bush: [[clumps([[0, 0.9, 0, 1.4, 0.75], [1.1, 0.7, 0.5, 1.0, 0.7], [-0.9, 0.8, -0.4, 1.1, 0.7]], '#b7c9a8', '#7d9670', 5), M.bush]],
  banana: [
    [(() => { const g = new THREE.CylinderGeometry(0.13, 0.18, 2.6, 7, 1, true); g.translate(0, 1.3, 0); return g; })(), M.stem],
    [(() => { const g = fronds(8, 2.4, 0.7, 1.1, 2.5, 8, '#ffffff'); g.deleteAttribute('color'); return g; })(), M.banana]
  ],
  palm: [
    [trunkGeo(0.24, 0.17, 9, 0.6, 3), M.palmTrunk],
    [fronds(12, 3.6, 0.55, 1.9, 9, 11, '#c5e08f'), M.frond]
  ],
  rock: [[(() => { const g = new THREE.DodecahedronGeometry(0.8, 0); g.scale(1.3, 0.6, 1); jitter(g, 0.25, 2); g.translate(0, 0.2, 0); return g; })(), M.rock]]
};
const CAP = { ohia: 3500, albizia: 250, fern: 5000, gfern: 7000, bush: 5000, banana: 400, palm: 300, rock: 1500 };
const plantMeshes = {};
for (const k in PLANT_PARTS) {
  plantMeshes[k] = PLANT_PARTS[k].map(([g, m]) => { const im = new THREE.InstancedMesh(g, m, CAP[k]); im.count = 0; im.frustumCulled = false; scene.add(im); return im; });
}

// ---------- houses (Puna post-and-pier homes with catchment tanks) ----------
const roofGeo = (() => { const s = new THREE.Shape(); s.moveTo(-0.6, 0); s.lineTo(0, 0.42); s.lineTo(0.6, 0); s.lineTo(-0.6, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: false }); g.translate(0, 0, -0.55); return g; })();
const HP = {
  body: new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshLambertMaterial(), 400),
  roof: new THREE.InstancedMesh(roofGeo, new THREE.MeshLambertMaterial(), 400),
  posts: new THREE.InstancedMesh(mergeGeometries([[-.45, -.45], [.45, -.45], [-.45, .45], [.45, .45], [0, 0]].map(([x, z]) => new THREE.BoxGeometry(0.03, 1, 0.03).translate(x, 0.5, z))), M.post, 400),
  tank: new THREE.InstancedMesh(new THREE.CylinderGeometry(1.7, 1.7, 2.5, 16).translate(0, 1.25, 0), new THREE.MeshLambertMaterial(), 400),
};
for (const k in HP) { HP[k].count = 0; HP[k].frustumCulled = false; scene.add(HP[k]); }
const BODY_COLS = ['#e8e2d2', '#b9cdb0', '#d8c7a0', '#a9c4cf', '#cfb7a2', '#efe9dc'].map(c => new THREE.Color(c));
const ROOF_COLS = ['#3f6b45', '#8a3b2e', '#6f7476', '#4d4a46'].map(c => new THREE.Color(c));
const TANK_COLS = ['#4f6d4c', '#b9ae92', '#3d5a6b'].map(c => new THREE.Color(c));

// ---------- window (near terrain, roads, plants) ----------
let win = null, winMeshes = [], building = null, buildCenter = null;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler(), Y = new THREE.Vector3(0, 1, 0);
function applyWindow(w) {
  winMeshes.forEach(m => { scene.remove(m); m.geometry.dispose(); });
  const tm = new THREE.Mesh(w.terrain, M.terrain), hm = new THREE.Mesh(w.hwy, M.hwy), pm = new THREE.Mesh(w.paved, M.paved), cm = new THREE.Mesh(w.cinder, M.cinder);
  winMeshes = [tm, hm, pm, cm]; scene.add(tm, hm, pm, cm);
  for (const k in plantMeshes) {
    const arr = w.plants[k] || [], n = Math.min(arr.length / 5, CAP[k]);
    plantMeshes[k].forEach(im => {
      for (let i = 0; i < n; i++) {
        const o = i * 5, s = arr[o + 3]; _q.setFromAxisAngle(Y, arr[o + 4]); _p.set(arr[o], arr[o + 1] - 0.15, arr[o + 2]); _s.set(s, s * (0.85 + 0.3 * ((i * 0.618) % 1)), s);
        im.setMatrixAt(i, _m.compose(_p, _q, _s));
      }
      im.count = n; im.instanceMatrix.needsUpdate = true;
    });
  }
  const hs = w.houses.slice(0, 400), c = new THREE.Color();
  hs.forEach((h, i) => {
    const lift = 1.1;
    _q.setFromAxisAngle(Y, h.face);
    _p.set(h.x, h.y + lift, h.z); _s.set(h.w, 2.7, h.d); HP.body.setMatrixAt(i, _m.compose(_p, _q, _s)); HP.body.setColorAt(i, BODY_COLS[i % BODY_COLS.length]);
    _p.set(h.x, h.y + lift + 2.7, h.z); _s.set(h.w * 1.25, h.w * 0.9, h.d * 1.1); HP.roof.setMatrixAt(i, _m.compose(_p, _q, _s)); HP.roof.setColorAt(i, ROOF_COLS[h.roof]);
    _p.set(h.x, h.y - 0.6, h.z); _s.set(h.w, lift + 0.7, h.d); HP.posts.setMatrixAt(i, _m.compose(_p, _q, _s));
    const tx = h.x + Math.cos(h.face) * (h.w / 2 + 3), tz = h.z - Math.sin(h.face) * (h.w / 2 + 3);
    _p.set(tx, h.y - 0.1, tz); _s.set(h.tank ? 1 : 0.001, h.tank ? 1 : 0.001, h.tank ? 1 : 0.001); HP.tank.setMatrixAt(i, _m.compose(_p, _q.identity(), _s)); HP.tank.setColorAt(i, TANK_COLS[i % 3]);
  });
  for (const k in HP) { HP[k].count = hs.length; HP[k].instanceMatrix.needsUpdate = true; if (HP[k].instanceColor) HP[k].instanceColor.needsUpdate = true; }
  win = w;
}

// far terrain for the whole map, under the near window
function buildFar() {
  const step = 60, B0 = W.BOUNDS, B = { x0: B0.x0 - 1800, x1: B0.x1 + 1800, z0: B0.z0 - 1800, z1: B0.z1 + 1800 }, nx = Math.round((B.x1 - B.x0) / step) + 1, nz = Math.round((B.z1 - B.z0) / step) + 1;
  const g = new THREE.PlaneGeometry(B.x1 - B.x0, B.z1 - B.z0, nx - 1, nz - 1); g.rotateX(-Math.PI / 2); g.translate((B.x0 + B.x1) / 2, 0, (B.z0 + B.z1) / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i); p.setY(i, W.baseElev(x, z) + 1.6 * W.noise(x / 110, z / 110) - 3.0);
    const t = 0.5 + 0.5 * W.noise(x / 300, z / 300); col.set([0.13 + 0.05 * t, 0.25 + 0.08 * t, 0.11], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, M.far));
}

// ---------- landmarks ----------
const beacon = new THREE.Group();
{
  const col = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 160, 24, 1, true).translate(0, 80, 0), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(9, 0.35, 8, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.85 }));
  ring.position.y = 0.4; beacon.add(col, ring); beacon.userData.ring = ring; scene.add(beacon);
}
function signBoard(lines, opts, w, h) {
  const g = new THREE.Group(), tex = textTex(lines, opts), mat = new THREE.MeshLambertMaterial({ map: tex });
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), [M.wood, M.wood, M.wood, M.wood, mat, mat]);
  board.position.y = 1.4 + h / 2; g.add(board);
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.4 + h, 0.14), M.wood); p.position.set(sx * (w / 2 - 0.2), (1.4 + h) / 2, -0.1); g.add(p); }
  return g;
}
function fruitPile(color, n, r = 0.11) {
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color }), geo = new THREE.SphereGeometry(r, 8, 6);
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(geo, m); s.position.set((rand() - .5) * 0.9, r + Math.floor(i / 9) * r * 1.4, (rand() - .5) * 0.45); g.add(s); }
  return g;
}
function cat(color) {
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8).scale(1, 0.85, 1.5), m); body.position.y = 0.16;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), m); head.position.set(0, 0.32, 0.18);
  const e1 = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.08, 4), m); e1.position.set(0.06, 0.43, 0.18);
  const e2 = e1.clone(); e2.position.x = -0.06;
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.35, 5), m); tail.rotation.x = 1.2; tail.position.set(0, 0.16, -0.3);
  g.add(body, head, e1, e2, tail); return g;
}
const LM = {}, LMK = Object.fromEntries(W.LANDMARKS.map(l => [l.id, l]));
const CREWK = Object.fromEntries(W.CREW.map(c => [c.id, c]));
const crewImg = {}; W.CREW.forEach(c => { const im = new Image(); im.src = 'art/crew/' + c.id + '.webp'; crewImg[c.id] = im; });
const texLoader = new THREE.TextureLoader();
function crewFigure(id) { // the fighter art standing in the yard, always facing you
  const mat = new THREE.SpriteMaterial({ map: texLoader.load('art/crew/' + id + '.webp', t => { t.colorSpace = THREE.SRGBColorSpace; const im = t.image; if (im && im.height) spr.scale.set(1.9 * im.width / im.height, 1.9, 1); }), transparent: true, alphaTest: 0.08 });
  const spr = new THREE.Sprite(mat); spr.center.set(0.5, 0); spr.scale.set(1.1, 1.9, 1); return spr;
}
function buildLandmarks() {
  for (const l of W.LANDMARKS) {
    const g = new THREE.Group(), y = W.terrainY(l.x, l.z);
    g.position.set(l.x, y, l.z); g.rotation.y = l.face;
    if (l.kind === 'home') {
      const house = new THREE.Mesh(new THREE.BoxGeometry(9, 3, 7).translate(0, 2.6, -2), new THREE.MeshLambertMaterial({ color: 0x8a6a48 }));
      const roof = new THREE.Mesh(roofGeo, new THREE.MeshLambertMaterial({ color: 0x2f6a4a })); roof.scale.set(11.5, 8, 8); roof.position.set(0, 4.1, -2);
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(4, 2.6, 4).translate(9, 1.9, -6), new THREE.MeshLambertMaterial({ color: 0xa07850 }));
      const croof = new THREE.Mesh(roofGeo, new THREE.MeshLambertMaterial({ color: 0x8a3b2e })); croof.scale.set(5.4, 4, 4.6); croof.position.set(9, 3.2, -6);
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 3, 20).translate(-8, 1.5, -4), new THREE.MeshLambertMaterial({ color: 0x4f6d4c }));
      const sign = signBoard(['FlashTown', 'Fruity Puppy · Mountain View'], { bg: '#ff7a2f', border: '#2b1a10', fg: '#2b1a10' }, 4.4, 1.3); sign.position.set(-2, 0, 9);
      const crates = new THREE.Group();
      for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, 0.55), M.wood); c.position.set(3 + (i % 2) * 0.9, 0.23 + Math.floor(i / 2) * 0.46, 6); crates.add(c); }
      const jessie = crewFigure('jessie'); jessie.position.set(2, 0, 7.5);
      g.add(house, roof, cabin, croof, tank, sign, crates, jessie);
      ['#e0893a', '#8a8a8a', '#2b2b2b', '#d8c8a8', '#a86a3a'].forEach((c, i) => { const k = cat(c); k.position.set(-4 + i * 1.6, 0, 5 + (i % 2)); k.rotation.y = i; g.add(k); });
    } else if (l.kind === 'post' || l.kind === 'market') {
      const post = l.kind === 'post';
      const bb = signBoard(post ? ['POST OFFICE RUN', 'Mountain View, this way up Kopua Rd'] : ['SATURDAY MARKET RUN', 'Hilo Coffee Mill, this way up Kopua'],
        post ? { bg: '#1d3f7a', border: '#ffffff', size: 52 } : { bg: '#2f6b3a', border: '#ffffff', size: 52 }, 6.4, 1.8);
      bb.scale.setScalar(1.4); g.add(bb);
      const van = new THREE.Group(); van.position.set(0, 0, -7); van.rotation.y = Math.PI / 2;
      const vb = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.1, 2).translate(0, 1.45, 0), new THREE.MeshLambertMaterial({ color: post ? 0xf3efe4 : 0x3a6b3f }));
      const vc = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 1.9).translate(2.8, 1.1, 0), new THREE.MeshLambertMaterial({ color: post ? 0x1d3f7a : 0x2a4a2c }));
      van.add(vb, vc);
      for (const [a, b2] of [[-1.5, 1], [1.5, 1], [-1.5, -1], [1.5, -1], [2.8, 1], [2.8, -1]].slice(0, 4)) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12).rotateX(Math.PI / 2), M.post); w.position.set(a, 0.4, b2); van.add(w); }
      g.add(van);
      for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 8).translate(0, 0.3, 0), new THREE.MeshLambertMaterial({ color: 0xff6a1a })); c.position.set(-3 + i * 2, 0, 3); g.add(c); }
    } else if (l.kind === 'safe') {
      const c = CREWK[l.crew], col = new THREE.Color(c.color);
      const house = new THREE.Mesh(new THREE.BoxGeometry(8, 3, 6.5).translate(0, 2.4, -2), new THREE.MeshLambertMaterial({ color: col.clone().lerp(new THREE.Color(0x3a3228), 0.72) }));
      const roof = new THREE.Mesh(roofGeo, new THREE.MeshLambertMaterial({ color: col })); roof.scale.set(10.5, 7, 7.6); roof.position.set(0, 3.9, -2);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.1, 0.08).translate(0, 1.95, 1.27), new THREE.MeshLambertMaterial({ color: 0x1a1410 }));
      const lanai = new THREE.Mesh(new THREE.BoxGeometry(8, 0.2, 2.4).translate(0, 0.9, 2.4), M.wood);
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 2.6, 18).translate(6.4, 1.3, -3), new THREE.MeshLambertMaterial({ color: 0x4f6d4c }));
      const sign = signBoard([c.name.toUpperCase(), 'safe house'], { bg: '#14110d', fg: c.color, border: c.color, size: 56 }, 3.6, 1.1); sign.position.set(-3.2, 0, 7.5);
      const fig = crewFigure(c.id); fig.position.set(1.6, 0, 6.2);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: col })); lamp.position.set(0.9, 3, 1.4);
      g.add(house, roof, door, lanai, tank, sign, fig, lamp);
    } else {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 1.8).translate(0, 2.2, 0), new THREE.MeshLambertMaterial({ color: 0x6e5a40 }));
      const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1).translate(0, 0.9, 0), M.wood);
      for (const [a, b2] of [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.2, 0.08).translate(0, 1.1, 0), M.wood); leg.position.set(a, 0, b2); g.add(leg); }
      const fp = fruitPile(l.color, 18, l.fruit === 'avocado' ? 0.13 : 0.1); fp.position.set(0, 0.94, 0);
      const sign = signBoard([l.label], { bg: '#f4ead2', fg: '#3a2a1a', border: l.color, size: 56 }, 2.4, 0.6); sign.position.set(1.8, 0, 1.2); sign.rotation.y = -0.3;
      g.add(roof, table, fp, sign);
    }
    scene.add(g); LM[l.id] = { ...l, group: g };
  }
}
// green street-name signs at real road ends
const signTexCache = new Map();
function buildStreetSigns() {
  const pole = new THREE.CylinderGeometry(0.05, 0.05, 2.8, 6).translate(0, 1.4, 0), plate = new THREE.BoxGeometry(1.9, 0.38, 0.04);
  const seen = new Set();
  W.roads.forEach(r => {
    if (!r.name || r.type === 'P') return;
    for (const end of [r.pts[0], r.pts[r.pts.length - 1]]) {
      const key = r.name + Math.round(end.x / 30) + ',' + Math.round(end.z / 30); if (seen.has(key)) continue; seen.add(key);
      if (end.x < W.BOUNDS.x0 || end.x > W.BOUNDS.x1 || end.z < W.BOUNDS.z0 || end.z > W.BOUNDS.z1) continue;
      let tex = signTexCache.get(r.name); if (!tex) signTexCache.set(r.name, tex = textTex([r.name.replace(' Street', ' St').replace(' Avenue', ' Ave').replace(' Road', ' Rd')], { w: 512, h: 104, bg: '#1d6b3c', border: '#ffffff', size: 60 }));
      const other = end === r.pts[0] ? r.pts[1] : r.pts[r.pts.length - 2], dx = other.x - end.x, dz = other.z - end.z, L = Math.hypot(dx, dz) || 1;
      const sx = end.x + dx / L * 6 + (-dz / L) * (r.w / 2 + 1.6), sz = end.z + dz / L * 6 + (dx / L) * (r.w / 2 + 1.6);
      const g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ map: tex });
      g.add(new THREE.Mesh(pole, M.post)); const p = new THREE.Mesh(plate, [M.post, M.post, M.post, M.post, mat, mat]); p.position.y = 2.65; g.add(p);
      g.position.set(sx, W.terrainY(sx, sz), sz); g.rotation.y = Math.atan2(dx, dz) + Math.PI / 2; scene.add(g);
    }
  });
}

// ---------- the truck ----------
const truck = new THREE.Group(); truck.rotation.order = 'YXZ';
const body = new THREE.Group(); truck.add(body);
const paint = new THREE.MeshStandardMaterial({ color: 0x2f6f73, roughness: 0.55, metalness: 0.25 });
const rust = new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 0.9 });
const black = new THREE.MeshStandardMaterial({ color: 0x1b1c1d, roughness: 0.8 });
const chrome = new THREE.MeshStandardMaterial({ color: 0xc8ccd0, roughness: 0.25, metalness: 0.9 });
const glass = new THREE.MeshStandardMaterial({ color: 0x9fb8c4, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.28, depthWrite: false });
const add = (geo, mat, x, y, z, parent = body) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
add(new RoundedBoxGeometry(1.86, 0.5, 1.45, 3, 0.12), paint, 0, 1.03, 1.7);           // hood
add(new RoundedBoxGeometry(1.9, 0.55, 1.65, 3, 0.08), paint, 0, 0.98, 0.25);          // cab lower
add(new RoundedBoxGeometry(1.84, 0.08, 1.4, 2, 0.04), paint, 0, 1.95, 0.18);          // roof
for (const [x, z] of [[0.86, 0.92], [-0.86, 0.92], [0.86, -0.5], [-0.86, -0.5]]) add(new THREE.BoxGeometry(0.08, 0.72, 0.09), paint, x, 1.6, z);
add(new THREE.BoxGeometry(1.8, 0.7, 0.04), glass, 0, 1.6, -0.52);                      // back glass
add(new THREE.BoxGeometry(1.72, 0.04, 0.8), glass, 0, 1.58, 0.95).rotation.x = -1.05; // windshield
add(new THREE.BoxGeometry(0.03, 0.66, 1.38), glass, 0.9, 1.6, 0.2); add(new THREE.BoxGeometry(0.03, 0.66, 1.38), glass, -0.9, 1.6, 0.2);
add(new THREE.BoxGeometry(1.92, 0.12, 2.05), black, 0, 0.72, -1.52);                  // bed floor
add(new THREE.BoxGeometry(0.08, 0.5, 2.05), paint, 0.92, 1.02, -1.52); add(new THREE.BoxGeometry(0.08, 0.5, 2.05), paint, -0.92, 1.02, -1.52);
add(new THREE.BoxGeometry(1.92, 0.5, 0.08), paint, 0, 1.02, -2.53);                    // tailgate
add(new THREE.BoxGeometry(1.96, 0.18, 0.18), chrome, 0, 0.66, 2.48); add(new THREE.BoxGeometry(1.96, 0.16, 0.16), black, 0, 0.66, -2.6);
add(new THREE.BoxGeometry(1.5, 0.3, 0.05), black, 0, 1.02, 2.43);                      // grille
for (const x of [0.7, -0.7]) add(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 12).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xfff6da, emissive: 0xfff2c0, emissiveIntensity: 0.6 }), x, 1.02, 2.45);
for (const x of [0.8, -0.8]) add(new THREE.BoxGeometry(0.16, 0.12, 0.04), new THREE.MeshStandardMaterial({ color: 0x9a1010, emissive: 0x500000 }), x, 1.05, -2.58);
const roll = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 6, 16, Math.PI), black); roll.position.set(0, 1.25, -0.75); body.add(roll);
add(new THREE.BoxGeometry(0.5, 0.25, 0.3), rust, 0.75, 0.95, -2.2); add(new THREE.BoxGeometry(0.35, 0.18, 0.4), rust, -0.92, 0.82, 1.2);
// interior meshes (hidden in hood cam, where the 2D cockpit takes over)
const interior = [];
interior.push(add(new THREE.BoxGeometry(1.76, 0.32, 0.35), new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: 0.9 }), 0, 1.3, 0.8));
const wheelMesh = add(new THREE.TorusGeometry(0.19, 0.025, 6, 20), black, 0.42, 1.42, 0.55); wheelMesh.rotation.x = -0.45; interior.push(wheelMesh);
interior.push(add(new THREE.BoxGeometry(0.55, 0.5, 0.12), new THREE.MeshStandardMaterial({ color: 0x5a4632 }), 0.42, 1.25, -0.35));
interior.push(add(new THREE.BoxGeometry(0.55, 0.5, 0.12), new THREE.MeshStandardMaterial({ color: 0x5a4632 }), -0.42, 1.25, -0.35));
const eye = new THREE.Object3D(); eye.position.set(0, 1.72, 1.15); eye.rotation.set(0.05, Math.PI, 0); body.add(eye);
// wheels
const wheels = [];
const tireGeo = new THREE.CylinderGeometry(0.43, 0.43, 0.32, 18).rotateZ(Math.PI / 2), rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.34, 10).rotateZ(Math.PI / 2);
for (const [x, z] of [[0.86, 1.55], [-0.86, 1.55], [0.86, -1.55], [-0.86, -1.55]]) {
  const pivot = new THREE.Group(); pivot.position.set(x, 0.43, z); truck.add(pivot);
  const spin = new THREE.Group(); pivot.add(spin);
  spin.add(new THREE.Mesh(tireGeo, black)); spin.add(new THREE.Mesh(rimGeo, chrome));
  for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.4), chrome); sp.rotation.x = k / 4 * Math.PI; spin.add(sp); }
  wheels.push({ pivot, spin, x, z });
}
const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: canvasTex(64, 128, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.save(); g.scale(1, 2); g.fillRect(0, 0, w, h / 2); g.restore(); }, false), transparent: true, depthWrite: false }));
scene.add(blob); scene.add(truck);
// cargo in the bed
const cargoGroup = new THREE.Group(); body.add(cargoGroup);
const jarMat = new THREE.MeshStandardMaterial({ color: 0xffb347, roughness: 0.2, transparent: true, opacity: 0.85 }), lidMat = new THREE.MeshStandardMaterial({ color: 0xff5f8a, roughness: 0.5 });
const jarGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.22, 12), lidGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.05, 12);
function setCargo(kind, n, color) {
  cargoGroup.clear(); cargoGroup.userData.items = [];
  if (!kind) return;
  if (kind === 'jars') {
    const crate = add(new THREE.BoxGeometry(1.1, 0.3, 0.85), M.wood, 0, 0.93, -1.5, cargoGroup);
    for (let i = 0; i < n; i++) {
      const j = new THREE.Group(), x = -0.42 + (i % 4) * 0.28, z = -1.75 + Math.floor(i / 4) * 0.26;
      j.add(new THREE.Mesh(jarGeo, jarMat)); const l = new THREE.Mesh(lidGeo, lidMat); l.position.y = 0.13; j.add(l);
      j.position.set(x, 1.2, z); cargoGroup.add(j); cargoGroup.userData.items.push(j);
    }
  } else {
    for (let c = 0; c < 3; c++) {
      const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.32, 0.45), M.wood));
      const fp = fruitPile(color, 10, 0.08); fp.scale.set(0.6, 1, 0.8); fp.position.y = 0.1; g.add(fp);
      g.position.set(-0.55 + c * 0.55, 0.95, -1.5 + (c % 2) * 0.3); cargoGroup.add(g); cargoGroup.userData.items.push(g);
    }
  }
}


// ================= NIGHT DRIVER SKELETON: HUD, cockpit, controls, gearbox =================
const dash = $('dash'), ctx = dash.getContext('2d');
let VW = 0, VH = 0, DPR = 1;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));
const rnd = (a, b) => a + Math.random() * (b - a);
const GEAR_TOP = W.GEAR_TOP, MPH_PER_UNIT = 52;
const TRIM = ['#d4232a', '#fbbf24', '#4ade80']; // lehua red, gold, fern green

const S = { mode: 'title', time: 0, smooth: 0, kdu: 0, walletPulse: 0, shake: 0, flash: 0, cond: 100, cam: 'hood', topH: 150, rain: true, sound: true, cargo: null, deliveries: 0, jobStep: 0 };
const P = { steer: 0, targetSteer: 0, wheel: 0, gear: 1, rpm: .18, gas: 0, gasTarget: 0, brake: 0, brakeTarget: 0, rev: 0, revTarget: 0 };
try { const sv = JSON.parse(localStorage.getItem('dirty-fruit') || '{}'); S.kdu = sv.kdu || 0; S.deliveries = sv.deliveries || 0; } catch (e) { }
function save() { try { localStorage.setItem('dirty-fruit', JSON.stringify({ kdu: S.kdu, deliveries: S.deliveries })); } catch (e) { } }
let floaters = [], cleanT = 0, shiftPromptT = 0, shiftCooldown = 0, arrivalBanner = { text: '', sub: '', color: '#4ade80', t: 0 };
const GFX = { drops: Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(2, 6), v: rnd(.02, .08) })) };

function resize() {
  DPR = Math.min(2, devicePixelRatio || 1); VW = innerWidth; VH = innerHeight;
  dash.width = VW * DPR; dash.height = VH * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  renderer.setSize(VW, VH, false); camera.aspect = VW / VH;
  const L = layout(); camera.setViewOffset(VW, VH + L.dashH, 0, L.dashH, VW, VH); camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

// ---- audio (Night Driver beep plus a truck engine) ----
let AC = null, eng = null, rainGain = null;
function audioStart() {
  if (AC || !S.sound) return;
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    const o1 = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
    o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0;
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(AC.destination); o1.start(); o2.start();
    const nb = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ns = AC.createBufferSource(); ns.buffer = nb; ns.loop = true; const nf = AC.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 2400; rainGain = AC.createGain(); rainGain.gain.value = 0;
    ns.connect(nf); nf.connect(rainGain); rainGain.connect(AC.destination); ns.start();
    eng = { o1, o2, f, g, nb };
  } catch (e) { AC = null; }
}
function beep(f, d = .08, type = 'sine', g = .05) {
  if (!AC || !S.sound) return;
  try { const o = AC.createOscillator(), gn = AC.createGain(); o.type = type; o.frequency.value = f; gn.gain.setValueAtTime(g, AC.currentTime); gn.gain.exponentialRampToValueAtTime(.001, AC.currentTime + d); o.connect(gn).connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) { }
}
function thunk(v) {
  if (!AC || !S.sound) return;
  const s = AC.createBufferSource(); s.buffer = eng.nb; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180 + v * 40; const g = AC.createGain();
  g.gain.setValueAtTime(Math.min(0.5, 0.06 * v), AC.currentTime); g.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + 0.18);
  s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); s.stop(AC.currentTime + 0.2);
}
function chime(up = true) { (up ? [660, 880, 1320] : [440, 330, 220]).forEach((f, i) => setTimeout(() => beep(f, .3, 'sine', .12), i * 120)); }
$('sound').onclick = e => { e.stopPropagation(); S.sound = !S.sound; $('sound').textContent = S.sound ? 'SOUND ON' : 'SOUND OFF'; if (AC) (S.sound ? AC.resume() : AC.suspend()); else audioStart(); };

// ---- crew line (Night Driver's Ruch slot, filled by Ipo) ----
function ipo(text) { $('ipoText').textContent = 'Ipo: ' + text; }

// ---- HUD ----
function updateHud() {
  $('smooth').textContent = 'SMOOTH ' + S.smooth;
  $('cargo').textContent = !S.cargo ? 'BED EMPTY' : S.cargo.kind === 'jars' ? 'JARS ' + S.cargo.n : (S.cargo.fruit.toUpperCase() + ' ' + Math.round(S.cond) + '%');
  $('wallet').textContent = 'FLASHTOWN WALLET ' + Math.round(S.kdu) + ' KDU';
}
function pushFloater(x, y, text, color, t = 1.25) { floaters.push({ x, y, text, color, t }); }
function addScore(n, x, y, label) { S.smooth += n; if (label) pushFloater(x ?? VW / 2, y ?? VH * .4, label, '#a5f3fc'); updateHud(); }
function showArrival(text, sub, color = '#4ade80', dur = 3, crew = null) { arrivalBanner = { text, sub, color, t: dur, crew }; }

// ---- jobs ----
// Loop: jars from FlashTown, fruit from a stand. Every other run goes to a crew safe house instead of out to town.
const STANDS = W.LANDMARKS.filter(l => l.kind === 'stand'), SAFES = W.LANDMARKS.filter(l => l.kind === 'safe');
let job = null;
function nextJob(announce = true) {
  const step = S.jobStep % 4, lap = Math.floor(S.jobStep / 4), crew = SAFES[lap % SAFES.length], who = crew && CREWK[crew.crew].name;
  if (step === 0) job = { kind: 'load', at: 'flashtown', cargo: 'jars', mode: 'JAR RUN', text: 'Load Fruity Puppy jars at FlashTown' };
  else if (step === 1) job = lap % 2 === 0
    ? { kind: 'drop', at: 'post', cargo: 'jars', mode: 'JAR RUN', text: 'Run the jars to the post office road out of Eden Roc' }
    : { kind: 'drop', at: crew.id, cargo: 'jars', mode: 'CREW DROP', text: `Take the jars to ${who}'s safe house`, crew: crew.crew };
  else if (step === 2) { const s = STANDS[(lap * 5 + 1) % STANDS.length]; job = { kind: 'load', at: s.id, cargo: 'fruit', mode: 'FRUIT RUN', text: `Pick up ${s.fruit} at the ${s.label.toLowerCase()}`, fruit: s }; }
  else job = lap % 2 === 0
    ? { kind: 'drop', at: crew.id, cargo: 'fruit', mode: 'CREW DROP', text: `Bring the ${S.cargo?.fruit || 'fruit'} to ${who}'s safe house`, crew: crew.crew }
    : { kind: 'drop', at: 'market', cargo: 'fruit', mode: 'FRUIT RUN', text: `Run the ${S.cargo?.fruit || 'fruit'} to the Saturday market road` };
  $('mode').textContent = job.mode;
  if (announce) showArrival(job.mode, job.text, job.mode === 'JAR RUN' ? '#fbbf24' : job.crew ? CREWK[job.crew].color : '#4ade80', 3, job.crew);
}

// ---- LOCKED DRIVING CONTROLS (Night Driver geometry) ----
const pointers = new Map(); let wheelPointer = null, shiftStart = null, gasPointer = null, brakePointer = null, revPointer = null;
const keys = {};
function layout() {
  const dashH = clamp(VH * .235, 148, 196), dashTop = VH - dashH;
  const rx = VW * .555, rw = VW - rx - 10;
  const shiftY = dashTop + 8, shiftH = clamp(dashH * .26, 38, 50);
  const pedalY = shiftY + shiftH + 8, pedalH = VH - pedalY - 10, gap = 5;
  const revW = (rw - gap * 2) * .28, brakeW = (rw - gap * 2) * .28, gasW = (rw - gap * 2) * .44;
  return { dashTop, dashH, wheelX: VW * .215, wheelY: VH - dashH * .44, wheelR: clamp(Math.min(VW, VH) * .152, 58, 96),
    shiftX: rx, shiftW: rw, shiftY, shiftH, pedalY, pedalH, revX: rx, revW, brakeX: rx + revW + gap, brakeW, gasX: rx + revW + gap + brakeW + gap, gasW };
}
function shift(dir, auto) {
  if (S.mode !== 'drive' || shiftCooldown > 0) return;
  const old = P.gear; P.gear = clamp(P.gear + dir, 1, 5); if (P.gear === old) return;
  shiftCooldown = .28; S.flash = .25; beep(dir > 0 ? 520 : 340, .07, 'triangle', .06);
  if (auto) pushFloater(VW * .68, VH * .52, 'AUTO SHIFT ' + P.gear, '#a5f3fc', .75);
  else if (dir > 0 && P.rpm > .45 && P.rpm < 1.05) { addScore(50, VW * .68, VH * .52, 'CLEAN SHIFT +50'); ipo('Chee, smooth shift. Da jars no even feel um.'); }
  else if (dir < 0) { addScore(15, VW * .68, VH * .52, 'DOWNSHIFT +15'); ipo('Good. Let da motor do da braking on da hill.'); }
}
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); keys[k] = true;
  if (k === 'e') shift(1); if (k === 'q') shift(-1);
  if (k === 'c') cycleCam(); if (k === 'm') toggleMap(); if (k === 't') resetToRoad();
  if (['arrowup', 'arrowdown', ' '].includes(k)) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
dash.addEventListener('pointerdown', e => {
  audioStart();
  if (S.mode !== 'drive') return;
  try { dash.setPointerCapture(e.pointerId); } catch (x) { }
  const x = e.clientX, y = e.clientY, L = layout(); pointers.set(e.pointerId, { x, y });
  if (x >= L.shiftX - 6 && y >= L.dashTop - 6) {
    if (y < L.pedalY - 4) { shift(x < L.shiftX + L.shiftW / 2 ? 1 : -1); shiftStart = { id: e.pointerId, y }; return; }
    if (x >= L.gasX - 3) { gasPointer = { id: e.pointerId }; P.gasTarget = clamp(.35 + .65 * ((y - L.pedalY) / L.pedalH), .35, 1); beep(180, .05, 'triangle', .03); return; }
    if (x >= L.brakeX - 3) { brakePointer = { id: e.pointerId }; P.brakeTarget = clamp(.45 + .55 * ((y - L.pedalY) / L.pedalH), .45, 1); return; }
    revPointer = { id: e.pointerId }; P.revTarget = clamp(.55 + .45 * ((y - L.pedalY) / L.pedalH), .55, 1); beep(135, .06, 'sawtooth', .03); return;
  }
  if (y > VH * .48 && x < VW * .60) wheelPointer = { id: e.pointerId, startX: x, startSteer: P.targetSteer };
});
dash.addEventListener('pointermove', e => {
  const p = pointers.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY;
  if (wheelPointer && e.pointerId === wheelPointer.id) P.targetSteer = clamp(wheelPointer.startSteer + (e.clientX - wheelPointer.startX) / 110, -1, 1);
  if (shiftStart && e.pointerId === shiftStart.id) { const dy = e.clientY - shiftStart.y; if (dy < -42) { shift(1); shiftStart.y = e.clientY; } else if (dy > 42) { shift(-1); shiftStart.y = e.clientY; } }
  const L = layout();
  if (gasPointer && e.pointerId === gasPointer.id) P.gasTarget = clamp(.35 + .65 * ((e.clientY - L.pedalY) / L.pedalH), .35, 1);
  if (brakePointer && e.pointerId === brakePointer.id) P.brakeTarget = clamp(.45 + .55 * ((e.clientY - L.pedalY) / L.pedalH), .45, 1);
  if (revPointer && e.pointerId === revPointer.id) P.revTarget = clamp(.55 + .45 * ((e.clientY - L.pedalY) / L.pedalH), .55, 1);
});
function endPointer(e) {
  pointers.delete(e.pointerId);
  if (wheelPointer && e.pointerId === wheelPointer.id) { wheelPointer = null; P.targetSteer = 0; }
  if (shiftStart && e.pointerId === shiftStart.id) shiftStart = null;
  if (gasPointer && e.pointerId === gasPointer.id) { gasPointer = null; P.gasTarget = 0; }
  if (brakePointer && e.pointerId === brakePointer.id) { brakePointer = null; P.brakeTarget = 0; }
  if (revPointer && e.pointerId === revPointer.id) { revPointer = null; P.revTarget = 0; }
}
dash.addEventListener('pointerup', endPointer); dash.addEventListener('pointercancel', endPointer);

function updateControls(dt) {
  shiftCooldown = Math.max(0, shiftCooldown - dt);
  const kb = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0);
  if (kb !== 0 && !wheelPointer) P.targetSteer = kb; else if (!wheelPointer) P.targetSteer = 0;
  P.steer = damp(P.steer, P.targetSteer, 11, dt); P.wheel = damp(P.wheel, P.steer * 1.95, 16, dt);
  P.gas = damp(P.gas, Math.max(P.gasTarget, keys.arrowup || keys.w ? 1 : 0), 16, dt);
  P.brake = damp(P.brake, Math.max(P.brakeTarget, keys.arrowdown || keys.s || keys[' '] ? 1 : 0), 11, dt);
  P.rev = damp(P.rev, Math.max(P.revTarget, keys.r ? 1 : 0), 14, dt);
  const sp = T.v / W.SPEED_UNIT, top = GEAR_TOP[P.gear];
  P.rpm = clamp(.16 + .72 * (Math.abs(sp) / Math.max(.2, top)) + (P.gas + P.rev * .6) * .20 - P.brake * .06, 0, 1.12);
  if (P.gas > .25 && sp > 0 && P.rpm > .86 && P.gear < 5) { shiftPromptT += dt; if (shiftPromptT > .45) { shiftPromptT = 0; shift(1, true); } } else shiftPromptT = 0;
  if (sp >= 0 && sp < GEAR_TOP[Math.max(1, P.gear - 1)] * .72 && P.gear > 1 && P.brake < .2) shift(-1, true);
}

// ---- cockpit (Night Driver dashboard, FlashTown trim) ----
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function glow(x, y, r, color, alpha) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = alpha; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
function drawCockpit() {
  const L = layout();
  const g = ctx.createLinearGradient(0, L.dashTop, 0, VH);
  g.addColorStop(0, 'rgba(20,28,18,.96)'); g.addColorStop(.18, 'rgba(10,16,10,.98)'); g.addColorStop(1, '#040703');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, VH); ctx.lineTo(0, L.dashTop + 18); ctx.quadraticCurveTo(VW / 2, L.dashTop - 14, VW, L.dashTop + 18); ctx.lineTo(VW, VH); ctx.closePath(); ctx.fill();
  const trimG = ctx.createLinearGradient(0, 0, VW, 0); trimG.addColorStop(0, TRIM[0]); trimG.addColorStop(.5, TRIM[1]); trimG.addColorStop(1, TRIM[2]);
  ctx.strokeStyle = trimG; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, L.dashTop + 18); ctx.quadraticCurveTo(VW / 2, L.dashTop - 14, VW, L.dashTop + 18); ctx.stroke();
  // steering wheel
  ctx.save(); ctx.translate(L.wheelX, L.wheelY); ctx.rotate(P.wheel);
  ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 18; ctx.lineWidth = clamp(L.wheelR * .18, 13, 21);
  const wg = ctx.createLinearGradient(-L.wheelR, -L.wheelR, L.wheelR, L.wheelR); wg.addColorStop(0, '#5b5246'); wg.addColorStop(.35, '#1d1712'); wg.addColorStop(.65, '#0b0806'); wg.addColorStop(1, '#7a6a55');
  ctx.strokeStyle = wg; ctx.beginPath(); ctx.arc(0, 0, L.wheelR, 0, 7); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(232,226,207,.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, L.wheelR - clamp(L.wheelR * .09, 6, 10), 0, 7); ctx.stroke();
  ctx.strokeStyle = TRIM[1]; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, L.wheelR, -Math.PI / 2 - .22, -Math.PI / 2 + .22); ctx.stroke();
  const spokeG = ctx.createLinearGradient(-L.wheelR, 0, L.wheelR, 0); spokeG.addColorStop(0, '#3a332b'); spokeG.addColorStop(.5, '#e8e2cf'); spokeG.addColorStop(1, '#2a241d');
  ctx.strokeStyle = spokeG; ctx.lineWidth = clamp(L.wheelR * .12, 9, 15);
  [-2.55, -.59, Math.PI / 2].forEach(a => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * L.wheelR * .9, Math.sin(a) * L.wheelR * .9); ctx.stroke(); });
  const hubG = ctx.createRadialGradient(-4, -4, 2, 0, 0, L.wheelR * .32); hubG.addColorStop(0, '#3a332b'); hubG.addColorStop(1, '#070503');
  ctx.fillStyle = hubG; ctx.beginPath(); ctx.arc(0, 0, L.wheelR * .31, 0, 7); ctx.fill(); ctx.strokeStyle = TRIM[1]; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = '#fde68a'; ctx.font = '900 ' + (L.wheelR * .28) + 'px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('F', 0, 1);
  ctx.restore(); ctx.textBaseline = 'alphabetic';
  if (S.time < 7 || wheelPointer) {
    ctx.strokeStyle = wheelPointer ? 'rgba(74,222,128,.95)' : 'rgba(74,222,128,.55)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(L.wheelX, L.wheelY, L.wheelR + 13, -Math.PI / 2 - .75, -Math.PI / 2 + .75); ctx.stroke();
    ctx.fillStyle = '#bbf7d0'; ctx.font = '800 12px system-ui'; ctx.textAlign = 'center'; ctx.fillText('THUMB ON TOP', L.wheelX, L.wheelY - L.wheelR - 22);
  }
  // gauges
  const cx = VW * .458, isRev = T.v < -0.5 || P.rev > .12;
  ctx.textAlign = 'center'; ctx.fillStyle = isRev ? '#fb923c' : (S.flash > 0 ? '#a3e635' : '#fbbf24');
  ctx.font = '900 ' + clamp(VW * .085, 30, 42) + 'px system-ui'; ctx.fillText(isRev ? 'R' : P.gear, cx, L.dashTop + 30);
  ctx.fillStyle = isRev ? '#fdba74' : '#a8a28f'; ctx.font = '800 10px system-ui'; ctx.fillText(isRev ? 'REV' : 'GEAR', cx, L.dashTop + 44);
  ctx.fillStyle = '#fff'; ctx.font = '900 ' + clamp(VW * .082, 28, 42) + 'px system-ui'; ctx.fillText(Math.round(Math.abs(T.v) * 2.237), cx, L.dashTop + L.dashH * .54);
  ctx.fillStyle = '#86efac'; ctx.font = '800 10px system-ui'; ctx.fillText('MPH', cx, L.dashTop + L.dashH * .54 + 14);
  ctx.fillStyle = S.walletPulse > 0 ? '#fff7cc' : '#fde68a'; ctx.font = '900 12px system-ui'; ctx.fillText(Math.round(S.kdu) + ' KDU', cx, L.dashTop + L.dashH * .54 + 30);
  ctx.fillStyle = S.cargo && S.cond < 40 ? '#fca5a5' : '#a8a28f'; ctx.font = '800 10px system-ui'; ctx.fillText(S.cargo ? 'CARGO ' + Math.round(S.cond) + '%' : 'BED EMPTY', cx, L.dashTop + L.dashH * .54 + 44);
  const bw = clamp(VW * .20, 70, 108), bx = cx - bw / 2, by = L.dashTop + L.dashH * .88;
  ctx.fillStyle = 'rgba(255,255,255,.14)'; rr(bx, by, bw, 7, 4); ctx.fill();
  const rpmG = ctx.createLinearGradient(bx, 0, bx + bw, 0); rpmG.addColorStop(0, '#4ade80'); rpmG.addColorStop(.75, '#f59e0b'); rpmG.addColorStop(1, '#ef4444');
  ctx.fillStyle = rpmG; rr(bx, by, bw * clamp(P.rpm, 0, 1), 7, 4); ctx.fill();
  const prompt = P.gas > .25 && P.rpm > .82 && P.gear < 5 && Math.sin(S.time * 9) > -.25;
  [[L.shiftX, 'SHIFT +', prompt], [L.shiftX + L.shiftW / 2 + 4, 'SHIFT -', false]].forEach(([x, label, hot]) => {
    const w = L.shiftW / 2 - 4, sg = ctx.createLinearGradient(0, L.shiftY, 0, L.shiftY + L.shiftH);
    sg.addColorStop(0, hot ? '#f59e0b' : '#26301f'); sg.addColorStop(1, hot ? '#b45309' : '#121a10');
    ctx.fillStyle = sg; rr(x, L.shiftY, w, L.shiftH, 12); ctx.fill();
    ctx.strokeStyle = hot ? '#fde68a' : 'rgba(168,162,143,.38)'; ctx.lineWidth = hot ? 2.5 : 1.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 ' + clamp(VW * .036, 13, 18) + 'px system-ui'; ctx.fillText(label, x + w / 2, L.shiftY + L.shiftH / 2 + 5);
  });
  const pedal = (cxp, w, val, on1, on2, edge, label, fs, lines, fill) => {
    ctx.save(); ctx.translate(cxp, L.pedalY + L.pedalH / 2); ctx.scale(1, 1 - val * .035);
    const pg = ctx.createLinearGradient(0, -L.pedalH / 2, 0, L.pedalH / 2); pg.addColorStop(0, val > .1 ? on1 : '#26301f'); pg.addColorStop(1, val > .1 ? on2 : '#0b1009');
    ctx.fillStyle = pg; rr(-w / 2, -L.pedalH / 2, w, L.pedalH, 12); ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = val > .1 ? 3 : 2; ctx.stroke();
    if (fill) { ctx.fillStyle = 'rgba(74,222,128,' + (.22 + val * .68) + ')'; rr(-w / 2 + 4, L.pedalH / 2 - L.pedalH * val, w - 8, Math.max(0, L.pedalH * val - 4), 10); ctx.fill(); }
    ctx.strokeStyle = 'rgba(232,226,207,.4)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < lines; i++) { ctx.beginPath(); ctx.moveTo(-w * .26, -L.pedalH * .3 + i * L.pedalH * .17); ctx.lineTo(w * .26, -L.pedalH * .3 + i * L.pedalH * .17); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.font = '900 ' + fs + 'px system-ui'; ctx.fillText(label, 0, L.pedalH * .39);
    ctx.restore();
  };
  if (P.rev > .08) glow(L.revX + L.revW / 2, L.pedalY + L.pedalH / 2, L.revW * .9, 'rgba(251,146,60,.85)', .38 * P.rev);
  pedal(L.revX + L.revW / 2, L.revW, P.rev, '#ea580c', '#9a3412', P.rev > .1 ? '#fed7aa' : 'rgba(251,146,60,.75)', 'REV', clamp(VW * .032, 11, 15), 3);
  pedal(L.brakeX + L.brakeW / 2, L.brakeW, P.brake, '#dc2626', '#7f1d1d', P.brake > .1 ? '#fecaca' : 'rgba(248,113,113,.65)', 'BRAKE', clamp(VW * .028, 10, 13), 3);
  if (P.gas > .08) glow(L.gasX + L.gasW / 2, L.pedalY + L.pedalH / 2, L.gasW * .85, 'rgba(74,222,128,.8)', .35 * P.gas);
  pedal(L.gasX + L.gasW / 2, L.gasW, P.gas, '#15803d', '#22c55e', P.gas > .1 ? '#bbf7d0' : 'rgba(74,222,128,.75)', 'GAS', clamp(VW * .048, 17, 26), 4, true);
  if (P.gas < .08 && S.time < 9) { ctx.fillStyle = '#bbf7d0'; ctx.font = '900 10px system-ui'; ctx.fillText('HOLD', L.gasX + L.gasW / 2, L.pedalY + L.pedalH * .14); }
  if (prompt) { ctx.fillStyle = '#fde68a'; ctx.font = '900 16px system-ui'; ctx.fillText('SHIFT!', cx, L.dashTop - 16); }
}
// target compass above the dash
function drawCompass() {
  if (!job) return;
  const L = layout(), l = LMK[job.at], d = Math.hypot(T.x - l.stop.x, T.z - l.stop.z), b = Math.atan2(l.stop.x - T.x, l.stop.z - T.z);
  const rel = S.cam === 'top' ? Math.PI - b : T.h - b, x = VW / 2, y = L.dashTop - (S.flash > 0 || P.rpm > .82 ? 62 : 40);
  ctx.save(); ctx.translate(x - 62, y); ctx.rotate(rel);
  ctx.fillStyle = '#fbbf24'; ctx.strokeStyle = '#1a1206'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(10, 11); ctx.lineTo(0, 6); ctx.lineTo(-10, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.textAlign = 'left'; ctx.font = '900 15px system-ui'; ctx.fillStyle = '#fff'; ctx.shadowColor = '#000'; ctx.shadowBlur = 8;
  ctx.fillText((d > 300 ? (d / 1609).toFixed(1) + ' MI' : Math.round(d * 3.28) + ' FT'), x - 44, y - 2);
  ctx.font = '800 11px system-ui'; ctx.fillStyle = '#e8e2cf'; ctx.fillText(l.label.toUpperCase(), x - 44, y + 12); ctx.shadowBlur = 0;
}
function drawArrivalBanner() {
  if (arrivalBanner.t <= 0) return;
  const a = clamp(arrivalBanner.t, 0, 1), y = VH * .2; ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(8,14,8,.86)'; rr(18, y, VW - 36, 66, 16); ctx.fill(); ctx.strokeStyle = arrivalBanner.color; ctx.lineWidth = 2.5; ctx.stroke();
  const im = arrivalBanner.crew && crewImg[arrivalBanner.crew], pic = im && im.complete && im.naturalWidth, cx2 = pic ? VW / 2 + 30 : VW / 2;
  if (pic) { ctx.save(); rr(18, y, VW - 36, 66, 16); ctx.clip(); const h = 92, w = h * im.naturalWidth / im.naturalHeight; ctx.drawImage(im, 24, y - 4, w, h); ctx.restore(); }
  ctx.textAlign = 'center'; ctx.fillStyle = arrivalBanner.color; ctx.font = '900 ' + clamp(VW * .06, 20, 28) + 'px Impact, system-ui'; ctx.fillText(arrivalBanner.text, cx2, y + 30);
  ctx.fillStyle = '#fff'; ctx.font = '800 ' + (pic ? 12 : 13) + 'px system-ui'; ctx.fillText(arrivalBanner.sub, cx2, y + 52, VW - (pic ? 130 : 50)); ctx.globalAlpha = 1;
}
function drawArrive(d) {
  if (!job || d > 16) return;
  const L = layout(), x = VW / 2, y = VH * .38, p = clamp(arrive / 1.2, 0, 1), near = Math.abs(T.v) < 2.5;
  ctx.fillStyle = 'rgba(8,14,8,.8)'; rr(x - 90, y - 22, 180, 44, 22); ctx.fill();
  ctx.fillStyle = TRIM[1]; rr(x - 90, y - 22, 180 * p, 44, 22); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '900 16px system-ui'; ctx.fillText(near ? (job.kind === 'load' ? 'LOADING…' : 'UNLOADING…') : 'STOP HERE', x, y + 6);
}
function drawLens() {
  if (!S.rain) return;
  for (let i = 0; i < GFX.drops.length; i++) {
    const d = GFX.drops[i], yy = ((d.y + S.time * d.v) % 1) * VH, xx = d.x * VW + Math.sin(S.time + i) * 2;
    const g = ctx.createRadialGradient(xx - d.r * .35, yy - d.r * .35, 0, xx, yy, d.r * 2);
    g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.35, 'rgba(200,230,210,.14)'); g.addColorStop(1, 'transparent');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(xx, yy, d.r * 1.8, 0, 7); ctx.fill();
  }
}
function drawVignette() { const v = ctx.createRadialGradient(VW / 2, VH * .46, Math.min(VW, VH) * .38, VW / 2, VH * .52, Math.max(VW, VH) * .82); v.addColorStop(0, 'transparent'); v.addColorStop(1, 'rgba(0,0,0,.34)'); ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH); }
function drawOverlay(d) {
  ctx.clearRect(0, 0, VW, VH);
  ctx.save(); if (S.shake > 0) ctx.translate(rnd(-S.shake, S.shake), rnd(-S.shake, S.shake));
  drawVignette(); drawLens();
  if (S.mode === 'drive') { drawCompass(); drawArrive(d); drawArrivalBanner(); drawCockpit(); }
  floaters.forEach(f => { ctx.globalAlpha = clamp(f.t, 0, 1); ctx.fillStyle = f.color; ctx.font = '900 19px system-ui'; ctx.textAlign = 'center'; ctx.shadowColor = '#000'; ctx.shadowBlur = 8; ctx.fillText(f.text, f.x, f.y); });
  ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.restore();
}

// ---- cameras: HOOD (Night Driver), CHASE, TOP ----
const CAMS = ['hood', 'chase', 'top'], CAM_NAMES = { hood: 'VIEW: HOOD', chase: 'VIEW: CHASE', top: 'VIEW: TOP' };
let camInit = true; const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
function cycleCam() { S.cam = CAMS[(CAMS.indexOf(S.cam) + 1) % 3]; $('view').textContent = CAM_NAMES[S.cam]; camInit = true; }
$('view').onclick = e => { e.stopPropagation(); cycleCam(); };
addEventListener('wheel', e => { if (S.cam === 'top') S.topH = clamp(S.topH * (e.deltaY > 0 ? 1.12 : 0.89), 35, 420); }, { passive: true });
function updateCamera(dt) {
  const fx = Math.sin(T.h), fz = Math.cos(T.h), shake = Math.min(0.25, (T.vis || 0) * 0.01);
  interior.forEach(m => { m.visible = S.cam !== 'hood'; });
  if (S.cam === 'hood') {
    camera.fov = 70; truck.updateMatrixWorld(true); eye.getWorldPosition(camera.position); eye.getWorldQuaternion(camera.quaternion);
    camera.position.y += (Math.random() - .5) * shake * 0.5;
  } else if (S.cam === 'chase') {
    camera.fov = 62;
    const target = new THREE.Vector3(T.x - fx * 8.5, 0, T.z - fz * 8.5); target.y = Math.max(T.y + 3.3, W.groundY(target.x, target.z) + 1.6);
    const look = new THREE.Vector3(T.x + fx * 4, T.y + 1.3, T.z + fz * 4), k = camInit ? 1 : 1 - Math.exp(-dt * 5);
    camPos.lerp(target, k); camLook.lerp(look, camInit ? 1 : 1 - Math.exp(-dt * 8));
    camera.position.copy(camPos); camera.position.y += (Math.random() - .5) * shake; camera.up.set(0, 1, 0); camera.lookAt(camLook);
  } else {
    camera.fov = 50;
    const target = new THREE.Vector3(T.x + fx * S.topH * 0.12, T.y + S.topH, T.z + fz * S.topH * 0.12 + S.topH * 0.18), k = camInit ? 1 : 1 - Math.exp(-dt * 4);
    camPos.lerp(target, k); camera.position.copy(camPos); camera.up.set(0, 0, -1); camera.lookAt(camPos.x, T.y, camPos.z - S.topH * 0.18);
  }
  camInit = false; camera.updateProjectionMatrix();
}

// ---- rain ----
const rainN = isTouch ? 1400 : 3000, rainGeo = new THREE.BufferGeometry(), rainPos = new Float32Array(rainN * 6);
for (let i = 0; i < rainN; i++) { const x = (rand() - .5) * 70, y = rand() * 40, z = (rand() - .5) * 70; rainPos.set([x, y, z, x, y - 0.6, z], i * 6); }
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainMesh = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xc8d2d8, transparent: true, opacity: 0.4 }));
rainMesh.frustumCulled = false; scene.add(rainMesh);
$('rain').onclick = e => { e.stopPropagation(); S.rain = !S.rain; $('rain').textContent = S.rain ? 'RAIN ON' : 'RAIN OFF'; rainMesh.visible = S.rain; };

// ---- map (minimap and full map) ----
const MS = 0.17, B = W.BOUNDS, mapCv = document.createElement('canvas');
mapCv.width = Math.round((B.x1 - B.x0) * MS); mapCv.height = Math.round((B.z1 - B.z0) * MS);
{
  const g = mapCv.getContext('2d'); g.fillStyle = '#1f3523'; g.fillRect(0, 0, mapCv.width, mapCv.height);
  for (let i = 0; i < 2500; i++) { g.fillStyle = i % 2 ? 'rgba(60,90,50,.25)' : 'rgba(20,35,20,.3)'; g.beginPath(); g.arc(rand() * mapCv.width, rand() * mapCv.height, 2 + rand() * 8, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(160,190,130,.35)'; W.HOUSES.forEach(h => g.fillRect((h.x - B.x0) * MS - 1.5, (h.z - B.z0) * MS - 1.5, 3, 3));
  g.lineCap = 'round'; g.lineJoin = 'round'; const order = ['K', 'L', 'U', 'R', 'T', 'P'];
  [...W.roads].sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type)).forEach(r => {
    g.strokeStyle = r.type === 'P' ? '#f0c84a' : r.type === 'T' ? '#e8dba8' : r.paved ? '#cfcac0' : '#c08a66';
    g.lineWidth = r.type === 'P' ? 3.4 : r.type === 'T' ? 2.6 : r.type === 'K' ? 1.2 : 1.8;
    g.beginPath(); r.pts.forEach((p, i) => { const x = (p.x - B.x0) * MS, y = (p.z - B.z0) * MS; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
  });
}
const mini = $('mini'), mg = mini.getContext('2d');
function landmarkIcon(g, l, x, y, active, size = 6) {
  g.beginPath(); g.arc(x, y, active ? size + 2 : size, 0, 7);
  g.fillStyle = l.kind === 'home' ? '#ff7a2f' : l.kind === 'post' ? '#4a86e8' : l.kind === 'market' ? '#3fbf5a' : (l.color || '#fff'); g.fill();
  g.lineWidth = active ? 3 : 1.5; g.strokeStyle = active ? '#ffd34d' : '#10170f'; g.stroke();
  if (l.crew) { g.fillStyle = '#10170f'; g.font = `900 ${Math.round(size * 1.25)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(CREWK[l.crew].name[0], x, y + 0.5); }
}
function drawMini() {
  const w = mini.width, R = w / 2, z = R / (320 * MS), a = Math.atan2(Math.cos(T.h), Math.sin(T.h)), phi = S.cam === 'top' ? 0 : -Math.PI / 2 - a;
  mg.save(); mg.clearRect(0, 0, w, w); mg.beginPath(); mg.arc(R, R, R - 2, 0, 7); mg.clip();
  mg.translate(R, R); mg.rotate(phi); mg.scale(z, z); mg.drawImage(mapCv, -(T.x - B.x0) * MS, -(T.z - B.z0) * MS); mg.restore();
  const c = Math.cos(phi), s = Math.sin(phi);
  for (const l of W.LANDMARKS) {
    const active = job && job.at === l.id, dx = (l.x - T.x) * MS * z, dy = (l.z - T.z) * MS * z; let x = dx * c - dy * s, y = dx * s + dy * c; const d = Math.hypot(x, y);
    if (d > R - 10) { if (!active) continue; x *= (R - 10) / d; y *= (R - 10) / d; }
    landmarkIcon(mg, l, R + x, R + y, active, 7);
  }
  mg.save(); mg.translate(R, R); mg.rotate(S.cam === 'top' ? a + Math.PI / 2 : 0);
  mg.fillStyle = '#fff'; mg.strokeStyle = '#000'; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(0, -14); mg.lineTo(10, 11); mg.lineTo(0, 5); mg.lineTo(-10, 11); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
  mg.beginPath(); mg.arc(R, R, R - 2, 0, 7); mg.lineWidth = 4; mg.strokeStyle = 'rgba(251,191,36,.8)'; mg.stroke();
}
const big = $('bigmap'), bg = big.getContext('2d');
function toggleMap() { $('mapWrap').hidden = !$('mapWrap').hidden; if (!$('mapWrap').hidden) drawBig(); }
mini.onclick = e => { e.stopPropagation(); toggleMap(); }; $('mapWrap').onclick = toggleMap;
function drawBig() {
  const W2 = big.clientWidth * DPR, H2 = big.clientHeight * DPR; big.width = W2; big.height = H2;
  const sc = Math.min(W2 / mapCv.width, H2 / mapCv.height), ox = (W2 - mapCv.width * sc) / 2, oy = (H2 - mapCv.height * sc) / 2;
  bg.fillStyle = '#0b120a'; bg.fillRect(0, 0, W2, H2); bg.drawImage(mapCv, ox, oy, mapCv.width * sc, mapCv.height * sc);
  const Pm = (x, z) => [ox + (x - B.x0) * MS * sc, oy + (z - B.z0) * MS * sc];
  bg.font = `800 ${13 * DPR}px system-ui`; bg.textBaseline = 'middle';
  for (const l of W.LANDMARKS) {
    const [x, y] = Pm(l.x, l.z), active = job && job.at === l.id; landmarkIcon(bg, l, x, y, active, 6 * DPR);
    const lab = l.id === 'flashtown' ? "FlashTown, Jessie's safe house" : l.label; bg.textAlign = 'left';
    bg.fillStyle = l.crew ? l.color : '#fff'; bg.strokeStyle = 'rgba(0,0,0,.7)'; bg.lineWidth = 3; bg.strokeText(lab, x + 10 * DPR, y); bg.fillText(lab, x + 10 * DPR, y);
  }
  const [px, py] = Pm(T.x, T.z), a = Math.atan2(Math.cos(T.h), Math.sin(T.h)) + Math.PI / 2, s = 9 * DPR;
  bg.save(); bg.translate(px, py); bg.rotate(a); bg.fillStyle = '#fff'; bg.strokeStyle = '#000'; bg.lineWidth = 2; bg.beginPath(); bg.moveTo(0, -s); bg.lineTo(s * .7, s * .8); bg.lineTo(0, s * .35); bg.lineTo(-s * .7, s * .8); bg.closePath(); bg.fill(); bg.stroke(); bg.restore();
  bg.fillStyle = 'rgba(255,255,255,.8)'; bg.font = `600 ${11 * DPR}px system-ui`; bg.textAlign = 'left'; bg.fillText('Eden Roc · roads © OpenStreetMap contributors · north is up · tap to close', 12 * DPR, H2 - 14 * DPR);
}

// ---- jobs, cargo, back to road ----
function resetToRoad() {
  let best = null;
  W.roads.forEach(r => { for (let k = 0; k < r.pts.length - 1; k++) { const a = r.pts[k], b = r.pts[k + 1], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1; const t = clamp(((T.x - a.x) * dx + (T.z - a.z) * dz) / L2, 0, 1); const x = a.x + dx * t, z = a.z + dz * t, d = Math.hypot(x - T.x, z - T.z); if (!best || d < best.d) best = { d, x, z, h: Math.atan2(dx, dz) }; } });
  const h = Math.abs(((best.h - T.h + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < Math.PI / 2 ? best.h : best.h + Math.PI;
  Object.assign(T, new W.Truck(best.x, best.z, h)); P.gear = 1; camInit = true; ipo('Back on da road. Try wait, no go in da jungle with da jars.');
}
$('road').onclick = e => { e.stopPropagation(); resetToRoad(); };
function setCargoFromState() { if (!S.cargo) setCargo(null); else if (S.cargo.kind === 'jars') setCargo('jars', S.cargo.n); else setCargo('fruit', 3, S.cargo.color); }
let arrive = 0;
function handleArrival(dt) {
  const l = LMK[job.at], d = Math.hypot(T.x - l.stop.x, T.z - l.stop.z);
  beacon.position.set(l.stop.x, W.groundY(l.stop.x, l.stop.z), l.stop.z);
  arrive = d < 16 && Math.abs(T.v) < 2.5 ? arrive + dt : 0;
  if (arrive > 1.2) {
    arrive = 0;
    if (job.kind === 'drop' && !S.cargo) { S.jobStep = Math.floor(S.jobStep / 4) * 4 + (job.cargo === 'jars' ? 0 : 2); nextJob(); ipo('Ho, da bed stay empty. Go load up first.'); return d; }
    if (job.kind === 'load') {
      if (job.at === 'flashtown') { S.cargo = { kind: 'jars', n: 12, start: 12 }; ipo('12 jars Fruity Puppy loaded. Easy on da potholes, they glass.'); }
      else { S.cargo = { kind: 'fruit', fruit: job.fruit.fruit, color: job.fruit.color }; ipo(`Ono ${job.fruit.fruit} loaded. Keep um fresh, no bounce um.`); }
      S.cond = 100; setCargoFromState(); chime(true);
    } else {
      const pay = S.cargo.kind === 'jars' ? S.cargo.n * 14 : Math.round(90 * S.cond / 100);
      const bonus = Math.round(S.cond * 2);
      S.kdu += pay; S.walletPulse = .45; S.deliveries++; addScore(bonus, VW / 2, VH * .44, 'CLEAN DELIVERY +' + bonus);
      pushFloater(VW / 2, VH * .36, `DELIVERED +${pay} KDU`, '#fde68a', 1.8);
      const who = job.crew && CREWK[job.crew].name;
      ipo(who ? (S.cargo.kind === 'jars' ? `${S.cargo.n} jars at ${who}'s safe house. Mahalo!` : `${S.cargo.fruit[0].toUpperCase() + S.cargo.fruit.slice(1)} at ${who}'s safe house, ${Math.round(S.cond)}% fresh.`)
        : S.cargo.kind === 'jars' ? `${S.cargo.n} jars handed off fo da post office. Mahalo!` : `Fruit handed off fo da market at ${Math.round(S.cond)}% fresh. Not bad, brah.`); chime(true);
      S.cargo = null; setCargoFromState(); save();
    }
    S.jobStep++; nextJob(); updateHud();
  }
  return d;
}
function damage(dt) {
  if (!S.cargo) { T.jolt = 0; T.rattle = 0; T.impact = 0; T.hit = 0; return; }
  const fragile = S.cargo.kind === 'jars' ? 1.5 : 1;
  let dmg = Math.max(0, T.rattle - 4) * 0.9 * dt + Math.max(0, T.jolt - 32) * 0.02 + Math.max(0, T.impact - 2.5) * 6 + Math.max(0, T.hit - 3) * 1.5;
  if (T.impact > 2.5 || T.jolt > 45) { thunk(Math.max(T.impact * 3, T.jolt / 10)); S.shake = Math.min(8, S.shake + 3); cleanT = 0; }
  S.cond = Math.max(0, S.cond - dmg * fragile);
  if (S.cargo.kind === 'jars') {
    const keep = Math.ceil(S.cargo.start * S.cond / 100 - 0.0001);
    if (keep < S.cargo.n) {
      S.cargo.n = keep; pushFloater(VW / 2, VH * .32, keep ? 'CRACK! ' + keep + ' JARS LEFT' : 'ALL JARS BROKE', '#fca5a5', 1.6); chime(false); setCargoFromState();
      ipo(keep ? 'Auwe! One jar wen broke. Slow down on da cinder.' : 'All da jars broke. Back to FlashTown fo more.');
      if (!keep) { S.cargo = null; S.jobStep = 0; nextJob(); }
    }
  }
  T.jolt = 0; T.rattle = 0; T.impact = 0; T.hit = 0; updateHud();
}

// ---- main loop ----
let T = new W.Truck(W.START.x, W.START.z, W.START.h);
const hot = window.claude?.hot;
function snapshot() { return { kdu: S.kdu, deliveries: S.deliveries, jobStep: S.jobStep, x: T.x, z: T.z, h: T.h, cam: S.cam, cond: S.cond, cargo: S.cargo }; }
let last = performance.now(), frame = 0, edgeT = -99;
function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; frame++; S.time += dt;
  if (!building && (!win || Math.hypot(T.x - win.cx, T.z - win.cz) > 230)) {
    const fx = Math.sin(T.h), fz = Math.cos(T.h), ahead = 120 * Math.min(1, Math.abs(T.v) / 10);
    building = W.buildWindow(T.x + fx * ahead, T.z + fz * ahead, QUALITY);
  }
  if (building) {
    const t0 = performance.now(); let r;
    do { r = building.next(); } while (!r.done && performance.now() - t0 < (win ? 7 : 400));
    if (r.done) { applyWindow(r.value); building = null; $('startBtn').disabled = false; $('loading').textContent = ''; }
    else if (!win) $('loading').textContent = 'Loading Eden Roc ' + Math.round(r.value * 100) + '%';
  }
  let d = 99;
  if (S.mode === 'drive' && win) {
    updateControls(dt);
    T.step(dt, { steer: P.steer, gas: P.gas, brake: P.brake, rev: P.rev, gear: P.gear }, win);
    T.vis = Math.max(T.rattle, T.jolt / 8);
    if ((T.vis || 0) < 4 && T.v > 8) { cleanT += dt; if (cleanT > 2) { cleanT = 0; addScore(10); } }
    damage(dt);
    d = handleArrival(dt);
    { const Bd = W.BOUNDS, m = Math.min(T.x - Bd.x0, Bd.x1 - T.x, T.z - Bd.z0, Bd.z1 - T.z); if (m < 25 && S.time - edgeT > 8) { edgeT = S.time; ipo('Dat\'s da edge of Eden Roc. Turn around, brah.'); } }
    S.shake = Math.max(0, S.shake - dt * 24); S.flash = Math.max(0, S.flash - dt); S.walletPulse = Math.max(0, S.walletPulse - dt);
    if (arrivalBanner.t > 0) arrivalBanner.t -= dt;
    floaters.forEach(f => { f.t -= dt; f.y -= 34 * dt; }); floaters = floaters.filter(f => f.t > 0);
    if (frame % 2 === 0) drawMini();
  }
  truck.position.set(T.x, T.y, T.z); truck.rotation.set(-T.pitch, T.h, T.roll);
  wheels.forEach((wh, i) => { wh.pivot.position.y = 0.43 + T.wheelY[i] * Math.cos(T.pitch); wh.spin.rotation.x = T.spin; if (i < 2) wh.pivot.rotation.y = -T.steer; });
  wheelMesh.rotation.z = T.steer * 2.2;
  blob.position.set(T.x, W.terrainY(T.x, T.z) + 0.12, T.z); blob.rotation.y = T.h; blob.material.opacity = Math.max(0, 1 - T.air * 2);
  cargoGroup.position.y = (T.vis || 0) > 5 ? Math.random() * 0.03 : 0;
  skyMat.uniforms.t.value = now / 1000; sky.position.copy(camera.position);
  const rr2 = S.rain ? 1 : 0; skyMat.uniforms.rain.value += (rr2 - skyMat.uniforms.rain.value) * Math.min(1, dt);
  scene.fog.density = 0.0026 + skyMat.uniforms.rain.value * 0.0035; sun.intensity = 1.9 - skyMat.uniforms.rain.value * 0.9;
  scene.fog.color.copy(HORIZON).lerp(new THREE.Color('#9aa3a3'), skyMat.uniforms.rain.value);
  if (rainMesh.visible) { rainMesh.position.set(camera.position.x, camera.position.y - 12, camera.position.z); const p = rainGeo.attributes.position; for (let i = 0; i < rainN; i++) { let y = p.array[i * 6 + 1] - dt * 22; if (y < 0) y += 40; p.array[i * 6 + 1] = y; p.array[i * 6 + 4] = y - 0.6; } p.needsUpdate = true; }
  if (rainGain) rainGain.gain.value = S.rain && S.sound ? 0.04 : 0;
  beacon.userData.ring.scale.setScalar(1 + 0.08 * Math.sin(now / 250));
  if (eng && S.sound) { const rpm = 800 + 3600 * clamp(P.rpm, 0, 1.1); eng.o1.frequency.value = rpm / 30; eng.o2.frequency.value = rpm / 60; eng.f.frequency.value = 300 + rpm / 4; eng.g.gain.value = S.mode === 'drive' ? 0.06 : 0; }
  if (S.mode !== 'drive') { T.h += dt * 0.0; }
  updateCamera(dt);
  renderer.render(scene, camera);
  drawOverlay(d);
}

// ---- boot ----
function start(data) {
  data = data || {};
  if (data.kdu != null) { Object.assign(S, { kdu: data.kdu, deliveries: data.deliveries || 0, jobStep: data.jobStep || 0, cam: data.cam || 'hood', cond: data.cond ?? 100, cargo: data.cargo || null }); const Bd = W.BOUNDS; if (data.x != null && data.x > Bd.x0 && data.x < Bd.x1 && data.z > Bd.z0 && data.z < Bd.z1) T = new W.Truck(data.x, data.z, data.h); }
  buildFar(); nextJob(false); setCargoFromState(); updateHud(); resize();
  $('view').textContent = CAM_NAMES[S.cam];
  hot?.snapshot?.(snapshot);
  Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 1500))]).then(() => { buildLandmarks(); buildStreetSigns(); });
  requestAnimationFrame(t => { last = t; tick(t); });
}
$('startBtn').onclick = () => {
  $('overlay').classList.add('hidden'); S.mode = 'drive'; S.time = 0; audioStart(); camInit = true;
  ipo('Hold dat big GAS pedal fo roll. Thumb on top da wheel, BRAKE an REV next to GAS, SHIFT pads up top.');
  showArrival(job.mode, job.text, job.mode === 'JAR RUN' ? '#fbbf24' : job.crew ? CREWK[job.crew].color : '#4ade80', 3, job.crew); beep(440, .12, 'triangle', .06);
  if (isTouch) document.documentElement.requestFullscreen?.().catch(() => { });
};
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});

// Test hooks
window.__smuggler = { S, P, T: () => T, W, layout, shift, job: () => job, resetToRoad, cycleCam };

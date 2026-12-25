/* Aethelfract: bộ dựng hình. Ánh sáng, sương, mặt nước phản chiếu, bloom, hiệu ứng gương vỡ. */
const T = THREE;
const C = h => new T.Color(h).convertSRGBToLinear();
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2;
let seed = 7;
const R = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rr = (a, b) => a + (b - a) * R();
const pick = a => a[Math.floor(R() * a.length)];

/* ---------- uniform dùng chung ---------- */
const U = {
  uTime: { value: 0 }, uClip: { value: 0 }, uCamW: { value: new T.Matrix4() },
  uFogA: { value: new T.Color() }, uFogB: { value: new T.Color() },
  uFogP: { value: new T.Vector4(30, .03, .4, 1.6) },   // bắt đầu, mật độ, lượng sương thấp, độ rơi
  uAr: { value: new T.Vector4(20, 14, 1.7, 1) },       // bán trục x, bán trục z, rìa, lượng rìa
  uRefl: { value: null }, uReflM: { value: new T.Matrix4() },
  uLan: { value: new T.Vector3(0, -99, 0) }, uLanC: { value: new T.Color(1, .7, .35) },
  uRim: { value: new T.Color(.5, .6, .8) },
  uRip: { value: Array.from({ length: 10 }, () => new T.Vector4(0, 0, 99, 0)) }
};
const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.29+vn(p*4.3+3.)*.16;}`;
const FOGPARS = `
varying vec3 vW;uniform float uTime,uClip;uniform vec3 uFogA,uFogB;uniform vec4 uFogP,uAr;${NOISE}
vec3 haze(vec3 c){
 float d=length(vW-cameraPosition),y=max(vW.y,0.);
 float f=1.-exp(-pow(max(d-uFogP.x,0.)*uFogP.y,1.5));
 float e=smoothstep(1.,uAr.z,length(vW.xz/uAr.xy))*uAr.w*exp(-y*.075);
 float n=fbm(vW.xz*.16+vec2(uTime*.12,uTime*.05));
 float m=uFogP.z*exp(-y*uFogP.w)*smoothstep(.25,.85,n);
 float a=clamp(1.-(1.-f)*(1.-e)*(1.-m),0.,1.);
 return mix(c,mix(uFogA,uFogB,clamp(vW.y*.07,0.,1.)),a);}`;
function hookV(s) {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform mat4 uCamW;')
    .replace('#include <fog_vertex>', 'vW=(uCamW*mvPosition).xyz;');
  for (const k in U) s.uniforms[k] = U[k];
}
function envHook(s) {
  hookV(s);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + FOGPARS)
    .replace('#include <fog_fragment>', 'if(uClip>.5&&vW.y<-.02)discard;gl_FragColor.rgb=haze(gl_FragColor.rgb);');
}
const SWAY = `
#ifndef NOSW
 float kk=sw;transformed+=(uSw.xyz*(.5+.5*kk)+vec3(sin(uTime*2.6+position.y*3.+position.x*4.),0.,cos(uTime*2.1+position.y*2.6+position.z*4.))*.055*(1.+uSw.w))*kk;
#endif
`;
function charHook(s) {
  hookV(s); s.uniforms.uFlash = this.userData.flash; s.uniforms.uSw = this.userData.sw;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sw;uniform vec4 uSw;uniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>' + SWAY);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim;uniform vec4 uFlash;' + FOGPARS)
    .replace('#include <fog_fragment>', `if(uClip>.5&&vW.y<-.02)discard;
     float rm=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);
     gl_FragColor.rgb+=uRim*rm*(.35+.65*clamp(normal.y,0.,1.));
     gl_FragColor.rgb=mix(haze(gl_FragColor.rgb),uFlash.rgb,uFlash.a);`);
}
function floorHook(s) {
  hookV(s); const f = this.userData.f;
  s.uniforms.uK = { value: new T.Vector4(f.refl || 0, f.wet || 0, f.macro ?? .5, f.pulse || 0) };
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uRefl;uniform mat4 uReflM;uniform vec4 uK;' + FOGPARS)
    .replace('#include <map_fragment>', `#include <map_fragment>
     float mac=fbm(vW.xz*.11+3.),wt=uK.y*smoothstep(.5,.62,fbm(vW.xz*.2+20.));
     diffuseColor.rgb*=mix(1.,.45+mac*1.15,uK.z)*(1.-wt*.55);`)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=(1.-uK.w)+uK.w*(.35+1.3*fbm(vW.xz*.25+vec2(uTime*.25,-uTime*.1)));')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,wt);')
    .replace('#include <fog_fragment>', `vec4 rp=uReflM*vec4(vW,1.);vec2 ru=rp.xy/rp.w;
     float k=max(uK.x,wt*.75);
     if(k>.01){vec3 rf=texture2D(uRefl,ru+(vec2(vn(vW.xz*5.),vn(vW.zx*5.+9.))-.5)*.012).rgb;gl_FragColor.rgb=mix(gl_FragColor.rgb,rf,k*.55)+rf*k*.18;}
     gl_FragColor.rgb=haze(gl_FragColor.rgb);`);
}

/* ---------- vật liệu ---------- */
const envMat = (o = {}) => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .88, metalness: 0, envMapIntensity: .8, ...o }); m.onBeforeCompile = envHook; return m; };
const MATS = {
  matte: envMat(), cloth: envMat({ side: T.DoubleSide, roughness: 1 }),
  metal: envMat({ roughness: .32, metalness: .75, envMapIntensity: 1.5 }),
  glow: (() => { const m = new T.MeshBasicMaterial({ vertexColors: true }); m.onBeforeCompile = envHook; return m; })()
};
function inkMat(sw, col = '#07090d') {     // viền mực quanh nhân vật
  const m = new T.ShaderMaterial({ side: T.BackSide, uniforms: { ...U, uSw: sw, ink: { value: C(col) }, wd: { value: .019 } },
    vertexShader: `attribute vec3 on;attribute float sw;uniform vec4 uSw;uniform float uTime,wd;varying vec3 vW;void main(){vec3 transformed=position+on*wd;${SWAY}vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform vec3 ink;${FOGPARS}void main(){if(uClip>.5)discard;gl_FragColor=vec4(haze(ink),1.);}` }); return m;
}
function charMats(ink) {
  const sw = { value: new T.Vector4() }, flash = { value: new T.Vector4(1, 1, 1, 0) }, mk = o => {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, envMapIntensity: .9, ...o });
    m.userData.flash = flash; m.userData.sw = sw; m.onBeforeCompile = charHook; return m;
  };
  return { flash, sw, ink: inkMat(sw, ink), matte: mk({}), cloth: mk({ side: T.DoubleSide, roughness: .95 }), metal: mk({ roughness: .3, metalness: .7, envMapIntensity: 1.6 }), glow: MATS.glow };
}

/* ---------- gộp hình khối, tô màu theo đỉnh ---------- */
const V3 = new T.Vector3(), M4 = new T.Matrix4(), Q4 = new T.Quaternion(), E4 = new T.Euler();
class Bld {
  constructor() { this.b = {}; }
  /* o: p vị trí, r xoay, s tỉ lệ, c màu, m vật liệu, g độ tối chân, k hệ số sáng, smooth */
  add(geo, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(), P = g.attributes.position, n = P.count;
    if (!o.smooth) g.computeVertexNormals();
    g.computeBoundingBox(); const bb = g.boundingBox, y0 = bb.min.y, h = Math.max(.001, bb.max.y - y0);
    const p = o.p || [0, 0, 0], r = o.r || [0, 0, 0], s = o.s ?? 1, m = o.m || 'matte';
    M4.compose(new T.Vector3(...p), Q4.setFromEuler(E4.set(r[0], r[1], r[2], 'YXZ')), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
    const wt = o.sw ? new Float32Array(n) : null; if (wt) for (let i = 0; i < n; i++) { const t = (P.getY(i) - y0) / h; wt[i] = o.sw * Math.pow(1 - t, 1.3); }
    const c = C(o.c || '#fff'), c2 = o.c2 ? C(o.c2) : null, dark = o.g ?? (m === 'glow' ? 0 : .42), k = o.k ?? 1, col = new Float32Array(n * 3);
    let j = 1;
    for (let i = 0; i < n; i++) {
      if (i % 3 === 0) j = m === 'glow' ? 1 : 1 + (R() - .5) * (o.j ?? .16);
      const t = (P.getY(i) - y0) / h, q = (1 - dark + dark * Math.sqrt(t)) * k * j;
      const cr = c2 ? lerp(c.r, c2.r, t) : c.r, cg = c2 ? lerp(c.g, c2.g, t) : c.g, cb = c2 ? lerp(c.b, c2.b, t) : c.b;
      col[i * 3] = cr * q; col[i * 3 + 1] = cg * q; col[i * 3 + 2] = cb * q;
    }
    g.applyMatrix4(this.base ? M4.premultiply(this.base) : M4);
    (this.b[m] ||= []).push({ p: g.attributes.position.array, n: g.attributes.normal.array, c: col, w: wt, no: o.no });
    return this;
  }
  at(x, y, z, ry = 0, s = 1) { this.base = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s)); return this; }
  off() { this.base = null; return this; }
  /* bản nhân vật: thêm trọng số bay của vải và vỏ viền mực */
  charGeos() {
    const out = this.geos(), big = { p: [], s: [] };
    for (const k in this.b) { const a = []; for (const e of this.b[k]) { for (let i = 0; i < e.p.length / 3; i++) a.push(e.w ? e.w[i] : 0); if (k !== 'glow' && !e.no) { big.p.push(e.p); big.s.push(e.w || new Float32Array(e.p.length / 3)); } } out[k].setAttribute('sw', new T.BufferAttribute(new Float32Array(a), 1)); }
    const n = big.p.reduce((q, e) => q + e.length, 0), P = new Float32Array(n), S = new Float32Array(n / 3), N = new Float32Array(n); let o = 0; big.p.forEach((e, i) => { P.set(e, o); S.set(big.s[i], o / 3); o += e.length; });
    const key = i => Math.round(P[i] * 200) + ',' + Math.round(P[i + 1] * 200) + ',' + Math.round(P[i + 2] * 200), H = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
    for (let i = 0; i < n; i += 9) { a.fromArray(P, i); b.fromArray(P, i + 3).sub(a); c.fromArray(P, i + 6).sub(a); b.cross(c); for (let j = 0; j < 9; j += 3) { const q = key(i + j); let v = H.get(q); if (!v) H.set(q, v = new T.Vector3()); v.add(b); } }
    for (let i = 0; i < n; i += 3) { a.copy(H.get(key(i))).normalize(); a.toArray(N, i); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('on', new T.BufferAttribute(N, 3)); g.setAttribute('sw', new T.BufferAttribute(S, 1)); if (n) out.ink = g; return out;
  }
  geos() {
    const out = {};
    for (const k in this.b) {
      const L = this.b[k], n = L.reduce((a, e) => a + e.p.length, 0), A = [0, 1, 2].map(() => new Float32Array(n)); let o = 0;
      for (const e of L) { A[0].set(e.p, o); A[1].set(e.n, o); A[2].set(e.c, o); o += e.p.length; }
      const g = new T.BufferGeometry();
      ['position', 'normal', 'color'].forEach((q, i) => g.setAttribute(q, new T.BufferAttribute(A[i], 3))); out[k] = g;
    }
    return out;
  }
  group(mats = MATS, shadow = true) { return meshes(this.geos(), mats, shadow); }
}
class CB extends Bld { add(g, o = {}) { return super.add(g, { ...o, smooth: o.smooth ?? /Sphere|Lathe|Tube|Torus/.test(g.type), j: o.j ?? .05, sw: o.sw ?? (o.m === 'cloth' ? .35 : 0) }); } }
function meshes(geos, mats, shadow = true) {
  const G = new T.Group();
  for (const k in geos) { const m = new T.Mesh(geos[k], mats[k]); m.castShadow = shadow && k !== 'glow' && k !== 'ink'; m.receiveShadow = k !== 'glow' && k !== 'ink'; G.add(m); }
  return G;
}
/* hình cơ bản */
const cyl = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0);
const cone = (r, h, n = 8) => new T.ConeGeometry(r, h, n).translate(0, h / 2, 0);
const sph = (r, n = 10) => new T.SphereGeometry(r, n, Math.max(4, n * .7 | 0));
const tor = (r, t, n = 24, k = 6, arc = TAU) => new T.TorusGeometry(r, t, k, n, arc);
const lathe = (pts, n = 14) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n);
function box(w, h, d, b = .06) {
  const g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), P = g.attributes.position, H = [w / 2, h / 2, d / 2]; b = Math.min(b, w / 3, h / 3, d / 3);
  for (let i = 0; i < P.count; i++) {
    const v = [P.getX(i), P.getY(i), P.getZ(i)], ex = v.map(q => Math.abs(q) > .4), n = ex.filter(Boolean).length, cut = n === 3 ? .45 : n === 2 ? .3 : 0;
    P.setXYZ(i, ...v.map((q, a) => Math.sign(q) * (ex[a] ? H[a] - b * cut : H[a] - b)));
  }
  return g.translate(0, h / 2, 0);
}
function rock(r, det = 1, rough = .35, flat = 1) {
  const g = new T.IcosahedronGeometry(r, det), P = g.attributes.position, sd = R() * 99;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = Math.sin(x * 12.9 / r + sd) * Math.sin(y * 9.7 / r + sd * 2) * Math.sin(z * 11.3 / r + sd * 3);
    const k = 1 + q * rough; P.setXYZ(i, x * k, y * k * flat, z * k);
  }
  return g;
}
function tube(pts, r, n = 14, k = 5) { return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, k); }

/* ---------- hoa văn mặt sàn ---------- */
const canv = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
const hex = h => { const c = new T.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };
function tex(c, rep, srgb = true) {
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; if (srgb) t.encoding = T.sRGBEncoding; return t;
}
/* đá lát Voronoi lặp được; crack: vẽ khe phát sáng */
function voro({ n = 512, cells = 7, a = '#777', b = '#999', gap = '#222', w = .06, grain = .16, crack = null, jit = .85 }) {
  const pts = []; for (let i = 0; i < cells * cells; i++) pts.push([R() * jit, R() * jit, R(), R()]);
  const cc = canv(n), bc = canv(n), ec = crack ? canv(n) : null, X = [cc, bc, ec].map(c => c && c.getContext('2d')), D = X.map(x => x && x.createImageData(n, n));
  const A = hex(a), B = hex(b), G = hex(gap), K = crack ? hex(crack) : null;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const wob = Math.sin(y / n * TAU * 5) * .06 + Math.sin(x / n * TAU * 7) * .05, u = x / n * cells + wob, v = y / n * cells + wob, iu = Math.floor(u), iv = Math.floor(v);
    let f1 = 9, f2 = 9, id = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
      const q = ((iv + j + cells) % cells) * cells + (iu + i + cells) % cells, p = pts[q], dx = iu + i + p[0] - u, dy = iv + j + p[1] - v, d = Math.hypot(dx, dy);
      if (d < f1) { f2 = f1; f1 = d; id = q; } else if (d < f2) f2 = d;
    }
    const e = f2 - f1, s = clamp(e / w), g = 1 + (Math.random() - .5) * grain, t = pts[id][2], sh = clamp(.62 + e * 1.5, 0, 1.08), o = (y * n + x) * 4;
    for (let k = 0; k < 3; k++) D[0].data[o + k] = lerp(G[k], lerp(A[k], B[k], t) * sh, s) * g;
    D[1].data[o] = D[1].data[o + 1] = D[1].data[o + 2] = clamp(s * .6 + Math.min(e, .3) * .8 + pts[id][3] * .16) * 235 * (1 + (g - 1) * .5);
    D[0].data[o + 3] = D[1].data[o + 3] = 255;
    if (K) { const q = Math.pow(clamp(1 - e / (w * 1.5)), 1.4) * (pts[id][3] > .3 ? 1 : .35); for (let k = 0; k < 3; k++) D[2].data[o + k] = K[k] * q; D[2].data[o + 3] = 255; }
  }
  X.forEach((x, i) => x && x.putImageData(D[i], 0, 0));
  return { map: cc, bump: bc, em: ec };
}
/* gạch vuông có nẹp */
function tiles({ n = 1024, k = 4, a = '#ddd', b = '#ccc', line = '#999', inlay = null, vein = null, chip = .5 }) {
  const c = canv(n), h = canv(n), x = c.getContext('2d'), y = h.getContext('2d'), s = n / k;
  x.fillStyle = line; x.fillRect(0, 0, n, n); y.fillStyle = '#222'; y.fillRect(0, 0, n, n);
  for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) {
    const X = i * s, Y = j * s, g = n / 260;
    x.save(); x.beginPath(); x.rect(X + g, Y + g, s - g * 2, s - g * 2); x.clip();
    x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(X, Y, s, s);
    x.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '0,0,0'},${R() * .1})`; x.fillRect(X, Y, s, s);
    for (let q = 0; q < 60; q++) { const r = rr(8, 60), gx = X + R() * s, gy = Y + R() * s, G = x.createRadialGradient(gx, gy, 0, gx, gy, r); G.addColorStop(0, `rgba(${R() > .5 ? '255,255,255' : '0,0,20'},.05)`); G.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = G; x.fillRect(X, Y, s, s); }
    if (vein) for (let q = 0; q < 3; q++) { x.strokeStyle = vein; x.globalAlpha = rr(.12, .4); x.lineWidth = rr(.6, 2.4); x.beginPath(); let vx = X + R() * s, vy = Y; x.moveTo(vx, vy); while (vy < Y + s) { vx += rr(-26, 26); vy += rr(8, 34); x.lineTo(vx, vy); } x.stroke(); } x.globalAlpha = 1;
    x.restore();
    const v = 190 + R() * 45 | 0; y.fillStyle = `rgb(${v},${v},${v})`; y.fillRect(X + g, Y + g, s - g * 2, s - g * 2);
    if (inlay) for (const z of [x, y]) { z.strokeStyle = z === x ? inlay : '#fff'; z.lineWidth = n / 170; const m = s * .13; z.strokeRect(X + m, Y + m, s - m * 2, s - m * 2); z.beginPath(); z.moveTo(X + s / 2, Y + s * .3); z.lineTo(X + s * .7, Y + s / 2); z.lineTo(X + s / 2, Y + s * .7); z.lineTo(X + s * .3, Y + s / 2); z.closePath(); z.stroke(); }
    if (R() < chip) { x.fillStyle = y.fillStyle = '#1c1720'; x.globalAlpha = .5; const cx = X + (R() > .5 ? s : 0), cy = Y + (R() > .5 ? s : 0); for (const z of [x, y]) { z.beginPath(); z.moveTo(cx, cy); for (let q = 0; q < 5; q++) z.lineTo(cx + rr(-.16, .16) * s, cy + rr(-.16, .16) * s); z.fill(); } x.globalAlpha = 1; }
  }
  return { map: c, bump: h };
}
function floor(t, o = {}) {
  const size = o.size || 90, rep = size / (o.unit || 9);
  const m = new T.MeshStandardMaterial({ map: tex(t.map, [rep, rep]), bumpMap: tex(t.bump, [rep, rep], false), bumpScale: o.bump ?? .05, roughness: o.rough ?? .85, metalness: 0, envMapIntensity: o.env ?? .7 });
  if (t.em) { m.emissive = new T.Color(1, 1, 1); m.emissiveMap = tex(t.em, [rep, rep]); m.emissiveIntensity = o.em || 2; }
  m.userData.f = o; m.onBeforeCompile = floorHook;
  const g = o.round ? new T.CircleGeometry(1, 72) : new T.PlaneGeometry(size, size);
  if (o.round) { const P = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < P.count; i++) { const x = P.getX(i) * o.round[0], y = P.getY(i) * o.round[1]; P.setXY(i, x, y); uv.setXY(i, x / size + .5, y / size + .5); } }
  const q = new T.Mesh(g, m); q.rotation.x = -Math.PI / 2; q.receiveShadow = true; return q;
}

/* ---------- mặt nước ---------- */
function water(o) {
  const m = new T.ShaderMaterial({
    uniforms: { ...U, uDeep: { value: C(o.deep) }, uTint: { value: C(o.tint) }, uW: { value: new T.Vector4(o.refl ?? .8, o.wave ?? .02, o.scum ?? 0, o.glow ?? 0) } },
    vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform sampler2D uRefl;uniform mat4 uReflM;uniform vec3 uDeep,uTint,uLan,uLanC;uniform vec4 uW,uRip[10];${FOGPARS}
    void main(){if(uClip>.5)discard;
     vec2 p=vW.xz;float t=uTime;
     vec2 n=vec2(fbm(p*.7+vec2(t*.22,t*.1)),fbm(p*.7+vec2(-t*.15,t*.2)+40.))-.5;
     n+=(vec2(vn(p*3.+t*.6),vn(p*3.-t*.5+9.))-.5)*.35;float ring=0.;
     for(int i=0;i<10;i++){vec4 r=uRip[i];float a=r.z;if(a<2.6){vec2 d=p-r.xy;float l=length(d);float w=sin((l-a*2.6)*7.)*exp(-pow((l-a*2.6)*1.5,2.))*exp(-a*1.5)*r.w;n+=d/max(l,.01)*w*2.2;ring+=max(w,0.);}}
     vec4 rp=uReflM*vec4(vW,1.);vec2 u=rp.xy/rp.w+n*uW.y;
     vec3 rf=texture2D(uRefl,u).rgb;
     float fr=pow(1.-clamp(normalize(cameraPosition-vW).y,0.,1.),2.2);
     vec3 c=mix(uDeep,uTint,fbm(p*.18+t*.02)*.8);
     c=mix(c,rf,uW.x*(.45+.55*fr));
     c+=ring*uTint*1.2;
     float s=smoothstep(.5,.72,fbm(p*.45+vec2(t*.03,0.)));c=mix(c,uTint*(.5+.8*vn(p*6.)),s*uW.z);
     vec2 ld=p-uLan.xz;c+=uLanC*exp(-dot(ld,ld)*.03)*(.10+.9*smoothstep(.12,.5,n.x+n.y+.18))*.55;
     c+=uTint*uW.w*pow(vn(p*1.3+t*.2),4.);
     gl_FragColor=vec4(haze(c),1.);}`
  });
  const q = new T.Mesh(new T.PlaneGeometry(260, 260), m); q.rotation.x = -Math.PI / 2; q.position.y = o.y || 0; return q;
}

/* ---------- vòm trời ---------- */
function sky(o) {
  const m = new T.ShaderMaterial({ uniforms: { ...U, sc: { value: C(o.sun) }, sd: { value: new T.Vector3(...o.dir).normalize() }, sp: { value: new T.Vector4(o.top ?? .45, o.cloud ?? .4, o.glow ?? .5, 0) } }, side: T.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 d;varying vec3 vW;void main(){d=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 d;uniform vec3 sc,sd;uniform vec4 sp;${FOGPARS}void main(){vec3 n=normalize(d);float y=max(n.y,0.);
     vec3 c=mix(uFogA,uFogB,smoothstep(0.,sp.x,y));vec2 q=vec2(atan(n.x,-n.z)*2.2,y*7.);
     float k=smoothstep(.42,.8,fbm(q*vec2(1.,1.6)+uTime*.01)+.12*(fbm(q*4.)-.5));c=mix(c,uFogA*1.25,k*sp.y*(1.-smoothstep(sp.x*.6,sp.x*2.,y)));
     float g=max(dot(n,sd),0.);c+=sc*(pow(g,6.)*.25+pow(g,60.)*.6)*sp.z;gl_FragColor=vec4(c,1.);}` });
  const q = new T.Mesh(new T.SphereGeometry(190, 32, 20), m); q.renderOrder = -5; q.frustumCulled = false; return q;
}

/* ---------- mây mù, tia sáng, gương ---------- */
const softTex = (() => {
  const n = 256, c = canv(n), x = c.getContext('2d');
  for (let i = 0; i < 70; i++) { const a = Math.random() * TAU, d = Math.pow(Math.random(), .8) * 78, r = 18 + Math.random() * 46, X = 128 + Math.cos(a) * d, Y = 128 + Math.sin(a) * d * .8, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(255,255,255,.13)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); }
  return new T.CanvasTexture(c);
})();
const shaftTex = (() => {
  const c = canv(128), x = c.getContext('2d'), I = x.createImageData(128, 128);
  for (let j = 0; j < 128; j++) for (let i = 0; i < 128; i++) { const o = (j * 128 + i) * 4, u = Math.sin(i / 127 * Math.PI), v = 1 - j / 127; I.data[o] = I.data[o + 1] = I.data[o + 2] = 255; I.data[o + 3] = 255 * Math.pow(u, 1.4) * Math.pow(1 - Math.abs(v - .55) / .55, 1); }
  x.putImageData(I, 0, 0); return new T.CanvasTexture(c);
})();
const dotTex = (() => { const c = canv(64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
function puff(x, y, z, w, h, col, op) {
  const s = new T.Sprite(new T.SpriteMaterial({ map: softTex, color: C(col), opacity: op, transparent: true, depthWrite: false, rotation: Math.random() * 6 })); s.position.set(x, y, z); s.scale.set(w, h, 1); s.userData.v = (Math.random() - .5) * .5; s.userData.x = x; return s;
}
function shaft(x, y, z, w, h, col, k, tilt = .5) {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: shaftTex, color: C(col).multiplyScalar(k), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.z = tilt; m.rotation.x = -.25; return m;
}
const glowDisc = (x, y, z, r, col, k) => { const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: dotTex, color: C(col).multiplyScalar(k), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); return m; };
const halo = (r, col, k) => { const s = new T.Sprite(new T.SpriteMaterial({ map: dotTex, color: C(col).multiplyScalar(k), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); s.scale.set(r, r, 1); return s; };
function glassMat(a, b, k = 1) {
  return new T.ShaderMaterial({
    uniforms: { ...U, a: { value: C(a) }, b: { value: C(b) }, k: { value: k } }, side: T.DoubleSide,
    vertexShader: 'varying vec3 vW;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec2 vU;uniform vec3 a,b;uniform float k;${FOGPARS}
     void main(){if(uClip>.5&&vW.y<0.)discard;vec3 v=normalize(vW-cameraPosition);
     float g=clamp(vU.y+v.x*.8,0.,1.);vec3 c=mix(b,a,g*g);
     float s=fract(vU.x*.55+vU.y*.5+v.x*2.2+uTime*.035);c+=a*(smoothstep(.42,.46,s)*(1.-smoothstep(.58,.6,s))*.5+smoothstep(.64,.65,s)*(1.-smoothstep(.69,.7,s))*.35);
     gl_FragColor=vec4(haze(c*k),1.);}` });
}

/* ---------- hạt bay trong không khí ---------- */
function motes(o) {
  const n = o.n || 260, g = new T.BufferGeometry(), P = new Float32Array(n * 3), S = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { P.set([R(), R(), R()], i * 3); S.set([R(), R(), R(), R()], i * 4); }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('s', new T.BufferAttribute(S, 4)); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e5);
  const m = new T.ShaderMaterial({
    uniforms: { uTime: U.uTime, c1: { value: C(o.a).multiplyScalar(o.k || 1) }, c2: { value: C(o.b || o.a).multiplyScalar(o.k || 1) }, v: { value: new T.Vector3(...(o.v || [.3, -.5, .1])) }, q: { value: new T.Vector4(o.size || 5, o.sway || 1, o.leaf ? 1 : 0, o.op ?? 1) }, uC: { value: new T.Vector3() } },
    transparent: true, depthWrite: false, blending: o.add ? T.AdditiveBlending : T.NormalBlending,
    vertexShader: `attribute vec4 s;uniform float uTime;uniform vec3 v,uC;uniform vec4 q;varying vec4 vS;varying float vA;
     void main(){vec3 b=vec3(44.,15.,36.);vec3 p=position*b+v*uTime*(.5+s.x);p.xz+=vec2(sin(uTime*(.4+s.y)+s.z*6.),cos(uTime*(.3+s.x)+s.w*6.))*q.y;
     p=mod(p-uC+b*.5,b)-b*.5+uC;p.y=mod(p.y,15.);vS=s;vA=smoothstep(0.,1.2,p.y)*(1.-smoothstep(11.,15.,p.y));
     vec4 e=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;gl_PointSize=q.x*(.4+s.w)*28./-e.z*(projectionMatrix[1][1]/3.);}`,
    fragmentShader: `uniform vec3 c1,c2;uniform vec4 q;uniform float uTime;varying vec4 vS;varying float vA;
     void main(){vec2 p=gl_PointCoord*2.-1.;float a;
     if(q.z>.5){float r=uTime*(vS.x-.5)*3.+vS.y*6.;p=mat2(cos(r),-sin(r),sin(r),cos(r))*p;p.y*=1.4+1.2*abs(sin(uTime*(1.+vS.z)+vS.w*6.));a=1.-smoothstep(.75,.85,length(p)+.25*p.x);}
     else a=pow(max(0.,1.-length(p)),1.6)*(.6+.4*sin(uTime*(1.+vS.x*2.)+vS.y*6.));
     if(a<.01)discard;gl_FragColor=vec4(mix(c1,c2,vS.z),a*vA*q.w);}` });
  const pt = new T.Points(g, m); pt.frustumCulled = false; pt.renderOrder = 5; return pt;
}

/* ---------- ống dựng hình ---------- */
const E = {
  init(canvas) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.outputEncoding = T.LinearEncoding; r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    this.cam = new T.PerspectiveCamera(32, 1, .5, 220); this.mc = new T.PerspectiveCamera(32, 1, .5, 220);
    this.scale = Math.min(devicePixelRatio || 1, 1.25); this.q = 1; this.reflOn = true;
    this.fsq = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), null); this.fsq.frustumCulled = false;
    this.fs = new T.Scene(); this.fs.add(this.fsq); this.fc = new T.Camera();
    const V = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', M = (un, f) => new T.ShaderMaterial({ uniforms: un, vertexShader: V, fragmentShader: 'varying vec2 u;' + f, depthTest: false, depthWrite: false });
    this.mDown = M({ t: { value: null }, px: { value: new T.Vector2() }, th: { value: 0 } }, `uniform sampler2D t;uniform vec2 px;uniform float th;void main(){
      vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+px*vec2(1,-1)).rgb+texture2D(t,u+px*vec2(-1,1)).rgb;c/=8.;c=min(c,vec3(14.));
      if(th>0.){float b=max(c.r,max(c.g,c.b));c*=max(b-th,0.)/max(b,.001);}gl_FragColor=vec4(c,1.);}`);
    this.mUp = M({ t: { value: null }, px: { value: new T.Vector2() } }, `uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,u+vec2(px.x*2.,0.)).rgb+texture2D(t,u-vec2(px.x*2.,0.)).rgb+texture2D(t,u+vec2(0.,px.y*2.)).rgb+texture2D(t,u-vec2(0.,px.y*2.)).rgb;
      c+=2.*(texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+px*vec2(1,-1)).rgb+texture2D(t,u+px*vec2(-1,1)).rgb);gl_FragColor=vec4(c/12.,1.);}`);
    this.mUp.blending = T.AdditiveBlending; this.mUp.transparent = true;
    this.F = { t: { value: null }, b: { value: null }, uTime: U.uTime, asp: { value: 1 }, lift: { value: new T.Color(0, 0, 0) }, gain: { value: new T.Color(1, 1, 1) }, p: { value: new T.Vector4(.7, 1, .5, 1.05) }, fr: { value: 0 }, fade: { value: 0 }, hurt: { value: 0 }, slow: { value: 0 } };
    this.mFin = M(this.F, `uniform sampler2D t,b;uniform float uTime,asp,fr,fade,hurt,slow;uniform vec3 lift,gain;uniform vec4 p;${NOISE}
      vec2 h2(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5453);}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 v=u;float edge=0.,blk=0.;vec3 hl=vec3(0.);
       if(fr>.001||hurt>.01){vec2 q=vec2(u.x*asp,u.y);vec2 cc=(q-vec2(asp*.5,.5));float rd=length(cc);vec2 g=vec2(atan(cc.y,cc.x)*2.4,log(rd+.12)*3.4);vec2 i=floor(g);float f1=9.,f2=9.;vec2 id=i;
        for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y),w=i+o;w.x=mod(w.x+8.,15.);vec2 e=h2(w);float d=length(o+e-fract(g));if(d<f1){f2=f1;f1=d;id=w;}else if(d<f2)f2=d;}
        vec2 rn=h2(id+3.)-.5;float st=clamp(fr*1.7-h2(id).x*.7,0.,1.);
        v+=rn*(st*.34+hurt*.022);v=(v-.5)*(1.-st*rn.x*.7)+.5;edge=(1.-smoothstep(.0,.05,f2-f1))*max(smoothstep(0.,.12,fr)*(1.-st),hurt*.3);blk=smoothstep(.55,1.,st);hl=vec3(.8,.9,1.)*max(rn.x+rn.y,0.)*st*.5;}
       vec2 ca=(v-.5)*(.0016+hurt*.008);
       vec3 c=vec3(texture2D(t,v+ca).r,texture2D(t,v).g,texture2D(t,v-ca).b);
       c+=texture2D(b,v).rgb*p.x;c+=hl;
       c=aces(c*gain*p.y);c=pow(c,vec3(1./2.2));
       c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,p.w);c+=lift*(1.-c);
       vec2 w=(u-.5)*vec2(1.,.92);c*=1.-p.z*smoothstep(.22,.85,length(w)*1.18);
       c=mix(c,vec3(dot(c,vec3(.25,.5,.25)))*vec3(.72,.98,1.2),slow*.8);c+=edge*vec3(.75,.85,.95);c*=1.-blk;c=mix(c,vec3(.0,.0,.0),fade);c=mix(c,vec3(.55,.03,.03),hurt*.35*smoothstep(.25,.75,length(w)));
       c+=(h21(gl_FragCoord.xy+fract(uTime)*91.)-.5)*.028;gl_FragColor=vec4(c,1.);}`);
    this.size();
  },
  size() {
    const r = this.r, w = innerWidth, h = innerHeight; r.setPixelRatio(this.scale * this.q); r.setSize(w, h, false);
    const W = Math.max(2, w * this.scale * this.q | 0), H = Math.max(2, h * this.scale * this.q | 0), o = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
    [this.rt, this.rm, ...(this.dn || [])].forEach(x => x && x.dispose());
    this.rt = new T.WebGLMultisampleRenderTarget(W, H, o); this.rt.samples = 4;
    this.rm = new T.WebGLRenderTarget(W >> 1, H >> 1, o); U.uRefl.value = this.rm.texture;
    this.dn = []; for (let i = 1; i < 7; i++) this.dn.push(new T.WebGLRenderTarget(Math.max(2, W >> i), Math.max(2, H >> i), { ...o, depthBuffer: false }));
    this.cam.aspect = this.mc.aspect = w / h; this.F.asp.value = w / h; this.cam.updateProjectionMatrix(); this.mc.updateProjectionMatrix();
  },
  pass(m, target) { this.fsq.material = m; this.r.setRenderTarget(target); this.r.render(this.fs, this.fc); },
  draw(scene, look, reflect) {
    const r = this.r, c = this.cam; c.updateMatrixWorld(); r.autoClear = true;
    r.shadowMap.needsUpdate = true;
    if (reflect && this.reflOn) {
      const m = this.mc; m.fov = c.fov; m.updateProjectionMatrix(); m.position.set(c.position.x, -c.position.y, c.position.z); m.up.set(0, -1, 0).applyAxisAngle(V3.set(0, 0, 1), 0); m.lookAt(look.x, -look.y, look.z); m.updateMatrixWorld();
      U.uReflM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
      U.uCamW.value.copy(m.matrixWorld); U.uClip.value = 1; U.uRefl.value = dotTex; r.setRenderTarget(this.rm); r.render(scene, m); U.uClip.value = 0; U.uRefl.value = this.rm.texture;
    }
    U.uCamW.value.copy(c.matrixWorld); r.setRenderTarget(this.rt); r.render(scene, c);
    let src = this.rt; const d = this.dn, D = this.mDown.uniforms, P = this.mUp.uniforms;
    d.forEach((t, i) => { D.t.value = src.texture; D.px.value.set(1 / src.width, 1 / src.height); D.th.value = i ? 0 : .85; this.pass(this.mDown, t); src = t; });
    r.autoClear = false;
    for (let i = d.length - 1; i > 0; i--) { P.t.value = d[i].texture; P.px.value.set(1 / d[i].width, 1 / d[i].height); this.pass(this.mUp, d[i - 1]); }
    r.autoClear = true; this.F.t.value = this.rt.texture; this.F.b.value = d[0].texture; this.pass(this.mFin, null);
  },
  env(sky, mid, ground, sun, k = 1) {   // bầu trời giả để kim loại và men sứ bắt sáng
    const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, sky); g.addColorStop(.48, mid); g.addColorStop(.56, ground); g.addColorStop(1, ground); x.fillStyle = g; x.fillRect(0, 0, 128, 64);
    const s = x.createRadialGradient(40, 18, 0, 40, 18, 14); s.addColorStop(0, sun); s.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = s; x.fillRect(0, 0, 128, 64);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.mapping = T.EquirectangularReflectionMapping; this.pm ||= new T.PMREMGenerator(this.r); const e = this.pm.fromEquirectangular(t).texture; t.dispose(); return e;
  }
};

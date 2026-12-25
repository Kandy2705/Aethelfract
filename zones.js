/* Aethelfract: bảy vùng của Soulmere, mặt hồ mở đầu và đáy hồ cuối cùng. */
const RX = 20, RZ = 13.5;                       // nửa trục sân đấu
const onRing = (a, k = 1) => [Math.cos(a) * RX * k, Math.sin(a) * RZ * k];
/* rải vật cản ngẫu nhiên, chừa lối đi và khoảng giữa sân */
let bare = false;                              // sân boss: dọn trống vật cản
function scatter(n, r, gap, obs, keep = 5) {
  if (bare) return [];
  const out = []; let g = 0;
  while (out.length < n && g++ < 400) {
    const a = R() * TAU, k = Math.sqrt(R()) * .86, [x, z] = onRing(a, k);
    if (Math.hypot(x, z) < keep || obs.some(o => Math.hypot(o.x - x, o.z - z) < o.r + r + gap)) continue;
    const o = { x, z, r }; obs.push(o); out.push(o);
  }
  return out;
}
/* --- đạo cụ dùng chung --- */
function candle(b, x, y, z, h = .4, r = .08) {
  b.add(cyl(r, r * 1.15, h, 7), { p: [x, y, z], c: '#d9d0c4', g: .3 }); b.add(cone(r * .55, r * 2.6, 5), { p: [x, y + h + .02, z], c: '#ffb35a', m: 'glow', k: 5 });
}
function lampPost(b, x, z, h, metal, glow, k = 5) {
  b.add(cyl(.05, .08, h, 6), { p: [x, 0, z], c: metal }); b.add(tor(.22, .035, 10, 5, Math.PI), { p: [x + .22, h, z], c: metal });
  b.add(cyl(.13, .16, .34, 6), { p: [x + .44, h - .55, z], c: glow, m: 'glow', k }); b.add(cone(.24, .2, 6), { p: [x + .44, h - .2, z], c: metal });
}
function deadTree(b, x, z, h, c = '#20242b') {
  const a = R() * 6, lean = rr(-.6, .6), top = [x + lean, h, z + rr(-.4, .4)];
  b.add(tube([[x, -.3, z], [x + lean * .1, h * .4, z + .1], [x + lean * .8, h * .75, z], top], .16, 10, 6), { c, g: .3 });
  for (let i = 0; i < 6; i++) { const y = h * rr(.45, .95), q = a + i * 2.1, l = h * rr(.18, .4), sx = x + lean * Math.pow(y / h, 1.6); b.add(tube([[sx, y, z], [sx + Math.cos(q) * l * .5, y + l * .15, z + Math.sin(q) * l * .5], [sx + Math.cos(q) * l, y + l * .7, z + Math.sin(q) * l]], .05, 7, 4), { c, g: .1 }); }
}
function mirrorFrame(b, w, h, c, ornate = 1) {
  const seg = 16, pts = []; for (let i = 0; i <= seg; i++) { const a = Math.PI * i / seg; pts.push([Math.cos(a) * w / 2, h - w / 2 + Math.sin(a) * w / 2, 0]); }
  b.add(tube([[w / 2, 0, 0], [w / 2, h * .4, 0], ...pts, [-w / 2, h * .4, 0], [-w / 2, 0, 0]], .11, 44, 6), { c, m: 'metal' });
  b.add(box(w + .5, .3, .7), { c, m: 'metal' });
  if (ornate) { b.add(sph(.2), { p: [0, h + .14, 0], c, m: 'metal' }); for (const s of [-1, 1]) { b.add(tor(.3, .06, 14, 5, 4.6), { p: [s * .36, h + .06, 0], r: [0, 0, s * .6], c, m: 'metal' }); b.add(tor(.2, .05, 12, 5, 4.6), { p: [s * (w / 2 + .14), h * .56, 0], r: [0, 0, s * 1.6], c, m: 'metal' }); } }
}
function mirrorPane(w, h, mat) {
  const s = new T.Shape(); s.moveTo(-w / 2, .15); s.lineTo(w / 2, .15); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI); s.lineTo(-w / 2, .15);
  const g = new T.ShapeGeometry(s, 16), P = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / w + .5, P.getY(i) / h);
  return new T.Mesh(g, mat);
}
function statue(b, x, z, ry, c, gold, raise = 1) {      // tượng thị dân tự nâng gương soi mình
  b.at(x, 0, z, ry);
  b.add(box(1.7, .5, 1.7, .1), { c }); b.add(box(1.3, .7, 1.3, .08), { p: [0, .5, 0], c }); b.add(box(1.5, .16, 1.5), { p: [0, 1.2, 0], c: gold, m: 'metal' });
  b.add(lathe([[.62, 0], [.5, .5], [.32, 1.3], [.4, 1.75], [.34, 2.05], [.12, 2.2]], 10), { p: [0, 1.36, 0], c, g: .5 });
  b.add(sph(.23, 9), { p: [0, 3.78, .02], c, g: .2 }); b.add(tor(.26, .05, 14, 5), { p: [0, 3.92, 0], r: [1.5, 0, 0], c: gold, m: 'metal' });
  for (let i = 0; i < 5; i++) b.add(cone(.06, .24, 4), { p: [Math.cos(i * 1.257) * .25, 3.95, Math.sin(i * 1.257) * .25], c: gold, m: 'metal' });
  if (raise) { b.add(tube([[.3, 3.2, .05], [.62, 3.5, .3], [.42, 4.25, .5]], .09, 8, 6), { c, g: 0 }); b.add(tor(.34, .06, 18, 6), { p: [.38, 4.6, .52], c: gold, m: 'metal' }); b.add(new T.CircleGeometry(.32, 18), { p: [.38, 4.6, .53], c: '#cfe4ff', m: 'glow', k: 1.1 }); }
  b.off();
}
function spire(b, x, z, y, h, r, c, gold) {              // tháp của Thành phố Đỉnh Tháp
  b.add(cyl(r * .8, r, h, 8), { p: [x, y, z], c, g: .75 }); let t = y + h;
  b.add(cyl(r * 1.05, r * .8, r * .5, 8), { p: [x, t, z], c }); t += r * .5; b.add(cyl(r * .55, r * .62, r * 1.5, 8), { p: [x, t, z], c }); t += r * 1.5;
  b.add(cone(r * .82, r * 3.4, 8), { p: [x, t, z], c: gold, m: 'metal', g: .2 }); b.add(sph(r * .12, 6), { p: [x, t + r * 3.4, z], c: gold, m: 'metal' });
  for (let i = 0; i < 7; i++) { const a = R() * TAU, q = y + h * rr(.45, .95); b.add(box(r * .2, r * .5, .12), { p: [x + Math.cos(a) * r * .84, q, z + Math.sin(a) * r * .84], r: [0, -a + Math.PI / 2, 0], c: '#ffd28a', m: 'glow', k: 2.6 }); }
}
function column(b, x, z, h, r, c, cap = c, broken = 0) {
  b.at(x, 0, z, R() * .2); b.add(box(r * 2.9, .35, r * 2.9), { c }); b.add(cyl(r * 1.15, r * 1.3, .28, 12), { p: [0, .35, 0], c: cap });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.add(cyl(r * .27, r * .3, h, 5), { p: [Math.cos(a) * r * .78, .6, Math.sin(a) * r * .78], c }); } b.add(cyl(r * .8, r * .86, h, 10), { p: [0, .6, 0], c, k: .7 });
  if (broken) for (let i = 0; i < 4; i++) b.add(rock(r * rr(.35, .7), 0), { p: [rr(-1, 1) * r * 1.4, i ? .2 : h + .55, rr(-.2, 1.6) * r], c }); else { b.add(cyl(r * 1.4, r, .4, 12), { p: [0, h + .55, 0], c: cap }); b.add(box(r * 3, .3, r * 3), { p: [0, h + .95, 0], c }); }
  b.off();
}
function hedge(b, x, z, w, h, d, leafs, flower) {
  b.add(box(w, h, d, .22), { p: [x, 0, z], c: leafs[0], g: .7 });
  const n = (w * h * 2 + d * h * 2 + w * d) * 5 | 0;
  for (let i = 0; i < n; i++) {
    const f = R(), up = f > .55, sd = R() > .5 ? 1 : -1, fr = R() > d / (w + d);
    const p = up ? [x + rr(-.5, .5) * w, h, z + rr(-.5, .5) * d] : fr ? [x + rr(-.5, .5) * w, rr(.1, 1) * h, z + sd * d / 2] : [x + sd * w / 2, rr(.1, 1) * h, z + rr(-.5, .5) * d];
    b.add(new T.TetrahedronGeometry(rr(.13, .26)), { p, r: [R() * 6, R() * 6, R() * 6], c: pick(leafs), g: 0, k: up ? 1.15 : .55 + p[1] / h * .5, j: .3 });
  }
  for (let i = 0; i < (w + d) * 1.3; i++) { const p = [x + rr(-.5, .5) * w, h + .1, z + rr(-.5, .5) * d]; rose(b, ...p, rr(.13, .22), flower); }
}
function rose(b, x, y, z, r, c, m = 'matte', k = 1.3) { for (let i = 0; i < 3; i++) b.add(cyl(r * (1 - i * .24), r * (.45 - i * .1), r * .75, 6), { p: [x, y + i * r * .22, z], r: [rr(-.15, .15), i * .6, rr(-.15, .15)], c, m, k: k * (.75 + i * .25), g: .5 }); }
function sword(b, x, z, h, c) { b.at(x, 0, z, R() * 6); const q = [rr(-.3, .3), 0, rr(-.3, .3)]; b.add(box(.16, h, .04, .01), { p: [0, -.1, 0], r: q, c, m: 'metal' }); b.add(box(.62, .1, .1), { p: [-Math.sin(q[2]) * h, h * .9, Math.sin(q[0]) * h], r: q, c, m: 'metal' }); b.add(cyl(.04, .05, .42, 6), { p: [-Math.sin(q[2]) * h, h * .92, Math.sin(q[0]) * h], r: q, c: '#4a2018' }); b.off(); }
function banner(b, x, z, h, c, pole = '#2a1c1c') {
  b.add(cyl(.06, .09, h, 6), { p: [x, 0, z], c: pole }); b.add(cyl(.045, .045, 1.8, 5), { p: [x + .9, h - .3, z], r: [0, 0, Math.PI / 2], c: pole }); b.add(cone(.12, .4, 5), { p: [x, h, z], c: '#b98a3c', m: 'metal' });
  const g = new T.PlaneGeometry(1.5, h * .62, 6, 9), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i), v = P.getY(i), l = v < -h * .27; P.setXYZ(i, u, v - (l ? R() * .7 : 0), Math.sin(u * 3 + v * 1.4) * .13); }
  b.add(g, { p: [x + .95, h - .35 - h * .31, z], c, m: 'cloth', g: .55 });
}

/* ================== các vùng ================== */
const ZONES = {
  lake: {
    name: 'Hồ Linh Hồn', place: 'Soulmere', col: '#8fb3b0', refl: 1,
    sky: { dir: [.5, .22, -1], sun: '#8fd8d4', glow: .55, top: .5, cloud: .5 }, fog: ['#4f7d82', '#0c1c24'], fogP: [15, .027, .35, .9], ar: [30, 42, 2.4, 1], sun: ['#bcd8e4', 1.5, [-9, 17, -13]], env: ['#1a313b', '#7fa09f', '#0a1418', '#dff2f2'], envk: .75, rim: ['#8fc2cf', .5],
    grade: { p: [.3, 1.05, .62, 1.0], gain: [.96, 1.02, 1.05], lift: [.0, .012, .022] }, motes: { n: 170, a: '#c9e6df', b: '#ffd9a0', v: [.15, .12, .05], size: 4, op: .5, add: 1 },
    build(g, b) {
      g.add(water({ deep: '#04090c', tint: '#12303a', refl: .86, wave: .035 }));
      // gương lớn đứng giữa hồ
      b.at(5.2, -.7, -8.5, -.22); mirrorFrame(b, 5.2, 10.4, '#8d9a94'); b.off();
      const m = mirrorPane(5, 10.3, glassMat('#a9ddd6', '#1f5a66', .95)); m.position.set(5.2, -.7, -8.5); m.rotation.y = -.22; g.add(m); this.pane = m;
      g.add(shaft(4.6, 5.2, -6.5, 11, 17, '#a8d8d8', .07, .16)); const hl = halo(24, '#7fc8c8', .14); hl.position.set(5, 5, -10); g.add(hl);
      for (const [x, z, h] of [[-13, -9, 9], [-18, -14, 12], [14.5, -11, 10], [20, -17, 13], [-8, -20, 11], [11, -23, 13], [-25, -20, 14], [27, -10, 11], [-15, 2, 7]]) deadTree(b, x, z, h);
      for (let i = 0; i < 26; i++) { const x = rr(-24, 26), z = rr(-26, 3); if (Math.abs(x) < 8 && z > -12) continue; b.add(rock(rr(.4, 1.5), 1, .4, .5), { p: [x, -.1, z], c: '#2b3a3f' }); }
      for (let i = 0; i < 70; i++) { const s = pick([-14.5, 13, -17]), x = s + rr(-2.5, 2.5), z = rr(-7, 3), h = rr(1, 2.6); b.add(cone(.035, h, 3), { p: [x, 0, z], r: [rr(-.2, .2), 0, rr(-.25, .25)], c: '#3b4d43', g: .6 }); if (R() > .6) b.add(cyl(.07, .07, .34, 5), { p: [x, h * .82, z], c: '#4b3328' }); }
      // mảnh gương trôi
      const sh = []; for (let i = 0; i < 16; i++) { const a = rr(-.6, 3.7), d = rr(4, 7.5), q = new T.Mesh(shardGeo(rr(.25, .8)), glassMat('#eafcf6', '#5e9aa4', 1.2)); q.position.set(5.2 + Math.cos(a) * d * .9, 4.6 + Math.sin(a) * d * .8, -8 + rr(-2, 2.5)); q.rotation.set(R() * 6, R() * 6, R() * 6); q.userData = { y: q.position.y, s: rr(.1, .4), o: R() * 6 }; sh.push(q); g.add(q); }
      boat(b, -2.9, 1.6, .16);
      for (let i = 0; i < 9; i++) g.add(puff(rr(-24, 26), rr(.2, 1.6), rr(-20, -3), rr(12, 24), rr(2.5, 5), '#a9c6c4', rr(.1, .24)));
      return { obs: [], lights: [['#bfeee6', 2.6, 18, [4.5, 5, -5.5]]], tick: t => sh.forEach(q => { q.position.y = q.userData.y + Math.sin(t * .5 + q.userData.o) * .25; q.rotation.y += .002 * q.userData.s * 8; }) };
    }
  },
  pride: {
    name: 'Kiêu Ngạo', place: 'Thành phố Đỉnh Tháp', line: 'Ai cũng đứng trên cao. Không ai nhìn xuống.', memory: 'Họ khen tôi giỏi, miễn là tôi luôn đứng thấp hơn họ một bậc.', foe: 'Phù thủy mặt nạ vàng', col: '#f2bd55',
    sky: { dir: [-.75, .16, -1], sun: '#ffb070', glow: 1.3, top: .42, cloud: .9 }, fog: ['#c9808c', '#2f3f8c'], fogP: [30, .013, .04, 1.2], ar: [21.5, 15, 1.5, .0], sun: ['#ffca8f', 3.3, [-15, 15, -7]], env: ['#3c56a5', '#f0a98f', '#6b4a78', '#fff0c8'], envk: 1, rim: ['#ffc98f', .55], refl: 1,
    grade: { p: [.17, .66, .5, 1.22], gain: [1.04, 1, 1], lift: [.0, .0, .015] }, motes: { n: 150, a: '#ffe2a0', b: '#ffd0b0', v: [.5, .15, .1], size: 4.5, op: .8, add: 1 },
    build(g, b) {
      const obs = [], M = '#cbbfd6', G = '#d99a2e', f = floor(tiles({ a: '#c9bbd2', b: '#7f6da0', line: '#4d3f68', inlay: '#c88f34', vein: '#7a6a96', chip: .35 }), { round: [RX + 1.6, RZ + 1.6], unit: 9, refl: .3, macro: .32, rough: .38, bump: .03 }); g.add(f);
      b.add(new T.CylinderGeometry(1, .96, 9, 72, 1, true), { p: [0, -4.5, 0], s: [RX + 1.6, 1, RZ + 1.6], c: '#8f7fa6', g: .8 }); b.add(new T.CylinderGeometry(1, 1, .5, 72, 1, true), { p: [0, -.3, 0], s: [RX + 1.9, 1, RZ + 1.9], c: G, m: 'metal' });
      for (const r of [4.6, 5.1, 9.6]) b.add(tor(r, .06, 72, 4), { p: [0, .02, 0], r: [Math.PI / 2, 0, 0], c: G, m: 'metal', g: 0 });
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; b.add(cone(.34, i % 2 ? 2.7 : 4, 4), { p: [Math.cos(a) * 5.2, .02, Math.sin(a) * 5.2], r: [0, -a, -Math.PI / 2], s: [.1, 1, 1], c: G, m: 'metal', g: 0 }); }
      for (let i = 0; i < 88; i++) { const a = i / 88 * TAU, [x, z] = onRing(a, 1.055); if (z > 6) { if (i % 2) b.add(box(.5, .3, .5), { p: [x, 0, z], c: M }); continue; } b.add(lathe([[.17, 0], [.1, .16], [.19, .44], [.08, .8], [.15, 1]], 7), { p: [x, .1, z], c: M }); }
      const rail = []; for (let i = 0; i <= 60; i++) { const a = Math.PI * (.86 + 1.28 * i / 60), [x, z] = onRing(a, 1.055); rail.push([x, 1.2, z]); } b.add(tube(rail, .17, 110, 6), { c: M, g: 0 });
      for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + .96 * i / 8), [x, z] = onRing(a, 1.13); statue(b, x, z, Math.PI / 2 - a + Math.PI, M, G); }
      for (const o of scatter(4, 1.05, 2.5, obs, 7)) column(b, o.x, o.z, rr(2.6, 3.8), .62, M, G, o.z > 3 ? 1 : R() > .5);
      for (const o of scatter(3, 1.1, 2.5, obs, 7)) statue(b, o.x, o.z, rr(-.7, .7), M, G);
      for (const [x, z, y, h, r] of [[-24, -25, -26, 30, 2.6], [-13, -32, -26, 38, 3], [0, -38, -30, 49, 3.8], [14, -31, -26, 35, 2.7], [26, -24, -26, 31, 2.5], [-37, -16, -26, 27, 2.6], [39, -13, -26, 25, 2.4], [-33, -36, -26, 42, 3.2], [33, -38, -26, 44, 3.3], [-30, 7, -28, 19, 2], [31, 8, -28, 17, 2]]) spire(b, x, z, y, h, r, '#8c86bb', G);
      for (let i = 0; i < 34; i++) { const a = R() * TAU, d = rr(1.5, 2.5); g.add(puff(Math.cos(a) * RX * d, rr(-11, -4), Math.sin(a) * RZ * d - 4, rr(18, 34), rr(9, 16), pick(['#ffc6ac', '#d99cb8', '#a78fcf', '#ffd9b8']), rr(.35, .75))); }
      for (const [x, z] of [[-9.5, -12.4], [9.5, -12.4]]) { banner(b, x, z, 7, '#5b2f86', G); }
      g.add(shaft(-9, 7, -4, 9, 24, '#ffc890', .22, -.7), shaft(3, 7, -7, 6, 24, '#ffc890', .17, -.7));
      return { obs, lights: [['#ffb45e', 1.5, 16, [0, 5, -11]], ['#a884ff', 1.1, 16, [15, 4, 4]]] };
    }
  },
  greed: {
    name: 'Tham Lam', place: 'Mỏ Vàng Cạn', line: 'Vàng đã hết từ lâu. Người đào thì chưa chịu về.', memory: 'Tôi cho mượn hết số tiền mình có. Không ai nhớ là đã hỏi vay.', foe: 'Quặng ma', col: '#ffb52e',
    fog: ['#1c2340', '#0b0f22'], fogP: [27, .03, .3, 1.3], ar: [23, 17, 1.7, .85], sun: ['#7f9be0', 1.15, [8, 18, -10]], env: ['#1d2548', '#33407a', '#140f1c', '#93a8ff'], envk: .8, rim: ['#8aa2ff', .45],
    grade: { p: [.34, 1.12, .6, 1.12], gain: [1.05, 1, .98], lift: [.006, .008, .03] }, motes: { n: 230, a: '#ffc04a', b: '#ffe9b0', v: [.12, -.1, .05], size: 4, k: 1.5, add: 1 },
    build(g, b) {
      const obs = [], S = '#4a4d74', S2 = '#383a5c', W = '#6b452c', Y = '#ffae24';
      g.add(floor(voro({ cells: 8, a: '#4b4a68', b: '#66607c', gap: '#1a1930', w: .1, grain: .3 }), { unit: 9, macro: .75, wet: .55, bump: .09 }));
      for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, front = Math.sin(a) > .35, [x, z] = onRing(a, rr(1.12, 1.24)), r = front ? rr(1, 1.7) : rr(2.2, 3.8); b.add(rock(r, 1, .5, front ? .6 : rr(1.1, 1.9)), { p: [x, front ? -.2 : rr(0, 1.6), z], r: [0, R() * 6, 0], c: pick([S, S2]) }); if (!front && R() > .3) vein(b, x * .93, rr(.6, 3), z * .9, 5, Y); }
      for (let i = 0; i < 30; i++) { const a = Math.PI * rr(.95, 2.05), [x, z] = onRing(a, rr(1.4, 1.7)); b.add(rock(rr(3.5, 6), 1, .5, 1.8), { p: [x, rr(1, 5), z], r: [0, R() * 6, 0], c: S2, k: .7 }); }
      // đường ray cong qua sân
      const path = new T.CatmullRomCurve3([[-25, -5], [-14, -6.5], [-5, -3.5], [4, 3.2], [13, 5.5], [25, 3]].map(p => new T.Vector3(p[0], 0, p[1])));
      for (let i = 0; i < 66; i++) { const p = path.getPoint(i / 65), t = path.getTangent(i / 65), y = Math.atan2(t.x, t.z); if (R() > .08) b.add(box(1.7, .12, .3, .03), { p: [p.x, .01, p.z], r: [0, y + rr(-.08, .08), 0], c: W, j: .4 }); }
      for (const s of [-.55, .55]) { const q = []; for (let i = 0; i <= 40; i++) { const p = path.getPoint(i / 40), t = path.getTangent(i / 40); q.push([p.x + t.z * s, .2, p.z - t.x * s]); } b.add(tube(q, .065, 120, 5), { c: '#8d93ad', m: 'metal', g: 0 }); }
      for (const u of [.24, .7]) { const p = path.getPoint(u), t = path.getTangent(u); cart(b, p.x, p.z, Math.atan2(t.x, t.z), Y); obs.push({ x: p.x, z: p.z, r: 1.25 }); }
      for (const o of scatter(5, 1.15, 2.2, obs)) { b.add(rock(1.25, 1, .45, 1.1), { p: [o.x, .5, o.z], c: S }); b.add(rock(.7, 1, .4), { p: [o.x + .9, .2, o.z + .5], c: S2 }); vein(b, o.x, 1.1, o.z + .2, 8, Y); }
      for (const o of scatter(3, .9, 2, obs)) { coins(b, o.x, o.z, 1.25, 80, Y); const h = glowDisc(o.x, .05, o.z, 3, Y, .35); g.add(h); }
      for (const [x, z, y] of [[-11, -12.3, 0], [2, -13.6, 0], [14, -11.2, -.2]]) { b.at(x, 0, z, y); for (const s of [-2, 2]) b.add(box(.42, 5.4, .42), { p: [s, 0, 0], c: W }); b.add(box(5.2, .46, .5), { p: [0, 5.2, 0], c: W }); for (const s of [-1, 1]) b.add(box(.28, 1.7, .28), { p: [s * 1.55, 4.1, 0], r: [0, 0, s * .75], c: W }); b.add(cyl(.02, .02, 1, 4), { p: [0, 4.2, .1], c: '#222' }); b.add(cyl(.2, .24, .44, 7), { p: [0, 3.8, .1], c: '#ffc46a', m: 'glow', k: 6 }); b.add(cone(.34, .24, 7), { p: [0, 4.22, .1], c: '#6d5a40', m: 'metal' }); b.off(); const h = halo(5, '#ffb050', .5); h.position.set(x, 4, z + .3); g.add(h); }
      for (let i = 0; i < 16; i++) { const [x, z] = onRing(R() * TAU, rr(.35, .95)), a = R() * 6; b.at(x, 0, z, a); if (i % 2) { b.add(cyl(.05, .06, 1.3, 5), { p: [0, .08, 0], r: [0, 0, 1.5], c: W }); b.add(tor(.5, .06, 8, 4, 1.7), { p: [-1.1, .1, .35], r: [Math.PI / 2, 0, 1.1], c: '#8d93ad', m: 'metal' }); } else coins(b, 0, 0, .4, 9, Y); b.off(); }
      return { obs, lights: [['#ffab3d', 3, 15, [-11, 3.6, -10]], ['#ffab3d', 3, 15, [2, 3.6, -11]], ['#ffab3d', 2.6, 14, [13, 3.6, -9]]] };
    }
  },
  lust: {
    name: 'Dâm Dục', place: 'Khu Vườn Gương', line: 'Thứ đẹp nhất trong vườn không có thật.', memory: 'Người tôi thương chỉ yêu cái bóng của tôi, lúc nó còn có ích.', foe: 'Bóng mạng che', col: '#f0527f', refl: 1,
    sky: { dir: [.7, .2, -1], sun: '#ffb09a', glow: 1, top: .4, cloud: .9 }, fog: ['#a8446c', '#2b1746'], fogP: [29, .02, .1, 1.1], ar: [22, 15.5, 1.7, .75], sun: ['#ffd3c4', 2.5, [11, 16, -8]], env: ['#3a2560', '#d9809a', '#35102c', '#fff0ea'], envk: .75, rim: ['#ff9ab4', .6],
    grade: { p: [.24, .66, .58, 1.1], gain: [1.05, 1, 1], lift: [.008, .0, .02] }, motes: { n: 240, a: '#ff5c86', b: '#ffc2cc', v: [.9, -.75, .3], size: 9, leaf: 1, sway: 1.6 },
    build(g, b) {
      const obs = [], L = ['#5a1240', '#7d1a48', '#3d0f38', '#a02a54'], F = '#ff8fa8', G = '#e2b0a0', panes = [];
      g.add(floor(tiles({ a: '#c98d9c', b: '#5c2a4e', line: '#2c0f2a', vein: '#fff0f0', chip: .2, k: 6 }), { unit: 9, refl: .42, macro: .42, rough: .3, bump: .025 }));
      for (let i = 0; i < 26; i++) { const a = Math.PI * (.93 + 1.14 * i / 25), [x, z] = onRing(a, 1.16); hedge(b, x, z, 3.2, rr(3, 4.4), 1.9, L, F); }
      for (let i = 0; i < 14; i++) { const a = Math.PI * (.12 + .76 * i / 13), [x, z] = onRing(a, 1.16); hedge(b, x, z, 3.4, .8, 1.2, L, F); }
      const glass = glassMat('#ffe6ea', '#a34f86', .95), addM = (x, z, w, h, ry) => { b.at(x, 0, z, ry); mirrorFrame(b, w, h, G); b.off(); const m = mirrorPane(w - .1, h - .05, glass); m.position.set(x, 0, z); m.rotation.y = ry; g.add(m); panes.push(m); };
      for (let i = 0; i < 6; i++) { const a = Math.PI * (1.1 + .8 * i / 5), [x, z] = onRing(a, 1.03); addM(x, z, 2.5, 5, Math.atan2(-x * .5, -z)); }
      for (const o of scatter(5, 1.1, 2.4, obs)) addM(o.x, o.z, 2, 3.6, rr(-.8, .8));
      for (const o of scatter(4, 1.35, 2, obs)) { if (R() > .5) hedge(b, o.x, o.z, 3, 1.25, 1.1, L, F); else hedge(b, o.x, o.z, 1.1, 1.25, 3, L, F); }
      { // đài phun hoa giữa vườn
        b.add(lathe([[1.9, 0], [2, .45], [1.75, .5], [1.6, .2], [.3, .25], [.24, 1.2], [.95, 1.5], [1, 1.62], [.2, 1.55], [.14, 2.2], [.45, 2.4], [.1, 2.45]], 20), { p: [0, 0, -7.6], c: '#e8c6c4' }); obs.push({ x: 0, z: -7.6, r: 2.05 });
        for (let i = 0; i < 40; i++) { const a = R() * TAU, d = rr(.4, 1.6); rose(b, Math.cos(a) * d, .35, -7.6 + Math.sin(a) * d, rr(.16, .28), pick([F, '#ff4d78', '#ffd3d8'])); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; rose(b, Math.cos(a) * .7, 1.6, -7.6 + Math.sin(a) * .7, .2, '#ff4d78'); } rose(b, 0, 2.45, -7.6, .42, '#ff3d6c');
      }
      for (let i = 0; i < 150; i++) { const [x, z] = onRing(R() * TAU, Math.sqrt(R())); b.add(new T.CircleGeometry(rr(.06, .13), 5), { p: [x, .025, z], r: [-Math.PI / 2, 0, R() * 6], s: [1, 1.6, 1], c: pick([F, '#d92f5d', '#ffd0d8']), g: 0 }); }
      g.add(shaft(7, 7, -6, 7, 22, '#ffc0b8', .22, .6), shaft(-5, 7, -8, 5, 22, '#ffb0c0', .18, .6));
      return { obs, lights: [['#ff5a8a', 2.2, 17, [-13, 3, -5]], ['#ffc0a0', 1.8, 14, [0, 4, -6]], ['#c23cff', 1.5, 17, [14, 3, 4]]] };
    }
  },
  envy: {
    name: 'Ganh Tỵ', place: 'Lâu Đài Bóng Đen', line: 'Nó có gương mặt bạn. Nó muốn nốt phần còn lại.', memory: 'Bạn thân nhất ký tên mình lên thứ tôi đã làm suốt ba năm.', foe: 'Bản sao của bạn', col: '#6fd08a', refl: 1,
    fog: ['#173c38', '#07191c'], fogP: [27, .028, .34, 1.2], ar: [22.5, 16, 1.6, .8], sun: ['#b8f0c8', 1.7, [-10, 16, -9]], env: ['#0d2b2b', '#3f8a72', '#071214', '#d6ffe0'], envk: .75, rim: ['#8df0b4', .55],
    grade: { p: [.32, 1.12, .62, 1.05], gain: [.97, 1.04, 1], lift: [.0, .018, .018] }, motes: { n: 190, a: '#a8ffd0', b: '#5fae90', v: [.1, .22, .05], size: 4, op: .7, add: 1 },
    build(g, b) {
      const obs = [], S = '#3d5a58', D = '#24393b', br = '#a8894a';
      g.add(floor(tiles({ a: '#2d4a4a', b: '#142426', line: '#0a1416', vein: '#7fb8a0', chip: .4, k: 4 }), { unit: 10, refl: .42, macro: .5, rough: .28, bump: .04 }));
      const cp = new T.PlaneGeometry(4.6, 31, 8, 60), P = cp.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.max(0, Math.sin(P.getY(i) * 1.7 + P.getX(i)) * .05)); b.add(cp, { p: [0, .03, -1], r: [-Math.PI / 2, 0, 0], c: '#5c1f3a', g: 0, j: .25, m: 'cloth' });
      for (const s of [-1, 1]) for (let i = 0; i < 16; i++) b.add(box(.3, .02, 1, .005), { p: [s * 2, .05, -15 + i * 1.95], c: br, m: 'metal', g: 0 });
      b.add(box(60, 16, 1.4), { p: [0, 0, -18.4], c: D, g: .3 });
      for (let i = -3; i < 4; i++) { const x = i * 6.4, w = 2.6, h = 9; const pn = mirrorPane(w, h, new T.MeshBasicMaterial({ color: C('#8dffb8').multiplyScalar(i ? 1.25 : 1.9) })); pn.position.set(x, 2.4, -17.55); g.add(pn); b.at(x, 2.4, -17.5); mirrorFrame(b, w + .2, h + .1, S, 0); for (const q of [-.43, .43]) b.add(box(.1, h - .6, .14), { p: [q, .1, .05], c: D }); for (let y = 2; y < h - 1; y += 1.9) b.add(box(w, .1, .14), { p: [0, y, .05], c: D }); b.off(); g.add(shaft(x + 3, 4.6, -11.5, 4.4, 21, '#7dffb0', i ? .15 : .24, .52)); g.add(glowDisc(x + 5.5, .06, -7.5, 3.4, '#7dffb0', .12)); }
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (9.4 + i * .1) * 1, z = -14.6 + i * 0; if (!i) for (const q of [6.4, 12.8, 19]) column(b, s * q - s * 3.1, -15.2, 9, .7, S, br); }
      for (const o of scatter(5, 1.1, 3, obs, 6)) column(b, o.x, o.z, o.z > 2 ? 1.4 : rr(2, 5.5), .72, S, br, 1);
      { // ngai trống
        b.at(0, 0, -13.4); b.add(box(6, .35, 3.4), { c: S }); b.add(box(4.6, .35, 2.6), { p: [0, .35, 0], c: S }); b.add(box(2, .9, 1.5), { p: [0, .7, 0], c: '#1b2c2c' }); b.add(box(2, 4.2, .35), { p: [0, .7, -.7], c: '#1b2c2c' }); for (const s of [-1, 1]) { b.add(box(.3, 1.5, 1.4), { p: [s, .7, 0], c: br, m: 'metal' }); b.add(cone(.24, 1.5, 4), { p: [s * .9, 4.8, -.7], c: br, m: 'metal' }); } b.add(cone(.3, 2.2, 4), { p: [0, 4.8, -.7], c: br, m: 'metal' }); b.off(); obs.push({ x: 0, z: -13.4, r: 2.6 });
      }
      { // đèn chùm rơi
        const [o] = scatter(1, 1.7, 2.4, obs, 6); if (o) { b.at(o.x, 0, o.z, 1); b.add(tor(1.5, .09, 26, 6), { p: [0, .75, 0], r: [1.25, .2, 0], c: br, m: 'metal' }); b.add(tor(.8, .07, 20, 6), { p: [0, 1.2, 0], r: [1.25, .2, 0], c: br, m: 'metal' }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.add(cyl(.06, .09, .5, 5), { p: [Math.cos(a) * 1.5, .75 + Math.sin(a) * .45, Math.sin(a) * 1.4], c: '#cfd8c8' }); if (i % 3) b.add(cone(.06, .24, 5), { p: [Math.cos(a) * 1.5, 1.28 + Math.sin(a) * .45, Math.sin(a) * 1.4], c: '#9dffbe', m: 'glow', k: 5 }); } b.off(); } }
      // khung tranh lật mặt
      for (const [x, z, r] of [[-17.5, -9, .5], [17.5, -9, -.5], [-19.5, -2, 1.1], [19.5, -2, -1.1]]) { b.at(x, 0, z, r); b.add(box(3, 3.8, .22), { r: [-.18, 0, 0], c: br, m: 'metal' }); b.add(box(2.4, 3.2, .1), { p: [0, .32, .14], r: [-.18, 0, 0], c: '#0c1517' }); b.add(sph(.42, 8), { p: [0, 2.1, .0], s: [1, 1.2, .3], c: '#31504c' }); b.add(sph(.8, 8), { p: [0, 1, .16], s: [1, .8, .3], c: '#31504c' }); b.off(); }
      for (const [x, z] of [[-3.4, -11], [3.4, -11], [-15, -11.5], [15, -11.5]]) { b.add(lathe([[.3, 0], [.08, .15], [.06, 2], [.34, 2.2]], 8), { p: [x, 0, z], c: br, m: 'metal' }); for (let i = 0; i < 4; i++) { const h = rr(.3, .6); b.add(cyl(.06, .07, h, 6), { p: [x + Math.cos(i * 1.57) * .2, 2.2, z + Math.sin(i * 1.57) * .2], c: '#cfd8c8' }); b.add(cone(.055, .24, 5), { p: [x + Math.cos(i * 1.57) * .2, 2.22 + h, z + Math.sin(i * 1.57) * .2], c: '#8dffb0', m: 'glow', k: 6 }); } }
      return { obs, lights: [['#7dffb0', 2.2, 17, [-9, 4, -10]], ['#7dffb0', 2.2, 17, [9, 4, -10]], ['#ff5a90', 1.1, 14, [0, 3, 7]]] };
    }
  },
  gluttony: {
    name: 'Phàm Ăn', place: 'Đầm Lầy Thiêu Đốt', line: 'Đầm nuốt tất cả, và vẫn đói.', memory: 'Càng nhường, họ càng đòi. Tôi cứ tưởng đó là tốt bụng.', foe: 'Bụng rỗng', col: '#c7d043', refl: 1,
    sky: { dir: [.4, .14, -1], sun: '#ffd060', glow: 1.1, top: .4, cloud: 1 }, fog: ['#8d7a3a', '#3b2540'], fogP: [28, .022, .2, .9], ar: [22, 15.5, 1.7, .7], sun: ['#ffe58a', 2.1, [9, 15, -10]], env: ['#4a3550', '#b89a5a', '#23200f', '#fff3a8'], envk: .7, rim: ['#e6e07a', .5],
    grade: { p: [.26, .82, .6, 1.06], gain: [1.04, 1, .96], lift: [.012, .008, .012] }, motes: { n: 210, a: '#ffd23a', b: '#c8ff5a', v: [.1, .5, .05], size: 5, k: 1.2, add: 1 }, hazard: 'pool',
    build(g, b) {
      const obs = [], pools = [], Mu = '#5b4a30', Fl = '#a8485a', Bo = '#e3d6a8';
      g.add(water({ deep: '#2b3308', tint: '#8f9a1e', refl: .34, wave: .05, scum: .75, glow: .7, y: -.32 }));
      // đảo bùn khoét vũng độc
      const s = new T.Shape(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, k = 1.06 + Math.sin(a * 5) * .035 + Math.sin(a * 11 + 1) * .02; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * RX * k, Math.sin(a) * RZ * k); }
      for (const o of scatter(5, 2.3, 2, obs, 5.5)) { const h = new T.Path(), rr0 = o.r; for (let i = 0; i <= 28; i++) { const a = -i / 28 * TAU, k = rr0 * (1 + Math.sin(a * 3 + o.x) * .16); h[i ? 'lineTo' : 'moveTo'](o.x + Math.cos(a) * k * 1.15, -o.z + Math.sin(a) * k * .9); } s.holes.push(h); pools.push({ x: o.x, z: o.z, r: 2 }); }
      obs.length = 0;
      const fl = floor(voro({ cells: 6, a: '#6b5140', b: '#4a3a34', gap: '#33391a', w: .12, grain: .35 }), { unit: 9, macro: .8, wet: .9, bump: .1, rough: .7 }); fl.geometry = new T.ShapeGeometry(s, 4); { const p = fl.geometry.attributes.position, uv = fl.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 90, p.getY(i) / 90); } g.add(fl);
      for (const q of pools) for (let i = 0; i < 17; i++) { const a = i / 17 * TAU, k = 2.35 * (1 + Math.sin(-a * 3 + q.x) * .1); b.add(rock(rr(.3, .55), 1, .4, .55), { p: [q.x + Math.cos(a) * k * 1.15, -.05, q.z + Math.sin(a) * k * .9], c: pick([Mu, '#6f6a2c']) }); }
      // xương sườn khổng lồ và hàm răng quanh đầm
      for (let i = 0; i < 9; i++) { const x = -17 + i * 4.3, h = 6 + Math.sin(i / 8 * Math.PI) * 3.5; b.add(tube([[x, -.6, -17.5], [x - .5, h * .6, -17], [x, h, -14.5], [x + .6, h * .92, -12.6]], .34 - Math.abs(i - 4) * .02, 16, 7), { c: Bo, g: .55 }); }
      b.add(tube([[-22, .4, -18], [-10, 1.5, -19], [0, 2, -19.5], [10, 1.5, -19], [22, .4, -18]], .75, 30, 8), { c: Bo, g: .5 });
      const mouths = []; for (const [x, z, sc, ry] of [[-18.5, -9.5, 1.5, .7], [18.6, -9, 1.6, -.7], [-21, 1, 1.1, 1.3], [21.5, 1.5, 1.15, -1.3]]) mouth(b, x, z, sc, ry, Fl, Bo);
      for (const o of scatter(6, .85, 1.8, pools.map(q => ({ ...q, r: 3 })).concat(obs))) { obs.push(o); shroom(b, o.x, o.z, rr(.8, 1.25), Fl, Bo); }
      for (let i = 0; i < 22; i++) { const [x, z] = onRing(Math.PI * rr(.95, 2.05), rr(1.08, 1.35)); shroom(b, x, z, rr(1, 2.4), pick([Fl, '#8a5a2a', '#7a7a28']), Bo); }
      for (const [x, z, h] of [[-13, -15, 9], [6, -17, 10], [14, -15.5, 8], [-24, -12, 10], [25, -12, 11]]) deadTree(b, x, z, h, '#3a3320');
      const bub = []; for (let i = 0; i < 26; i++) { const q = i < 18 ? pools[i % pools.length] : null, [ex, ez] = onRing(R() * TAU, rr(1.12, 1.3)), m = new T.Mesh(sph(1, 10), glassMat('#fbffa0', '#7f8c18', 1.1)); m.userData = { x: q ? q.x + rr(-1.3, 1.3) : ex, z: q ? q.z + rr(-1, 1) : ez, r: rr(.15, .5), o: R(), s: rr(.25, .6) }; bub.push(m); g.add(m); }
      const fires = pools.slice(0, 3).map(q => flame(g, q.x, -.2, q.z, 1.5, '#ff9a2a', '#d8ff3a'));
      for (let i = 0; i < 9; i++) g.add(puff(rr(-22, 22), rr(.4, 1.5), rr(-15, 5), rr(9, 16), rr(2, 4), '#c8cc58', rr(.1, .22)));
      return { obs, pools, lights: pools.slice(0, 3).map(q => ['#d8e83a', 2.1, 11, [q.x, 1.2, q.z]]), tick: t => { bub.forEach(m => { const u = m.userData, k = (t * u.s + u.o) % 1; m.scale.setScalar(u.r * (k < .92 ? Math.sqrt(k) : (1 - k) * 12 * .9)); m.position.set(u.x, -.32 + u.r * k * .55, u.z); }); fires.forEach(f => f(t)); } };
    }
  },
  wrath: {
    name: 'Thịnh Nộ', place: 'Đồng Hoang Phun Lửa', line: 'Đất ở đây cháy bằng những lời chưa kịp nói.', memory: 'Lần duy nhất tôi lớn tiếng, họ gọi tôi là kẻ xấu.', foe: 'Giáp sừng', col: '#ff5a2a', hazard: 'geyser',
    sky: { dir: [.5, .1, -1], sun: '#ff8a3a', glow: 1.6, top: .38, cloud: 1.1 }, fog: ['#8a3220', '#1b1226'], fogP: [29, .02, .14, 1.1], ar: [23, 16.5, 1.7, .75], sun: ['#ffb088', 1.7, [12, 14, -9]], env: ['#2a2038', '#a8503a', '#140c12', '#ffd0a0'], envk: .55, rim: ['#ff8a4a', .6],
    grade: { p: [.27, .95, .58, 1.04], gain: [1.05, .99, .98], lift: [.012, .002, .014] }, motes: { n: 320, a: '#ff7a2a', b: '#ffd070', v: [.9, 1.5, .2], size: 4, k: 2, sway: 1.3, add: 1 },
    build(g, b) {
      const obs = [], S = '#4a3238', S2 = '#33222c', I = '#8b7f86', fl = [];
      g.add(floor(voro({ cells: 7, a: '#37303c', b: '#4a3d46', gap: '#150c10', w: .1, grain: .35, crack: '#ff5a14' }), { unit: 13, macro: .7, em: 2.3, pulse: 1, bump: .1 }));
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, front = Math.sin(a) > .3, [x, z] = onRing(a, rr(1.14, 1.26)); b.add(front ? rock(rr(.7, 1.4), 1, .5, .6) : cone(rr(1.2, 2.2), rr(3.5, 8.5), 5), { p: [x, -.2, z], r: [rr(-.2, .2), R() * 6, rr(-.25, .25)], c: pick([S, S2]), c2: front ? null : '#1a0f16' }); }
      for (let i = 0; i < 12; i++) { const [x, z] = onRing(Math.PI * rr(1.05, 1.95), rr(1.5, 1.9)); b.add(cone(rr(3, 5), rr(10, 17), 6), { p: [x, -1, z], r: [0, R() * 6, rr(-.1, .1)], c: S2 }); }
      for (const o of scatter(4, 1.2, 2.5, obs)) { b.add(rock(1.35, 1, .5, .9), { p: [o.x, .45, o.z], c: S }); b.add(rock(.8, 0, .4), { p: [o.x - .9, .25, o.z + .6], c: S2 }); for (let i = 0; i < 3; i++) sword(b, o.x + rr(-1, 1), o.z + rr(-.4, .9), rr(1.8, 2.8), I); }
      for (const o of scatter(3, 1.15, 2.2, obs)) { b.at(o.x, 0, o.z, R() * 6); const r = [0, 0, .32]; b.add(tor(1.15, .13, 20, 6), { p: [0, 1.05, 0], r: [.25, 0, 0], c: '#5b3a28' }); for (let i = 0; i < 6; i++) b.add(cyl(.06, .06, 2.2, 5), { p: [-Math.sin(i * .524) * 1.1, 1.05 - Math.cos(i * .524) * 1.1, 0], r: [0, 0, -i * .524], c: '#5b3a28' }); b.add(box(2.6, .22, .3), { p: [.4, .3, .5], r: [0, .4, .18], c: '#4a2c20' }); b.off(); fl.push(flame(g, o.x, .1, o.z, 1.5, '#ff5a14', '#ffc23a')); g.add(glowDisc(o.x, .05, o.z, 3.6, '#ff5a1a', .4)); }
      for (const [x, z, h] of [[-15, -10.6, 6.5], [-7, -13.6, 7.5], [5.5, -13.9, 7], [14, -11, 6.5], [-19.6, -4, 5.5]]) banner(b, x, z, h, '#b3201c');
      for (let i = 0; i < 34; i++) { const [x, z] = onRing(R() * TAU, rr(.5, 1.06)); if (obs.some(o => Math.hypot(o.x - x, o.z - z) < 2)) continue; if (z > 9 && i % 2) continue; sword(b, x, z, rr(1.1, 2.3), I); }
      for (let i = 0; i < 12; i++) { const [x, z] = onRing(R() * TAU, rr(.4, .95)); b.add(lathe([[.34, 0], [.36, .2], [.26, .42], [.0, .5]], 9), { p: [x, 0, z], r: [rr(-.5, .5), 0, rr(-.6, .6)], c: '#6d5a5c', m: 'metal' }); }
      return { obs, lights: [['#ff6a2a', 1.6, 12, [obs[4]?.x || 0, 2, obs[4]?.z || 0]], ['#ff6a2a', 1.6, 12, [obs[5]?.x || 9, 2, obs[5]?.z || 0]], ['#ff3a1a', 2.2, 18, [0, 3, -13]]], tick: t => fl.forEach(f => f(t)) };
    }
  },
  sloth: {
    name: 'Lười Biếng', place: 'Tu Viện Bỏ Hoang', line: 'Chuông ngừng kêu. Mọi người ngủ tiếp.', memory: 'Rồi tôi thôi không giải thích nữa. Im lặng dễ hơn.', foe: 'Tu sĩ ngủ', col: '#a9b9e6', hazard: 'slow',
    sky: { dir: [-.5, .3, -1], sun: '#dfe8ff', glow: .5, top: .5, cloud: .8 }, fog: ['#6f7eae', '#252c54'], fogP: [29, .02, .14, 1], ar: [22, 15.5, 1.65, .8], sun: ['#dfe6ff', 2.1, [-11, 17, -7]], env: ['#39457a', '#aab4dc', '#2a2c48', '#ffffff'], envk: .95, rim: ['#c8d4ff', .5],
    grade: { p: [.27, .62, .6, 1.04], gain: [1, 1, 1.05], lift: [.0, .004, .02] }, motes: { n: 280, a: '#ffffff', b: '#c8d2f4', v: [.12, -.32, .06], size: 4.5, op: .75 },
    build(g, b) {
      const obs = [], slow = [], S = '#8890b4', D = '#5d6590', W = '#5a4a58', Sn = '#dde3f7', fl = [];
      g.add(floor(voro({ cells: 6, a: '#5a6288', b: '#7b83a8', gap: '#2c3254', w: .08, grain: .14, jit: .6 }), { unit: 8, macro: .55, bump: .07 }));
      const snow = (x, z, r, k = .3) => { const q = sph(r, 14); b.add(q, { p: [x, -r * k * .35, z], s: [rr(1, 1.7), k, rr(.7, 1.1)], c: Sn, k: .8, g: .25, smooth: 1, j: .02 }); };
      for (let i = 0; i < 6; i++) { const x = -16 + i * 6.4, h = 7; b.at(x, 0, -15.4); arch(b, 4.4, h, 1, S, i === 3); b.off(); if (i !== 3) snow(x + 3.2, -15, 1.3, .5); }
      for (let i = 0; i < 6; i++) { b.at(-13 + i * 6.4, 0, -21, 0, 1.35); arch(b, 4.4, 8, 1, D, i === 1); b.off(); }
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { b.at(s * (21.4 + i * .3), 0, -10 + i * 6.3, Math.PI / 2 * s); arch(b, 4.2, i === 2 ? 3.4 : 6, .9, S, i === 2); b.off(); }
      for (const o of scatter(6, 1.25, 2, obs)) { const v = R() > .5; b.at(o.x, 0, o.z, rr(-.3, .3) + (v ? 0 : 3.1)); b.add(box(3, .14, .8), { p: [0, .6, 0], c: W }); b.add(box(3, .9, .12), { p: [0, .65, -.4], r: [-.12, 0, 0], c: W }); for (const s of [-1.35, 1.35]) b.add(box(.14, 1.2, .9), { p: [s, 0, 0], c: W }); b.add(sph(1, 12), { p: [rr(-.7, .7), .74, 0], s: [.9, .16, .36], c: Sn, smooth: 1, g: 0 }); b.off(); }
      { // chuông rơi giữa tu viện
        const [o] = scatter(1, 1.7, 2, obs, 6); if (o) { b.at(o.x, 0, o.z, .4); b.add(lathe([[1.5, 0], [1.45, .22], [1.1, .8], [.92, 1.7], [.6, 2.25], [0, 2.4]], 20), { p: [0, .35, 0], r: [.5, 0, .28], c: '#7d8a80', m: 'metal' }); b.add(tor(1.42, .1, 26, 6), { p: [0, .52, .05], r: [Math.PI / 2 + .5, .28, 0], c: '#9aa89a', m: 'metal' }); b.off(); snow(o.x - .8, o.z + 1, 1.3, .35); } }
      for (let i = 0; i < 13; i++) { const [x, z] = onRing(R() * TAU, rr(.55, 1.02)); snow(x, z, rr(.8, 1.9), .16); }
      for (let i = 0; i < 9; i++) { const [cx, cz] = i < 5 ? [-13 + i * 6.4, -13.6] : onRing(R() * TAU, .93); if (cz > 9) continue; for (let j = 0; j < 8; j++) candle(b, cx + rr(-.8, .8), 0, cz + rr(-.35, .35), rr(.2, .95), rr(.07, .13)); const h = halo(3.4, '#ffb870', .35); h.position.set(cx, .9, cz); g.add(h); }
      for (const o of scatter(3, 2.2, 1.2, obs.slice(), 5)) { slow.push(o); const m = new T.Mesh(new T.CircleGeometry(2.4, 40), new T.ShaderMaterial({ uniforms: { uTime: U.uTime }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform float uTime;${NOISE}void main(){float r=length(u),a=atan(u.y,u.x);float s=sin(a*3.+r*9.-uTime*.7+fbm(u*3.)*3.);float k=smoothstep(1.,.86,r)*(.16+.4*smoothstep(.3,1.,s)*r)+smoothstep(.05,.0,abs(r-.93))*.8;gl_FragColor=vec4(vec3(.62,.66,1.)*1.2,k*.75);}` })); m.rotation.x = -Math.PI / 2; m.position.set(o.x, .05, o.z); g.add(m); }
      g.add(shaft(-10, 6.5, -9, 5, 22, '#dfe8ff', .22, -.6), shaft(-3, 6.5, -9, 5, 22, '#dfe8ff', .2, -.6), shaft(4, 6.5, -9, 5, 22, '#dfe8ff', .16, -.6));
      for (let i = 0; i < 6; i++) g.add(puff(rr(-20, 20), rr(.5, 1.6), rr(-14, -4), rr(10, 18), rr(2, 4), '#c8d2f0', rr(.12, .25)));
      return { obs, slow, lights: [['#ffb060', 2, 11, [-13, 1.8, -12]], ['#ffb060', 2, 11, [-.2, 1.8, -12]], ['#ffb060', 2, 11, [12.6, 1.8, -12]]] };
    }
  },
  origin: {
    name: 'Tội Nguyên Thủy', place: 'Đáy hồ', line: 'Nó giống bạn hơn bất kỳ ai bạn từng gặp.', foe: 'Tội Nguyên Thủy', col: '#e9eef0', refl: 1,
    fog: ['#dfe3e6', '#a9b6c0'], fogP: [27, .021, .3, 1.2], ar: [23, 16, 1.9, .85], sun: ['#ffffff', 2.3, [-8, 18, -8]], env: ['#b8c4cc', '#ffffff', '#7a8890', '#ffffff'], envk: 1, rim: ['#ffffff', .4],
    grade: { p: [.12, .68, .46, 1.02], gain: [1, 1, 1.02], lift: [.0, .004, .012] }, motes: { n: 180, a: '#5b6a74', b: '#ffffff', v: [.1, .35, .05], size: 6, leaf: 1, op: .7 },
    build(g, b) {
      g.add(water({ deep: '#65727b', tint: '#aebbc2', refl: .74, wave: .022 }));
      const gl = glassMat('#ffffff', '#8fa3ae', 1), sh = [], K = '#4e5a62';
      for (let i = 0; i < 40; i++) { const a = Math.PI * rr(.9, 2.1), [x, z] = onRing(a, rr(1.12, 1.75)), h = rr(3, 13); const m = new T.Mesh(shardGeo(1), gl); m.scale.set(rr(.8, 2), h * .55, 1); m.position.set(x, h * .3 - .4, z); m.rotation.set(rr(-.2, .2), rr(-.9, .9), rr(-.35, .35)); m.castShadow = true; g.add(m); }
      for (let i = 0; i < 16; i++) { const a = Math.PI * rr(.1, .9), [x, z] = onRing(a, rr(1.1, 1.3)); const m = new T.Mesh(shardGeo(rr(.4, .9)), gl); m.position.set(x, .1, z); m.rotation.set(rr(-.5, .5), R() * 6, rr(-.5, .5)); g.add(m); }
      b.at(0, -.6, -16.5); mirrorFrame(b, 11, 17, K); b.off(); const p = mirrorPane(10.8, 16.9, glassMat('#ffffff', '#c3d0d6', 1.1)); p.position.set(0, -.6, -16.6); g.add(p);
      for (let i = 0; i < 18; i++) { const m = new T.Mesh(shardGeo(rr(.3, 1)), gl), a = R() * TAU; m.position.set(Math.cos(a) * rr(7, 12), rr(3, 13), -14 + rr(-2, 3)); m.userData = { y: m.position.y, o: R() * 6 }; sh.push(m); g.add(m); }
      for (const [x, z, h] of [[-15, -13, 9], [16, -13.5, 10], [-22, -7, 8], [23, -6, 9]]) deadTree(b, x, z, h, K);
      return { obs: [], lights: [['#ffffff', 0, 10, [0, 9, 0]]], tick: t => sh.forEach(q => { q.position.y = q.userData.y + Math.sin(t * .5 + q.userData.o) * .3; q.rotation.y = t * .15 + q.userData.o; q.rotation.z = q.userData.o; }) };
    }
  }
};
const SINS = ['pride', 'greed', 'lust', 'envy', 'gluttony', 'wrath', 'sloth'];

/* --- đạo cụ riêng --- */
function shardGeo(r) { const s = new T.Shape(), n = 4 + (R() * 2 | 0); for (let i = 0; i < n; i++) { const a = i / n * TAU + rr(-.3, .3), q = r * rr(.6, 1.2); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q * .62, Math.sin(a) * q * 1.3); } const g = new T.ShapeGeometry(s), P = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / r * .5 + .5, P.getY(i) / r * .4 + .5); return g; }
function boat(b, x, z, ry, y = 0) {
  b.at(x, 0, z, ry); const L = 6.4;
  const hull = (o, y0) => { const g = new T.PlaneGeometry(1, 1, 26, 8), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) * 2, v = P.getY(i) * 2, w = Math.pow(1 - Math.pow(Math.abs(u), 2.4), .6) * (.98 + o); P.setXYZ(i, u * (L / 2 + o), y0 + .52 * Math.pow(Math.abs(v), 2.2) + Math.pow(Math.abs(u), 4) * .85, v * w); } return g; };
  b.add(hull(0, .04), { c: '#6f523c', c2: '#94704e', m: 'cloth', g: .5, j: .22 }); b.add(hull(.07, -.03), { c: '#33241d', c2: '#5b4030', m: 'cloth', g: .4, j: .22 });
  for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 18; i++) { const u = i / 9 - 1; p.push([u * (L / 2 + .04), .58 + Math.pow(Math.abs(u), 4) * .85, s * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.4)), .6) * 1.03]); } b.add(tube(p, .06, 40, 6), { c: '#a98058', g: 0 }); }
  b.add(box(3.4, .08, 1.1), { p: [0, .2, 0], c: '#3b2c24' }); for (const u of [-1.5, 1.4]) b.add(box(.45, .1, 1.7), { p: [u, .48, 0], c: '#7d5e44' });
  b.add(tube([[-1.6, .55, .4], [.4, .62, 1.1], [2.4, .3, 1.9]], .05, 8, 5), { c: '#8a6a4c' }); b.add(lathe([[.0, 0], [.3, 0], [.36, .4], [.3, .42]], 10), { p: [-1.75, .12, -.1], c: '#8a6a4c' }); b.off();
}
function vein(b, x, y, z, n, c) { for (let i = 0; i < n; i++) b.add(new T.OctahedronGeometry(rr(.1, .3)), { p: [x + rr(-.9, .9), y + rr(-.6, .6), z + rr(.3, 1.1)], r: [R() * 3, R() * 3, R() * 3], s: [1, 1.6, 1], c, m: i % 3 ? 'metal' : 'glow', k: i % 3 ? 1 : 1.9, g: 0 }); }
function coins(b, x, z, r, n, c) { b.add(sph(r, 12), { p: [x, -r * .12, z], s: [1, .55, 1], c, m: 'metal', k: .8 }); for (let i = 0; i < n; i++) { const a = R() * TAU, q = Math.sqrt(R()) * r * 1.2, y = Math.max(.02, Math.sqrt(Math.max(0, r * r - q * q)) * .55 - r * .1); b.add(cyl(.12, .12, .03, 8), { p: [x + Math.cos(a) * q, y, z + Math.sin(a) * q], r: [rr(-.7, .7), 0, rr(-.7, .7)], c, m: 'metal', k: rr(.9, 1.5), g: 0 }); } }
function cart(b, x, z, ry, Y) { b.at(x, 0, z, ry); const S = '#5c6484'; const g = new T.CylinderGeometry(1.02, .74, 1, 4, 1).rotateY(Math.PI / 4); b.add(g, { p: [0, 1, 0], s: [1, 1, 1.35], c: S, m: 'metal' }); for (const s of [-1, 1]) { b.add(box(.14, .16, 2.1), { p: [s * .76, 1.42, 0], c: '#7c84a6' }); b.add(box(1.6, .16, .14), { p: [0, 1.42, s * 1], c: '#7c84a6' }); } for (const i of [-1, 1]) for (const j of [-1, 1]) b.add(cyl(.3, .3, .12, 12), { p: [i * .62 - .06 * i, .42, j * .55], r: [0, 0, Math.PI / 2], c: '#2e3248', m: 'metal' }); b.add(sph(.85, 10), { p: [0, 1.4, 0], s: [.9, .55, 1.15], c: Y, m: 'metal' }); for (let i = 0; i < 26; i++) { const a = R() * 6.3, q = R() * .8; b.add(i % 3 ? cyl(.12, .12, .03, 8) : new T.OctahedronGeometry(.17), { p: [Math.cos(a) * q * .85, 1.86 - q * .42, Math.sin(a) * q], r: [rr(-.8, .8), 0, rr(-.8, .8)], c: Y, m: i % 3 ? 'metal' : 'glow', k: i % 3 ? 1.3 : 1.8, g: 0 }); } b.off(); }
function shroom(b, x, z, s, c, st) { const h = s * rr(.7, 1.2), t = [rr(-.2, .2), 0, rr(-.2, .2)]; b.add(lathe([[s * .32, 0], [s * .17, h * .4], [s * .2, h]], 8), { p: [x, 0, z], r: t, c: st, g: .5 }); b.add(sph(s * .8, 12), { p: [x - t[2] * h, h, z + t[0] * h], s: [1, .62, 1], r: t, c, g: .6 }); for (let i = 0; i < 7; i++) { const a = R() * 6.3, q = rr(.2, .62) * s; b.add(sph(s * rr(.07, .15), 6), { p: [x - t[2] * h + Math.cos(a) * q, h + Math.sqrt(Math.max(.02, .64 * s * s - q * q)) * .6, z + t[0] * h + Math.sin(a) * q], c: '#f3e27a', m: i % 3 ? 'matte' : 'glow', k: i % 3 ? 1 : 1.5, g: 0 }); } }
function mouth(b, x, z, s, ry, c, tooth) { b.at(x, 0, z, ry, s); b.add(tor(1.5, .55, 22, 9), { p: [0, 1.35, 0], s: [1.25, .95, 1], r: [-.35, 0, 0], c, g: .6 }); b.add(new T.CircleGeometry(1.5, 20), { p: [0, 1.35, -.1], s: [1.2, .9, 1], r: [-.35, 0, 0], c: '#240810', g: 0 }); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; b.add(cone(.16, rr(.5, .9), 5), { p: [Math.cos(a) * 1.4, 1.42 + Math.sin(a) * 1, .3 - Math.sin(a) * .3], r: [-.2, 0, a + Math.PI / 2], c: tooth, g: 0 }); } b.add(sph(.7, 10), { p: [0, .55, .8], s: [1, .35, 1.6], r: [.25, 0, 0], c: '#d46a72', g: .2 }); b.off(); }
function arch(b, w, h, d, c, broken) { for (const s of [-1, 1]) { if (broken && s > 0) { for (let i = 0; i < 3; i++) b.add(box(rr(.8, 1.1), .6, d), { p: [s * w / 2, i * .6, 0], r: [0, rr(-.1, .1), 0], c }); for (let i = 0; i < 5; i++) b.add(box(rr(.5, 1), rr(.4, .7), .7), { p: [rr(0, w * .8), 0, rr(.6, 2)], r: [rr(-.4, .4), R() * 3, rr(-.3, .3)], c }); continue; } for (let y = 0; y < h - w / 2; y += .8) b.add(box(1 + (y ? 0 : .3), .77, d + (y ? 0 : .3)), { p: [s * w / 2, y, 0], c }); } const n = 11, e = broken ? 7 : n; for (let i = 0; i < e; i++) { const a = Math.PI - (i + .5) / n * Math.PI; b.add(box(.98, .95, d), { p: [Math.cos(a) * w / 2 - Math.cos(a) * .48 + Math.cos(a) * 0, h - w / 2 + Math.sin(a) * w / 2 - Math.sin(a) * .48, 0], r: [0, 0, a - Math.PI / 2], c }); } }
function flame(g, x, y, z, s, c1, c2) {
  const m = new T.ShaderMaterial({ uniforms: { uTime: U.uTime, a: { value: C(c1) }, b: { value: C(c2) }, o: { value: R() * 9 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;uniform vec3 a,b;uniform float uTime,o;${NOISE}void main(){vec2 p=vec2(u.x*2.-1.,u.y);float n=fbm(vec2(p.x*2.4+o,p.y*2.6-uTime*2.1));float w=(1.-p.y)*.85;float d=abs(p.x+(n-.5)*p.y*1.3)/max(w,.01);float f=smoothstep(1.,.15,d+p.y*.55-(n-.45)*1.2)*smoothstep(0.,.1,p.y);f=floor(f*4.+.3)/4.;gl_FragColor=vec4(mix(a,b,f)*f*2.6,f);}` });
  const q = [0, 1.05, 2.1].map(r => { const p = new T.Mesh(new T.PlaneGeometry(s * 1.7, s * 2.3), m); p.position.set(x, y + s * 1.1, z); p.rotation.y = r; g.add(p); return p; }); return () => q;
}

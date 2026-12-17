'use strict';
// ================= CALLE RUINA · dibujo =================
const FACE_IMG = (window.FACES || []).map(s => { const i = new Image(); i.src = s; return i; });
const FONT_T = '"Bangers", Impact, "Arial Black", sans-serif';
const FONT_G = '"Permanent Marker", "Comic Sans MS", cursive';

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function lg(c, x0, y0, x1, y1, st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, k]) => g.addColorStop(o, k)); return g; }
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function glow(c, x, y, r, col) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }

// ---------- Poses ----------
// ángulos absolutos: 0 = hacia abajo, PI/2 = hacia delante, PI = hacia arriba
const BASE = { lean: .06, ba: [.55, 2.75], fa: [.95, 2.45], bl: [-.3, -.06], fl: [.36, .12], rot: 0, dy: 0 };
const PZ = {
  crouch: { lean: .42, ba: [.9, 2.55], fa: [1.15, 2.35], bl: [.45, -1.3], fl: [1.3, -.05] },
  guard:  { lean: -.04, ba: [.85, 3.0], fa: [1.05, 2.95] },
  cguard: { lean: .38, ba: [.95, 3.0], fa: [1.15, 2.9], bl: [.45, -1.3], fl: [1.3, -.05] },
  jump:   { lean: .12, ba: [.9, 2.3], fa: [1.2, 2.5], bl: [.55, -.9], fl: [1.15, -.35] },
  hit:    { lean: -.42, ba: [-.5, .2], fa: [-.25, .5], bl: [-.15, -.05], fl: [.25, .15] },
  air:    { lean: 0, ba: [2.4, 2.9], fa: [2.0, 2.3], bl: [.3, .1], fl: [.8, .5], rot: -1.0 },
  down:   { lean: 0, ba: [.4, .6], fa: [.2, .3], bl: [.05, .05], fl: [.15, .1], rot: -1.5708, dy: 1 },
  win:    { lean: -.06, ba: [.35, -.5], fa: [2.95, 3.1], bl: [-.25, -.05], fl: [.3, .1] },
  throw:  { lean: .3, ba: [1.4, 1.55], fa: [1.35, 1.5] },
  jab:    { lean: .22, fa: [1.52, 1.57], ba: [.8, 2.85], fl: [.5, .2] },
  jab2:   { lean: .3, ba: [1.5, 1.57], fa: [.9, 2.6], fl: [.5, .2], bl: [-.45, -.1] },
  kick:   { lean: -.3, fl: [1.55, 1.62], bl: [-.08, -.04], ba: [.4, 2.3], fa: [.2, .8] },
  launch: { lean: -.48, fl: [2.35, 2.45], bl: [0, 0], ba: [.3, 1.9], fa: [-.2, .4] },
  lowp:   { lean: .5, fa: [1.35, 1.45], ba: [.9, 2.6], bl: [.45, -1.3], fl: [1.3, -.05] },
  sweep:  { lean: .55, fl: [1.5, 1.56], bl: [.7, -1.35], ba: [.15, .05], fa: [.9, 2.2], dy: 14 },
  airp:   { lean: .2, fa: [1.15, 1.2], ba: [.9, 2.4], bl: [.6, -.9], fl: [1.1, -.4] },
  airk:   { lean: -.15, fl: [1.2, 1.12], bl: [.45, -1.0], ba: [.6, 2.4], fa: [.5, 1.2] },
  thr:    { lean: .3, ba: [1.4, 1.55], fa: [1.35, 1.5] },
  proj:   { lean: .32, ba: [1.6, 1.68], fa: [.55, .35], fl: [.55, .25], bl: [-.45, -.12] },
  laser:  { lean: -.08, fa: [2.3, 3.0], ba: [.6, 2.6] },
  rush:   { lean: .65, fa: [1.1, 2.6], ba: [.9, 2.5], fl: [.9, .2], bl: [-.7, -.4] },
  roll:   { lean: .9, fa: [1.4, 2.6], ba: [1.3, 2.7], fl: [1.7, -.3], bl: [1.5, -.45], dy: 40 },
  kick2:  { lean: -.25, bl: [1.6, 1.65], fl: [-.1, -.04], ba: [.4, 2.3], fa: [.2, .8] },
  uppr:   { lean: -.12, fa: [2.75, 3.05], ba: [.4, 1.2], fl: [.45, .3], bl: [-.25, -.45] },
  grab:   { lean: .35, ba: [1.45, 1.6], fa: [1.4, 1.55], fl: [.55, .25] },
};
function mix(a, b, k) {
  const o = {};
  for (const key of ['lean', 'rot', 'dy']) o[key] = (a[key] || 0) + (((b[key] != null ? b[key] : a[key]) || 0) - (a[key] || 0)) * k;
  for (const key of ['ba', 'fa', 'bl', 'fl']) { const x = a[key], y = b[key] || x; o[key] = [x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k]; }
  return o;
}
function walkPose(t, dir) {
  const ph = t * 0.24 * dir, s = Math.sin(ph);
  return Object.assign({}, BASE, { fl: [.15 + .42 * s, .1 + .42 * s - .35 * Math.max(0, -Math.cos(ph))], bl: [-.1 - .42 * s, -.15 - .42 * s - .35 * Math.max(0, Math.cos(ph))] });
}
function poseOf(f) {
  const t = f.t, ch = CH[f.c];
  const idle = () => { const b = Math.sin(t * .11) * .05; return Object.assign({}, BASE, { lean: BASE.lean + b, ba: [BASE.ba[0] + b, BASE.ba[1]], fa: [BASE.fa[0] - b, BASE.fa[1]] }); };
  const guarding = (f.in & B) || (f.in & (f.face > 0 ? L : R));
  switch (f.st) {
    case 'stand':
      if (f.in & B) return mix(BASE, PZ.guard, 1);
      if (Math.abs(f.vx) > .1) return walkPose(t, Math.sign(f.vx) * f.face);
      return idle();
    case 'crouch': return mix(BASE, (f.in & B) ? PZ.cguard : PZ.crouch, Math.min(1, t / 4 + .3));
    case 'land': return mix(BASE, PZ.crouch, t < 0 ? .7 : Math.max(0, .6 - t * .12));
    case 'jump': return mix(BASE, PZ.jump, Math.min(1, t / 5));
    case 'hit': return mix(BASE, PZ.hit, Math.min(1, f.stun / 8));
    case 'block': return mix(BASE, f.cr ? PZ.cguard : PZ.guard, 1);
    case 'air': { const p = mix(BASE, PZ.air, 1); p.rot = -0.7 - Math.min(1, t / 30) * .7; return p; }
    case 'down': case 'ko': return mix(BASE, PZ.down, 1);
    case 'getup': return mix(PZ.down.ba ? mix(BASE, PZ.down, 1) : BASE, PZ.crouch, Math.min(1, t / 12));
    case 'win': { const p = mix(BASE, PZ.win, Math.min(1, t / 10)); p.dy = -Math.abs(Math.sin(t * .12)) * 10; return p; }
    case 'throw': return mix(BASE, PZ.throw, 1);
    case 'thrown': { const p = mix(BASE, PZ.hit, 1); p.rot = -Math.min(1, t / 20) * .8; return p; }
    case 'atk': {
      const m = getMv(f);
      let k = t < m.s ? t / m.s : t < m.s + m.a ? 1 : Math.max(0, 1 - (t - m.s - m.a) / m.r);
      let base = m.crouch ? mix(BASE, PZ.crouch, 1) : m.air ? mix(BASE, PZ.jump, 1) : BASE;
      let key = f.mv;
      if (m.spc) {
        if (m.proj) key = ch.pj === 'laser' ? 'laser' : 'proj';
        else if (m.rush) {
          key = ch.rs === 'roll' ? 'roll' : ch.rs === 'kicks' ? ((t / 6 | 0) % 2 ? 'kick2' : 'kick') : 'rush';
          if (ch.rs === 'shoulder' && t >= m.s && t < m.s + m.a) { const w = walkPose(t * 1.6, 1); w.lean = .65; w.fa = PZ.rush.fa; w.ba = PZ.rush.ba; return mix(base, w, k); }
        } else if (m.up) key = 'uppr';
        else key = 'grab';
      }
      const p = mix(base, PZ[key] || PZ.jab, k);
      if (key === 'roll' && t >= m.s && t < m.s + m.a) p.rot = (t - m.s) * .45;
      return p;
    }
  }
  return BASE;
}

// ---------- Personaje ----------
function seg(c, x1, y1, x2, y2, w, col) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function limb(o, a, l) { return [o[0] + Math.sin(a) * l, o[1] + Math.cos(a) * l]; }
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
}

// Dibuja al luchador con los pies en (0,0), mirando a la derecha. face = orientación real (para no espejar la cara)
function drawBody(c, f, face) {
  const ch = CH[f.c], x = ch.x, p = poseOf(f);
  const TH = 41, SH = 41, TO = 58, UA = 32, FA = 30;
  const hip0 = [0, 0];
  const kn = [limb(hip0, p.bl[0], TH), limb(hip0, p.fl[0], TH)];
  const ft = [limb(kn[0], p.bl[1], SH), limb(kn[1], p.fl[1], SH)];
  let hy = -Math.max(ft[0][1], ft[1][1]);
  if (p.dy && f.st !== 'down' && f.st !== 'ko') hy += p.dy;
  let rot = p.rot || 0;
  c.save();
  if (f.st === 'down' || f.st === 'ko') { c.translate(0, -26); rot = -Math.PI / 2; }
  else if (f.st === 'getup') { const k = Math.min(1, f.t / 12); c.translate(0, -26 * (1 - k) + hy * k); rot = -Math.PI / 2 * (1 - k); }
  else if (f.st === 'air' || f.st === 'thrown' || (f.st === 'atk' && p.rot)) c.translate(0, hy + (p.rot ? -10 : 0));
  else c.translate(0, hy);
  c.rotate(rot);
  const u = [Math.sin(p.lean), -Math.cos(p.lean)], n = [Math.cos(p.lean), Math.sin(p.lean)];
  const sw = x.puffer ? 30 : x.big ? 26 : 23, hw = x.puffer ? 22 : x.big ? 20 : 17;
  const sh = [u[0] * TO, u[1] * TO];
  const hd = [sh[0] + u[0] * 30, sh[1] + u[1] * 30 - 4];
  const el = [limb(sh, p.ba[0], UA), limb(sh, p.fa[0], UA)];
  const hn = [limb(el[0], p.ba[1], FA), limb(el[1], p.fa[1], FA)];
  c.lineCap = 'round'; c.lineJoin = 'round';
  const skin = ch.skin, dk = shade(skin, -.22);
  const shirt = ch.shirt || skin;
  const armW = x.puffer ? 21 : 15, legW = 21;

  const drawArm = (i, back) => {
    const sl = ch.sl, sc = back ? shade(shirt, -.25) : shirt, sk = back ? dk : skin;
    const upCol = sl === 'none' ? sk : sc;
    const loCol = sl === 'long' ? sc : sk;
    seg(c, sh[0], sh[1], el[i][0], el[i][1], armW, upCol);
    if (sl === 'short') seg(c, sh[0], sh[1], (sh[0] + el[i][0] * 3) / 4 + el[i][0] * 0, (sh[1] + el[i][1] * 3) / 4, armW + 2, sc);
    seg(c, el[i][0], el[i][1], hn[i][0], hn[i][1], armW - 2, loCol);
    if (x.tats && sl !== 'long') {
      c.strokeStyle = 'rgba(30,30,40,.55)'; c.lineWidth = 2;
      const mx = (el[i][0] + hn[i][0]) / 2, my = (el[i][1] + hn[i][1]) / 2;
      c.beginPath(); c.arc(mx, my, 4, 0, 5); c.stroke();
      if (sl === 'none') { const ux = (sh[0] + el[i][0]) / 2, uy = (sh[1] + el[i][1]) / 2; c.beginPath(); c.moveTo(ux - 4, uy - 4); c.quadraticCurveTo(ux + 5, uy, ux - 2, uy + 6); c.stroke(); }
    }
    if (x.track) { c.strokeStyle = back ? '#bbb' : '#fff'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(sh[0] + 3, sh[1]); c.lineTo(el[i][0] + 3, el[i][1]); c.lineTo(hn[i][0] + 2, hn[i][1]); c.stroke(); }
    if (x.puffer) { c.strokeStyle = back ? '#a9a9b0' : '#c9c9d0'; c.lineWidth = 1.5; for (const q of [.35, .7]) { const qx = sh[0] + (el[i][0] - sh[0]) * q, qy = sh[1] + (el[i][1] - sh[1]) * q; c.beginPath(); c.arc(qx, qy, 9, 0, 6.3); c.stroke(); } }
    if (x.leather) { c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 3; c.beginPath(); c.moveTo(sh[0] - 3, sh[1] + 3); c.lineTo(el[i][0] - 3, el[i][1]); c.stroke(); }
    c.fillStyle = sk; c.beginPath(); c.arc(hn[i][0], hn[i][1], x.puffer ? 8 : 7.5, 0, 6.3); c.fill();
  };
  const drawLeg = (i, back) => {
    const pc = back ? shade(ch.pants, -.25) : ch.pants, sk = back ? dk : skin;
    seg(c, 0, 0, kn[i][0], kn[i][1], legW, pc);
    if (ch.pt === 'shorts') {
      seg(c, kn[i][0], kn[i][1], ft[i][0], ft[i][1], 14, sk);
      seg(c, kn[i][0] * .9, kn[i][1] * .9, kn[i][0] + (ft[i][0] - kn[i][0]) * .18, kn[i][1] + (ft[i][1] - kn[i][1]) * .18, legW + 1, pc);
      if (x.socks) seg(c, kn[i][0] + (ft[i][0] - kn[i][0]) * .8, kn[i][1] + (ft[i][1] - kn[i][1]) * .8, ft[i][0], ft[i][1], 13, back ? '#ccc' : '#f4f4f4');
    } else seg(c, kn[i][0], kn[i][1], ft[i][0], ft[i][1], 18, pc);
    if (x.rips) { c.fillStyle = sk; c.beginPath(); c.ellipse(kn[i][0] * .55, kn[i][1] * .55, 4, 6, 0, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(kn[i][0] * .9 + 3, kn[i][1] * .9, 3, 3, 0, 0, 6.3); c.fill(); }
    if (x.faces) { c.fillStyle = back ? '#2a2418' : '#3b3326'; c.beginPath(); c.arc(kn[i][0] * .45, kn[i][1] * .45, 4, 0, 6.3); c.arc(kn[i][0] * .8 + 4, kn[i][1] * .8, 3.5, 0, 6.3); c.fill(); }
    if (x.track) { c.strokeStyle = back ? '#aaa' : '#eee'; c.lineWidth = 2; c.beginPath(); c.moveTo(4, 0); c.lineTo(kn[i][0] + 5, kn[i][1]); c.lineTo(ft[i][0] + 4, ft[i][1] - 4); c.stroke(); }
    // zapatilla
    c.save(); c.translate(ft[i][0], ft[i][1]);
    const sa = Math.atan2(ft[i][1] - kn[i][1], ft[i][0] - kn[i][0]) - Math.PI / 2;
    c.rotate(Math.abs(sa) < .5 ? 0 : sa);
    c.fillStyle = back ? shade(ch.shoe, -.2) : ch.shoe; rrect(c, -9, -7, 30, 12, 5); c.fill();
    c.fillStyle = ch.sole; c.fillRect(-9, 2, 30, 4);
    c.restore();
  };
  // capucha del plumas detrás
  if (x.puffer) { c.fillStyle = '#7d7f86'; c.beginPath(); c.ellipse(sh[0] - 8, sh[1] - 6, 18, 15, 0, 0, 6.3); c.fill(); }
  drawArm(0, true);
  drawLeg(0, true);
  // torso
  const tp = [[-n[0] * hw, -n[1] * hw], [n[0] * hw, n[1] * hw], [sh[0] + n[0] * sw, sh[1] + n[1] * sw], [sh[0] - n[0] * sw, sh[1] - n[1] * sw]];
  const torso = () => { c.beginPath(); tp.forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };
  // cuello
  seg(c, sh[0], sh[1], hd[0], hd[1], 14, dk);
  torso(); c.fillStyle = shirt; c.fill(); c.strokeStyle = shirt; c.lineWidth = 8; c.stroke();
  c.save(); torso(); c.clip(); c.translate(0, 0); c.rotate(p.lean);
  if (x.stripes) { for (let yy = -62; yy < 4; yy += 10) { c.fillStyle = '#0c1736'; c.fillRect(-40, yy, 80, 5); } }
  if (x.print) { c.fillStyle = '#1f6fd1'; c.fillRect(-14, -44, 30, 26); c.strokeStyle = '#8fe04a'; c.lineWidth = 2.5; c.beginPath(); c.arc(1, -16, 22, 3.6, 5.8); c.stroke(); }
  if (x.hair) { c.fillStyle = 'rgba(40,28,22,.55)'; const rr = rng(7); for (let j = 0; j < 40; j++) { c.fillRect(-12 + rr() * 26, -54 + rr() * 22, 1.6, 2.6); } c.strokeStyle = 'rgba(120,70,50,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, -40); c.quadraticCurveTo(0, -34, 14, -40); c.stroke(); c.beginPath(); c.moveTo(0, -30); c.lineTo(0, -6); c.stroke(); }
  if (x.leather) { c.fillStyle = '#eee8dc'; c.fillRect(-2, -60, 10, 62); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(-18, -56, 6, 40); c.fillStyle = '#c33'; c.fillRect(-18, -8, 8, 10); c.fillStyle = '#2a5fd0'; c.fillRect(-12, -6, 5, 8); }
  if (x.puffer) { c.fillStyle = '#151515'; c.fillRect(-40, -70, 80, 22); c.strokeStyle = '#c9c9d0'; c.lineWidth = 1.5; for (let yy = -42; yy < 0; yy += 12) { c.beginPath(); c.moveTo(-40, yy); c.lineTo(40, yy); c.stroke(); } c.fillStyle = '#222'; c.fillRect(1, -70, 2, 72); }
  if (x.track) { c.fillStyle = '#ddd'; c.fillRect(0, -60, 2, 62); c.fillStyle = '#fff'; for (let j = 0; j < 3; j++) c.fillRect(-15 + j * 4, -22 - j * 2, 3, 6 + j * 2); }
  if (x.strap) { c.strokeStyle = '#4a3324'; c.lineWidth = 5; c.beginPath(); c.moveTo(-20, -60); c.lineTo(20, -8); c.stroke(); }
  if (ch.sl === 'none' && ch.shirt) { c.fillStyle = skin; c.beginPath(); c.ellipse(0, -60, 14, 7, 0, 0, 6.3); c.fill(); }
  c.restore();
  if (x.chain) { c.strokeStyle = '#d8d8e0'; c.lineWidth = 2; c.beginPath(); c.ellipse(sh[0] + u[0] * -6, sh[1] + 8, 9, 6, p.lean, .2, 2.9); c.stroke(); }
  if (x.scarf) { c.fillStyle = '#d94'; c.beginPath(); c.moveTo(-hw + 2, -2); c.lineTo(-hw - 6, 26); c.lineTo(-hw + 6, 26); c.closePath(); c.fill(); c.fillStyle = '#36c'; c.fillRect(-hw - 3, 8, 5, 6); }
  drawLeg(1, false);
  // cabeza (foto)
  c.save(); c.translate(hd[0], hd[1]); c.rotate(-rot); c.scale(face, 1); c.rotate(rot * face + p.lean * .4 * face);
  const img = FACE_IMG[ch.f], rx = 31, ry = 39;
  c.beginPath(); c.ellipse(0, -8, rx, ry, 0, 0, 6.3); c.closePath();
  c.save(); c.clip();
  if (img && img.complete && img.naturalWidth) c.drawImage(img, -rx, -8 - ry, rx * 2, ry * 2);
  else { c.fillStyle = skin; c.fill(); }
  c.restore();
  c.lineWidth = 2.5; c.strokeStyle = 'rgba(0,0,0,.55)'; c.stroke();
  if (f.st === 'atk' && getMv(f).proj && ch.pj === 'laser' && f.t >= getMv(f).s - 6) { glow(c, -8, -14, 26, 'rgba(255,170,40,.8)'); glow(c, 10, -14, 26, 'rgba(255,170,40,.8)'); }
  c.restore();
  drawArm(1, false);
  // botella de Pego en la mano trasera
  if (x.bottle && !(f.st === 'atk' && getMv(f).proj)) { c.save(); c.translate(hn[0][0], hn[0][1]); c.rotate(-.2); c.fillStyle = 'rgba(200,230,255,.75)'; rrect(c, -5, -24, 10, 28, 3); c.fill(); c.fillStyle = '#2b6cd4'; c.fillRect(-3, -28, 6, 5); c.fillStyle = 'rgba(255,120,150,.8)'; c.fillRect(-5, -12, 10, 6); c.restore(); }
  c.restore();
}

// Lienzo auxiliar para tintes (sombra, destello) compatible con Safari
const FCAN = [document.createElement('canvas'), document.createElement('canvas'), document.createElement('canvas')];
function drawFighter(c, f, sc, scale) {
  const sz = szOf(f) * (scale || 1);
  const tint = f.sh || f.fl > 0 || f.rage || (f.inv > 0 && f.st === 'getup');
  const sx = f.x, sy = FL + f.y;
  // sombra en el suelo
  c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(sx, FL + 2, 40 * sz * Math.max(.4, 1 + f.y / 300), 9, 0, 0, 6.3); c.fill(); c.restore();
  if (!tint) {
    c.save(); c.translate(sx, sy); c.scale(f.face * sz, sz); drawBody(c, f, f.face); c.restore();
    return;
  }
  const cv = FCAN[f.i] || FCAN[2], box = 320;
  const px = Math.ceil(box * sc);
  if (cv.width !== px) { cv.width = px; cv.height = px; }
  const k = cv.getContext('2d');
  k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, px, px);
  k.setTransform(sc, 0, 0, sc, 0, 0);
  k.save(); k.translate(box / 2, box - 40); k.scale(f.face * sz, sz); drawBody(k, f, f.face); k.restore();
  k.globalCompositeOperation = 'source-atop';
  if (f.sh) { k.fillStyle = 'rgba(40,0,30,.62)'; k.fillRect(0, 0, box, box); }
  if (f.rage && !f.sh) { k.fillStyle = `rgba(255,30,30,${.12 + .08 * Math.sin(G ? G.fr * .3 : 0)})`; k.fillRect(0, 0, box, box); }
  if (f.fl > 0) { k.fillStyle = `rgba(255,255,255,${f.fl / 9})`; k.fillRect(0, 0, box, box); }
  if (f.st === 'getup') { k.fillStyle = 'rgba(255,255,255,.18)'; k.fillRect(0, 0, box, box); }
  k.globalCompositeOperation = 'source-over';
  if (f.sh || f.rage) { c.save(); c.globalAlpha = .5 + .2 * Math.sin((G ? G.fr : 0) * .2); glow(c, sx, sy - 100 * sz, 120 * sz, f.sh ? 'rgba(150,20,120,.5)' : 'rgba(255,40,20,.35)'); c.restore(); }
  c.drawImage(cv, sx - box / 2, sy - box + 40, box, box);
}

function drawProj(c, p) {
  const t = p.t;
  c.save(); c.translate(p.x, FL + p.y);
  if (p.k === 'bottle') {
    c.rotate(t * .35 * p.dir); c.fillStyle = 'rgba(200,230,255,.85)'; rrect(c, -16, -6, 30, 12, 4); c.fill();
    c.fillStyle = '#2b6cd4'; c.fillRect(14, -4, 6, 8); c.fillStyle = 'rgba(255,120,150,.85)'; c.fillRect(-4, -6, 8, 12);
    c.fillStyle = 'rgba(120,190,255,.6)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-20 - i * 8 * p.dir, Math.sin(t + i) * 5, 3, 0, 6.3); c.fill(); }
  } else if (p.k === 'wave') {
    c.scale(p.dir, 1);
    const g = lg(c, 0, -80, 0, 80, [[0, 'rgba(220,245,255,.95)'], [.4, 'rgba(70,160,230,.85)'], [1, 'rgba(20,70,150,.8)']]);
    c.fillStyle = g; c.beginPath(); c.moveTo(-60, 80);
    c.quadraticCurveTo(-50, -20, 10, -75 + Math.sin(t * .3) * 6); c.quadraticCurveTo(60, -80, 55, -40); c.quadraticCurveTo(30, -50, 28, -20); c.quadraticCurveTo(50, 30, 60, 80); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(Math.sin(t * .2 + i) * 40, -60 + i * 16, 4, 0, 6.3); c.fill(); }
  } else if (p.k === 'laser') {
    c.scale(p.dir, 1);
    glow(c, 0, 0, 60, 'rgba(255,170,40,.55)');
    c.fillStyle = 'rgba(255,200,90,.95)'; rrect(c, -40, -5, 80, 10, 5); c.fill(); c.fillStyle = '#fff'; rrect(c, -30, -2, 60, 4, 2); c.fill();
  } else if (p.k === 'sand') {
    for (let i = 0; i < 26; i++) {
      const a = t * .25 + i * .7, yy = -105 + i * 8.4, rr = 18 + i * 1.6;
      c.fillStyle = `rgba(${200 + (i % 3) * 15},${150 + (i % 4) * 10},80,${.35 + (i % 3) * .15})`;
      c.beginPath(); c.ellipse(Math.cos(a) * rr * .7, yy, rr * .55, 6, 0, 0, 6.3); c.fill();
    }
    glow(c, 0, 0, 120, 'rgba(255,200,120,.25)');
  } else if (p.k === 'cap') {
    c.rotate(t * .5); c.fillStyle = '#8b6b3e'; c.beginPath(); c.ellipse(0, 0, 18, 9, 0, 0, 6.3); c.fill();
    c.fillStyle = '#6b5130'; c.beginPath(); c.ellipse(6, 2, 10, 5, 0, 0, 6.3); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 26, 0, 1.5); c.stroke();
  }
  c.restore();
}

// ---------- Partículas (locales, sólo visuales) ----------
let PARTS = [], TXT = [];
function fxSpawn(kind, x, y, big) {
  const n = kind === 'hit' ? (big ? 18 : 10) : kind === 'blk' ? 8 : kind === 'dust' ? 12 : kind === 'void' ? 40 : 6;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, s = (kind === 'dust' ? 2 : 4) + Math.random() * (big ? 9 : 6);
    PARTS.push({ k: kind, x, y: FL + y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (kind === 'dust' ? 2 : 0), l: 18 + Math.random() * 14, m: 0 });
  }
  if (kind === 'hit') PARTS.push({ k: 'ring', x, y: FL + y, vx: 0, vy: 0, l: 12, m: 12, big });
}
function drawParts(c) {
  for (const p of PARTS) {
    p.x += p.vx; p.y += p.vy; p.l--; p.m++;
    if (p.k === 'dust') { p.vx *= .92; p.vy *= .92; c.fillStyle = `rgba(200,190,170,${p.l / 40})`; c.beginPath(); c.arc(p.x, p.y, 6 + p.m * .4, 0, 6.3); c.fill(); }
    else if (p.k === 'ring') { c.strokeStyle = `rgba(255,240,180,${p.l / 12})`; c.lineWidth = 5; c.beginPath(); c.arc(p.x, p.y, (p.big ? 22 : 14) + (12 - p.l) * 4, 0, 6.3); c.stroke(); }
    else if (p.k === 'void') { p.vx *= .95; p.vy *= .95; c.fillStyle = `rgba(120,30,160,${p.l / 30})`; c.beginPath(); c.arc(p.x, p.y, 5, 0, 6.3); c.fill(); }
    else if (p.k === 'leaf') { p.vx = Math.sin(p.m * .05) * 1.2; c.fillStyle = p.col; c.save(); c.translate(p.x, p.y); c.rotate(p.m * .08); c.fillRect(-4, -2, 8, 4); c.restore(); }
    else {
      p.vy += .25; c.strokeStyle = p.k === 'blk' ? `rgba(140,200,255,${p.l / 25})` : `rgba(255,${200 - p.m * 4},60,${p.l / 25})`; c.lineWidth = 3;
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2, p.y - p.vy * 2); c.stroke();
    }
  }
  PARTS = PARTS.filter(p => p.l > 0 && p.y < H + 20);
}

// ---------- Escenarios ----------
function windows(c, R, x, y, w, h, cols, rows, lit, dark, prob) {
  const cw = w / cols, rh = h / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    c.fillStyle = R() < prob ? lit : dark; c.fillRect(x + i * cw + cw * .22, y + j * rh + rh * .2, cw * .56, rh * .55);
  }
}
function tag(c, x, y, txt, size, fill, stroke, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.font = `${size}px ${FONT_G}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = size * .22; c.strokeStyle = stroke; c.strokeText(txt, 0, 0); c.fillStyle = fill; c.fillText(txt, 0, 0);
  c.restore();
}
function lamp(c, x, y, h, col) {
  c.fillStyle = '#1d1f24'; c.fillRect(x - 3, y - h, 6, h); c.fillRect(x - 3, y - h, 26, 5); c.fillStyle = col; c.fillRect(x + 14, y - h + 4, 14, 6);
  glow(c, x + 21, y - h + 10, 90, col.replace(')', ',.35)').replace('rgb', 'rgba'));
}
function bench(c, x, y) { c.fillStyle = '#5b3d24'; c.fillRect(x, y - 22, 70, 6); c.fillRect(x, y - 36, 70, 5); c.fillStyle = '#222'; c.fillRect(x + 6, y - 22, 4, 22); c.fillRect(x + 60, y - 22, 4, 22); }
function tree(c, x, y, r, col) { c.fillStyle = '#4a3423'; c.fillRect(x - 6, y - r * 1.2, 12, r * 1.2); for (let i = 0; i < 5; i++) { c.fillStyle = shade(col, (i % 2 ? -.15 : .05)); c.beginPath(); c.arc(x + Math.cos(i * 1.3) * r * .5, y - r * 1.5 + Math.sin(i * 1.3) * r * .35, r * .7, 0, 6.3); c.fill(); } }
function tiles(c, y0, col, line) {
  c.fillStyle = col; c.fillRect(0, y0, W, H - y0);
  c.strokeStyle = line; c.lineWidth = 1.5;
  for (let y = y0, s = 6; y < H; y += s, s *= 1.35) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(W / 2 + i * 50, y0); c.lineTo(W / 2 + i * 150, H); c.stroke(); }
}
function sky(c, st) { c.fillStyle = lg(c, 0, 0, 0, 420, st); c.fillRect(0, 0, W, 470); }
function stars(c, R, n, ymax) { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(255,255,255,${.3 + R() * .6})`; c.fillRect(R() * W, R() * ymax, 1.5, 1.5); } }
function mountains(c, R, y, amp, col) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); c.lineTo(0, y); for (let x = 0; x <= W; x += 40) c.lineTo(x, y - R() * amp - Math.sin(x * .01) * amp * .5); c.lineTo(W, H); c.fill(); }

const STG = [
  { n: 'Plaza de Flores del Sil', bg(c) {
    const R = rng(11);
    sky(c, [[0, '#2a1d4d'], [.6, '#d9725e'], [1, '#f6b56d']]);
    const cols = ['#a65a40', '#c5ae8c', '#8d7a6a', '#b4664a', '#cdbb9a'];
    let x = -20;
    while (x < W) {
      const w = 120 + R() * 90, h = 190 + R() * 140, col = cols[(R() * cols.length) | 0];
      c.fillStyle = col; c.fillRect(x, 400 - h, w, h);
      windows(c, R, x + 6, 410 - h, w - 12, h - 40, Math.round(w / 34), Math.round(h / 34), '#ffd98a', shade(col, -.45), .35);
      for (let yy = 430 - h; yy < 380; yy += 34) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, yy + 22, w, 4); }
      c.fillStyle = '#ddd'; c.beginPath(); c.arc(x + w - 18, 418 - h, 8, 0, 6.3); c.fill();
      x += w + 6;
    }
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(150, 250); c.quadraticCurveTo(250, 262, 340, 250); c.stroke();
    ['#e33', '#39f', '#fff', '#ee3'].forEach((k, i) => { c.fillStyle = k; c.fillRect(170 + i * 40, 254 + (i % 2) * 3, 16, 20); });
    // muro bajo con grafitis
    c.fillStyle = '#7a7470'; c.fillRect(0, 360, W, 60); c.fillStyle = '#635e5a'; c.fillRect(0, 360, W, 6);
    tag(c, 160, 392, 'FLORES', 40, '#ff5c8a', '#1a1a1a', -.06); tag(c, 470, 390, '24400', 34, '#5cd1ff', '#111', .04); tag(c, 760, 392, 'CALLE RUINA', 34, '#f2c81e', '#111', -.03);
    tiles(c, 420, '#77716b', 'rgba(0,0,0,.18)');
    lamp(c, 90, 430, 170, 'rgb(255,205,120)'); lamp(c, 860, 430, 170, 'rgb(255,205,120)');
    bench(c, 300, 440); bench(c, 600, 440);
    c.fillStyle = '#5b5550'; c.fillRect(430, 404, 100, 30); tree(c, 480, 410, 30, '#4f7d3a');
  } },
  { n: 'Parque del Temple', bg(c) {
    const R = rng(22);
    sky(c, [[0, '#5fb0ea'], [1, '#d6eef9']]);
    c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 6; i++) { const cx = R() * W, cy = 40 + R() * 120; for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(cx + j * 26, cy + (j % 2) * 6, 22 + R() * 10, 0, 6.3); c.fill(); } }
    mountains(c, R, 300, 50, '#8fb0a0');
    // castillo a lo lejos
    c.fillStyle = '#8c8577'; c.fillRect(560, 230, 260, 90); for (let i = 0; i < 13; i++) c.fillRect(560 + i * 20, 220, 12, 12);
    [[560, 190], [690, 170], [800, 200]].forEach(([tx, ty]) => { c.fillRect(tx - 20, ty, 40, 320 - ty); for (let i = 0; i < 3; i++) c.fillRect(tx - 20 + i * 15, ty - 10, 10, 10); });
    c.fillStyle = '#5d574c'; c.beginPath(); c.arc(690, 320, 22, Math.PI, 0); c.fill();
    c.fillStyle = '#5f9a48'; c.fillRect(0, 320, W, 160);
    for (let i = 0; i < 9; i++) tree(c, 30 + i * 115 + R() * 30, 360 + R() * 20, 38 + R() * 16, ['#3f7d3a', '#4d8b3f', '#2f6a30'][i % 3]);
    c.fillStyle = '#c9b48a'; c.beginPath(); c.moveTo(380, 420); c.lineTo(580, 420); c.lineTo(760, H); c.lineTo(200, H); c.fill();
    c.fillStyle = '#6aaa50'; c.fillRect(0, 420, 380, 120); c.fillRect(580, 420, 380, 120);
    c.fillStyle = '#c9b48a'; c.beginPath(); c.moveTo(380, 420); c.lineTo(580, 420); c.lineTo(760, H); c.lineTo(200, H); c.fill();
    for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(40,90,30,.4)'; c.fillRect(R() * W, 425 + R() * 115, 2, 5); }
    c.fillStyle = '#9a9286'; c.beginPath(); c.ellipse(480, 400, 70, 14, 0, 0, 6.3); c.fill(); c.fillStyle = '#7fb4d6'; c.beginPath(); c.ellipse(480, 398, 58, 9, 0, 0, 6.3); c.fill(); c.fillStyle = '#9a9286'; c.fillRect(472, 360, 16, 38);
    bench(c, 120, 440); bench(c, 770, 440);
    lamp(c, 300, 430, 150, 'rgb(255,240,200)'); lamp(c, 660, 430, 150, 'rgb(255,240,200)');
  }, anim(c, t) { if (t % 14 === 0) PARTS.push({ k: 'leaf', x: Math.random() * W, y: 150, vx: 0, vy: .8 + Math.random(), l: 380, m: 0, col: ['#c8822a', '#9a4', '#d9a33a'][t % 3] }); } },
  { n: 'Mirador de los Grafitis', bg(c) {
    const R = rng(33);
    sky(c, [[0, '#18264a'], [.55, '#b8566a'], [1, '#f2a35a']]);
    mountains(c, R, 260, 70, '#4b4566'); mountains(c, R, 300, 50, '#36324f');
    c.fillStyle = '#26243a'; c.fillRect(0, 320, W, 100);
    for (let i = 0; i < 260; i++) { const x = R() * W, y = 325 + R() * 80; c.fillStyle = R() < .7 ? 'rgba(255,214,140,.9)' : 'rgba(255,255,255,.8)'; c.fillRect(x, y, 2, 2); }
    glow(c, 480, 360, 300, 'rgba(255,180,90,.18)');
    // barandilla
    c.fillStyle = '#5c5f66'; c.fillRect(0, 392, W, 6); c.fillRect(0, 412, W, 4); for (let x = 10; x < W; x += 60) c.fillRect(x, 392, 6, 40);
    // muros con grafitis
    const wall = (x0, w) => {
      c.fillStyle = '#8b8c8f'; c.fillRect(x0, 150, w, 320);
      const cols = ['#ff5c8a', '#5cd1ff', '#f2c81e', '#7be05a', '#ff8a2a', '#b07cff', '#ffffff'];
      for (let i = 0; i < 14; i++) { c.fillStyle = cols[i % cols.length]; c.globalAlpha = .85; c.beginPath(); c.ellipse(x0 + R() * w, 170 + R() * 280, 20 + R() * 40, 14 + R() * 26, R() * 3, 0, 6.3); c.fill(); }
      c.globalAlpha = 1;
    };
    wall(0, 170); wall(790, 170);
    tag(c, 85, 220, 'PONFE', 44, '#f2c81e', '#111', -.2); tag(c, 85, 300, 'B1ERZO', 34, '#5cd1ff', '#111', .1); tag(c, 85, 390, '2EMPTY', 32, '#fff', '#c21f5b', -.08);
    tag(c, 875, 210, 'RUINA', 44, '#ff5c8a', '#111', .15); tag(c, 875, 300, 'DUNAS', 36, '#ff8a2a', '#111', -.1); tag(c, 875, 390, 'ARES', 40, '#7be05a', '#111', .05);
    c.fillStyle = '#58585c'; c.fillRect(0, 430, W, 110);
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; for (let i = 0; i < 8; i++) { c.beginPath(); let x = R() * W, y = 440 + R() * 90; c.moveTo(x, y); for (let j = 0; j < 4; j++) { x += 10 + R() * 25; y += (R() - .5) * 14; c.lineTo(x, y); } c.stroke(); }
    tag(c, 480, 505, 'CALLE RUINA', 30, 'rgba(242,200,30,.55)', 'rgba(0,0,0,.3)', 0);
  }, anim(c, t) { for (let i = 0; i < 6; i++) { const R = rng(t / 20 | 0 + i); c.fillStyle = 'rgba(255,240,200,.9)'; c.fillRect(200 + R() * 560, 330 + R() * 70, 3, 3); } } },
  { n: 'Barrio de La Placa', bg(c) {
    const R = rng(44);
    sky(c, [[0, '#0b1024'], [1, '#23304f']]); stars(c, R, 90, 200);
    c.fillStyle = '#f2ecd0'; c.beginPath(); c.arc(820, 80, 30, 0, 6.3); c.fill(); glow(c, 820, 80, 90, 'rgba(240,230,190,.25)');
    let x = -10; const cols = ['#7b6f62', '#9a9488', '#6d655c', '#8c857b'];
    while (x < W) {
      const w = 140 + R() * 60, h = 180 + R() * 60, col = cols[(R() * 4) | 0];
      c.fillStyle = col; c.fillRect(x, 420 - h, w, h);
      if (R() < .5) { c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 30; i++) c.fillRect(x + R() * w, 420 - h + R() * h, 14, 7); }
      c.fillStyle = '#2b2f37'; c.beginPath(); c.moveTo(x - 10, 420 - h); c.lineTo(x + w / 2, 420 - h - 46); c.lineTo(x + w + 10, 420 - h); c.fill();
      for (let i = 0; i < 2; i++) { const wx = x + 20 + i * (w - 70); c.fillStyle = R() < .45 ? '#ffc56a' : '#1d1f26'; c.fillRect(wx, 420 - h + 30, 30, 40); c.fillStyle = '#3d5a2a'; c.fillRect(wx - 8, 420 - h + 30, 8, 40); c.fillRect(wx + 30, 420 - h + 30, 8, 40); }
      c.fillStyle = '#5a3b22'; c.fillRect(x + 10, 420 - h + 80, w - 20, 6); for (let i = x + 14; i < x + w - 10; i += 10) c.fillRect(i, 420 - h + 86, 3, 22); c.fillRect(x + 10, 420 - h + 106, w - 20, 4);
      c.fillStyle = '#3a2717'; c.fillRect(x + w / 2 - 16, 360, 32, 60);
      x += w;
    }
    tag(c, 300, 300, 'LA PLACA', 40, '#ff5c8a', '#111', -.05);
    c.strokeStyle = '#ccc'; c.lineWidth = 1; c.beginPath(); c.moveTo(80, 260); c.quadraticCurveTo(480, 300, 900, 255); c.stroke();
    ['#c44', '#eee', '#48c', '#dd4', '#7a5', '#eee'].forEach((k, i) => { c.fillStyle = k; c.fillRect(200 + i * 100, 270 + Math.sin(i) * 6, 22, 28); });
    c.fillStyle = '#4a433b'; c.fillRect(0, 420, W, 120);
    for (let y = 425; y < H; y += 14) for (let x2 = (y / 14 % 2) * 12; x2 < W; x2 += 24) { c.fillStyle = R() < .5 ? '#5a5248' : '#3e3832'; c.beginPath(); c.ellipse(x2, y, 10, 5, 0, 0, 6.3); c.fill(); }
    lamp(c, 120, 420, 160, 'rgb(255,160,60)'); lamp(c, 640, 420, 160, 'rgb(255,160,60)');
    c.fillStyle = '#111'; c.beginPath(); c.ellipse(860, 352, 14, 9, 0, 0, 6.3); c.fill(); c.beginPath(); c.arc(872, 342, 7, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(867, 337); c.lineTo(869, 330); c.lineTo(872, 336); c.moveTo(874, 336); c.lineTo(877, 330); c.lineTo(878, 338); c.fill();
    c.fillStyle = '#6d655c'; c.fillRect(800, 360, 160, 60);
  }, anim(c, t) { c.fillStyle = 'rgba(255,230,120,.9)'; if ((t / 30 | 0) % 7) { c.fillRect(868, 340, 2, 2); c.fillRect(874, 340, 2, 2); } c.strokeStyle = '#111'; c.lineWidth = 3; c.beginPath(); c.moveTo(848, 352); c.quadraticCurveTo(836, 340 + Math.sin(t * .08) * 8, 840, 330); c.stroke(); } },
  { n: 'Terraza de El Rosal', bg(c) {
    const R = rng(55);
    sky(c, [[0, '#3a2a5c'], [.7, '#e3876a'], [1, '#f5c07a']]);
    c.fillStyle = '#b9b4ad'; c.fillRect(0, 120, W, 300);
    c.fillStyle = '#2c4a5e'; c.fillRect(60, 190, 840, 200);
    for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(255,220,150,.55)'; c.fillRect(70 + i * 60, 200, 50, 180); }
    for (let i = 0; i < 18; i++) { c.fillStyle = 'rgba(0,0,0,.45)'; const px = 80 + R() * 800; c.beginPath(); c.arc(px, 330, 8, 0, 6.3); c.fill(); c.fillRect(px - 7, 338, 14, 40); }
    ['#d33', '#2a7', '#36c', '#e90', '#c3c'].forEach((k, i) => { c.fillStyle = k; c.fillRect(90 + i * 170, 205, 110, 20); });
    c.strokeStyle = '#8d8a86'; c.lineWidth = 4; for (let i = 0; i <= 14; i++) { c.beginPath(); c.moveTo(60 + i * 60, 190); c.lineTo(60 + i * 60, 390); c.stroke(); }
    c.fillStyle = '#2a2a30'; c.fillRect(300, 128, 360, 50);
    c.font = `44px ${FONT_T}`; c.textAlign = 'center'; c.fillStyle = '#fff'; c.shadowColor = '#ff4d6a'; c.shadowBlur = 18; c.fillText('EL ROSAL', 480, 170); c.shadowBlur = 0;
    // tarima
    c.fillStyle = '#8a6a4a'; c.fillRect(0, 410, W, 130);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let y = 410, s = 6; y < H; y += s, s *= 1.3) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    const table = (x) => { c.fillStyle = '#ddd'; c.fillRect(x - 2, 330, 4, 90); c.fillStyle = ['#e8e0cc', '#d24a3c'][x % 2]; c.beginPath(); c.moveTo(x - 60, 340); c.quadraticCurveTo(x, 290, x + 60, 340); c.closePath(); c.fill(); c.fillStyle = '#444'; c.fillRect(x - 24, 390, 48, 5); c.fillRect(x - 3, 395, 6, 25); c.fillStyle = '#666'; c.fillRect(x - 48, 395, 16, 4); c.fillRect(x + 32, 395, 16, 4); c.fillRect(x - 46, 399, 3, 21); c.fillRect(x + 44, 399, 3, 21); };
    [110, 330, 631, 851].forEach(table);
    c.strokeStyle = '#333'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 110); c.quadraticCurveTo(480, 160, W, 110); c.stroke();
    for (let i = 0; i < 24; i++) { const x = i * 42 + 8, y = 110 + Math.sin(i / 23 * Math.PI) * 38; c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(x, y + 4, 4, 0, 6.3); c.fill(); }
    c.fillStyle = '#4f7d3a'; [20, 940].forEach(x => { c.fillStyle = '#7a4a2a'; c.fillRect(x - 18, 380, 36, 40); tree(c, x, 380, 22, '#4f8d3a'); });
  }, anim(c, t) { for (let i = 0; i < 24; i++) { const x = i * 42 + 8, y = 110 + Math.sin(i / 23 * Math.PI) * 38; if ((i + (t / 20 | 0)) % 5 === 0) glow(c, x, y + 4, 14, 'rgba(255,230,150,.8)'); } } },
  { n: 'Rotonda del Cine', bg(c) {
    const R = rng(66);
    sky(c, [[0, '#070a14'], [1, '#1c2236']]); stars(c, R, 40, 150);
    for (let x = 0; x < W; x += 110) { const h = 120 + R() * 120; c.fillStyle = '#151824'; c.fillRect(x, 330 - h, 100, h); windows(c, R, x + 4, 340 - h, 92, h - 30, 4, Math.round(h / 30), '#ffd48a', '#1d2030', .3); }
    c.fillStyle = '#2b2b36'; c.fillRect(240, 170, 480, 200);
    c.fillStyle = '#111'; c.fillRect(260, 185, 440, 60);
    c.font = `56px ${FONT_T}`; c.textAlign = 'center'; c.fillStyle = '#ffeef4'; c.shadowColor = '#ff2d6f'; c.shadowBlur = 24; c.fillText('CINES', 480, 236); c.shadowBlur = 0;
    const posters = [['BOTILLO 3', '#b8352b'], ['TEMPLARIOS', '#2a3f8f'], ['EL SIL', '#1b7a6a'], ['NIEBLA', '#5b3c8f']];
    posters.forEach(([n, k], i) => { const px = 275 + i * 110; c.fillStyle = '#eee'; c.fillRect(px - 3, 257, 86, 106); c.fillStyle = k; c.fillRect(px, 260, 80, 100); c.font = `16px ${FONT_T}`; c.fillStyle = '#fff'; c.fillText(n, px + 40, 345); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(px + 40, 300, 22, 0, 6.3); c.fill(); });
    c.fillStyle = '#34343c'; c.fillRect(0, 370, W, 60);
    c.fillStyle = '#2e5a2e'; c.beginPath(); c.ellipse(480, 402, 260, 24, 0, 0, 6.3); c.fill(); c.fillStyle = '#9a9a9a'; c.beginPath(); c.ellipse(480, 402, 262, 26, 0, 0, 6.3); c.lineWidth = 4; c.strokeStyle = '#bbb'; c.stroke();
    c.fillStyle = '#c0c4cc'; c.beginPath(); c.moveTo(470, 400); c.lineTo(480, 320); c.lineTo(492, 400); c.fill(); c.beginPath(); c.arc(481, 318, 12, 0, 6.3); c.strokeStyle = '#c0c4cc'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#2a2a2e'; c.fillRect(0, 430, W, 110);
    c.fillStyle = 'rgba(240,240,240,.85)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(130 + i * 80, 470); c.lineTo(170 + i * 80, 470); c.lineTo(190 + i * 95, 540); c.lineTo(140 + i * 95, 540); c.fill(); }
    c.fillStyle = '#222'; c.fillRect(890, 300, 6, 130); c.fillStyle = '#111'; c.fillRect(880, 290, 26, 56);
    lamp(c, 60, 430, 180, 'rgb(255,215,150)');
  }, anim(c, t) {
    for (let i = 0; i < 3; i++) {
      const dir = i % 2 ? -1 : 1, x = ((t * (2.2 + i * .6) + i * 400) % (W + 300)) - 150, cx = dir > 0 ? x : W - x, y = i % 2 ? 384 : 412;
      c.fillStyle = ['#b33', '#ddd', '#246'][i]; rrect(c, cx - 40, y - 16, 80, 20, 6); c.fill(); c.fillStyle = 'rgba(20,30,50,.9)'; rrect(c, cx - 24, y - 28, 46, 14, 5); c.fill();
      c.fillStyle = '#111'; c.beginPath(); c.arc(cx - 24, y + 4, 7, 0, 6.3); c.arc(cx + 24, y + 4, 7, 0, 6.3); c.fill();
      glow(c, cx + dir * 42, y - 6, 34, 'rgba(255,250,200,.7)'); c.fillStyle = '#f33'; c.fillRect(cx - dir * 42 - 2, y - 10, 4, 6);
    }
    const g = (t / 40 | 0) % 3; c.fillStyle = ['#f33', '#fb2', '#3d6'][g]; c.beginPath(); c.arc(893, 300 + g * 17, 6, 0, 6.3); c.fill();
  } },
  { n: 'Castillo de los Templarios', bg(c) {
    const R = rng(77);
    sky(c, [[0, '#05060f'], [1, '#262040']]); stars(c, R, 120, 220);
    c.fillStyle = '#f5edd2'; c.beginPath(); c.arc(170, 110, 52, 0, 6.3); c.fill(); glow(c, 170, 110, 160, 'rgba(240,230,190,.25)');
    const stone = '#5f574b';
    c.fillStyle = stone; c.fillRect(0, 210, W, 260);
    for (let i = 0; i < 48; i++) c.fillRect(i * 20, 196, 13, 16);
    [[110, 140], [360, 110], [600, 110], [850, 140]].forEach(([tx, ty]) => { c.fillStyle = '#544d42'; c.fillRect(tx - 50, ty, 100, 330); for (let i = 0; i < 5; i++) c.fillRect(tx - 50 + i * 22, ty - 16, 14, 16); c.fillStyle = '#111'; c.fillRect(tx - 6, ty + 40, 12, 30); });
    c.fillStyle = 'rgba(0,0,0,.14)'; for (let i = 0; i < 260; i++) c.fillRect(R() * W, 210 + R() * 260, 22, 10);
    c.fillStyle = '#1a140f'; c.beginPath(); c.moveTo(420, 470); c.lineTo(420, 330); c.arc(480, 330, 60, Math.PI, 0); c.lineTo(540, 470); c.fill();
    c.strokeStyle = '#3a2a18'; c.lineWidth = 4; for (let x = 430; x < 540; x += 18) { c.beginPath(); c.moveTo(x, 300); c.lineTo(x, 470); c.stroke(); }
    [235, 725].forEach(x => { c.fillStyle = '#eee'; c.fillRect(x - 32, 240, 64, 110); c.fillStyle = '#b3141b'; c.fillRect(x - 6, 256, 12, 78); c.fillRect(x - 26, 286, 52, 12); c.beginPath(); c.moveTo(x - 32, 350); c.lineTo(x, 330); c.lineTo(x + 32, 350); c.fillStyle = '#05060f'; c.fill(); });
    c.fillStyle = '#3d362e'; c.fillRect(0, 430, W, 110);
    for (let y = 436; y < H; y += 18) for (let x = (y / 18 % 2) * 20; x < W; x += 40) { c.fillStyle = R() < .5 ? '#4a4238' : '#352f28'; c.fillRect(x, y, 36, 14); }
  }, anim(c, t) {
    [330, 630].forEach((x, i) => { c.fillStyle = '#2a1d10'; c.fillRect(x - 4, 300, 8, 34); const fl = Math.sin(t * .4 + i) * 4; glow(c, x, 290, 70, 'rgba(255,140,40,.45)'); c.fillStyle = '#ffb030'; c.beginPath(); c.moveTo(x - 9, 302); c.quadraticCurveTo(x + fl, 270, x + 9, 302); c.fill(); c.fillStyle = '#fff2a0'; c.beginPath(); c.moveTo(x - 4, 302); c.quadraticCurveTo(x + fl * .5, 285, x + 4, 302); c.fill(); });
    c.fillStyle = 'rgba(200,190,230,.08)'; for (let i = 0; i < 5; i++) { const x = ((t * .4 + i * 230) % (W + 300)) - 150; c.beginPath(); c.ellipse(x, 450 + i * 6, 180, 26, 0, 0, 6.3); c.fill(); }
  } },
];

// fondo pre-renderizado
const BGC = document.createElement('canvas'); let BGK = '';
function bgFor(i, sc) {
  const key = i + ':' + sc;
  if (BGK !== key) { BGC.width = Math.ceil(W * sc); BGC.height = Math.ceil(H * sc); const k = BGC.getContext('2d'); k.setTransform(sc, 0, 0, sc, 0, 0); STG[i].bg(k); BGK = key; }
  return BGC;
}

// ---------- HUD ----------
const HPV = [100, 100];
function bar(c, x, y, w, h, v, dv, flip, col) {
  c.fillStyle = 'rgba(0,0,0,.6)'; rrect(c, x - 3, y - 3, w + 6, h + 6, 4); c.fill();
  c.fillStyle = '#3a0d10'; c.fillRect(x, y, w, h);
  const ww = w * dv / 100, vw = w * v / 100;
  c.fillStyle = '#ff3b3b'; c.fillRect(flip ? x + w - ww : x, y, ww, h);
  c.fillStyle = col; c.fillRect(flip ? x + w - vw : x, y, vw, h);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(flip ? x + w - vw : x, y, vw, h * .35);
}
function drawHUD(c, g, names) {
  const t = g.fr;
  g.f.forEach((f, i) => {
    HPV[i] += (f.hp - HPV[i]) * (HPV[i] > f.hp ? .04 : 1);
    const flip = i === 0, x = i ? 548 : 52;
    const col = f.hp < 25 ? (t % 20 < 10 ? '#ffd23b' : '#ff9d1e') : '#f2c81e';
    bar(c, x, 26, 360, 22, f.hp, Math.max(HPV[i], f.hp), flip, col);
    // retrato
    const px = i ? 920 : 40, img = FACE_IMG[CH[f.c].f];
    c.save(); c.beginPath(); c.arc(px, 37, 26, 0, 6.3); c.fillStyle = '#111'; c.fill(); c.clip();
    if (img.complete) c.drawImage(img, px - 26, 37 - 32, 52, 65);
    if (f.sh) { c.fillStyle = 'rgba(60,0,40,.6)'; c.fillRect(px - 26, 11, 52, 52); }
    c.restore(); c.lineWidth = 3; c.strokeStyle = '#f2c81e'; c.beginPath(); c.arc(px, 37, 26, 0, 6.3); c.stroke();
    c.font = `22px ${FONT_T}`; c.textAlign = i ? 'right' : 'left'; c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 4;
    const nm = names[i];
    c.strokeText(nm, i ? 908 : 52, 72); c.fillText(nm, i ? 908 : 52, 72);
    // victorias
    for (let w = 0; w < 2; w++) { c.beginPath(); c.arc(i ? 568 + w * 22 : 392 - w * 22, 66, 7, 0, 6.3); c.fillStyle = g.wins[i] > w ? '#f2c81e' : 'rgba(0,0,0,.5)'; c.fill(); c.strokeStyle = '#000'; c.lineWidth = 2; c.stroke(); }
    // barra de especial
    const mx = i ? 600 : 60, my = 508, mw = 300;
    c.fillStyle = 'rgba(0,0,0,.6)'; rrect(c, mx - 3, my - 3, mw + 6, 18, 4); c.fill();
    const full = f.mt >= 100;
    c.fillStyle = full ? (t % 16 < 8 ? '#ff5c8a' : '#5cd1ff') : '#5cd1ff'; c.fillRect(i ? mx + mw - mw * f.mt / 100 : mx, my, mw * f.mt / 100, 12);
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(mx + mw * .35, my, 2, 12); c.fillRect(mx + mw * .7, my, 2, 12);
    c.font = `18px ${FONT_T}`; c.textAlign = i ? 'right' : 'left'; c.fillStyle = full ? '#ff5c8a' : '#fff'; c.lineWidth = 3; c.strokeStyle = '#000';
    const lab = full ? '¡SUPER LISTO!' : f.mt >= 35 ? 'ESPECIAL' : '';
    if (lab) { c.strokeText(lab, i ? mx + mw : mx, my - 8); c.fillText(lab, i ? mx + mw : mx, my - 8); }
    // combo
    if (f.cmb >= 2 && f.cmbT > 0) {
      c.save(); c.font = `${38 + Math.min(14, f.cmb * 2)}px ${FONT_T}`; c.textAlign = i ? 'right' : 'left'; c.lineWidth = 6; c.strokeStyle = '#000'; c.fillStyle = '#f2c81e';
      const s = f.cmb + ' GOLPES', cx = i ? 930 : 30; c.globalAlpha = Math.min(1, f.cmbT / 20);
      c.strokeText(s, cx, 170); c.fillText(s, cx, 170);
      c.font = `20px ${FONT_T}`; c.fillStyle = '#fff'; const s2 = Math.round(f.cmbD) + ' daño'; c.strokeText(s2, cx, 196); c.fillText(s2, cx, 196);
      c.restore();
    }
  });
  // tiempo
  c.fillStyle = 'rgba(0,0,0,.65)'; rrect(c, 440, 16, 80, 56, 8); c.fill();
  c.font = `46px ${FONT_T}`; c.textAlign = 'center'; c.fillStyle = g.tm < 600 && t % 30 < 15 ? '#ff5c5c' : '#fff';
  c.fillText(g.prac ? '∞' : Math.ceil(g.tm / 60), 480, 62);
  // textos flotantes
  for (const x of TXT) {
    x.l--; c.save(); c.globalAlpha = Math.min(1, x.l / 15); c.font = `30px ${FONT_T}`; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#000'; c.fillStyle = x.col;
    c.strokeText(x.s, x.x, x.y - (60 - x.l) * .6); c.fillText(x.s, x.x, x.y - (60 - x.l) * .6); c.restore();
  }
  TXT = TXT.filter(x => x.l > 0);
}
function bigText(c, s, y, size, col, sub) {
  c.save(); c.font = `${size}px ${FONT_T}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.lineWidth = size * .14; c.strokeStyle = '#000'; c.strokeText(s, W / 2, y);
  c.fillStyle = col; c.fillText(s, W / 2, y);
  if (sub) { c.font = `${size * .38}px ${FONT_T}`; c.lineWidth = 5; c.strokeText(sub, W / 2, y + size * .7); c.fillStyle = '#fff'; c.fillText(sub, W / 2, y + size * .7); }
  c.restore();
}

function render(c, sc, names) {
  const g = G;
  c.save();
  if (g.shk > 0) c.translate((Math.random() - .5) * g.shk, (Math.random() - .5) * g.shk);
  c.drawImage(bgFor(g.stg, sc), 0, 0, W, H);
  if (STG[g.stg].anim) STG[g.stg].anim(c, g.fr);
  if (g.fz > 0) { c.fillStyle = `rgba(0,0,0,${Math.min(.65, (50 - g.fz) / 20)})`; c.fillRect(0, 0, W, H); }
  // el que ataca se dibuja encima
  const order = [0, 1].sort((a, b) => (g.f[a].st === 'atk' || g.f[a].st === 'throw' ? 1 : 0) - (g.f[b].st === 'atk' || g.f[b].st === 'throw' ? 1 : 0));
  for (const i of order) drawFighter(c, g.f[i], sc);
  for (const p of g.pj) drawProj(c, p);
  drawParts(c);
  c.restore();
  if (!APP || APP.mm !== 'demo') drawHUD(c, g, names);
  if (g.fz > 0) {
    const f = g.f[g.fzw], k = Math.min(1, (50 - g.fz) / 10);
    c.save(); c.globalAlpha = k;
    c.fillStyle = f.i ? '#5cd1ff' : '#ff5c8a'; c.beginPath(); c.moveTo(0, 220); c.lineTo(W, 190); c.lineTo(W, 300); c.lineTo(0, 330); c.fill();
    const img = FACE_IMG[CH[f.c].f]; c.save(); c.beginPath(); c.ellipse(f.i ? 800 : 160, 260, 70, 88, 0, 0, 6.3); c.clip(); c.drawImage(img, (f.i ? 800 : 160) - 70, 172, 140, 176); c.restore();
    bigText(c, g.fzn.toUpperCase(), 258, 64, '#fff');
    c.restore();
  }
  if (g.ph === 'intro') {
    if (g.pt < 76) bigText(c, (g.wins[0] === 1 && g.wins[1] === 1) ? 'RONDA FINAL' : 'RONDA ' + g.rd, 250, 90, '#f2c81e', STG[g.stg].n);
    else bigText(c, '¡A PELEAR!', 250, 110 + Math.max(0, 90 - g.pt) * 2, '#ff5c8a');
  } else if (g.ph === 'ko') bigText(c, 'K.O.', 240, 150 + Math.max(0, 20 - g.pt) * 5, '#ff3b3b');
  else if (g.ph === 'time') bigText(c, '¡TIEMPO!', 240, 110, '#f2c81e');
  else if (g.ph === 'over') bigText(c, names[g.win].toUpperCase() + ' GANA', 230, 84, '#f2c81e');
}

'use strict';
// ================= CALLE RUINA · núcleo: datos y simulación =================
const W = 960, H = 540, FL = 470;
const L = 1, R = 2, U = 4, D = 8, P = 16, K = 32, B = 64, S = 128, T = 256;

// ---------- Personajes ----------
// f = índice de cara en FACES. sp = tipo de especial. Textos editables.
const CH = [
  { n: 'Pego', tt: 'El Hidratado', f: 0, spd: 3.5, pow: 1.0, sz: 1.0, sp: 'proj', pj: 'bottle',
    spN: 'Botellazo', suN: 'Diluvio del Sil', style: 'Equilibrado · lanza su botella',
    skin: '#d7a98f', shirt: '#151515', sl: 'short', pants: '#2b3140', pt: 'long', shoe: '#1d1d1d', sole: '#e8e8e8',
    x: { print: 1, bottle: 1, chain: 1 },
    bio: 'Nunca sale de casa sin su botella de agua. Dice que el agua del Sil le da superpoderes, y nadie se atreve a llevarle la contraria.',
    q: ['Hidratarse es de campeones.', 'Agua del Sil, pura y dura.', 'Bebe agua, que se te ve seco.'],
    end: 'Pego se proclama Rey de la Ponfe. Su primera ley: fuentes de agua fresca en cada esquina, de Flores del Sil a La Placa. Nadie vuelve a pasar sed en el Bierzo.' },
  { n: 'Belzuz', tt: 'Sin Camiseta', f: 1, spd: 3.0, pow: 1.22, sz: 1.05, sp: 'rush', rs: 'shoulder',
    spN: 'Embestida', suN: 'Furia del Bierzo', style: 'Fuerza bruta · lento pero duro',
    skin: '#d9ae96', shirt: null, sl: 'none', pants: '#3a3a42', pt: 'long', shoe: '#f2f2f2', sole: '#bbb',
    x: { hair: 1 },
    bio: 'Belzuz pelea sin camiseta haga el frío que haga. Dice que la niebla del Bierzo le hace cosquillas.',
    q: ['Ni frío ni camiseta. Ni piedad.', 'Esto es calentar, lo de verdad viene luego.', 'Vuelve cuando hayas comido botillo.'],
    end: 'Con el título en la mano, Belzuz convierte el Parque del Temple en un gimnasio al aire libre. Prohibido llevar camiseta. Incluso en enero.' },
  { n: 'Ares', tt: 'Pulgar de Guerra', f: 2, spd: 3.5, pow: 1.05, sz: 1.0, sp: 'uppr',
    spN: 'Pulgar Arriba', suN: 'Ira de Ares', style: 'Antiaéreo · castiga saltos',
    skin: '#e0b59e', shirt: '#1d3fb8', sl: 'short', pants: '#232838', pt: 'long', shoe: '#2a2a2a', sole: '#ddd',
    x: { stripes: 1 },
    bio: 'Lleva el nombre de un dios de la guerra y siempre tiene el pulgar arriba. Sonríe justo antes de tumbarte.',
    q: ['Pulgar arriba... para mí.', 'El dios de la guerra vive en Ponferrada.', 'Saltar contra mí es mala idea.'],
    end: 'Ares levanta el pulgar en lo alto del castillo. Desde entonces, en Ponferrada, un pulgar arriba significa respeto... o que vas a cobrar.' },
  { n: 'Dunas', tt: 'Ojo Ámbar', f: 3, spd: 4.0, pow: 0.92, sz: 0.97, sp: 'proj', pj: 'laser',
    spN: 'Rayo Ámbar', suN: 'Tormenta de Arena', style: 'Rápido · rayo desde las gafas',
    skin: '#c8916f', shirt: '#f4f4f0', sl: 'none', pants: '#7392b8', pt: 'long', shoe: '#ececec', sole: '#999',
    x: { chain: 1, tats: 1 },
    bio: 'Con sus gafas ámbar, Dunas lo ve todo en modo atardecer. Rápido como el viento que levanta la arena.',
    q: ['Con estas gafas te vi venir desde lejos.', 'Tormenta de arena en pleno Bierzo.', 'Demasiado lento para mí.'],
    end: 'Dunas gana y se queda mirando la ciudad desde el mirador, con las gafas puestas a las tres de la mañana. Porque puede.' },
  { n: 'Juampa', tt: 'La Boina', f: 4, spd: 3.3, pow: 1.08, sz: 1.0, sp: 'proj', pj: 'cap',
    spN: 'Boinazo', suN: 'Lluvia de Boinas', style: 'Técnico · boina bumerán',
    skin: '#d2a27f', shirt: '#121212', sl: 'long', pants: '#161616', pt: 'shorts', shoe: '#151515', sole: '#f0f0f0',
    x: { leather: 1, rips: 1, socks: 1, scarf: 1 },
    bio: 'Juampa no habla mucho. Se cruza de brazos, se ajusta la boina y espera. La calle ya le conoce.',
    q: ['La boina no se toca.', 'Brazos cruzados y tú en el suelo.', 'Ni me he despeinado.'],
    end: 'Juampa recibe la corona, se la pone encima de la boina y se vuelve a cruzar de brazos. La foto acaba en todos los grupos de WhatsApp del Bierzo.' },
  { n: 'Minijune', tt: 'El Plumas', f: 5, spd: 3.9, pow: 0.95, sz: 0.94, sp: 'rush', rs: 'roll',
    spN: 'Plumazo', suN: 'Avalancha', style: 'Ágil · rueda como una bola',
    skin: '#e2bba6', shirt: '#f2f2f4', sl: 'long', pants: '#141414', pt: 'long', shoe: '#1c2a55', sole: '#e0e0e0',
    x: { puffer: 1 },
    bio: 'Minijune será mini, pero su plumas es más grande que algunos pisos de La Placa. Rueda, rebota y no para.',
    q: ['Mini de nombre, maxi de leches.', 'Abrigado y preparado.', 'Rodando hacia la victoria.'],
    end: 'Minijune, campeón contra todo pronóstico. Desde hoy, en la Ponfe la fuerza se mide en "minijunes".' },
  { n: 'Gorka', tt: 'Tres Rayas', f: 6, spd: 4.1, pow: 0.97, sz: 1.0, sp: 'rush', rs: 'kicks',
    spN: 'Tres Rayas', suN: 'Chándal Supremo', style: 'Velocista · ráfaga de patadas',
    skin: '#efc0a5', shirt: '#121212', sl: 'long', pants: '#121212', pt: 'long', shoe: '#f2f2f2', sole: '#999',
    x: { track: 1 },
    bio: 'Gorka vive en chándal. Tres rayas, tres patadas y a casa antes de que acabe la peli del cine.',
    q: ['Tres rayas, tres golpes.', 'Del chándal al podio.', 'Ni he sudado el chándal.'],
    end: 'Gorka celebra la victoria dando vueltas corriendo a la rotonda del cine, en chándal. Le siguen veinte coches pitando.' },
  { n: '2empty', tt: 'Doble Vacío', f: 7, spd: 3.4, pow: 1.1, sz: 1.0, sp: 'grab',
    spN: 'Vacío', suN: 'Agujero Negro', style: 'Agarres · imbloqueable',
    skin: '#e6b9a0', shirt: '#f5f5f5', sl: 'short', pants: '#b5a587', pt: 'shorts', shoe: '#1a1a1a', sole: '#ddd',
    x: { strap: 1, tats: 1, faces: 1, big: 1 },
    bio: '2empty tiene la piel llena de tinta y la cabeza llena de planes. Si te pilla, te deja vacío.',
    q: ['Te dejo vacío.', 'Doble vacío, cero piedad.', 'Firma aquí: 2empty.'],
    end: '2empty firma con espray en lo más alto del mirador: "Rey de la Ponfe". Debajo, más pequeño: "doble vacío".' },
];

const STORY = {
  intro: 'Ponferrada, diciembre. La niebla baja del Bierzo y se mete por todos los barrios. Cuentan que, cuando el castillo se ilumina de noche, empieza el Torneo Calle Ruina: ocho colegas, siete calles, un solo título. Rey de la Ponfe. Y dicen que quien gane tendrá que enfrentarse a la Sombra Templaria...',
  boss: 'Las puertas del Castillo de los Templarios se abren solas. Dentro te espera alguien con tu misma cara... pero sin alma. La Sombra Templaria.',
  banter: [
    '{B}, hoy no te salva ni un botillo.',
    'Te voy a mandar al Sil de una patada, {B}.',
    'Esto en La Placa se arregla así, {B}.',
    '¿Otra vez tú? Venga, que tengo sesión en el cine.',
    'La Calle Ruina no perdona, {B}.',
    'Ni los Templarios te van a ayudar, {B}.',
    'Luego no llores en el grupo, {B}.',
    'Te invito a un café... después de tumbarte.',
    'Hay menos niebla en el Bierzo que lo que vas a ver tú en el suelo.',
    'Calienta, {B}, que hace frío en la Ponfe.',
  ],
};

// ---------- Golpes ----------
// s = arranque, a = activo, r = recuperación (frames a 60fps). box = [x0,x1,y0,y1] relativo a los pies.
const MV = {
  jab:   { s: 5, a: 3, r: 9,  dmg: 5,  h: 'high', box: [16, 82, -200, -158], hs: 15, bs: 9,  push: 4, chain: { P: 'jab2', K: 'kick' } },
  jab2:  { s: 5, a: 3, r: 11, dmg: 6,  h: 'high', box: [16, 86, -200, -158], hs: 17, bs: 9,  push: 5, chain: { K: 'launch' } },
  kick:  { s: 9, a: 4, r: 14, dmg: 9,  h: 'mid',  box: [22, 104, -132, -84], hs: 19, bs: 11, push: 8 },
  launch:{ s: 11, a: 4, r: 20, dmg: 10, h: 'mid', box: [16, 92, -205, -95], hs: 0, bs: 12, push: 3, launch: 1 },
  lowp:  { s: 5, a: 3, r: 10, dmg: 4,  h: 'low',  box: [16, 84, -70, -34], hs: 13, bs: 7, push: 4, crouch: 1 },
  sweep: { s: 10, a: 5, r: 22, dmg: 8, h: 'low',  box: [18, 114, -28, 0], kd: 1, bs: 11, push: 6, crouch: 1 },
  airp:  { s: 4, a: 9, r: 4, dmg: 6,  h: 'mid',  box: [8, 74, -150, -88], hs: 15, bs: 9, push: 3, air: 1 },
  airk:  { s: 5, a: 11, r: 4, dmg: 8, h: 'mid',  box: [10, 88, -92, -24], hs: 17, bs: 11, push: 5, air: 1 },
  thr:   { s: 5, a: 3, r: 24, grab: 82, dmg: 12, tech: 1 },
};
const PJ = {
  bottle: { w: 30, h: 18, y: -150, vx: 8.5, dmg: 11, h2: 'mid', hits: 1 },
  wave:   { w: 110, h: 160, y: -80, vx: 6, dmg: 7, h2: 'mid', hits: 4, ri: 9 },
  laser:  { w: 74, h: 12, y: -182, vx: 15, dmg: 9, h2: 'high', hits: 1 },
  sand:   { w: 120, h: 220, y: -110, vx: 4.2, dmg: 6, h2: 'mid', hits: 5, ri: 10 },
  cap:    { w: 36, h: 18, y: -132, vx: 11, dmg: 10, h2: 'mid', hits: 1, boom: 1 },
};
const SPC = {};
function spMove(ci, sup) {
  const k = ci + (sup ? 's' : 'n');
  if (SPC[k]) return SPC[k];
  const ch = CH[ci]; let m;
  if (ch.sp === 'proj') m = { s: 12, a: 2, r: 20, proj: ch.pj + (sup ? 'S' : '') };
  else if (ch.sp === 'rush') {
    const roll = ch.rs === 'roll';
    m = sup ? { s: 8, a: 46, r: 18, dmg: 6, h: 'mid', box: [0, 66, roll ? -120 : -185, -10], rush: roll ? 10.5 : 9.5, multi: 7, lastLaunch: 1, bs: 10, hs: 22, push: 2, chip: .15 }
            : { s: 8, a: 24, r: 18, dmg: 13, h: 'mid', box: [0, 64, roll ? -110 : -185, -10], rush: roll ? 10 : 9.5, launch: ch.rs !== 'kicks', bs: 14, hs: 22, push: 7, chip: .1 };
  } else if (ch.sp === 'uppr') {
    m = sup ? { s: 3, a: 40, r: 26, dmg: 8, h: 'mid', box: [0, 66, -245, -50], up: -17, inv: 14, multi: 9, lastLaunch: 1, bs: 12, hs: 22, push: 1, chip: .15, grav: .5 }
            : { s: 3, a: 14, r: 24, dmg: 14, h: 'mid', box: [4, 62, -240, -60], up: -12, inv: 12, launch: 1, bs: 12, push: 2, chip: .1 };
  } else m = { s: 6, a: 4, r: 30, grab: sup ? 160 : 105, dmg: sup ? 30 : 17 };
  m.spc = 1;
  return (SPC[k] = m);
}
function getMv(f) { return f.mv === 'sp' ? spMove(f.c, 0) : f.mv === 'su' ? spMove(f.c, 1) : MV[f.mv]; }

// ---------- Estado de partida ----------
let G = null;
let EV = [];               // eventos de efectos (sonido, partículas, voz) generados en este frame
function ev(...a) { EV.push(a); }

function newFighter(i, c, sh) {
  return { i, c, sh: sh ? 1 : 0, x: i ? 640 : 320, y: 0, vx: 0, vy: 0, face: i ? -1 : 1, st: 'stand', t: 0, mv: '',
    hit: 0, rt: 0, hp: 100, mt: 0, cr: 0, in: 0, pin: 0, stun: 0, inv: 0, fl: 0, cmb: 0, cmbT: 0, cmbD: 0,
    ko: 0, rage: 0, used: 0, buf: 0, bufT: 0, gd: 0, gs: 0, tch: 0, pe: 0, lr: 0 };
}
function newGame(c1, c2, stage, o = {}) {
  G = { stg: stage, ph: 'intro', pt: 0, rd: 1, wins: [0, 0], tm: 3600, stop: 0, fz: 0, fzw: 0, fzn: '', slow: 0,
    f: [newFighter(0, c1, o.sh1), newFighter(1, c2, o.sh2)], pj: [], win: -1, prac: o.prac ? 1 : 0, fr: 0, shk: 0, done: 0 };
  return G;
}
function newRound() {
  const g = G; g.rd++; g.ph = 'intro'; g.pt = 0; g.tm = 3600; g.pj = [];
  g.f = g.f.map(f => { const n = newFighter(f.i, f.c, f.sh); n.mt = f.mt; return n; });
}
function szOf(f) { return CH[f.c].sz * (f.sh ? 1.08 : 1); }
function boxW(f, b) {
  const s = szOf(f), a = f.x + f.face * b[0] * s, c = f.x + f.face * b[1] * s;
  return [Math.min(a, c), Math.max(a, c), f.y + b[2] * s, f.y + b[3] * s];
}
function hurt(f) {
  if (f.st === 'down' || f.st === 'ko' || f.st === 'getup' || f.inv > 0) return null;
  const s = szOf(f);
  let top = -212;
  if (f.st === 'crouch' || f.cr) top = -150;
  if (f.st === 'air') top = -150;
  return [f.x - 26 * s, f.x + 26 * s, f.y + top * s, f.y];
}
function ov(a, b) { return a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2]; }

function startMv(f, name) {
  const m = name === 'sp' ? spMove(f.c, 0) : name === 'su' ? spMove(f.c, 1) : MV[name];
  f.st = 'atk'; f.mv = name; f.t = 0; f.hit = 0; f.rt = 0; f.buf = 0; f.bufT = 0;
  if (!m.air) f.vx = 0;
  f.cr = m.crouch ? 1 : 0;
  if (m.inv) f.inv = m.inv;
  if (m.up) { f.vy = m.up; f.y = -1; }
  ev('snd', m.spc ? 'special' : 'whoosh');
}

function canBlock(d, h) {
  if (h === 'unb' || d.y < 0) return false;
  if (!['stand', 'crouch', 'block', 'land'].includes(d.st)) return false;
  const bk = d.face > 0 ? L : R;
  if (!(d.in & B) && !(d.in & bk)) return false;
  const cr = d.cr || (d.in & D);
  return cr ? h === 'low' : (h === 'high' || h === 'mid');
}

function applyHit(a, d, m, launch, dir) {
  const g = G; dir = dir || a.face;
  const hx = d.x - dir * 20, hy = d.y - (m.h === 'low' ? 30 : m.h === 'high' ? 175 : 115);
  if (canBlock(d, m.h)) {
    d.st = 'block'; d.t = 0; d.stun = m.bs || 10; d.vx = dir * (m.push || 5) * 1.2;
    if (m.chip) d.hp = Math.max(1, d.hp - m.dmg * m.chip);
    a.mt = Math.min(100, a.mt + 2); d.mt = Math.min(100, d.mt + 3);
    ev('snd', 'block'); ev('fx', 'blk', hx, hy); g.stop = 4;
    if (d.x < 50 || d.x > W - 50) a.x -= dir * 4;
    return;
  }
  const dmg = m.dmg * CH[a.c].pow * (a.sh ? 1.15 : 1) * (a.rage ? 1.12 : 1) * Math.max(0.35, 1 - 0.12 * a.cmb);
  a.cmb++; a.cmbT = 100; a.cmbD += dmg;
  d.hp -= dmg; d.fl = 7;
  a.mt = Math.min(100, a.mt + dmg * 0.9); d.mt = Math.min(100, d.mt + dmg * 0.55);
  const heavy = dmg >= 9;
  g.stop = heavy ? 8 : 5; g.shk = Math.max(g.shk, heavy ? 9 : 4);
  ev('snd', heavy ? 'hvy' : 'hit'); ev('fx', 'hit', hx, hy, heavy ? 1 : 0);
  if (g.prac && d.hp < 1) d.hp = 1;
  if (d.hp < 25 && !d.rage && d.hp > 0) { d.rage = 1; ev('txt', d.i, '¡RABIA!'); }
  const airborne = d.y < 0 || d.st === 'air' || d.st === 'jump' || (d.st === 'atk' && d.y < 0);
  d.cr = 0; d.inv = 0;
  if (d.hp <= 0) {
    d.hp = 0; d.ko = 1; d.st = 'air'; d.vy = -11; d.vx = dir * 4; d.t = 0; d.y = Math.min(d.y, -1);
    if (g.ph === 'fight') { g.ph = 'ko'; g.pt = 0; g.slow = 70; ev('say', 'K.O.'); ev('snd', 'ko'); }
    return;
  }
  if (launch || airborne || m.kd) {
    const juggle = a.cmb > 7 ? 0.6 : 1;
    d.st = 'air'; d.t = 0; d.vy = (launch ? -13 : m.kd ? -4 : -6.5) * juggle; d.vx = dir * (launch ? 2.2 : 3); d.y = Math.min(d.y, -1);
  } else {
    d.st = 'hit'; d.t = 0; d.stun = m.hs || 14; d.vx = dir * (m.push || 4);
  }
  if (d.x < 50 || d.x > W - 50) a.x -= dir * 3;
}

function spawnProj(f, kind) {
  const s = szOf(f);
  const mk = (k, y, vx) => {
    const d = PJ[k];
    G.pj.push({ o: f.i, k, x: f.x + f.face * 55 * s, y: (y != null ? y : d.y) * s, vx: (vx || d.vx) * f.face, w: d.w, h: d.h,
      dmg: d.dmg, hh: d.h2, hits: d.hits, ri: d.ri || 0, rt: 0, t: 0, dir: f.face, big: d.hits > 1 ? 1 : 0, boom: d.boom || 0 });
  };
  if (kind === 'bottleS') mk('wave');
  else if (kind === 'laserS') mk('sand');
  else if (kind === 'capS') { mk('cap', -190, 11); mk('cap', -132, 10); mk('cap', -70, 9.3); }
  else mk(kind);
  ev('snd', kind === 'laser' ? 'laser' : 'throwp');
}

function tryGrab(f, o, m) {
  const s = szOf(f);
  const okSt = ['stand', 'crouch', 'atk', 'land', 'block', 'hit'].includes(o.st);
  if (Math.abs(o.x - f.x) < m.grab * s && o.y >= 0 && okSt && !o.inv && !(m.tech && o.cr) && !(o.st === 'atk' && getMv(o).up)) {
    f.st = 'throw'; f.t = 0; f.gd = m.dmg; f.gs = f.mv === 'su' ? 1 : 0; f.vx = 0;
    o.st = 'thrown'; o.t = 0; o.tch = m.tech ? 1 : 0; o.cr = 0; o.vx = 0; o.vy = 0;
    ev('snd', 'grab');
    if (m.spc) ev('txt', f.i, CH[f.c][f.gs ? 'suN' : 'spN'].toUpperCase());
  }
}

function upd(f, o) {
  const g = G, ch = CH[f.c];
  f.t++;
  if (f.fl > 0) f.fl--;
  if (f.inv > 0 && f.st !== 'atk') f.inv--;
  else if (f.inv > 0) f.inv--;
  if (f.cmbT > 0 && --f.cmbT === 0) { f.cmb = 0; f.cmbD = 0; }
  const pr = (f.in & ~f.pin) | f.pe; f.pe = 0;
  if (pr & (P | K | S | T)) { f.buf = pr & (P | K | S | T) | (f.bufT > 0 ? f.buf : 0); f.bufT = 7; }
  else if (f.bufT > 0 && --f.bufT === 0) f.buf = 0;
  const btn = f.buf;

  switch (f.st) {
    case 'stand': case 'crouch': case 'land': {
      if (f.st === 'land' && f.t < 5) { f.vx = 0; break; }
      if (o.x !== f.x) f.face = o.x > f.x ? 1 : -1;
      const fw = f.face > 0 ? R : L, bk = f.face > 0 ? L : R;
      if ((btn & T) || ((btn & P) && (btn & K))) { startMv(f, 'thr'); break; }
      if (btn & S) {
        if (f.mt >= 100) {
          f.mt = 0; startMv(f, 'su'); g.fz = 50; g.fzw = f.i; g.fzn = ch.suN;
          ev('say', ch.suN); ev('snd', 'super'); break;
        }
        const own = g.pj.some(p => p.o === f.i);
        if (f.mt >= 35 && !(ch.sp === 'proj' && own)) {
          f.mt -= 35; startMv(f, 'sp'); ev('txt', f.i, ch.spN.toUpperCase()); break;
        }
        f.buf &= ~S;
      }
      if (btn & P) { startMv(f, (f.in & D) ? 'lowp' : 'jab'); break; }
      if (btn & K) { startMv(f, (f.in & D) ? 'sweep' : (f.in & fw) ? 'launch' : 'kick'); break; }
      if (f.in & U) {
        f.st = 'jump'; f.t = 0; f.vy = -15; f.y = -1; f.used = 0; f.cr = 0;
        f.vx = (f.in & R ? 1 : f.in & L ? -1 : 0) * 4.3; ev('snd', 'jump'); break;
      }
      if (f.in & D) { if (f.st !== 'crouch') f.t = 0; f.st = 'crouch'; f.cr = 1; f.vx = 0; break; }
      if (f.st !== 'stand') f.t = 0;
      f.st = 'stand'; f.cr = 0;
      if (f.in & B) f.vx = 0;
      else f.vx = (f.in & fw) ? ch.spd * f.face : (f.in & bk) ? -ch.spd * 0.72 * f.face : 0;
      f.x += f.vx;
      break;
    }
    case 'jump': {
      f.vy += 0.72; f.y += f.vy; f.x += f.vx;
      if (!f.used && (btn & (P | K))) { f.used = 1; const n = (btn & K) ? 'airk' : 'airp'; f.st = 'atk'; f.mv = n; f.t = 0; f.hit = 0; f.buf = 0; ev('snd', 'whoosh'); }
      if (f.y >= 0 && f.vy > 0) { f.y = 0; f.vy = 0; f.vx = 0; f.st = 'land'; f.t = 0; }
      break;
    }
    case 'atk': {
      const m = getMv(f);
      const airb = f.y < 0 || f.vy < 0;
      if (airb) {
        f.vy += m.grav || 0.72; f.y += f.vy; f.x += f.vx;
        if (f.y >= 0 && f.vy > 0) {
          f.y = 0; f.vy = 0; f.vx = 0;
          if (m.air || m.up) { f.st = 'land'; f.t = m.up ? -8 : 0; break; }
        }
      }
      if (m.rush) {
        if (f.t >= m.s && f.t < m.s + m.a) f.vx = m.rush * f.face; else f.vx *= 0.7;
        f.x += f.vx;
      } else if (!airb) f.vx *= 0.7;
      if (m.proj && f.t === m.s) spawnProj(f, m.proj);
      if (m.grab && f.t === m.s) { tryGrab(f, o, m); if (f.st !== 'atk') break; }
      if (m.chain && f.t >= m.s && f.t < m.s + m.a + m.r - 2) {
        if ((btn & P) && m.chain.P) { startMv(f, m.chain.P); break; }
        if ((btn & K) && m.chain.K) { startMv(f, m.chain.K); break; }
      }
      if (f.t >= m.s + m.a + m.r) {
        if (f.y < 0) { f.st = 'jump'; f.used = 1; f.t = 0; }
        else { f.st = m.crouch && (f.in & D) ? 'crouch' : 'stand'; f.cr = f.st === 'crouch' ? 1 : 0; f.t = 0; }
      }
      break;
    }
    case 'hit': case 'block': {
      f.x += f.vx; f.vx *= 0.85;
      if (--f.stun <= 0) { f.st = (f.in & D) ? 'crouch' : 'stand'; f.t = 0; f.cr = f.st === 'crouch' ? 1 : 0; }
      break;
    }
    case 'air': {
      f.vy += 0.6; f.y += f.vy; f.x += f.vx;
      if (f.y >= 0 && f.vy > 0) {
        f.y = 0; f.vy = 0; f.vx = 0; f.st = f.ko ? 'ko' : 'down'; f.t = 0;
        ev('snd', 'thud'); ev('fx', 'dust', f.x, 0); g.shk = Math.max(g.shk, 6);
      }
      break;
    }
    case 'down': if (f.t >= 38) { f.st = 'getup'; f.t = 0; f.inv = 18; } break;
    case 'getup': if (f.t >= 16) { f.st = 'stand'; f.t = 0; } break;
    case 'throw': {
      const s = szOf(f);
      if (o.st !== 'thrown' && f.t < 24) { f.st = 'hit'; f.stun = 10; f.vx = -f.face * 5; break; }
      if (o.st === 'thrown') {
        const k = Math.min(1, f.t / 20);
        o.x = f.x + f.face * 46 * s; o.y = -Math.sin(k * Math.PI / 2) * (f.gs ? 110 : 60); o.face = -f.face;
      }
      if (f.t === 24 && o.st === 'thrown') {
        o.y = -20;
        applyHit(f, o, { dmg: f.gd, h: 'unb' }, false);
        if (o.hp > 0) { o.st = 'air'; o.vy = f.gs ? -12 : -6; o.vx = f.face * (f.gs ? 7 : 5); }
        g.shk = f.gs ? 16 : 10;
        if (f.gs) ev('fx', 'void', o.x, -100);
      }
      if (f.t >= 46) { f.st = 'stand'; f.t = 0; }
      break;
    }
    case 'thrown': {
      if (f.tch && f.t < 12 && (pr & (T | P))) {
        f.st = 'hit'; f.stun = 14; f.vx = f.face * -6;
        o.st = 'hit'; o.stun = 14; o.vx = o.face * -6;
        ev('snd', 'block'); ev('txt', f.i, '¡ESCAPE!');
      }
      if (f.t > 80) { f.st = 'stand'; f.y = 0; }
      break;
    }
    case 'win': case 'ko': break;
  }
}

function checkAtk(f, o) {
  if (f.st !== 'atk') return;
  const m = getMv(f);
  if (!m.box || f.t < m.s || f.t >= m.s + m.a) return;
  if (f.hit && !m.multi) return;
  if (m.multi && f.rt > 0) { f.rt--; return; }
  const hu = hurt(o);
  if (!hu || !ov(boxW(f, m.box), hu)) return;
  f.hit = 1;
  let launch = !!m.launch;
  if (m.multi) { f.rt = m.multi; if (m.lastLaunch && f.t + m.multi >= m.s + m.a) launch = true; }
  applyHit(f, o, m, launch);
  if (m.rush && !m.multi) { f.vx = 0; f.t = m.s + m.a; }
}

function updProj() {
  const g = G;
  for (const p of g.pj) {
    p.t++; p.x += p.vx;
    if (p.rt > 0) p.rt--;
    const own = g.f[p.o];
    if (p.boom) {
      p.vx -= p.dir * 0.3;
      if (p.vx * p.dir < 0 && (p.x - own.x) * p.dir <= 10) p.dead = 1;
    }
    if (p.x < -160 || p.x > W + 160 || p.t > 320) p.dead = 1;
    if (p.dead || p.rt > 0) continue;
    const tg = g.f[1 - p.o], hu = hurt(tg);
    const bx = [p.x - p.w / 2, p.x + p.w / 2, p.y - p.h / 2, p.y + p.h / 2];
    if (hu && ov(bx, hu)) {
      p.hits--; p.rt = p.ri;
      applyHit(own, tg, { dmg: p.dmg, h: p.hh, hs: 18, bs: 12, push: 5, chip: 0.15 }, p.big && p.hits <= 0, p.dir);
      if (p.hits <= 0) p.dead = 1;
    }
  }
  // choque de proyectiles
  for (const a of g.pj) for (const b of g.pj) {
    if (a === b || a.o === b.o || a.dead || b.dead || a.o !== 0) continue;
    if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2) {
      if (a.big && !b.big) { b.dead = 1; a.hits--; }
      else if (b.big && !a.big) { a.dead = 1; b.hits--; }
      else { a.dead = 1; b.dead = 1; }
      if (a.hits <= 0) a.dead = 1; if (b.hits <= 0) b.dead = 1;
      ev('fx', 'blk', (a.x + b.x) / 2, (a.y + b.y) / 2); ev('snd', 'block');
    }
  }
  g.pj = g.pj.filter(p => !p.dead);
}

function endRound() {
  const g = G, [a, b] = g.f;
  let w = -1;
  if (a.hp <= 0 && b.hp > 0) w = 1;
  else if (b.hp <= 0 && a.hp > 0) w = 0;
  else if (a.hp !== b.hp && !(a.hp <= 0 && b.hp <= 0)) w = a.hp > b.hp ? 0 : 1;
  if (w < 0 && g.rd >= 5) w = a.hp >= b.hp ? 0 : 1;
  if (w >= 0) g.wins[w]++;
  if (w >= 0 && g.wins[w] >= 2) {
    g.ph = 'over'; g.pt = 0; g.win = w;
    ev('say', (g.f[w].sh ? 'La Sombra' : CH[g.f[w].c].n) + ' gana');
  } else newRound();
}

// Avanza un frame. inp = [bits jugador 1, bits jugador 2]
function step(inp) {
  const g = G; g.fr++;
  if (g.ph === 'fight') g.f.forEach((f, i) => { const raw = inp[i] | 0; f.pe |= raw & ~f.lr & (P | K | S | T); f.lr = raw; });
  if (g.shk > 0) g.shk *= 0.86, g.shk < 0.5 && (g.shk = 0);
  if (g.fz > 0) { g.fz--; return; }
  if (g.stop > 0) { g.stop--; return; }
  if (g.slow > 0) { g.slow--; if (g.slow % 2) return; }
  const live = g.ph === 'fight';
  g.f.forEach((f, i) => { f.pin = f.in; f.in = live ? inp[i] : 0; });
  const [a, b] = g.f;
  upd(a, b); upd(b, a);
  checkAtk(a, b); checkAtk(b, a);
  updProj();
  // empuje entre cuerpos
  if (a.st !== 'thrown' && b.st !== 'thrown' && a.st !== 'throw' && b.st !== 'throw' && Math.abs(a.y - b.y) < 90) {
    const dx = b.x - a.x, md = 26 * (szOf(a) + szOf(b));
    if (Math.abs(dx) < md) {
      const s = dx === 0 ? (a.face > 0 ? 1 : -1) : Math.sign(dx), push = (md - Math.abs(dx)) / 2;
      a.x -= s * push; b.x += s * push;
    }
  }
  for (const f of g.f) f.x = Math.max(32, Math.min(W - 32, f.x));
  if (g.prac) {
    if (a.cmbT === 0 && ['stand', 'crouch'].includes(b.st)) b.hp = Math.min(100, b.hp + 1.5);
    a.mt = Math.min(100, a.mt + 0.4);
  }
  // fases
  g.pt++;
  if (g.ph === 'intro') {
    if (g.pt === 2) ev('say', g.wins[0] === 1 && g.wins[1] === 1 ? 'Ronda final' : 'Ronda ' + g.rd);
    if (g.pt === 78) { ev('say', '¡A pelear!'); ev('snd', 'gong'); }
    if (g.pt >= 110) { g.ph = 'fight'; g.pt = 0; }
  } else if (g.ph === 'fight') {
    if (!g.prac && --g.tm <= 0) { g.tm = 0; g.ph = 'time'; g.pt = 0; ev('say', '¡Tiempo!'); }
  } else if (g.ph === 'ko' || g.ph === 'time') {
    const w = g.ph === 'ko' ? (a.hp <= 0 ? (b.hp <= 0 ? -1 : 1) : 0) : (a.hp === b.hp ? -1 : a.hp > b.hp ? 0 : 1);
    if (g.pt === 120 && w >= 0 && g.f[w].hp >= 100) ev('say', '¡Perfecto!');
    if (g.pt >= 100 && w >= 0 && ['stand', 'crouch', 'land'].includes(g.f[w].st)) { g.f[w].st = 'win'; g.f[w].t = 0; }
    if (g.pt >= 210) endRound();
  } else if (g.ph === 'over') {
    const w = g.f[g.win];
    if (['stand', 'crouch', 'land'].includes(w.st)) { w.st = 'win'; w.t = 0; }
    if (g.pt === 170) g.done = 1;
  }
}

// ---------- CPU ----------
function aiNew(lvl) { return { q: [], lvl }; }
function aiStep(A, f, o) {
  const g = G;
  if (g.ph !== 'fight') { A.q = []; return 0; }
  if (A.q.length) { const h = A.q[0]; const b = h[0]; if (--h[1] <= 0) A.q.shift(); return b; }
  const lv = A.lvl, r = Math.random();
  const fw = f.face > 0 ? R : L, bk = f.face > 0 ? L : R;
  const d = Math.abs(o.x - f.x), ch = CH[f.c];
  const q = (...a) => { A.q.push(...a); };
  const wait = Math.max(3, 18 - lv * 2);
  if (!['stand', 'crouch', 'land', 'block'].includes(f.st)) { q([f.st === 'jump' && d < 110 ? K : 0, 3]); return 0; }
  const om = o.st === 'atk' ? getMv(o) : null;
  const threat = (om && d < 180) || g.pj.some(p => p.o !== f.i && (f.x - p.x) * p.dir > 0 && Math.abs(p.x - f.x) < 240);
  if (threat && r < 0.2 + lv * 0.085) {
    const low = om && om.h === 'low';
    if (!om && r < 0.12 && lv > 3) q([U | fw, 4], [0, 20]);
    else q([bk | B | (low ? D : 0), 16]);
    return 0;
  }
  if ((o.st === 'jump' || (o.st === 'atk' && o.y < -30)) && d < 190 && r < 0.15 + lv * 0.07) {
    if (ch.sp === 'uppr' && f.mt >= 35) q([S, 2], [0, 8]); else q([fw | K, 2], [0, 10]);
    return 0;
  }
  if (f.mt >= 100 && r < 0.05 + lv * 0.02 && d < (ch.sp === 'proj' ? 600 : ch.sp === 'grab' ? 140 : 260)) { q([S, 2], [0, 6]); return 0; }
  if (d > 230) {
    if (ch.sp === 'proj' && f.mt >= 35 && r < 0.3) q([S, 2], [0, 14]);
    else if (ch.sp === 'rush' && f.mt >= 35 && r < 0.12 && d < 330) q([S, 2], [0, 8]);
    else if (r < 0.1) q([U | fw, 3], [0, 14], [K, 2], [0, 18]);
    else q([fw, 10 + (Math.random() * 20 | 0)]);
    return 0;
  }
  if (d > 95) {
    if (r < 0.55) q([fw, 6 + (Math.random() * 10 | 0)]);
    else if (r < 0.65) q([U | fw, 3], [0, 12], [K, 2], [0, 16]);
    else if (r < 0.75) q([fw | K, 2], [0, 12]);
    else if (ch.sp === 'grab' && f.mt >= 35 && r < 0.85 && d < 120) q([S, 2], [0, 10]);
    else q([0, wait]);
    return 0;
  }
  const pick = Math.random();
  if (pick < 0.22) q([P, 2], [0, 5], [P, 2], [0, 5], [K, 2], [0, 18]);
  else if (pick < 0.36) q([P, 2], [0, 12]);
  else if (pick < 0.48) q([K, 2], [0, 14]);
  else if (pick < 0.58) q([D, 3], [D | K, 2], [D, 18]);
  else if (pick < 0.65) q([D, 3], [D | P, 2], [D, 8]);
  else if (pick < 0.73) q([T, 2], [0, 18]);
  else if (pick < 0.8 && f.mt >= 35 && ch.sp !== 'proj') q([S, 2], [0, 12]);
  else if (pick < 0.9) q([bk | B, 14]);
  else q([bk, 12]);
  q([0, Math.max(0, wait - 6)]);
  return 0;
}

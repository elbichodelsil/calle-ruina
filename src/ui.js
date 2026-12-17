'use strict';
// ================= CALLE RUINA · interfaz, controles, sonido, online =================
const $ = id => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d');
let SC = 1;
const TOUCH = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

// ---------- Pantalla ----------
function resize() {
  const vw = innerWidth, vh = innerHeight, s = Math.min(vw / W, vh / H), dpr = Math.min(2.5, devicePixelRatio || 1);
  const cw = Math.round(W * s), ch = Math.round(H * s);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  cv.style.left = ((vw - cw) / 2 | 0) + 'px'; cv.style.top = ((vh - ch) / 2 | 0) + 'px';
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  SC = cv.width / W;
  const hb = $('hudb'); hb.style.left = (vw / 2 - 22) + 'px'; hb.style.top = ((vh - ch) / 2 + ch * 0.145) + 'px';
  $('rotate').classList.toggle('on', TOUCH && vh > vw && !APP.rotOk);
  layoutTouch();
}

// ---------- Estado de la app ----------
const APP = { mode: 'demo', fight: false, paused: false, names: ['', ''], ai: [null, null], arc: null, sel: null, stage: 0, last: null, rotOk: false, onHost: false };
function show(id) {
  document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id));
  const first = id && $(id) && $(id).querySelector('button:not([disabled])');
  if (first && !TOUCH) setTimeout(() => first.focus({ preventScroll: true }), 30);
  $('touch').classList.toggle('on', !id && APP.fight && TOUCH && APP.mm !== 'demo');
  $('hudb').classList.toggle('on', !id && APP.fight && APP.mm !== 'demo' && APP.mm !== 'online');
  APP.screen = id;
}

// ---------- Entrada ----------
const KEYS = new Set();
const MAP1 = { KeyA: L, KeyD: R, KeyW: U, KeyS: D, KeyF: P, KeyG: K, KeyH: B, KeyR: S, KeyT: T };
const MAP2 = { ArrowLeft: L, ArrowRight: R, ArrowUp: U, ArrowDown: D, KeyJ: P, KeyK: K, KeyL: B, KeyI: S, KeyO: T,
  Numpad1: P, Numpad2: K, Numpad3: B, Numpad4: S, Numpad5: T };
function kb(map) { let b = 0; for (const k of KEYS) if (map[k]) b |= map[k]; return b; }
const TB = [0, 0], LATCH = [0, 0];
const ACT = P | K | B | S | T;
function latchKey(code) {
  if (APP.mm === 'vs') { LATCH[0] |= (MAP1[code] | 0) & ACT; LATCH[1] |= (MAP2[code] | 0) & ACT; }
  else LATCH[0] |= ((MAP1[code] | 0) | (MAP2[code] | 0)) & ACT;
}
const PADB = [0, 0];
function pollPads() {
  PADB[0] = PADB[1] = 0;
  const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
  pads.slice(0, 2).forEach((p, i) => {
    let b = 0; const bt = j => p.buttons[j] && p.buttons[j].pressed, ax = p.axes;
    if (bt(14) || ax[0] < -.45) b |= L; if (bt(15) || ax[0] > .45) b |= R;
    if (bt(12) || ax[1] < -.55) b |= U; if (bt(13) || ax[1] > .5) b |= D;
    if (bt(0)) b |= P; if (bt(1)) b |= K; if (bt(2)) b |= T; if (bt(3)) b |= S;
    if (bt(4) || bt(5) || bt(6) || bt(7)) b |= B;
    PADB[i] = b;
    if (bt(9) && !p._st && APP.fight) togglePause(); p._st = bt(9);
  });
}
function clean(b) { if ((b & L) && (b & R)) b &= ~(L | R); if ((b & U) && (b & D)) b &= ~U; return b; }
function localBits(i) {
  if (APP.mode === 'vs') return clean(i ? kb(MAP2) | TB[1] | PADB[1] : kb(MAP1) | TB[0] | PADB[0]);
  return clean(kb(MAP1) | kb(MAP2) | TB[0] | PADB[0] | PADB[1]);
}
addEventListener('keydown', e => {
  audioInit();
  if (e.repeat && APP.fight) { e.preventDefault(); return; }
  KEYS.add(e.code); latchKey(e.code);
  if (APP.fight && !APP.screen && (MAP1[e.code] || MAP2[e.code])) e.preventDefault();
  if (e.code === 'Escape' || e.code === 'KeyP') { if (APP.fight && APP.mm !== 'demo') { togglePause(); e.preventDefault(); return; } if (APP.screen) backKey(); }
  if (e.code === 'KeyM') toggleMute();
  if (APP.screen) menuKey(e);
});
addEventListener('keyup', e => KEYS.delete(e.code));
addEventListener('blur', () => { KEYS.clear(); TB[0] = TB[1] = 0; });

function menuKey(e) {
  const scr = APP.screen;
  if (scr === 's-select') return selKey(e);
  if (scr === 's-stage') return stKey(e);
  if (scr === 's-vs') { if (['Enter', 'Space', 'KeyF', 'KeyJ'].includes(e.code)) vsGo(); return; }
  const btns = [...$(scr).querySelectorAll('button')].filter(b => b.offsetParent);
  if (!btns.length) return;
  let i = btns.indexOf(document.activeElement);
  if (['ArrowDown', 'KeyS', 'ArrowRight'].includes(e.code)) { i = (i + 1) % btns.length; btns[i].focus(); e.preventDefault(); }
  if (['ArrowUp', 'KeyW', 'ArrowLeft'].includes(e.code)) { i = (i - 1 + btns.length) % btns.length; btns[i].focus(); e.preventDefault(); }
  if (['KeyF', 'KeyJ'].includes(e.code) && document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.click();
}
function backKey() {
  const b = { 's-select': 'selBack', 's-stage': 'stBack', 's-online': 'onBack', 's-help': 'hpBack', 's-pause': 'psGo' }[APP.screen];
  if (b) $(b).click();
}

// ---------- Táctil ----------
function buildTouch(split) {
  const t = $('touch'); t.innerHTML = ''; t.dataset.split = split ? 1 : 0;
  const sides = split ? [0, 1] : [0];
  for (const p of sides) {
    const st = document.createElement('div'); st.className = 'stick'; st.dataset.p = p; st.innerHTML = '<div class="knob"></div>'; t.appendChild(st);
    const lab = { P: 'PUÑO', K: 'PATADA', B: 'BLOQ', S: 'ESP', T: 'AGARRE' };
    for (const b of ['P', 'K', 'B', 'S', 'T']) { const e = document.createElement('div'); e.className = 'tb'; e.dataset.b = b; e.dataset.p = p; e.textContent = lab[b]; t.appendChild(e); }
  }
  t.querySelectorAll('.stick').forEach(stickBind);
  const bit = { P, K, B, S, T };
  t.querySelectorAll('.tb').forEach(e => {
    const p = +e.dataset.p, b = bit[e.dataset.b];
    const dn = ev => { ev.preventDefault(); audioInit(); try { e.setPointerCapture(ev.pointerId); } catch (_) {} TB[p] |= b; LATCH[p] |= b; e.classList.add('dn'); if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {} };
    const up = () => { TB[p] &= ~b; e.classList.remove('dn'); };
    e.addEventListener('pointerdown', dn); e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); e.addEventListener('lostpointercapture', up);
  });
  layoutTouch();
}
function stickBind(st) {
  const p = +st.dataset.p, knob = st.firstChild; let id = null;
  const set = ev => {
    const r = st.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, rad = r.width / 2;
    let dx = ev.clientX - cx, dy = ev.clientY - cy; const m = Math.hypot(dx, dy);
    if (m > rad) { dx *= rad / m; dy *= rad / m; }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    let b = 0; const dz = rad * .3;
    if (dx > dz) b |= R; if (dx < -dz) b |= L; if (dy < -dz * 1.3) b |= U; if (dy > dz) b |= D;
    TB[p] = (TB[p] & ~(L | R | U | D)) | b;
  };
  st.addEventListener('pointerdown', ev => { ev.preventDefault(); audioInit(); id = ev.pointerId; try { st.setPointerCapture(id); } catch (_) {} set(ev); });
  st.addEventListener('pointermove', ev => { if (ev.pointerId === id) set(ev); });
  const end = ev => { if (ev.pointerId !== id) return; id = null; knob.style.transform = ''; TB[p] &= ~(L | R | U | D); };
  st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end); st.addEventListener('lostpointercapture', end);
}
function layoutTouch() {
  const t = $('touch'); if (!t.firstChild) return;
  const vw = innerWidth, vh = innerHeight, split = t.dataset.split === '1';
  const u = Math.min(vh, vw * .6) / 100;
  const side = Math.max(0, (vw - vh * 16 / 9) / 2);           // franjas negras laterales
  const m = 2.5 * u + (split ? 0 : side * .25);
  const place = (e, x, y, s) => { e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.width = e.style.height = s + 'px'; };
  const ss = (split ? 28 : 36) * u, bs = (split ? 12.5 : 16.5) * u, g = bs * 1.1, by = vh - 4 * u - bs;
  // columna/fila de cada botón contando desde el borde exterior del grupo
  const POS = { K: [0, 0], P: [1, 0], B: [2, 0], S: [.5, 1], T: [1.5, 1] };
  t.querySelectorAll('.stick').forEach(st => { const p = +st.dataset.p; place(st, p ? vw - m - ss : m, vh - ss - 4 * u, ss); });
  t.querySelectorAll('.tb').forEach(e => {
    const p = +e.dataset.p, [col, row] = POS[e.dataset.b];
    let x;
    if (!split) x = vw - m - bs - col * g;                     // 1 jugador: botones a la derecha
    else if (p === 0) x = m + ss + 2 * u + (2 - col) * g;       // J1: junto a su joystick
    else x = vw - m - ss - 2 * u - bs - (2 - col) * g;          // J2: espejo
    place(e, x, by - row * g, bs);
    e.style.fontSize = (bs * .2) + 'px';
  });
}

// ---------- Sonido ----------
let AC = null, MAS = null, MUS = null, NB = null, MUTE = false;
try { MUTE = localStorage.getItem('cr-mute') === '1'; } catch (_) {}
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; }
  MAS = AC.createGain(); MAS.gain.value = MUTE ? 0 : .7; MAS.connect(AC.destination);
  MUS = AC.createGain(); MUS.gain.value = .22; MUS.connect(MAS);
  NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  setInterval(musicTick, 40);
}
function toggleMute() { MUTE = !MUTE; try { localStorage.setItem('cr-mute', MUTE ? '1' : '0'); } catch (_) {} if (MAS) MAS.gain.value = MUTE ? 0 : .7; $('mute').textContent = MUTE ? '♪ OFF' : '♪ ON'; if (MUTE && window.speechSynthesis) speechSynthesis.cancel(); }
$('mute').textContent = MUTE ? '♪ OFF' : '♪ ON';
$('mute').onclick = () => { audioInit(); toggleMute(); };
function tone(type, f0, f1, dur, vol, when, dest) {
  const t = (when || AC.currentTime), o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(dest || MAS); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, vol, ftype, f0, f1, when, dest) {
  const t = (when || AC.currentTime), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; f.type = ftype; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest || MAS); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
function sfx(n) {
  if (!AC || MUTE || APP.mm === 'demo') return;
  switch (n) {
    case 'hit': noise(.09, .5, 'lowpass', 2200); tone('sine', 140, 60, .12, .6); break;
    case 'hvy': noise(.16, .7, 'lowpass', 1500, 300); tone('sine', 110, 40, .2, .9); break;
    case 'block': tone('square', 1100, 700, .05, .15); noise(.05, .3, 'highpass', 3000); break;
    case 'whoosh': case 'throwp': noise(.12, .18, 'bandpass', 500, 2400); break;
    case 'jump': tone('sine', 260, 520, .08, .15); break;
    case 'special': tone('sawtooth', 180, 900, .25, .14); noise(.2, .15, 'bandpass', 800, 3000); break;
    case 'super': tone('sawtooth', 110, 880, .7, .16); tone('sawtooth', 165, 1320, .7, .1); noise(.7, .25, 'bandpass', 300, 4000); break;
    case 'ko': tone('sine', 70, 28, 1, 1); noise(.6, .6, 'lowpass', 900, 100); break;
    case 'thud': tone('sine', 90, 40, .2, .7); noise(.12, .3, 'lowpass', 600); break;
    case 'grab': tone('square', 220, 160, .12, .15); break;
    case 'laser': tone('square', 1400, 300, .22, .12); tone('sawtooth', 900, 200, .22, .06); break;
    case 'gong': [300, 452, 610, 790].forEach((f, i) => tone('sine', f, f * .98, 1.4, .25 / (i + 1))); break;
    case 'ui': tone('square', 660, 880, .05, .06); break;
  }
}
// música callejera procedimental (trap lento en La menor)
let mStep = 0, mNext = 0;
const BASS = [55, 55, 43.65, 49], ARP = [220, 261.6, 329.6, 392, 440, 392, 329.6, 261.6];
function musicTick() {
  if (!AC || MUTE) return;
  const spb = 60 / 84 / 4;
  if (mNext < AC.currentTime) mNext = AC.currentTime + .05;
  while (mNext < AC.currentTime + .15) {
    const s = mStep % 16, bar = (mStep >> 4) % 4, t = mNext, fight = APP.fight && APP.mm !== 'demo';
    if ([0, 7, 10].includes(s)) { tone('sine', 150, 42, .35, .9, t, MUS); }
    if (s === 4 || s === 12) { noise(.18, .45, 'bandpass', 1800, 900, t, MUS); tone('triangle', 220, 160, .08, .25, t, MUS); }
    if (s % 2 === 0 || (fight && bar === 3 && s > 11)) noise(.03, .12, 'highpass', 7000, 0, t, MUS);
    if (s === 0 || s === 10) tone('sine', BASS[bar], BASS[bar] * .97, s ? .5 : .9, .55, t, MUS);
    if (s % 4 === 2 && (fight || bar % 2)) tone('triangle', ARP[(mStep >> 2) % 8] * (bar === 2 ? 1.2 : 1), 0, .22, .07, t, MUS);
    mStep++; mNext += spb;
  }
}
let VOICE = null;
function say(txt) {
  if (MUTE || APP.mm === 'demo' || !window.speechSynthesis) return;
  try {
    if (!VOICE) VOICE = speechSynthesis.getVoices().find(v => /^es(-|_)ES/i.test(v.lang)) || speechSynthesis.getVoices().find(v => /^es/i.test(v.lang)) || null;
    const u = new SpeechSynthesisUtterance(txt); u.lang = 'es-ES'; if (VOICE) u.voice = VOICE; u.rate = 1.05; u.pitch = .75; u.volume = .9;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (_) {}
}
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { VOICE = null; };

function handleEv(list) {
  for (const e of list) {
    if (e[0] === 'snd') sfx(e[1]);
    else if (e[0] === 'fx') fxSpawn(e[1], e[2], e[3], e[4]);
    else if (e[0] === 'say') say(e[1]);
    else if (e[0] === 'txt' && G) TXT.push({ s: e[2], x: Math.max(120, Math.min(W - 120, G.f[e[1]].x)), y: FL - 250, l: 60, col: e[1] ? '#5cd1ff' : '#ff5c8a' });
  }
}

// ---------- Bucle principal ----------
let acc = 0, lastT = 0;
function simFrame() {
  const mm = APP.mm;
  const inp = [0, 1].map(i => APP.ai[i] ? aiStep(APP.ai[i], G.f[i], G.f[1 - i]) : i === 1 && mm === 'online' ? NET.inBits | NET.latch : localBits(i) | LATCH[i]);
  LATCH[0] = LATCH[1] = 0; NET.latch = 0;
  if (mm === 'prac') inp[1] = 0;
  EV = [];
  step(inp);
  handleEv(EV);
  if (mm === 'online' && NET.role === 'host') netSend({ t: 'g', g: G, e: EV });
  if (G.done) { G.done = 0; matchEnd(G.win); }
}
function loop(ts) {
  requestAnimationFrame(loop);
  const dt = Math.min(100, ts - lastT); lastT = ts;
  pollPads();
  if (APP.fight && G) {
    if (APP.mm === 'online' && NET.role === 'guest') {
      const b = localBits(0) | LATCH[0]; LATCH[0] = 0; if (b !== NET.sent || ++NET.hb > 20) { netSend({ t: 'i', b }); NET.sent = b; NET.hb = 0; }
    } else if (!APP.paused) {
      acc += dt;
      let n = 0; while (acc >= 1000 / 60 && n++ < 4) { simFrame(); acc -= 1000 / 60; }
      if (n >= 4) acc = 0;
    }
  }
  if (G) { ctx.setTransform(SC, 0, 0, SC, 0, 0); render(ctx, SC, APP.names); }
  if (APP.screen === 's-select') drawPreviews(ts);
}

// ---------- Partidas ----------
function startMatch(c1, c2, stage, o = {}) {
  newGame(c1, c2, stage, o);
  PARTS = []; TXT = []; HPV[0] = HPV[1] = 100;
  APP.names = [CH[c1].n, o.sh2 ? 'Sombra Templaria' : CH[c2].n];
  APP.ai = [o.ai1 != null ? aiNew(o.ai1) : null, o.ai2 != null ? aiNew(o.ai2) : null];
  APP.last = { c1, c2, stage, o };
  APP.fight = true; APP.paused = false; acc = 0; APP.mm = APP.mode; LATCH[0] = LATCH[1] = 0;
  if (APP.mode !== 'demo') buildTouch(APP.mode === 'vs');
  show(null);
}
function demo() {
  APP.mode = 'demo';
  const a = Math.random() * 8 | 0; let b = Math.random() * 8 | 0; if (b === a) b = (a + 3) % 8;
  startMatch(a, b, Math.random() * 7 | 0, { ai1: 5, ai2: 5 });
  show('s-title');
}
function toTitle() {
  if (NET.conn || NET.peer) netClose();
  APP.arc = null; demo();
}
function togglePause() {
  if (APP.mm === 'online' || APP.mm === 'demo') return;
  APP.paused = !APP.paused; KEYS.clear(); TB[0] = TB[1] = 0;
  show(APP.paused ? 's-pause' : null);
}
$('bPause').onclick = togglePause;
$('psGo').onclick = () => { APP.paused = false; show(null); };
$('psRe').onclick = () => { const l = APP.last; startMatch(l.c1, l.c2, l.stage, l.o); };
$('psHelp').onclick = () => { APP.helpBack = 's-pause'; show('s-help'); };
$('psOut').onclick = toTitle;
$('hpBack').onclick = () => show(APP.helpBack || 's-title');

function matchEnd(w) {
  const m = APP.mm;
  if (m === 'demo') { if (APP.screen === 's-title') return demo(); const md = APP.mode, sc = APP.screen; demo(); APP.mode = md; show(sc); return; }
  APP.fight = false;
  if (m === 'arcade') return arcadeEnd(w);
  if (m === 'online') { if (NET.role === 'host') netSend({ t: 'end', w }); return onlineEnd(w); }
  const l = APP.last, wc = w ? l.c2 : l.c1;
  result(`¡${CH[wc].n} gana!`, wc, CH[wc].q[Math.random() * 3 | 0], [
    ['Revancha', () => startMatch(l.c1, l.c2, l.stage, l.o)],
    ['Cambiar luchadores', () => (m === 'vs' ? goVs() : goPrac())],
    ['Menú', toTitle, 'alt'],
  ]);
}
function result(title, ci, quote, btns, shadow) {
  $('rsT').textContent = title;
  const img = $('rsI'); img.src = FACES[CH[ci].f]; img.className = shadow ? 'shadowimg' : '';
  $('rsP').textContent = quote ? '«' + quote + '»' : '';
  const b = $('rsB'); b.innerHTML = '';
  btns.forEach(([t, fn, cls]) => { const e = document.createElement('button'); e.textContent = t; if (cls) e.className = cls; e.onclick = () => { sfx('ui'); fn(); }; b.appendChild(e); });
  show('s-res');
}
function story(title, ci, p1, p2, btns, shadow) {
  $('stT').textContent = title;
  const img = $('stI'); img.src = FACES[CH[ci].f]; img.className = shadow ? 'shadowimg' : '';
  $('stP').textContent = p1; $('stP2').textContent = p2 || '';
  const b = $('stBtns'); b.innerHTML = '';
  btns.forEach(([t, fn, cls]) => { const e = document.createElement('button'); e.textContent = t; if (cls) e.className = cls; e.onclick = () => { sfx('ui'); fn(); }; b.appendChild(e); });
  show('s-story');
}
let vsTimer = 0, vsNext = null;
function vsScreen(c1, c2, stage, quote, next, shadow) {
  $('vs1').src = FACES[CH[c1].f]; $('vs2').src = FACES[CH[c2].f]; $('vs2').className = shadow ? 'shadowimg' : '';
  $('vsn1').textContent = CH[c1].n; $('vsn2').textContent = shadow ? 'Sombra Templaria' : CH[c2].n;
  $('vsq').textContent = quote; $('vss').textContent = STG[stage].n;
  vsNext = next; clearTimeout(vsTimer); vsTimer = setTimeout(vsGo, 3600);
  show('s-vs'); sfx('gong');
}
function vsGo() { clearTimeout(vsTimer); const n = vsNext; vsNext = null; if (n) n(); }
$('s-vs').addEventListener('pointerdown', vsGo);
function banter(a, b) { const s = STORY.banter[Math.random() * STORY.banter.length | 0]; return CH[a].n + ': «' + s.replace('{B}', CH[b].n).replace('{A}', CH[a].n) + '»'; }

// ----- Arcade (historia) -----
function goArcade() { APP.mode = 'arcade'; selStart(1, 'Historia: elige luchador', picks => {
  const c = picks[0], order = [0, 1, 2, 3, 4, 5, 6, 7].filter(i => i !== c).sort(() => Math.random() - .5);
  const stages = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5);
  APP.arc = { c, order, stages, idx: 0 };
  story('Torneo Calle Ruina', c, STORY.intro, CH[c].bio, [['¡Vamos!', arcadeNext]]);
}); }
function arcadeNext() {
  const a = APP.arc, boss = a.idx >= 7;
  const opp = boss ? a.c : a.order[a.idx], stage = boss ? 6 : a.stages[a.idx % 6];
  const go = () => vsScreen(a.c, opp, stage, boss ? 'Sombra Templaria: «Soy todo lo que temes de ti.»' : banter(opp, a.c),
    () => { APP.mode = 'arcade'; startMatch(a.c, opp, stage, { ai2: Math.min(7, 1 + a.idx), sh2: boss ? 1 : 0 }); }, boss);
  if (boss) story('El castillo', a.c, STORY.boss, '', [['Entrar', go]], true);
  else go();
}
function arcadeEnd(w) {
  const a = APP.arc;
  if (w === 0) {
    if (a.idx >= 7) {
      return story('¡' + CH[a.c].n + ', Rey de la Ponfe!', a.c, CH[a.c].end, 'Gracias por jugar a Calle Ruina.', [['Volver al menú', toTitle]]);
    }
    a.idx++;
    const left = 8 - a.idx;
    result(`¡Victoria! (${a.idx}/8)`, a.c, CH[a.c].q[Math.random() * 3 | 0], [[left === 1 ? 'Ir al castillo' : `Siguiente rival (${left} más)`, arcadeNext]]);
  } else {
    const opp = a.idx >= 7 ? a.c : a.order[a.idx];
    result('Has perdido...', opp, a.idx >= 7 ? 'Vuelve cuando seas digno.' : CH[opp].q[Math.random() * 3 | 0], [['Continuar', arcadeNext], ['Abandonar', toTitle, 'alt']], a.idx >= 7);
  }
}
// ----- 2 jugadores -----
function goVs() { APP.mode = 'vs'; selStart(2, 'Elige luchadores', picks => stageStart(s => vsScreen(picks[0], picks[1], s, banter(picks[0], picks[1]), () => { APP.mode = 'vs'; startMatch(picks[0], picks[1], s); }), () => goVs())); }
// ----- práctica -----
function goPrac() { APP.mode = 'prac'; selStart(2, 'Práctica: tú y tu muñeco', picks => stageStart(s => { APP.mode = 'prac'; startMatch(picks[0], picks[1], s, { prac: 1 }); }, () => goPrac())); }

document.querySelectorAll('#s-title [data-a]').forEach(b => b.onclick = () => {
  audioInit(); sfx('ui');
  const a = b.dataset.a;
  if (a === 'arcade') goArcade(); else if (a === 'vs') goVs(); else if (a === 'prac') goPrac();
  else if (a === 'online') goOnline(); else if (a === 'help') { APP.helpBack = 's-title'; show('s-help'); }
  tryFullscreen();
});
function tryFullscreen() {
  if (!TOUCH || document.fullscreenElement) return;
  const el = document.documentElement;
  try { const p = el.requestFullscreen && el.requestFullscreen({ navigationUI: 'hide' }); if (p && p.then) p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (_) {}
}

// ---------- Selección de personaje ----------
const GRID = $('grid');
CH.forEach((c, i) => { const d = document.createElement('div'); d.className = 'card'; d.dataset.i = i; d.innerHTML = `<img alt="" src="${FACES[c.f]}"><span></span>`; d.lastChild.textContent = c.n; GRID.appendChild(d); });
const PVF = [newFighter(0, 0), newFighter(1, 1)];
function selStart(need, title, done, opts = {}) {
  APP.sel = { need, cur: 0, cursor: [0, need === 2 ? 1 : 0], picks: [], done, remote: opts.remote, rpick: null, back: opts.back || toTitle };
  $('selT').textContent = title;
  $('pv2').style.visibility = need === 2 || opts.remote ? 'visible' : 'hidden';
  selRender(); show('s-select');
}
function selRender() {
  const s = APP.sel;
  GRID.querySelectorAll('.card').forEach((e, i) => {
    e.classList.toggle('c1', !!(s.cursor[0] === i && (s.remote || s.cur === 0) && s.picks.length < 1));
    e.classList.toggle('c2', !!(s.need === 2 && s.cur === 1 && s.cursor[1] === i && s.picks.length < 2));
    e.classList.toggle('lock1', s.picks[0] === i);
    e.classList.toggle('lock2', !!(s.need === 2 ? s.picks[1] === i : s.rpick === i));
  });
  const pv = (el, ci, wait) => {
    el.classList.toggle('wait', !!wait);
    if (ci == null) { el.querySelector('h3').textContent = '...'; el.querySelector('.tag').textContent = 'Eligiendo'; el.querySelector('.inf').textContent = ''; return; }
    const c = CH[ci]; el.querySelector('h3').textContent = c.n; el.querySelector('.tag').textContent = c.tt;
    el.querySelector('.inf').textContent = c.style + ' · Especial: ' + c.spN + ' · Súper: ' + c.suN;
  };
  const c1 = s.picks[0] != null ? s.picks[0] : s.cursor[0];
  pv($('pv1'), c1, false); PVF[0].c = c1;
  if (s.remote) { pv($('pv2'), s.rpick, s.rpick == null); if (s.rpick != null) PVF[1].c = s.rpick; }
  else if (s.need === 2) { const c2 = s.picks[1] != null ? s.picks[1] : s.cur === 1 ? s.cursor[1] : null; pv($('pv2'), c2, s.cur === 0); if (c2 != null) PVF[1].c = c2; }
  $('selOk').textContent = s.need === 2 ? (s.cur === 0 ? '¡Elegir! (J1)' : '¡Elegir! (J2)') : '¡Elegir!';
  $('selOk').disabled = s.picks.length >= s.need;
}
function drawPreviews(ts) {
  ['pv1', 'pv2'].forEach((id, i) => {
    const c = $(id).querySelector('canvas'), k = c.getContext('2d'), f = PVF[i];
    if ($(id).style.visibility === 'hidden') return;
    f.t = (ts / 16.7) | 0; f.face = i ? -1 : 1; f.st = (APP.sel && APP.sel.picks[i] != null) ? 'win' : 'stand'; f.in = 0;
    k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, c.width, c.height);
    k.save(); k.translate(110, 226); k.scale(f.face * .9, .9); drawBody(k, f, f.face); k.restore();
  });
}
GRID.addEventListener('pointerdown', e => {
  const card = e.target.closest('.card'); if (!card) return;
  const s = APP.sel, i = +card.dataset.i; audioInit();
  if (s.picks.length >= s.need) return;
  if (s.cursor[s.cur] === i && e.pointerType !== 'mouse') return selPick();
  s.cursor[s.cur] = i; sfx('ui'); selRender();
});
let LASTPT = 'mouse';
addEventListener('pointerdown', e => { LASTPT = e.pointerType; }, true);
GRID.addEventListener('dblclick', e => { if (LASTPT === 'mouse' && e.target.closest('.card')) selPick(); });
function selPick() {
  const s = APP.sel; if (s.picks.length >= s.need) return;
  s.picks.push(s.cursor[s.cur]); sfx('special');
  if (s.need === 2 && s.cur === 0) s.cur = 1;
  selRender();
  if (s.picks.length >= s.need) setTimeout(() => s.done(s.picks), 350);
}
function selKey(e) {
  const s = APP.sel; if (s.picks.length >= s.need) return;
  const mv = (i, d) => { s.cursor[i] = (s.cursor[i] + d + 8) % 8; sfx('ui'); selRender(); };
  const p = s.need === 2 && s.cur === 1 ? 1 : 0;
  const c = e.code;
  const lft = p ? ['ArrowLeft'] : ['KeyA', 'ArrowLeft'], rgt = p ? ['ArrowRight'] : ['KeyD', 'ArrowRight'], up = p ? ['ArrowUp'] : ['KeyW', 'ArrowUp'], dn = p ? ['ArrowDown'] : ['KeyS', 'ArrowDown'];
  if (lft.includes(c)) mv(s.cur, -1); else if (rgt.includes(c)) mv(s.cur, 1); else if (up.includes(c) || dn.includes(c)) mv(s.cur, 4);
  else if (['Enter', 'Space', 'KeyF', 'KeyJ', 'Numpad1'].includes(c)) { e.preventDefault(); selPick(); }
}
$('selOk').onclick = () => selPick();
$('selBack').onclick = () => { const s = APP.sel; if (s.picks.length && !s.remote) { s.picks.pop(); s.cur = s.picks.length; selRender(); } else s.back(); };

// ---------- Escenarios ----------
const SG = $('sgrid');
let ST = null;
function buildStageGrid() {
  SG.innerHTML = '';
  STG.forEach((s, i) => {
    const d = document.createElement('div'); d.className = 'st'; d.dataset.i = i;
    const c = document.createElement('canvas'); c.width = 320; c.height = 180; const k = c.getContext('2d'); k.scale(320 / W, 180 / H); s.bg(k);
    d.appendChild(c); const sp = document.createElement('span'); sp.textContent = s.n; d.appendChild(sp); SG.appendChild(d);
  });
}
function stageStart(done, back) { ST = { i: ST ? ST.i : 0, done, back }; stRender(); show('s-stage'); }
function stRender() { SG.querySelectorAll('.st').forEach((e, i) => e.classList.toggle('on', i === ST.i)); }
SG.addEventListener('pointerdown', e => { const d = e.target.closest('.st'); if (!d) return; const i = +d.dataset.i; if (ST.i === i && e.pointerType !== 'mouse') return $('stOk').click(); ST.i = i; sfx('ui'); stRender(); });
SG.addEventListener('dblclick', e => { if (LASTPT === 'mouse' && e.target.closest('.st')) $('stOk').click(); });
function stKey(e) {
  const c = e.code, n = STG.length;
  if (['ArrowLeft', 'KeyA'].includes(c)) ST.i = (ST.i - 1 + n) % n; else if (['ArrowRight', 'KeyD'].includes(c)) ST.i = (ST.i + 1) % n;
  else if (['ArrowUp', 'KeyW'].includes(c)) ST.i = (ST.i - 4 + n * 4) % n; else if (['ArrowDown', 'KeyS'].includes(c)) ST.i = (ST.i + 4) % n;
  else if (['Enter', 'Space', 'KeyF', 'KeyJ'].includes(c)) { e.preventDefault(); return $('stOk').click(); } else return;
  sfx('ui'); stRender();
}
$('stOk').onclick = () => { sfx('ui'); ST.done(ST.i); };
$('stRand').onclick = () => { ST.i = Math.random() * STG.length | 0; stRender(); sfx('ui'); setTimeout(() => ST.done(ST.i), 250); };
$('stBack').onclick = () => ST.back();

// ---------- Online (PeerJS, conexión directa entre navegadores) ----------
const NET = { latch: 0, role: null, peer: null, conn: null, inBits: 0, sent: -1, hb: 0, my: null, their: null, code: '' };
const PREFIX = 'calleruina-v1-';
const TEST = location.hash === '#bctest';
function rnd(k, v) { return typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 100) / 100 : v; }
function netSend(o) { try { if (NET.conn && NET.conn.open !== false) NET.conn.send(JSON.stringify(o, rnd)); } catch (_) {} }
function onStat(t, cls) { const e = $('onS'); e.textContent = t; e.className = 'stat ' + (cls || ''); }
function loadPeer() {
  if (window.Peer || TEST) return Promise.resolve();
  return new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js'; s.onload = ok; s.onerror = () => ko(new Error('net')); document.head.appendChild(s); });
}
function genCode() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 4; i++) s += a[Math.random() * a.length | 0]; return s; }
function netClose() {
  try { NET.conn && NET.conn.close(); } catch (_) {} try { NET.peer && NET.peer.destroy(); } catch (_) {}
  NET.conn = NET.peer = null; NET.role = null; NET.my = NET.their = null; NET.closing = true; setTimeout(() => NET.closing = false, 500);
}
// transporte de prueba entre pestañas del mismo navegador
function bcConn(role) {
  const ch = new BroadcastChannel('cr-test'); const h = {}; const me = Math.random();
  const c = { open: true, send: d => ch.postMessage({ me, d }), close: () => { ch.postMessage({ me, bye: 1 }); ch.close(); }, on: (n, f) => h[n] = f };
  ch.onmessage = e => { if (e.data.me === me) return; if (e.data.bye) return h.close && h.close(); if (e.data.hello) { if (role === 'host' && !c.ok) { c.ok = 1; ch.postMessage({ me, hello: 1 }); h.open && h.open(); } else if (role === 'guest' && !c.ok) { c.ok = 1; h.open && h.open(); } return; } h.data && h.data(e.data.d); };
  setTimeout(() => role === 'guest' && ch.postMessage({ me, hello: 1 }), 100);
  return c;
}
function goOnline() {
  APP.mode = 'online'; netClose();
  $('onA').style.display = 'flex'; $('onB').style.display = 'none';
  onStat('Juega contra un amigo desde otro móvil u ordenador. Uno crea la sala y le pasa el código al otro.');
  show('s-online');
}
$('onBack').onclick = toTitle;
$('onHost').onclick = async () => {
  audioInit();
  onStat('Conectando...');
  try { await loadPeer(); } catch (_) { return onStat('No se pudo cargar el modo online. Revisa tu conexión a internet.', 'bad'); }
  NET.role = 'host';
  const code = genCode(); NET.code = code;
  const url = location.origin + location.pathname + '?sala=' + code;
  $('onA').style.display = 'none'; $('onB').style.display = 'flex'; $('onC').textContent = code;
  $('onWa').href = 'https://wa.me/?text=' + encodeURIComponent('¡Te reto en Calle Ruina! Entra aquí: ' + url + '  (código ' + code + ')');
  $('onCopy').onclick = () => { try { navigator.clipboard.writeText(url).then(() => onStat('Enlace copiado. Pásaselo a tu colega.', 'ok')); } catch (_) { onStat(url); } };
  if (TEST) { setupConn(bcConn('host')); onStat('Sala de prueba creada. Esperando rival...'); return; }
  const peer = new Peer(PREFIX + code, { debug: 0 }); NET.peer = peer;
  peer.on('open', () => onStat('Sala creada. Esperando a que tu rival entre...'));
  peer.on('connection', c => { if (NET.conn) { c.close(); return; } setupConn(c); });
  peer.on('error', e => onStat(e.type === 'unavailable-id' ? 'Ese código ya existe, vuelve a crear la sala.' : 'Error de conexión (' + e.type + ').', 'bad'));
  peer.on('disconnected', () => { try { peer.reconnect(); } catch (_) {} });
};
$('onJoin').onclick = () => joinRoom($('onCode').value);
$('onCode').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') joinRoom($('onCode').value); });
async function joinRoom(code) {
  audioInit();
  code = (code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
  if (code.length !== 4) return onStat('El código tiene 4 letras o números.', 'bad');
  onStat('Buscando la sala ' + code + '...');
  try { await loadPeer(); } catch (_) { return onStat('No se pudo cargar el modo online. Revisa tu conexión a internet.', 'bad'); }
  NET.role = 'guest'; NET.code = code;
  if (TEST) { setupConn(bcConn('guest')); return; }
  const peer = new Peer({ debug: 0 }); NET.peer = peer;
  peer.on('open', () => setupConn(peer.connect(PREFIX + code, { reliable: true })));
  peer.on('error', e => onStat(e.type === 'peer-unavailable' ? 'No existe la sala ' + code + '. ¿Seguro que tu colega la ha creado?' : 'Error de conexión (' + e.type + ').', 'bad'));
}
function setupConn(c) {
  NET.conn = c;
  c.on('open', () => { onStat('¡Conectados!', 'ok'); NET.my = NET.their = null; onlineSelect(); });
  c.on('data', d => { try { onNet(typeof d === 'string' ? JSON.parse(d) : d); } catch (_) {} });
  c.on('close', netLost);
  c.on('error', netLost);
}
function netLost() {
  if (NET.closing || APP.mode !== 'online') return;
  netClose(); APP.fight = false;
  result('Conexión perdida', 0, 'Tu rival se ha desconectado.', [['Menú', toTitle]]);
}
function onlineSelect() {
  APP.mode = 'online'; APP.fight = false; NET.my = null; NET.their = null;
  selStart(1, NET.role === 'host' ? 'Online: elige luchador (J1)' : 'Online: elige luchador (J2)', picks => {
    NET.my = picks[0]; netSend({ t: 'pick', c: NET.my }); onlineCheck();
  }, { remote: true, back: toTitle });
}
function onlineCheck() {
  if (NET.my == null || NET.their == null) { if (NET.my != null) $('selT').textContent = 'Esperando a tu rival...'; return; }
  if (NET.role === 'host') stageStart(s => { const m = { t: 'start', c: [NET.my, NET.their], s }; netSend(m); onlineStart(m); }, () => {});
  else $('selT').textContent = 'Tu rival está eligiendo escenario...';
}
function onlineStart(m) {
  APP.mode = 'online'; NET.inBits = 0; NET.sent = -1;
  vsScreen(m.c[0], m.c[1], m.s, banter(m.c[0], m.c[1]), () => { APP.mode = 'online'; startMatch(m.c[0], m.c[1], m.s); });
}
function onlineEnd(w) {
  APP.fight = false;
  const l = APP.last, wc = w ? l.c2 : l.c1, me = NET.role === 'host' ? 0 : 1;
  const t = w === me ? '¡Has ganado!' : 'Has perdido...';
  const btns = NET.role === 'host'
    ? [['Revancha', () => { const m = { t: 'start', c: [l.c1, l.c2], s: l.stage }; netSend(m); onlineStart(m); }], ['Cambiar luchadores', () => { netSend({ t: 'sel' }); onlineSelect(); }], ['Salir', toTitle, 'alt']]
    : [['Salir', toTitle, 'alt']];
  result(t + ' · ' + CH[wc].n + ' gana', wc, NET.role === 'host' ? CH[wc].q[0] : 'Esperando al anfitrión...', btns);
}
function onNet(m) {
  if (m.t === 'i') { NET.inBits = m.b | 0; NET.latch |= m.b & ACT; }
  else if (m.t === 'pick') { NET.their = m.c; if (APP.sel) { APP.sel.rpick = m.c; selRender(); } onlineCheck(); }
  else if (m.t === 'start') onlineStart(m);
  else if (m.t === 'sel') onlineSelect();
  else if (m.t === 'g') { if (APP.screen === 's-vs') vsGo(); if (APP.fight && APP.mm === 'online') { G = m.g; handleEv(m.e || []); } }
  else if (m.t === 'end') { if (APP.fight && APP.mm === 'online') onlineEnd(m.w); }
}

// ---------- Arranque ----------
$('rotOk').onclick = () => { APP.rotOk = true; resize(); };
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 200));
addEventListener('pointerdown', () => audioInit(), { once: true });
document.addEventListener('contextmenu', e => e.preventDefault());
(async () => {
  try { await Promise.race([Promise.all(['40px Bangers', '40px "Permanent Marker"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]); } catch (_) {}
  await Promise.all(FACE_IMG.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  BGK = ''; buildStageGrid();
  resize(); demo();
  requestAnimationFrame(loop);
  const q = new URLSearchParams(location.search).get('sala');
  if (q) { goOnline(); $('onCode').value = q.toUpperCase(); onStat('Te han invitado a la sala ' + q.toUpperCase() + '. Pulsa Unirse.'); }
})();
